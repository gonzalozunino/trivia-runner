# Trivia Runner

Juego de saltos y trivia en español para chicos de primaria, al estilo de Geometry Dash. El personaje corre solo: hay que saltar obstáculos, juntar coleccionables y responder las preguntas de los portales **?**.

Cada tema se divide en **niveles independientes** (por ejemplo: Boca, Faringe, Esófago, Estómago…), cada uno con su propia dificultad y con preguntas de su parte del tema. Se eligen desde un selector de niveles que muestra el mejor avance en %.

El juego no depende del tema: cada tema (sistema digestivo, sistema solar…) es una carpeta en `topics/` con su contenido. Para un tema nuevo alcanza con escribir ese archivo.

## Menú: asignatura → tema → juego

La versión completa abre en un menú de tres pantallas:

1. **Asignaturas**: las 12 de 6.º grado (Córdoba), con cuántos temas tiene cada una (`topics/subjects.js`).
2. **Temas** de esa asignatura: los temas de `topics/` con su `area`, más un **Repaso de 6.º grado** por asignatura armado solo con el banco de preguntas (`topics/banco-6to-grado.js`, `topics/repaso.js`).
3. **Juegos**: Trivia Runner y los 8 juegos de `games/` (carrera, plataformas, serpiente, vuelo, tower defense, match-3, pesca y por equipos). Todos usan las preguntas del tema elegido. Ver `games/README.md`.

La dirección guarda la pantalla (`?asignatura=…`, `&tema=…`, `?jugar=…`), así que el botón Atrás del navegador y los enlaces directos funcionan. Desde el menú de Trivia Runner, **🎮 Otros juegos** vuelve a la lista de juegos del tema.

**Mientras juegas**, los 9 juegos tienen el mismo botón **☰ Menú** abajo al centro (también en celular). Abre un panel que pausa el juego y permite:

- **🎮 Cambiar de juego**: cualquiera de los 9, con el mismo tema.
- **📚 Cambiar de materia**: lleva a los temas de esa asignatura (o directo a sus juegos si tiene un solo tema).
- **🔎 Otro tema** de la misma asignatura, **🏠 Menú principal** o **▶ Seguir jugando** (también con `Esc`).

El panel es `games/shared/nav.js` con el estilo de `styles/nav.css`, iguales en Trivia Runner y en las páginas de `games/`.

- Saltar: tocar la pantalla, clic, `Espacio` o `↑` (mantén pulsado para saltar seguido)
- Preguntas: clic o teclas `1`–`4` · `P`/`Esc`: pausa · `M`: silenciar
- Dificultades de los niveles: 🙂 **Fácil**, 😐 **Normal**, 😠 **Difícil**, 😡 **Muy difícil**, 🤯 **Extremo** y 👹 **Demonio**. Cuanto más difícil, más rápido, menos vidas, más preguntas y saltos más complejos:

  | Dificultad | Vidas | Preguntas | Saltos nuevos |
  |---|---|---|---|
  | Fácil | 5 | 3 | pinchos y cajas simples |
  | Normal | 4 | 3 | escaleras, caja + pincho |
  | Difícil | 3 | 3 | puentes, **pads de salto** 🟡 |
  | Muy difícil | 3 | 4 | **techos bajos** (no saltar debajo), muros con pad, pincho sobre caja |
  | Extremo | 2 | 4 | pilares en ritmo, escalera de 3 |
  | Demonio | 2 | 5 | puente largo, muros seguidos, todo junto |
- Personajes: Robi (robot), Mishi (gata), Zip (ovni), Gelo (slime) y, si el tema trae uno, su propio personaje (por ejemplo Bolo en el sistema digestivo)
- Los récords se guardan en el navegador, por separado para cada tema.

## Cómo jugarlo

```sh
npm install                              # una sola vez
npm run build                            # crea dist/index.html con el menú completo y dist/games/ con los otros juegos
npm run build -- --topic=sistema-solar   # solo Trivia Runner con un tema: dist/sistema-solar.html, sin menú
npm run dev                              # para desarrollar: http://localhost:8000 (acepta --topic=… también)
npm test                                 # pruebas
npm run test:e2e                         # pruebas de uso en el navegador (build + Playwright): menú ☰ en los 9 juegos
```

`dist/index.html` se abre con doble clic y funciona sin internet (deja `dist/games/` a su lado). Con `--topic=…` sale un único HTML con **un solo tema**, como antes.

**En línea:** https://gonzalozunino.github.io/trivia-runner/ . Cada merge a la rama principal pasa las pruebas, arma `dist/` y lo publica en GitHub Pages (`.github/workflows/pages.yml`). También se puede publicar a mano desde la pestaña Actions → «Publicar en GitHub Pages» → *Run workflow*.

## Temas incluidos

| Tema | Carpeta | Contenido |
|---|---|---|
| Sistema digestivo | `topics/sistema-digestivo/` | 7 niveles: Boca y Faringe (Fácil), Esófago (Normal), Estómago (Difícil), Intestino delgado (Muy difícil), Intestino grueso (Extremo) y Recorrido completo (Demonio). Personaje y escenarios propios |
| El sistema solar | `topics/sistema-solar/` | Ejemplo chico: 3 niveles, escenarios y personajes genéricos |
| Repaso de 6.º grado (12, uno por asignatura) | `topics/repaso.js` | Se arman solos con `topics/banco-6to-grado.js`: un nivel por dificultad (fáciles, medias, difíciles) |

## Cómo crear un tema nuevo

1. Crea la carpeta `topics/<mi-tema>/` con un archivo `index.js` (copia `topics/sistema-solar/index.js` como punto de partida).
2. Completa el contenido:

```js
export default {
  id: "mi-tema",                      // minúsculas y guiones; igual que la carpeta
  subject: "Nombre del tema",         // se muestra en el menú
  area: "ciencias-naturales",         // la asignatura (un id de topics/subjects.js)
  pitch: "Una frase que invita a jugar.",
  collectHelp: "Qué se junta en el camino.",   // opcional

  levels: [                            // los niveles, del más fácil al más difícil
    {
      id: "nivel-1", name: "Primer nivel", shortName: "Nivel 1", emoji: "🌟",
      difficulty: "facil",             // facil, normal, dificil, muy-dificil, extremo, demonio (si falta: según el orden)
      intro: "Texto que se muestra antes de empezar el nivel.",
      general: true,                   // opcional: este nivel también usa las preguntas generales
      scenery: "forest",               // opcional: forest, ocean, cave, volcano, space
      collectible: { style: "star", names: ["estrella"], colors: ["#ffe066"], hint: "Junta ⭐ estrellas." },  // opcional
      questions: [
        { prompt: "¿Pregunta?", answers: ["Correcta", "Incorrecta", "Incorrecta", "Incorrecta"], explanation: "Dato que se muestra al responder." },
      ],
    },
  ],
  generalQuestions: [ /* preguntas sobre el tema en general, mismo formato (se usan en niveles con general: true) */ ],
};
```

   - La **respuesta correcta va siempre primera**; el juego las mezcla.
   - Cada nivel necesita tantas preguntas como pide su dificultad (3, 4 o 5), sumando las suyas, las de sus conceptos y las generales si tiene `general: true`.
   - Si dos preguntas hablan de lo mismo, dales el mismo `group` para que no salgan en la misma partida.

3. Opcional, para que el juego invente preguntas variadas por su cuenta:
   - `concepts`: lista de conceptos con `id`, `name` (con artículo: "el hígado"), `role` (qué hace o qué lo caracteriza), `level` y, si hace falta, `plural`, `categories`, `outsideSequence`, `similarTo`.
   - `sequence`: ids de conceptos en orden (un recorrido, una secuencia de pasos…) → preguntas de "qué viene después" y "cuál es el orden".
   - `categories`: grupos de conceptos (ej. "planeta gaseoso") → preguntas de "cuál de estos es…".
   - `questionWording`: cómo se redactan esas preguntas en este tema (ver `src/topic/defaults.js`).
4. Opcional: un personaje propio (`hero`), escenarios propios (`sceneries`) y textos del final de un nivel (`finish`, en el tema o en cada nivel). El sistema digestivo es el ejemplo completo.
5. Agrégalo a la lista de `topics/index.js` para que aparezca en el menú (y en los demás juegos).
6. Pruébalo con `npm run dev -- --topic=mi-tema` y `npm test`. Si algo falta o está mal, el juego y las pruebas muestran exactamente qué corregir.

## Estructura

| Carpeta | Qué contiene |
|---|---|
| `topics/` | Los temas: contenido (paradas, preguntas, conceptos) y, si quieren, personaje y escenarios propios; el catálogo (`index.js`), las asignaturas y el banco de 6.º grado |
| `games/` | Los otros juegos del catálogo y el puente que les da las preguntas del tema |
| `index.html` | Estructura: pantalla de juego, HUD y pantallas |
| `styles/` | Estilos: tokens, base y un archivo por pantalla |
| `src/data/` | Configuración del motor: física, dificultad, obstáculos, puntaje, textos, sonidos, música |
| `src/topic/` | Validación del tema y valores por defecto |
| `src/characters/` | Personajes genéricos |
| `src/entities/` | El jugador |
| `src/systems/` | Construcción de niveles, colisiones, efectos, preguntas, avance por nivel y récords |
| `src/game/` | Reglas del juego y máquina de estados |
| `src/render/` | Dibujo en canvas: escenarios genéricos, obstáculos, coleccionables |
| `src/ui/` | Pantallas (DOM) |
| `src/audio/`, `src/input/` | Sonido y controles |
| `src/core/`, `src/utils/` | Bucle del juego y utilidades |
| `tests/` | Pruebas: incluye un tema mínimo de ejemplo y un "solucionador" que comprueba que todos los saltos de cada dificultad se pueden pasar |
| `scripts/` | Servidor de desarrollo y build |

Las reglas de arquitectura del proyecto están en `CLAUDE.md`.
