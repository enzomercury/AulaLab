-- Compromiso docente: al crear un aula se deja constancia de que la persona a cargo asume el aviso al centro
-- y la autorización de las familias. Se puede ejecutar más de una vez sin riesgo; no modifica aulas existentes.
alter table public.courses add column if not exists commitment_at timestamptz;

create or replace function public.create_course(p jsonb) returns uuid language plpgsql security definer set search_path='' as $$
declare c uuid;
begin
  if not private.is_verified_teacher() then raise exception 'Tu cuenta docente todavía no fue verificada'; end if;
  if coalesce(p->>'commitment','') <> 'true' then raise exception 'Falta aceptar el compromiso docente'; end if;
  insert into public.courses(owner_id,title,center,grade,group_name,subject,school_year,description,commitment_at)
  values (auth.uid(), p->>'title', coalesce(p->>'center',''), p->>'grade', coalesce(p->>'group_name',''), coalesce(p->>'subject','cfq'), (p->>'school_year')::int, coalesce(p->>'description',''), now()) returning id into c;
  insert into public.course_members(course_id,user_id,role) values (c,auth.uid(),'teacher');
  insert into public.course_codes(course_id,code) values (c,private.new_code());
  return c;
end $$;

update public.platform_settings set value='"2026-12-2"' where key='privacy_version';
