# Cómo agregar un experimento

1. Elegí el módulo de `src/lab/exps/` y exportá un objeto `Experimento`. Todo lo exportado entra solo al catálogo.
2. Agregá al menos una prueba del modelo en `tests/modelos.test.ts`, con un valor calculado aparte o publicado.
3. Vinculalo en `src/content/curriculo.ts` (`exps` del núcleo).
4. Corré las comprobaciones:

```bash
npm test
```

```bash
npm run catalogo
```

## Ejemplo mínimo

```tsx
import { Escenario, Pantalla } from '../piezas';
import { distintos, lectura, type Experimento } from '../tipos';
import { N } from './util';

export const ohmSimple: Experimento = {
  id: 'ohm-simple', titulo: 'Corriente en un resistor', area: 'fisica', grados: ['E1'],
  caracter: 'programa', tema: 'Circuitos', pregunta: '¿Qué pasa si duplicás la tensión?',
  conceptos: ['La corriente es **proporcional** a la tensión si R no cambia.'],
  instrumentos: ['multimetro', 'fuente'],
  modelo: 'I = V / R', limites: ['Resistor óhmico a temperatura constante.'], fuentes: ['openstax-fisica'],
  controles: [N('V', 'Tensión', 0, 12, 0.5, 6, 'V'), N('R', 'Resistencia', 10, 100, 10, 50, 'Ω')],
  calc: v => ({ I: v.V / v.R * 1000 }),
  lecturas: [{ k: 'I', l: 'Corriente', u: 'mA', res: 0.1, ruido: 0.3 }],
  grafico: { x: 'V', y: 'I', recta: true },
  Escena: ({ c }) => <Escenario titulo="Circuito"><Pantalla x={270} y={120} valor={lectura(c.I, 0.1)} u="mA" /></Escenario>,
  guia: [{ t: 'Registrá 4 tensiones.', ok: distintos('V', 4) }, { t: '¿Qué representa la pendiente?' }],
  reto: { q: 'Si R se duplica, la corriente…', ops: ['se duplica', 'baja a la mitad'], ok: 1, porque: 'I = V / R.' },
};
```

## Reglas

- `calc` es **pura**: mismos valores, mismo resultado. Sin azar ni estado. El ruido de medición lo pone el motor con `ruido`.
- `limites` es obligatorio: decí qué simplifica el modelo.
- `tiempo` se agrega si el fenómeno evoluciona. Cambiar un control reinicia el reloj; con `continuo: true`, o una lista de controles, no lo reinicia.
- Si algo se arrastra con `Arrastre`, tiene que existir un control equivalente.
- Ningún dato puede depender solo del color.
- Cada paso con `ok` tiene que poder cumplirse: `tests/guias.test.ts` lo comprueba.
- **Química:** solo reacciones de los programas o de fuentes escolares reconocidas. Sin cantidades ni procedimientos trasladables a casa si hay riesgo, y con `seguridad` completa.

## Ayudante

Cada experimento necesita por lo menos tres preguntas propias en `src/content/ayudante/`: `[pregunta, palabras clave, pista, respuesta]`. La pista va vacía si se responde directo. Los pasos, conceptos, límites y lecturas los toma solo del experimento. `tests/ayudante.test.ts` falla si falta alguno o si una pregunta no encuentra su respuesta.

## Versión 3D

Sumá el identificador a una sala en `src/lab3d/ids.ts` (`SALAS`) y su función en `src/lab3d/mas-estaciones.ts` (`NUEVAS`). Recibe variables y resultados: no repitas ninguna fórmula ahí. Agregá su prueba en `e2e/laboratorio3d.spec.ts`.

Las misiones están en `src/lab3d/misiones.ts` y se cumplen por el resultado del modelo. Cada una necesita una solución en `tests/misiones.test.ts`.

## Experimentos caseros

Son fichas en `src/content/caseros.tsx`. Sin fuego, enchufes, alcohol ni productos de limpieza: `tests/caseros.test.ts` lo revisa por palabras, pero la decisión de si es seguro la toma una persona.

## Proyectos

Son fichas en `src/content/proyectos.tsx`. La pregunta tiene que servir en cualquier lugar: los casos concretos van solo en `lugar.ejemplos`, variados. `tests/proyectos.test.ts` revisa enlaces, fuentes, núcleo del programa y que la rúbrica sume 12.

## Fichas de Recursos

Están en `src/content/recursos/`, un archivo por programa. Tiene que haber una ficha por cada contenido de `curriculo.ts`, en el mismo orden. Los dibujos son SVG propios (`dibujos/`) y la bibliografía está en `biblio.ts`: solo se cita un libro en una ficha si figura en ese programa. `tests/recursos.test.tsx` revisa todo eso.

## Preguntas listas

Sumá cinco preguntas del experimento en `src/content/banco/` (`fisica.ts` o `materia.ts`). Sin ellas, `npm test` falla.
