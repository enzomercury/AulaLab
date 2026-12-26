# Puesta en marcha

Sin configurar nada, el sitio funciona en modo demostración. Para usarlo con un grupo hacen falta los pasos 1 a 4. Todo entra en planes gratuitos: ver [COSTOS.md](COSTOS.md).

## 1. Crear la base (Supabase)

1. Creá una cuenta en [supabase.com](https://supabase.com) y un proyecto nuevo.
2. Elegí una **región de la Unión Europea** (la política de privacidad y la autorización dicen Irlanda: corregilas si usás otra): simplifica la transferencia internacional de datos (ver [PRIVACIDAD-NORMATIVA.md](PRIVACIDAD-NORMATIVA.md)).
3. En **SQL Editor**, pegá y ejecutá en orden los archivos de `supabase/migrations/`. **No** ejecutes `supabase/shim`: es solo para pruebas.
4. En **Project Settings → API**, copiá la URL y la clave pública (*anon* o *publishable*). Nunca uses la clave *service_role* en el sitio.

## 2. Publicar el sitio (Cloudflare)

1. En [dash.cloudflare.com](https://dash.cloudflare.com), entrá a **Workers & Pages → Create application → From Git repository** y elegí el repositorio.
2. Completá:
   - Nombre del proyecto: `aulalab` (tiene que coincidir con `name` en `wrangler.jsonc`)
   - Comando de compilación (*Build command*): `npm run build`
   - Comando de publicación (*Deploy command*): `npx wrangler deploy`
   - Rama de producción: `main`
3. Agregá `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` como variables **de compilación** (*Build variables*). Sin ellas, el sitio arranca en modo demostración.
4. Publicá. Si las variables cambian, hay que volver a compilar.

También funciona como proyecto de **Pages**: mismo comando de compilación y carpeta de salida `dist`, sin comando de publicación.

## 3. Correo y direcciones

1. En Supabase, **Authentication → URL Configuration**, poné la dirección del sitio y agregá `https://TU-SITIO/clave` como redirección.
2. Dejá activada la confirmación de correo.
3. Configurá un **SMTP propio** en **Authentication → SMTP**. Es imprescindible: el correo incluido solo escribe a integrantes del proyecto y envía dos mensajes por hora. Pasos con Brevo (plan gratuito de 300 correos por día):
   - Agregá tu dominio y copiá en tu DNS los registros que indica (código, DKIM y DMARC), sin tocar los existentes.
   - Creá un remitente de ese dominio y una clave SMTP. La clave se pega solo en Supabase.
   - Si cambiás de proveedor, actualizá también la [política de privacidad](POLITICA-DE-PRIVACIDAD.md).
4. Traducí las plantillas *Confirm sign up* y *Reset password* en **Authentication → Email Templates**, conservando `{{ .ConfirmationURL }}`.

## 4. Primera administración

1. Registrate en el sitio como docente y confirmá el correo.
2. En **SQL Editor**, ejecutá con tu correo:

```sql
select private.promote_admin('tu-correo@ejemplo.uy');
```

3. Entrá en **Administración**, completá la persona responsable. Las cuentas docentes se habilitan solas al registrarse; desde **Cuentas** podés suspender una, y desde **Registro y responsable**, cerrar el registro docente.
4. El registro de estudiantes queda **cerrado** hasta que confirmes los requisitos de privacidad.

## Antes de usarlo con un grupo

- [ ] Probá el recorrido completo con dos cuentas tuyas: aula, código, entrega con archivo, corrección.
- [ ] Desde la cuenta estudiante, comprobá que no se ven otras aulas.
- [ ] Probá «Olvidé mi contraseña».
- [ ] Probalo en una computadora de Ceibal y en la red del liceo.

## Mantenimiento

- **Pausa:** el plan gratuito suspende el proyecto tras una semana sin actividad. Se reactiva desde el panel.
- **Respaldos:** el plan gratuito no ofrece restauración propia. Hacé una copia periódica con `pg_dump` y guardala cifrada.
- **Cambios de base:** siempre en un archivo de migración nuevo.

## Trabajo local

```bash
npm install
```

```bash
npm run dev
```
