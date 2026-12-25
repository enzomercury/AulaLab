-- AulaLab · esquema base. Todas las tablas de `public` llevan RLS (ver migración 2).
create schema if not exists private;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (char_length(display_name) between 2 and 80),
  role text not null default 'student' check (role in ('admin','teacher','student')),
  teacher_status text not null default 'none' check (teacher_status in ('none','pending','verified','rejected')),
  center text check (char_length(center) <= 120),
  privacy_version text,
  privacy_accepted_at timestamptz,
  guardian_consent boolean not null default false,
  created_at timestamptz not null default now()
);
comment on table public.profiles is 'Datos mínimos. No se guarda cédula, fecha de nacimiento, teléfono ni foto.';

create table public.platform_settings (
  key text primary key, value jsonb not null, updated_at timestamptz not null default now()
);
insert into public.platform_settings(key,value) values
  ('student_registration_open','false'),
  ('teacher_registration_open','true'),
  ('privacy_version','"2026-12"'),
  ('responsible','{"name":"","email":""}');

create table public.courses (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete restrict,
  title text not null check (char_length(title) between 2 and 120),
  center text not null default '' check (char_length(center) <= 120),
  grade text not null check (grade in ('7','8','9','E1','E2','E3','otro')),
  group_name text not null default '' check (char_length(group_name) <= 40),
  subject text not null default 'cfq',
  school_year int not null check (school_year between 2020 and 2100),
  description text not null default '' check (char_length(description) <= 4000),
  archived boolean not null default false,
  created_at timestamptz not null default now()
);
create index on public.courses(owner_id);

-- El código vive aparte para que los estudiantes no puedan leerlo ni redistribuirlo desde la API.
create table public.course_codes (
  course_id uuid primary key references public.courses(id) on delete cascade,
  code text not null unique,
  open boolean not null default true
);
create table public.course_members (
  course_id uuid not null references public.courses(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role text not null default 'student' check (role in ('teacher','student')),
  joined_at timestamptz not null default now(),
  primary key (course_id,user_id)
);
create index on public.course_members(user_id);

create table public.units (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 160),
  description text not null default '' check (char_length(description) <= 4000),
  position int not null default 0
);
create index on public.units(course_id);

create table public.announcements (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  author_id uuid references public.profiles(id) on delete set null,
  body text not null check (char_length(body) between 1 and 6000),
  created_at timestamptz not null default now()
);
create index on public.announcements(course_id, created_at desc);

create table public.materials (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  unit_id uuid references public.units(id) on delete set null,
  title text not null check (char_length(title) between 1 and 200),
  kind text not null check (kind in ('pdf','documento','presentacion','imagen','enlace','video','audio','texto','infografia','guia','simulacion')),
  body text not null default '' check (char_length(body) <= 40000),
  url text check (url is null or url ~* '^https?://'),
  file_path text, file_name text,
  experiment_id text,
  published boolean not null default true,
  created_at timestamptz not null default now()
);
create index on public.materials(course_id);

create table public.activities (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  unit_id uuid references public.units(id) on delete set null,
  kind text not null check (kind in ('abierta','cuestionario','fenomeno','problemas','investigacion','informe','experimento','proyecto')),
  title text not null check (char_length(title) between 1 and 200),
  instructions text not null default '' check (char_length(instructions) <= 20000),
  questions jsonb not null default '[]',      -- sin respuestas correctas
  experiment_id text,
  criteria text not null default '',
  rubric jsonb not null default '[]',          -- [{criterio,puntos,descripcion}]
  attachments jsonb not null default '[]',     -- [{path,name}]
  max_score numeric(6,2) not null default 12 check (max_score > 0),
  due_at timestamptz,
  allow_late boolean not null default true,
  allow_resubmit boolean not null default true,
  group_work boolean not null default false,
  is_exam boolean not null default false,
  published boolean not null default true,
  created_at timestamptz not null default now()
);
create index on public.activities(course_id);

-- Claves de corrección: solo docentes del curso.
create table public.activity_keys (
  activity_id uuid primary key references public.activities(id) on delete cascade,
  answers jsonb not null default '{}'
);

create table public.submissions (
  id uuid primary key default gen_random_uuid(),
  activity_id uuid not null references public.activities(id) on delete cascade,
  course_id uuid not null references public.courses(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  team uuid[] not null default '{}',
  attempt int not null default 1,
  status text not null default 'entregada' check (status in ('entregada','corregida','rehacer')),
  content text not null default '' check (char_length(content) <= 40000),
  answers jsonb not null default '{}',
  files jsonb not null default '[]',
  report jsonb,
  auto_score numeric(6,2),
  score numeric(6,2),
  rubric_scores jsonb not null default '[]',
  feedback text not null default '' check (char_length(feedback) <= 10000),
  late boolean not null default false,
  submitted_at timestamptz not null default now(),
  graded_at timestamptz,
  unique(activity_id, student_id, attempt)
);
create index on public.submissions(course_id);
create index on public.submissions(student_id);

create table public.events (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 160),
  notes text not null default '' check (char_length(notes) <= 2000),
  starts_at timestamptz not null
);
create index on public.events(course_id);

create table public.forums (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  unit_id uuid references public.units(id) on delete set null,
  author_id uuid references public.profiles(id) on delete set null,
  title text not null check (char_length(title) between 3 and 200),
  kind text not null default 'tematico' check (kind in ('tematico','debate','pregunta','hipotesis','resultados')),
  body text not null default '' check (char_length(body) <= 6000),
  locked boolean not null default false,
  hidden boolean not null default false,
  created_at timestamptz not null default now()
);
create index on public.forums(course_id);

create table public.posts (
  id uuid primary key default gen_random_uuid(),
  forum_id uuid not null references public.forums(id) on delete cascade,
  course_id uuid not null references public.courses(id) on delete cascade,
  parent_id uuid references public.posts(id) on delete cascade,
  author_id uuid references public.profiles(id) on delete set null,
  body text not null check (char_length(body) between 1 and 6000),
  hidden boolean not null default false,
  created_at timestamptz not null default now()
);
create index on public.posts(forum_id);

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  post_id uuid not null references public.posts(id) on delete cascade,
  reporter_id uuid references public.profiles(id) on delete set null,
  reason text not null check (char_length(reason) between 3 and 1000),
  status text not null default 'abierto' check (status in ('abierto','resuelto','descartado')),
  created_at timestamptz not null default now()
);
create index on public.reports(course_id);

create table public.notebook_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 200),
  experiment_id text,
  data jsonb not null default '{}',
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  check (pg_column_size(data) < 400000)
);
create index on public.notebook_entries(user_id);

create table public.library_articles (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 2 and 200),
  subject text not null default 'cfq',
  grades text[] not null default '{}',
  topic text not null default '',
  kind text not null default 'articulo' check (kind in ('articulo','recurso','simulacion')),
  body text not null default '' check (char_length(body) <= 60000),
  url text check (url is null or url ~* '^https?://'),
  source text not null check (char_length(source) >= 3),  -- procedencia obligatoria
  published boolean not null default false,
  created_at timestamptz not null default now()
);
create table public.experiment_flags (
  experiment_id text primary key, enabled boolean not null default true, note text not null default ''
);
create table public.audit_log (
  id bigint generated always as identity primary key,
  actor uuid, action text not null, target text, at timestamptz not null default now()
);
create table private.join_attempts (user_id uuid not null, at timestamptz not null default now());
create index on private.join_attempts(user_id, at);
