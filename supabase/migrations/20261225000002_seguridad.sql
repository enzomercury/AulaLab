-- AulaLab · permisos. La interfaz nunca decide quién puede qué: decide esta migración.
grant usage on schema private to authenticated, anon;

create function private.is_admin() returns boolean language sql stable security definer set search_path='' as
$$ select exists(select 1 from public.profiles where id=auth.uid() and role='admin') $$;
create function private.is_verified_teacher() returns boolean language sql stable security definer set search_path='' as
$$ select exists(select 1 from public.profiles where id=auth.uid() and (role='admin' or (role='teacher' and teacher_status='verified'))) $$;
create function private.is_member(c uuid) returns boolean language sql stable security definer set search_path='' as
$$ select exists(select 1 from public.course_members where course_id=c and user_id=auth.uid()) $$;
create function private.is_course_teacher(c uuid) returns boolean language sql stable security definer set search_path='' as
$$ select private.is_verified_teacher() and exists(select 1 from public.course_members where course_id=c and user_id=auth.uid() and role='teacher') $$;
create function private.shares_course(u uuid) returns boolean language sql stable security definer set search_path='' as
$$ select exists(select 1 from public.course_members a join public.course_members b using(course_id) where a.user_id=auth.uid() and b.user_id=u) $$;
create function private.reported(p uuid) returns boolean language sql stable security definer set search_path='' as
$$ select exists(select 1 from public.reports where post_id=p) $$;
create function private.forum_open(f uuid, c uuid) returns boolean language sql stable security definer set search_path='' as
$$ select exists(select 1 from public.forums where id=f and course_id=c and not locked and not hidden) $$;
create function private.setting(k text) returns jsonb language sql stable security definer set search_path='' as
$$ select value from public.platform_settings where key=k $$;
-- uuid seguro para rutas de archivos mal formadas
create function private.to_uuid(t text) returns uuid language plpgsql immutable set search_path='' as
$$ begin return t::uuid; exception when others then return null; end $$;

-- ---------- Alta de cuentas ----------
-- El rol pedido en el formulario NO otorga permisos: 'teacher' queda 'pending' hasta que un admin verifica.
create function private.handle_new_user() returns trigger language plpgsql security definer set search_path='' as $$
declare m jsonb := coalesce(new.raw_user_meta_data,'{}'); quiere_docente boolean := coalesce(m->>'requested_role','')='teacher';
begin
  if quiere_docente and not coalesce((private.setting('teacher_registration_open'))::text::boolean,false) then
    raise exception 'El registro docente está cerrado'; end if;
  if not quiere_docente and not coalesce((private.setting('student_registration_open'))::text::boolean,false) then
    raise exception 'El registro de estudiantes todavía no está habilitado'; end if;
  if not quiere_docente and coalesce(m->>'guardian_consent','') <> 'true' then
    raise exception 'Falta la confirmación de autorización de la persona adulta responsable'; end if;
  insert into public.profiles(id,display_name,role,teacher_status,center,privacy_version,privacy_accepted_at,guardian_consent)
  values (new.id, left(coalesce(nullif(trim(m->>'display_name'),''),'Sin nombre'),80),
    case when quiere_docente then 'teacher' else 'student' end,
    case when quiere_docente then 'pending' else 'none' end,
    left(m->>'center',120), m->>'privacy_version', case when m->>'privacy_version' is not null then now() end,
    coalesce(m->>'guardian_consent','')='true');
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function private.handle_new_user();

-- Al borrar una cuenta, sus mensajes de foro se vacían (la conversación conserva la estructura).
create function private.scrub_profile() returns trigger language plpgsql security definer set search_path='' as $$
begin
  update public.posts set body='[mensaje eliminado junto con la cuenta]', author_id=null where author_id=old.id;
  update public.forums set body='[contenido eliminado junto con la cuenta]', author_id=null where author_id=old.id;
  update public.submissions set team=array_remove(team,old.id) where old.id=any(team);
  return old;
end $$;
create trigger before_profile_delete before delete on public.profiles for each row execute function private.scrub_profile();

-- Coherencia curso ↔ objetos hijos (evita mezclar datos entre aulas).
create function private.check_unit() returns trigger language plpgsql security definer set search_path='' as $$
begin
  if new.unit_id is not null and not exists(select 1 from public.units where id=new.unit_id and course_id=new.course_id) then
    raise exception 'La unidad no pertenece al curso'; end if;
  return new;
end $$;
create trigger t1 before insert or update on public.materials for each row execute function private.check_unit();
create trigger t2 before insert or update on public.activities for each row execute function private.check_unit();
create trigger t3 before insert or update on public.forums for each row execute function private.check_unit();
create function private.check_parent() returns trigger language plpgsql security definer set search_path='' as $$
begin
  if new.parent_id is not null and not exists(select 1 from public.posts where id=new.parent_id and forum_id=new.forum_id) then
    raise exception 'La respuesta no corresponde a este foro'; end if;
  return new;
end $$;
create trigger t4 before insert on public.posts for each row execute function private.check_parent();

-- ---------- RLS ----------
do $$ declare t text; begin
  for t in select tablename from pg_tables where schemaname='public' loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
  end loop; end $$;
alter table private.join_attempts enable row level security;

-- profiles: cada persona edita solo nombre y centro; rol y verificación son inalcanzables por API.
grant select on public.profiles to authenticated;
grant update (display_name, center) on public.profiles to authenticated;
create policy ver on public.profiles for select to authenticated using (id=(select auth.uid()) or (select private.is_admin()) or private.shares_course(id));
create policy editar on public.profiles for update to authenticated using (id=(select auth.uid())) with check (id=(select auth.uid()));

grant select on public.platform_settings to anon, authenticated;
grant update (value, updated_at) on public.platform_settings to authenticated;
create policy ver on public.platform_settings for select to anon, authenticated using (true);
create policy editar on public.platform_settings for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));

grant select, delete on public.courses to authenticated;
grant update (title,center,grade,group_name,subject,school_year,description,archived) on public.courses to authenticated;
create policy ver on public.courses for select to authenticated using (private.is_member(id));
create policy editar on public.courses for update to authenticated using (private.is_course_teacher(id)) with check (private.is_course_teacher(id));
create policy borrar on public.courses for delete to authenticated using (owner_id=(select auth.uid()) and private.is_course_teacher(id));

grant select on public.course_codes to authenticated;
grant update (open) on public.course_codes to authenticated;
create policy ver on public.course_codes for select to authenticated using (private.is_course_teacher(course_id));
create policy editar on public.course_codes for update to authenticated using (private.is_course_teacher(course_id)) with check (private.is_course_teacher(course_id));

grant select, delete on public.course_members to authenticated;
create policy ver on public.course_members for select to authenticated using (private.is_member(course_id));
create policy salir on public.course_members for delete to authenticated using (role='student' and (user_id=(select auth.uid()) or private.is_course_teacher(course_id)));

-- Contenido del aula: docentes gestionan, estudiantes leen lo publicado.
do $$ declare t text; begin
  foreach t in array array['units','announcements','events'] loop
    execute format('grant select,insert,update,delete on public.%I to authenticated', t);
    execute format('create policy ver on public.%I for select to authenticated using (private.is_member(course_id))', t);
    execute format('create policy gestionar on public.%I for all to authenticated using (private.is_course_teacher(course_id)) with check (private.is_course_teacher(course_id))', t);
  end loop;
  foreach t in array array['materials','activities'] loop
    execute format('grant select,insert,update,delete on public.%I to authenticated', t);
    execute format('create policy ver on public.%I for select to authenticated using (published and private.is_member(course_id))', t);
    execute format('create policy gestionar on public.%I for all to authenticated using (private.is_course_teacher(course_id)) with check (private.is_course_teacher(course_id))', t);
  end loop; end $$;

create function private.activity_course(a uuid) returns uuid language sql stable security definer set search_path='' as
$$ select course_id from public.activities where id=a $$;
grant select,insert,update,delete on public.activity_keys to authenticated;
create policy gestionar on public.activity_keys for all to authenticated
  using (private.is_course_teacher(private.activity_course(activity_id))) with check (private.is_course_teacher(private.activity_course(activity_id)));

-- Entregas: solo lectura directa. Entregar y corregir pasan por funciones que validan reglas.
grant select on public.submissions to authenticated;
create policy ver on public.submissions for select to authenticated
  using (student_id=(select auth.uid()) or (select auth.uid())=any(team) or private.is_course_teacher(course_id));

grant select, insert on public.forums to authenticated;
grant update (title,body,locked,hidden) on public.forums to authenticated;
grant delete on public.forums to authenticated;
create policy ver on public.forums for select to authenticated using (private.is_member(course_id) and (not hidden or private.is_course_teacher(course_id)));
create policy crear on public.forums for insert to authenticated with check (
  author_id=(select auth.uid()) and private.is_member(course_id) and (private.is_course_teacher(course_id) or (kind='pregunta' and not locked and not hidden)));
create policy moderar on public.forums for update to authenticated using (private.is_course_teacher(course_id)) with check (private.is_course_teacher(course_id));
create policy borrar on public.forums for delete to authenticated using (private.is_course_teacher(course_id));

grant select, insert, delete on public.posts to authenticated;
grant update (hidden) on public.posts to authenticated;
create policy ver on public.posts for select to authenticated using (
  (private.is_member(course_id) and (not hidden or private.is_course_teacher(course_id))) or ((select private.is_admin()) and private.reported(id)));
create policy crear on public.posts for insert to authenticated with check (
  author_id=(select auth.uid()) and not hidden and private.is_member(course_id) and private.forum_open(forum_id,course_id));
create policy moderar on public.posts for update to authenticated
  using (private.is_course_teacher(course_id) or ((select private.is_admin()) and private.reported(id)))
  with check (private.is_course_teacher(course_id) or ((select private.is_admin()) and private.reported(id)));
create policy borrar on public.posts for delete to authenticated using (author_id=(select auth.uid()) or private.is_course_teacher(course_id));

grant select, insert on public.reports to authenticated;
grant update (status) on public.reports to authenticated;
create policy ver on public.reports for select to authenticated using (private.is_course_teacher(course_id) or (select private.is_admin()));
create policy crear on public.reports for insert to authenticated with check (
  reporter_id=(select auth.uid()) and status='abierto' and private.is_member(course_id)
  and exists(select 1 from public.posts p where p.id=post_id and p.course_id=reports.course_id));
create policy resolver on public.reports for update to authenticated using (private.is_course_teacher(course_id) or (select private.is_admin()))
  with check (private.is_course_teacher(course_id) or (select private.is_admin()));

-- Cuaderno: estrictamente personal. Ni docentes ni administración lo ven; se comparte entregándolo.
grant select,insert,update,delete on public.notebook_entries to authenticated;
create policy propio on public.notebook_entries for all to authenticated using (user_id=(select auth.uid())) with check (user_id=(select auth.uid()));

grant select on public.library_articles, public.experiment_flags to anon, authenticated;
grant insert,update,delete on public.library_articles, public.experiment_flags to authenticated;
create policy ver on public.library_articles for select to anon, authenticated using (published);
create policy gestionar on public.library_articles for all to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy ver on public.experiment_flags for select to anon, authenticated using (true);
create policy gestionar on public.experiment_flags for all to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));

grant select on public.audit_log to authenticated;
create policy ver on public.audit_log for select to authenticated using ((select private.is_admin()));

-- ---------- Operaciones ----------
create function private.new_code() returns text language plpgsql volatile set search_path='' as $$
declare abc text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; r text := ''; h bytea := decode(replace(gen_random_uuid()::text||gen_random_uuid()::text,'-',''),'hex');
begin for i in 0..7 loop r := r || substr(abc, 1 + (get_byte(h, case when i<6 then i else i+10 end) % 31), 1); end loop; return r; end $$;

create function public.create_course(p jsonb) returns uuid language plpgsql security definer set search_path='' as $$
declare c uuid;
begin
  if not private.is_verified_teacher() then raise exception 'Tu cuenta docente todavía no fue verificada'; end if;
  insert into public.courses(owner_id,title,center,grade,group_name,subject,school_year,description)
  values (auth.uid(), p->>'title', coalesce(p->>'center',''), p->>'grade', coalesce(p->>'group_name',''), coalesce(p->>'subject','cfq'), (p->>'school_year')::int, coalesce(p->>'description','')) returning id into c;
  insert into public.course_members(course_id,user_id,role) values (c,auth.uid(),'teacher');
  insert into public.course_codes(course_id,code) values (c,private.new_code());
  return c;
end $$;

create function public.join_course(p_code text) returns uuid language plpgsql security definer set search_path='' as $$
declare c uuid; u uuid := auth.uid();
begin
  if u is null then raise exception 'Tenés que ingresar primero'; end if;
  delete from private.join_attempts where at < now() - interval '1 day';
  if (select count(*) from private.join_attempts where user_id=u and at > now()-interval '10 minutes') >= 10 then
    return null; end if;
  insert into private.join_attempts(user_id) values (u);
  select k.course_id into c from public.course_codes k join public.courses co on co.id=k.course_id
   where k.code=upper(regexp_replace(p_code,'[^A-Za-z0-9]','','g')) and k.open and not co.archived;
  if c is null then return null; end if;  -- sin excepción, para que el intento quede registrado
  insert into public.course_members(course_id,user_id,role) values (c,u,'student') on conflict do nothing;
  return c;
end $$;

create function public.renew_code(p_course uuid) returns text language plpgsql security definer set search_path='' as $$
declare k text;
begin
  if not private.is_course_teacher(p_course) then raise exception 'Sin permiso'; end if;
  update public.course_codes set code=private.new_code() where course_id=p_course returning code into k; return k;
end $$;

-- Autocorrección en el servidor: las claves nunca viajan al navegador del estudiante.
create function private.autoscore(a uuid, ans jsonb) returns numeric language plpgsql stable security definer set search_path='' as $$
declare k jsonb; q jsonb; ms numeric; tot numeric:=0; ok numeric:=0; parte numeric; par record; n int;
begin
  select max_score, questions into ms, q from public.activities where id=a;
  select answers into k from public.activity_keys where activity_id=a;
  if k is null or k='{}'::jsonb then return null; end if;
  for par in select key, value from jsonb_each(k) loop
    tot := tot+1;
    if jsonb_typeof(par.value)='object' then           -- relacionar: puntaje parcial por par
      select count(*), count(*) filter (where ans->par.key->>e.key = e.value) into n, parte from jsonb_each_text(par.value) e;
      if n>0 then ok := ok + parte/n; end if;
    elsif ans->par.key = par.value then ok := ok+1; end if;
  end loop;
  return round(ms*ok/tot,2);
end $$;

create function public.submit_activity(p jsonb) returns uuid language plpgsql security definer set search_path='' as $$
declare a public.activities; u uuid := auth.uid(); prev public.submissions; tarde boolean; s uuid; equipo uuid[]; f jsonb;
begin
  select * into a from public.activities where id=(p->>'activity_id')::uuid and published;
  if a.id is null or not exists(select 1 from public.course_members where course_id=a.course_id and user_id=u and role='student') then
    raise exception 'No podés entregar en esta actividad'; end if;
  perform pg_advisory_xact_lock(hashtext(a.id::text||u::text));
  tarde := a.due_at is not null and now()>a.due_at;
  if tarde and not a.allow_late then raise exception 'El plazo de entrega venció'; end if;
  select * into prev from public.submissions where activity_id=a.id and (student_id=u or u=any(team)) order by submitted_at desc limit 1;
  if prev.id is not null and prev.status<>'rehacer' and not a.allow_resubmit then raise exception 'Esta actividad no admite reentregas'; end if;
  equipo := '{}';
  if a.group_work then
    select coalesce(array_agg(distinct m.user_id),'{}') into equipo from public.course_members m
     where m.course_id=a.course_id and m.role='student' and m.user_id<>u
       and m.user_id in (select private.to_uuid(x) from jsonb_array_elements_text(coalesce(p->'team','[]')) x);
  end if;
  for f in select * from jsonb_array_elements(coalesce(p->'files','[]')) loop
    if f->>'path' not like a.course_id::text||'/entregas/'||a.id::text||'/'||u::text||'/%' then raise exception 'Archivo no válido'; end if;
  end loop;
  insert into public.submissions(activity_id,course_id,student_id,team,attempt,content,answers,files,report,auto_score,late)
  values (a.id,a.course_id,u,equipo,
    (select coalesce(max(attempt),0)+1 from public.submissions where activity_id=a.id and student_id=u),
    coalesce(p->>'content',''),coalesce(p->'answers','{}'),coalesce(p->'files','[]'),p->'report',
    private.autoscore(a.id,coalesce(p->'answers','{}')),tarde) returning id into s;
  return s;
end $$;

create function public.grade_submission(p_id uuid, p_score numeric, p_feedback text, p_rubric jsonb, p_redo boolean) returns void language plpgsql security definer set search_path='' as $$
declare s public.submissions; ms numeric;
begin
  select * into s from public.submissions where id=p_id;
  if s.id is null or not private.is_course_teacher(s.course_id) then raise exception 'Sin permiso'; end if;
  select max_score into ms from public.activities where id=s.activity_id;
  if p_score is not null and (p_score<0 or p_score>ms) then raise exception 'El puntaje debe estar entre 0 y %', ms; end if;
  update public.submissions set score=p_score, feedback=coalesce(p_feedback,''), rubric_scores=coalesce(p_rubric,'[]'),
    status=case when p_redo then 'rehacer' else 'corregida' end, graded_at=now() where id=p_id;
end $$;

create function public.admin_users() returns table(id uuid, email text, display_name text, role text, teacher_status text, center text, created_at timestamptz)
language plpgsql stable security definer set search_path='' as $$
begin
  if not private.is_admin() then raise exception 'Sin permiso'; end if;
  return query select p.id,u.email::text,p.display_name,p.role,p.teacher_status,p.center,p.created_at from public.profiles p join auth.users u on u.id=p.id order by p.created_at desc;
end $$;
create function public.admin_set_teacher(p_user uuid, p_status text) returns void language plpgsql security definer set search_path='' as $$
begin
  if not private.is_admin() then raise exception 'Sin permiso'; end if;
  if p_status not in ('verified','rejected','pending') then raise exception 'Estado no válido'; end if;
  update public.profiles set teacher_status=p_status where profiles.id=p_user and role='teacher';
  insert into public.audit_log(actor,action,target) values (auth.uid(),'docente:'||p_status,p_user::text);
end $$;

-- Derechos de acceso y supresión (Ley 18.331, arts. 14 y 15).
create function public.export_my_data() returns jsonb language sql stable security definer set search_path='' as $$
  select jsonb_build_object(
    'perfil',(select to_jsonb(p) from public.profiles p where p.id=auth.uid()),
    'correo',(select email from auth.users where id=auth.uid()),
    'cursos',(select coalesce(jsonb_agg(jsonb_build_object('curso',c.title,'rol',m.role,'desde',m.joined_at)),'[]') from public.course_members m join public.courses c on c.id=m.course_id where m.user_id=auth.uid()),
    'entregas',(select coalesce(jsonb_agg(to_jsonb(s)),'[]') from public.submissions s where s.student_id=auth.uid()),
    'mensajes',(select coalesce(jsonb_agg(to_jsonb(s)),'[]') from public.posts s where s.author_id=auth.uid()),
    'cuaderno',(select coalesce(jsonb_agg(to_jsonb(s)),'[]') from public.notebook_entries s where s.user_id=auth.uid())) $$;
create function public.delete_my_account() returns void language plpgsql security definer set search_path='' as $$
begin
  if auth.uid() is null then raise exception 'Sin sesión'; end if;
  if exists(select 1 from public.courses where owner_id=auth.uid()) then
    raise exception 'Antes tenés que eliminar tus cursos: contienen trabajos de estudiantes'; end if;
  delete from auth.users where id=auth.uid();
end $$;
create function public.admin_delete_user(p_user uuid) returns void language plpgsql security definer set search_path='' as $$
begin
  if not private.is_admin() then raise exception 'Sin permiso'; end if;
  if p_user=auth.uid() then raise exception 'No podés eliminar tu propia cuenta desde acá'; end if;
  if exists(select 1 from public.courses where owner_id=p_user) then raise exception 'La persona tiene cursos a su cargo'; end if;
  delete from auth.users where id=p_user;
  insert into public.audit_log(actor,action,target) values (auth.uid(),'cuenta:eliminada',p_user::text);
end $$;

-- Primera administradora: se ejecuta a mano en el editor SQL de Supabase.
create function private.promote_admin(p_email text) returns void language plpgsql security definer set search_path='' as $$
begin
  update public.profiles set role='admin', teacher_status='verified' where id=(select id from auth.users where email=lower(p_email));
  if not found then raise exception 'No existe una cuenta con ese correo'; end if;
  insert into public.audit_log(action,target) values ('admin:alta',p_email);
end $$;

-- Mínimo privilegio: nada es ejecutable salvo lo que se lista.
revoke execute on all functions in schema public from public, anon, authenticated;
revoke execute on all functions in schema private from public, anon, authenticated;
grant execute on function public.create_course(jsonb), public.join_course(text), public.renew_code(uuid), public.submit_activity(jsonb),
  public.grade_submission(uuid,numeric,text,jsonb,boolean), public.admin_users(), public.admin_set_teacher(uuid,text),
  public.export_my_data(), public.delete_my_account(), public.admin_delete_user(uuid) to authenticated;
grant execute on function private.is_admin(), private.is_verified_teacher(), private.is_member(uuid), private.is_course_teacher(uuid),
  private.shares_course(uuid), private.reported(uuid), private.forum_open(uuid,uuid), private.activity_course(uuid), private.to_uuid(text) to authenticated;

-- ---------- Archivos ----------
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values ('aulas','aulas',false,10485760,
 array['application/pdf','image/png','image/jpeg','image/webp','image/gif','audio/mpeg','audio/ogg','audio/mp4','video/mp4','text/plain','text/csv',
 'application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document','application/vnd.ms-powerpoint',
 'application/vnd.openxmlformats-officedocument.presentationml.presentation','application/vnd.ms-excel','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
 'application/vnd.oasis.opendocument.text','application/vnd.oasis.opendocument.presentation','application/vnd.oasis.opendocument.spreadsheet']);
-- Rutas: {curso}/materiales/…  y  {curso}/entregas/{actividad}/{estudiante}/…
create function private.can_read_file(n text) returns boolean language sql stable security definer set search_path='' as $$
  select case
    when private.is_course_teacher(private.to_uuid(split_part(n,'/',1))) then true
    when split_part(n,'/',2)='entregas' then private.is_member(private.to_uuid(split_part(n,'/',1))) and (
      split_part(n,'/',4)=auth.uid()::text or exists(select 1 from public.submissions s where s.activity_id=private.to_uuid(split_part(n,'/',3)) and s.student_id::text=split_part(n,'/',4) and auth.uid()=any(s.team)))
    when split_part(n,'/',2)='materiales' then private.is_member(private.to_uuid(split_part(n,'/',1))) and (
      exists(select 1 from public.materials m where m.file_path=n and m.published)
      or exists(select 1 from public.activities a where a.published and a.course_id=private.to_uuid(split_part(n,'/',1)) and a.attachments @> jsonb_build_array(jsonb_build_object('path',n))))
    else false end $$;
create function private.can_write_file(n text) returns boolean language sql stable security definer set search_path='' as $$
  select case split_part(n,'/',2)
    when 'materiales' then private.is_course_teacher(private.to_uuid(split_part(n,'/',1)))
    when 'entregas' then split_part(n,'/',4)=auth.uid()::text and exists(select 1 from public.activities a
       where a.id=private.to_uuid(split_part(n,'/',3)) and a.published and a.course_id=private.to_uuid(split_part(n,'/',1)) and private.is_member(a.course_id))
    else false end $$;
create function private.can_delete_file(n text) returns boolean language sql stable security definer set search_path='' as $$
  select private.is_course_teacher(private.to_uuid(split_part(n,'/',1))) or (split_part(n,'/',2)='entregas' and split_part(n,'/',4)=auth.uid()::text) $$;
revoke execute on function private.can_read_file(text), private.can_write_file(text), private.can_delete_file(text) from public, anon;
grant execute on function private.can_read_file(text), private.can_write_file(text), private.can_delete_file(text) to authenticated;
create policy aulas_leer on storage.objects for select to authenticated using (bucket_id='aulas' and private.can_read_file(name));
create policy aulas_subir on storage.objects for insert to authenticated with check (bucket_id='aulas' and private.can_write_file(name));
create policy aulas_borrar on storage.objects for delete to authenticated using (bucket_id='aulas' and private.can_delete_file(name));
