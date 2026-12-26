-- Las cuentas docentes quedan habilitadas al registrarse: ya no esperan una aprobación.
-- Siguen haciendo falta el registro docente abierto y, en Supabase, confirmar el correo.
-- El permiso alcanza solo a las aulas propias. La administración puede suspender una cuenta ('rejected').
-- Se puede ejecutar más de una vez sin riesgo.
create or replace function private.handle_new_user() returns trigger language plpgsql security definer set search_path='' as $$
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
    case when quiere_docente then 'verified' else 'none' end,
    left(m->>'center',120), m->>'privacy_version', case when m->>'privacy_version' is not null then now() end,
    coalesce(m->>'guardian_consent','')='true');
  return new;
end $$;

-- Habilita a quienes estaban esperando. No toca a quienes la administración les había quitado el permiso.
update public.profiles p set teacher_status='verified'
 where p.role='teacher' and p.teacher_status='pending'
   and not exists (select 1 from public.audit_log a where a.action='docente:pending' and a.target=p.id::text);
