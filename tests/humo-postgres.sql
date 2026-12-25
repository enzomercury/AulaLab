-- Comprobación rápida sobre un PostgreSQL real (no PGlite): migraciones aplicadas, alta de cuentas y permisos básicos.
\set ON_ERROR_STOP 1
insert into auth.users(id,email,raw_user_meta_data) values
 ('00000000-0000-0000-0000-000000000001','admin@prueba.uy','{"display_name":"Admin","requested_role":"teacher","guardian_consent":"true","privacy_version":"1"}');
select private.promote_admin('admin@prueba.uy');
update public.platform_settings set value='true' where key='student_registration_open';
insert into auth.users(id,email,raw_user_meta_data) values
 ('00000000-0000-0000-0000-000000000002','estudiante@prueba.uy','{"display_name":"Estudiante","requested_role":"student","guardian_consent":"true","privacy_version":"1"}'),
 ('00000000-0000-0000-0000-000000000003','docente@prueba.uy','{"display_name":"Docente","requested_role":"teacher","guardian_consent":"true","privacy_version":"1"}');
begin; select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',true); set local role authenticated;
select public.admin_set_teacher('00000000-0000-0000-0000-000000000003','verified'); commit;
begin; select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000003',true); set local role authenticated;
select public.create_course('{"title":"Aula","grade":"8","school_year":2027,"commitment":true}');
do $$ begin assert (select count(*) from public.courses)=1, 'la docente ve su aula'; end $$; commit;
begin; select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000002',true); set local role authenticated;
do $$ begin assert (select count(*) from public.courses)=0, 'quien no integra el aula no la ve'; assert (select count(*) from public.profiles)=1, 'solo ve su perfil'; end $$; commit;
do $$ begin assert (select count(*) from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relkind='r' and not c.relrowsecurity)=0, 'todas las tablas públicas tienen RLS'; end $$;
select 'PostgreSQL real: correcto' as resultado;
