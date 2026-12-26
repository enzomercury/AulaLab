# Arquitectura

| Parte | Tecnología |
|---|---|
| Interfaz | React, TypeScript, Vite; instalable como PWA |
| Escenas | SVG propio, Canvas para partículas, Three.js para el laboratorio 3D |
| Datos, cuentas y archivos | Supabase (PostgreSQL, Auth, Storage) |
| Alojamiento | Cloudflare (Workers con archivos estáticos, o Pages) |
| Demostración | PostgreSQL en el navegador (PGlite) con las mismas migraciones |

## Decisiones

**Los permisos viven en la base.** Cada tabla tiene seguridad por filas (RLS) y el almacenamiento privado usa las mismas funciones. La interfaz oculta botones por comodidad, nunca como protección. Todo está en `supabase/migrations/`.

**El acceso de visita no usa sesión.** `guest_course(código)` devuelve solo lo publicado, sin personas. Los archivos se abren enviando el código en el encabezado `x-aulalab-codigo`, que comprueba la regla `aulas_visita` del almacenamiento.

**Las operaciones delicadas son funciones del servidor.** Crear un aula, unirse con código, entregar, corregir, suspender docentes y eliminar cuentas pasan por funciones SQL. Las claves de los cuestionarios están en una tabla que el estudiante no puede leer.

**La libreta guarda solo lo que se escribe a mano.** Las entregas se leen en el momento y `src/lib/libreta.ts` las lleva a la escala de 1 a 10. Quien no tiene cuenta se registra en `gradebook_guests` con un nombre de pila. Las planificaciones (`plans`) y los apuntes (`teacher_notes`) solo los lee quien los escribió.

**Las actividades listas salen de un banco.** `src/content/banco` tiene cinco preguntas por experimento; una prueba comprueba que estén todos.

**Un experimento es un dato.** Cada uno declara controles, modelo (`calc`, función pura), lecturas, escena, guía, límites y fuentes. `SimShell` resuelve el resto. Ver [AGREGAR-EXPERIMENTOS.md](AGREGAR-EXPERIMENTOS.md).

**El 3D no tiene física propia.** `src/lab3d` dibuja lo que devuelve el mismo `calc`. Se carga solo al entrar en la sala (unos 150 kB comprimidos) y el resto del sitio no lo necesita.

**La mesa libre tiene un catálogo cerrado.** `src/lab/mesa.ts` define qué reactivos existen y qué pares están validados. Lo demás se bloquea con una explicación.

## Carpetas

| Carpeta | Contenido |
|---|---|
| `src/lab` | Motor, piezas, mesa y experimentos |
| `src/lab3d` | Sala y estaciones 3D |
| `src/content` | Currículo, conceptos, sustancias, elementos, instrumentos, fuentes |
| `src/pages` | Pantallas |
| `src/lib` | Datos, sesión y demostración |
| `supabase` | Migraciones; `shim` imita lo mínimo de Supabase para pruebas |
| `tests`, `e2e` | Pruebas de modelos, permisos y navegador |

## Varios centros y docentes

El modelo ya lo admite: un aula puede tener varias personas docentes y cada una ve solo sus aulas. No existe todavía un rol de dirección por centro.
