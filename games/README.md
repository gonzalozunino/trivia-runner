# Juegos del catálogo

Además de Trivia Runner, el catálogo trae estos juegos. Cada uno es una página HTML completa (con su propio
estilo y lógica) que **no trae preguntas**: las recibe del tema elegido en el menú.

| Archivo | Juego |
|---|---|
| `chispa-corre.html` | Chispa Corre: carrera sin fin por carriles |
| `lumi-puertas-del-saber.html` | Lumi y las Puertas del Saber: plataformas |
| `serpentina-sabia.html` | Serpentina Sabia: serpiente estilo .io |
| `vuelo-sabio.html` | Vuelo Sabio: vuelo de un toque |
| `guardianes-del-arbol.html` | Guardianes del Árbol Sabio: tower defense |
| `cascada-del-saber.html` | Cascada del Saber: match-3 |
| `pique-sabio.html` | Pique Sabio: pesca y clicker |
| `regata-del-saber.html` | Regata del Saber: por equipos, para la clase |

## Cómo reciben las preguntas

`npm run dev` y `npm run build` agregan a cada página, antes de `</head>`:

1. `window.TRIVIA_TEMAS`: las preguntas escritas de todos los temas de `topics/index.js`, pasadas a un formato
   plano (`src/topic/flattenTopic.js`, armado en `scripts/gamesData.mjs`).
2. `shared/bridge.js`, que lee `?tema=<id>` de la dirección y le da al juego:
   - `TR.preguntas()`: las preguntas del tema (`{ id, materia, dificultad, pregunta, opciones, correcta, explicacion }`);
     sin tema, todas las de los repasos de 6.º grado.
   - `TR.materias(lista)`: la materia (asignatura) del tema, para dejarla elegida en el menú del juego.
   - el botón **☰ Menú** (`shared/nav.js`, estilo en `styles/nav.css`): cambiar de juego, de materia o de tema, o volver
     al menú principal. Mientras está abierto, el juego queda en pausa: el puente detiene sus cuadros, su reloj, sus
     temporizadores y su sonido sin tocar el código del juego.

Por eso los juegos se abren desde el menú (o con `npm run dev`), no con doble clic sobre `games/`.
El build deja todo listo para abrir sin internet en `dist/index.html` y `dist/games/`.

## Agregar un juego

1. Pon la página en `games/<id>.html` y toma las preguntas con `TR.preguntas()` (y, si filtra por materia, `TR.materias(…)`).
2. Agrégalo a `games/index.js`. `npm test` comprueba que exista y que no traiga preguntas propias, y `npm run test:e2e`
   que su menú ☰ se vea y funcione en computadora y celular.
