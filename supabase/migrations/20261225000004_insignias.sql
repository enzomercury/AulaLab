-- Insignias: reconocimientos que la persona docente entrega a estudiantes de su aula.
-- Por defecto las ven solo quien la recibe y sus docentes; "visible" la muestra además en el muro del aula.
create table if not exists public.course_badges (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  author_id uuid references public.profiles(id) on delete set null,
  badge text not null check (badge ~ '^[a-z-]{2,40}$'),
  note text not null default '' check (char_length(note) <= 280),
  visible boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists course_badges_curso on public.course_badges(course_id, created_at desc);
create index if not exists course_badges_estudiante on public.course_badges(student_id);
alter table public.course_badges enable row level security;
revoke all on public.course_badges from anon, authenticated;
grant select, insert, delete on public.course_badges to authenticated;

create or replace function private.is_course_student(c uuid, u uuid) returns boolean language sql stable security definer set search_path='' as
$$ select exists(select 1 from public.course_members where course_id=c and user_id=u and role='student') $$;
revoke execute on function private.is_course_student(uuid,uuid) from public, anon;
grant execute on function private.is_course_student(uuid,uuid) to authenticated;

drop policy if exists ver on public.course_badges; drop policy if exists dar on public.course_badges; drop policy if exists quitar on public.course_badges;
create policy ver on public.course_badges for select to authenticated
  using (student_id=(select auth.uid()) or private.is_course_teacher(course_id) or (visible and private.is_member(course_id)));
create policy dar on public.course_badges for insert to authenticated
  with check (author_id=(select auth.uid()) and private.is_course_teacher(course_id) and private.is_course_student(course_id, student_id));
create policy quitar on public.course_badges for delete to authenticated using (private.is_course_teacher(course_id));

-- La descarga de datos personales incluye las insignias recibidas.
create or replace function public.export_my_data() returns jsonb language sql stable security definer set search_path='' as $$
  select jsonb_build_object(
    'perfil',(select to_jsonb(p) from public.profiles p where p.id=auth.uid()),
    'correo',(select email from auth.users where id=auth.uid()),
    'cursos',(select coalesce(jsonb_agg(jsonb_build_object('curso',c.title,'rol',m.role,'desde',m.joined_at)),'[]') from public.course_members m join public.courses c on c.id=m.course_id where m.user_id=auth.uid()),
    'entregas',(select coalesce(jsonb_agg(to_jsonb(s)),'[]') from public.submissions s where s.student_id=auth.uid()),
    'mensajes',(select coalesce(jsonb_agg(to_jsonb(s)),'[]') from public.posts s where s.author_id=auth.uid()),
    'insignias',(select coalesce(jsonb_agg(to_jsonb(s)),'[]') from public.course_badges s where s.student_id=auth.uid()),
    'cuaderno',(select coalesce(jsonb_agg(to_jsonb(s)),'[]') from public.notebook_entries s where s.user_id=auth.uid())) $$;
