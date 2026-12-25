-- Acceso de visita: con un código, cualquiera ve los materiales y consignas publicados de una clase.
-- Sin cuenta y sin datos personales: no expone integrantes, novedades, foros, entregas, notas, insignias ni evaluaciones.
create table if not exists public.guest_codes (
  course_id uuid primary key references public.courses(id) on delete cascade,
  code text unique not null,
  open boolean not null default false
);
alter table public.guest_codes enable row level security;
revoke all on public.guest_codes from anon, authenticated;
grant select on public.guest_codes to authenticated;
drop policy if exists ver on public.guest_codes;
create policy ver on public.guest_codes for select to authenticated using (private.is_course_teacher(course_id));

-- Ocho caracteres sin los que se confunden (0/O, 1/I/L): unas 850 mil millones de combinaciones, no se adivina probando.
create or replace function private.new_guest_code() returns text language plpgsql volatile set search_path='' as $$
declare a constant text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; r bytea := pg_catalog.uuid_send(pg_catalog.gen_random_uuid()); k text := ''; i int; begin
  foreach i in array array[0,1,2,3,4,5,10,11] loop k := k || substr(a, 1 + get_byte(r,i) % 31, 1); end loop; return k; end $$;
create or replace function private.guest_course_id(p_code text) returns uuid language sql stable security definer set search_path='' as $$
  select g.course_id from public.guest_codes g join public.courses c on c.id=g.course_id
  where g.open and not c.archived and g.code=upper(regexp_replace(coalesce(p_code,''),'[^A-Za-z0-9]','','g')) $$;

create or replace function public.set_guest_access(p_course uuid, p_open boolean, p_renew boolean default false) returns void language plpgsql security definer set search_path='' as $$
begin
  if not private.is_course_teacher(p_course) then raise exception 'Solo la docente o el docente del aula puede cambiar el acceso de visita.'; end if;
  insert into public.guest_codes(course_id,code,open) values (p_course,private.new_guest_code(),p_open)
  on conflict (course_id) do update set open=p_open, code=case when p_renew then excluded.code else public.guest_codes.code end;
end $$;

create or replace function public.guest_course(p_code text) returns jsonb language sql stable security definer set search_path='' as $$
  select jsonb_build_object('title',c.title,'grade',c.grade,'subject',c.subject,'group_name',c.group_name,'school_year',c.school_year,'description',c.description,
    'units',(select coalesce(jsonb_agg(jsonb_build_object('id',u.id,'title',u.title,'description',u.description) order by u.position),'[]') from public.units u where u.course_id=c.id),
    'materials',(select coalesce(jsonb_agg(jsonb_build_object('id',m.id,'unit_id',m.unit_id,'title',m.title,'kind',m.kind,'body',m.body,'url',m.url,'file_path',m.file_path,'file_name',m.file_name,'experiment_id',m.experiment_id) order by m.created_at desc),'[]') from public.materials m where m.course_id=c.id and m.published),
    'activities',(select coalesce(jsonb_agg(jsonb_build_object('id',a.id,'unit_id',a.unit_id,'title',a.title,'kind',a.kind,'instructions',a.instructions,'questions',a.questions,'attachments',a.attachments,'experiment_id',a.experiment_id,'due_at',a.due_at) order by a.created_at desc),'[]') from public.activities a where a.course_id=c.id and a.published and not a.is_exam),
    'events',(select coalesce(jsonb_agg(jsonb_build_object('title',e.title,'notes',e.notes,'starts_at',e.starts_at) order by e.starts_at),'[]') from public.events e where e.course_id=c.id and e.starts_at>now()-interval '1 day'))
  from public.courses c where c.id=private.guest_course_id(p_code) $$;

-- Archivos: el código viaja en un encabezado de la solicitud. Sin él no se puede leer ni listar nada.
create or replace function private.guest_file(n text) returns boolean language plpgsql stable security definer set search_path='' as $$
declare c uuid; begin
  c := private.guest_course_id(nullif(current_setting('request.headers',true),'')::jsonb->>'x-aulalab-codigo');
  if c is null then return false; end if;
  return exists(select 1 from public.materials m where m.course_id=c and m.published and m.file_path=n)
      or exists(select 1 from public.activities a, jsonb_array_elements(a.attachments) x where a.course_id=c and a.published and not a.is_exam and x->>'path'=n);
end $$;
drop policy if exists aulas_visita on storage.objects;
create policy aulas_visita on storage.objects for select to anon using (bucket_id='aulas' and private.guest_file(name));

revoke execute on function private.new_guest_code(), private.guest_course_id(text), private.guest_file(text), public.set_guest_access(uuid,boolean,boolean), public.guest_course(text) from public, anon, authenticated;
grant execute on function private.guest_file(text) to anon;
grant execute on function public.set_guest_access(uuid,boolean,boolean) to authenticated;
grant execute on function public.guest_course(text) to anon, authenticated;
