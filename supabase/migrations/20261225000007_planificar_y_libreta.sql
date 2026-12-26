-- Planificaciones, libreta y apuntes docentes. Se puede ejecutar más de una vez sin riesgo.
-- Planificaciones y apuntes: solo los ve quien los escribió. Libreta: solo docentes de esa aula. Estudiantes y visitas no acceden a nada de esto.

create table if not exists public.plans (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  course_id uuid references public.courses(id) on delete set null,   -- si se borra el aula, la planificación no se pierde
  kind text not null check (kind in ('anual','unidad','tema','clase')),
  title text not null default '' check (char_length(title) <= 200),
  data jsonb not null default '{}' check (jsonb_typeof(data)='object' and octet_length(data::text) <= 200000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists plans_owner on public.plans(owner_id, updated_at desc);
create index if not exists plans_course on public.plans(course_id);

create table if not exists public.teacher_notes (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  course_id uuid not null references public.courses(id) on delete cascade,
  title text not null default '' check (char_length(title) <= 200),
  body text not null default '' check (char_length(body) <= 40000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists teacher_notes_course on public.teacher_notes(course_id, owner_id);

-- Estudiantes que entran con código de visita: solo un nombre de pila que escribe la persona docente.
create table if not exists public.gradebook_guests (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 40),
  created_at timestamptz not null default now(),
  unique (id, course_id)
);
create index if not exists gradebook_guests_course on public.gradebook_guests(course_id);

-- Columnas de la libreta. 'mes' es la calificación que cierra el mes.
create table if not exists public.gradebook_items (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  month int not null check (month between 3 and 12),
  kind text not null default 'actividad' check (kind in ('actividad','mes')),
  title text not null check (char_length(btrim(title)) between 1 and 200),
  activity_id uuid references public.activities(id) on delete set null,
  created_at timestamptz not null default now(),
  unique (id, course_id),
  unique (course_id, activity_id)
);
create unique index if not exists gradebook_items_mes on public.gradebook_items(course_id, month) where kind='mes';

create table if not exists public.gradebook_marks (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  item_id uuid not null,
  student_id uuid references public.profiles(id) on delete cascade,
  guest_id uuid,
  done boolean,
  score smallint check (score between 1 and 10),
  updated_at timestamptz not null default now(),
  check (num_nonnulls(student_id, guest_id) = 1),
  check (score is null or done is not false),
  foreign key (item_id, course_id) references public.gradebook_items(id, course_id) on delete cascade,
  foreign key (guest_id, course_id) references public.gradebook_guests(id, course_id) on delete cascade,
  unique (item_id, student_id),
  unique (item_id, guest_id)
);
create index if not exists gradebook_marks_course on public.gradebook_marks(course_id);
create index if not exists gradebook_marks_student on public.gradebook_marks(student_id);

do $$ declare t text; begin
  foreach t in array array['plans','teacher_notes','gradebook_guests','gradebook_items','gradebook_marks'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format('drop policy if exists propio on public.%I', t);
    execute format('drop policy if exists docente on public.%I', t);
  end loop; end $$;

create policy propio on public.plans for all to authenticated using (owner_id=(select auth.uid()))
  with check (owner_id=(select auth.uid()) and (select private.is_verified_teacher()) and (course_id is null or private.is_course_teacher(course_id)));
create policy propio on public.teacher_notes for all to authenticated using (owner_id=(select auth.uid()))
  with check (owner_id=(select auth.uid()) and private.is_course_teacher(course_id));
create policy docente on public.gradebook_guests for all to authenticated using (private.is_course_teacher(course_id)) with check (private.is_course_teacher(course_id));
create policy docente on public.gradebook_items for all to authenticated using (private.is_course_teacher(course_id))
  with check (private.is_course_teacher(course_id) and (activity_id is null or exists(select 1 from public.activities a where a.id=activity_id and a.course_id=gradebook_items.course_id)));
create policy docente on public.gradebook_marks for all to authenticated using (private.is_course_teacher(course_id))
  with check (private.is_course_teacher(course_id) and (student_id is null or private.is_course_student(course_id, student_id)));

-- La descarga de datos personales incluye lo que la libreta guarda de la persona y, para docentes, lo que escribió.
create or replace function public.export_my_data() returns jsonb language sql stable security definer set search_path='' as $$
  select jsonb_build_object(
    'perfil',(select to_jsonb(p) from public.profiles p where p.id=auth.uid()),
    'correo',(select email from auth.users where id=auth.uid()),
    'cursos',(select coalesce(jsonb_agg(jsonb_build_object('curso',c.title,'rol',m.role,'desde',m.joined_at)),'[]') from public.course_members m join public.courses c on c.id=m.course_id where m.user_id=auth.uid()),
    'entregas',(select coalesce(jsonb_agg(to_jsonb(s)),'[]') from public.submissions s where s.student_id=auth.uid()),
    'mensajes',(select coalesce(jsonb_agg(to_jsonb(s)),'[]') from public.posts s where s.author_id=auth.uid()),
    'insignias',(select coalesce(jsonb_agg(to_jsonb(s)),'[]') from public.course_badges s where s.student_id=auth.uid()),
    'libreta',(select coalesce(jsonb_agg(jsonb_build_object('curso',c.title,'mes',i.month,'registro',i.title,'hizo',k.done,'nota',k.score)),'[]') from public.gradebook_marks k join public.gradebook_items i on i.id=k.item_id join public.courses c on c.id=k.course_id where k.student_id=auth.uid()),
    'planificaciones',(select coalesce(jsonb_agg(to_jsonb(s)),'[]') from public.plans s where s.owner_id=auth.uid()),
    'apuntes',(select coalesce(jsonb_agg(to_jsonb(s)),'[]') from public.teacher_notes s where s.owner_id=auth.uid()),
    'cuaderno',(select coalesce(jsonb_agg(to_jsonb(s)),'[]') from public.notebook_entries s where s.user_id=auth.uid())) $$;
