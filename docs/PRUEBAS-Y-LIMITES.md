# Pruebas, límites y mejoras

Última corrida: 25 de diciembre de 2026.

## Qué se probó

| Conjunto | Resultado | Qué cubre |
|---|---|---|
| Modelos, guías, mesa y permisos (`npm test`) | 390 de 390 | Una ficha completa por cada contenido; que el ayudante de los 93 experimentos encuentre cada respuesta y rechace lo ajeno; resultados contra valores calculados aparte o publicados; que cada paso guiado se pueda cumplir; quién lee y escribe cada dato |
| Navegador (`npm run e2e`) | 56 de 56 | Los 93 experimentos, el ayudante, las fichas de Recursos con su PDF, los caseros, los proyectos y su taller, la mesa, el buscador, los laboratorios 3D con sus misiones y la palanca táctil, el circuito docente–estudiante–corrección, foros, administración, experimentos listos, planificaciones y libreta |
| PostgreSQL 16 (`scripts/probar-postgres.sh`) | Correcto | Migraciones completas, altas y aislamiento básico entre cuentas |

También se revisaron pantallas en computadora y teléfono, y que no haya desplazamiento horizontal desde 360 px.

Se hizo además una pasada de seguridad adversaria contra las reglas de la base: un estudiante no ve ni cambia las notas de la libreta, un docente no entra a aulas ajenas, no se pueden mezclar columnas y notas de cursos distintos, y las planificaciones y los apuntes solo los ve quien los escribió. También se cerró un posible enlace malicioso: los enlaces que se guardan (materiales, biblioteca) solo se abren si empiezan con http:// o https://.

## Qué no se probó

- **Un proyecto real de Supabase.** No se creó ninguno. Los permisos se probaron con el mismo SQL, pero el correo, la recuperación de contraseña y la subida de archivos hay que probarlos al configurarlo.
- **Equipos de Ceibal y celulares físicos.** Se usó Chromium y emulación.
- **Firefox y Safari.**
- **Lectores de pantalla con personas usuarias.** Hay etiquetas, foco visible y alternativas a cada arrastre, pero falta esa evaluación.
- **Los experimentos caseros con materiales reales.** Las guías se escribieron y revisaron, pero nadie las armó todavía: conviene que cada docente las pruebe antes de proponerlas.
- **Las fichas de Recursos y las respuestas del ayudante con docentes y estudiantes.** Son textos propios, revisados con pruebas automáticas de estructura y enlaces, no por especialistas. Los libros de los programas se citan como bibliografía para profundizar: no se consultaron página por página.
- **Los proyectos con un grupo real.** Los tiempos por etapa son una estimación. Las normas y los valores oficiales se consultaron en diciembre de 2026: conviene revisarlos cada año.
- **La impresión del póster en A0.** Se generó el PDF en ese tamaño, pero no se imprimió.
- **Uso simultáneo** de un grupo completo.
- **Revisión pedagógica y científica externa** de la matriz, los textos y los modelos.

## Límites conocidos

- Los modelos simplifican. Cada experimento muestra sus límites; una simulación no reemplaza el trabajo experimental.
- Los laboratorios 3D suman 14 estaciones y se usan en pantalla. No funcionan con visores de realidad virtual.
- La mesa libre solo admite combinaciones validadas; el resto se bloquea a propósito.
- La demostración guarda en un solo navegador: no comunica dos dispositivos.
- Sin conexión funciona el laboratorio 2D ya visitado; las aulas necesitan internet.
- No hay videollamadas, mensajería privada ni notificaciones por correo.
- Las preguntas listas son públicas: están en el código del sitio. Para una prueba con nota conviene cambiarlas.
- Las preguntas listas y las sugerencias del planificador no fueron revisadas por inspección ni por docentes de cada asignatura.
- La autorización de las familias se declara, no se verifica.
- Cualquier persona con un correo puede crear una cuenta docente. Solo accede a sus propias aulas, y la administración puede suspenderla.

## Mejoras sugeridas

1. Prueba piloto con un grupo y ajustes según lo que cueste usar.
2. Revisión de la matriz en sala docente.
3. Completar los experimentos pendientes del catálogo.
4. Más estaciones 3D y, si hay equipos, modo para visores.
5. Importar cuestionarios y copiar aulas de un año a otro.
