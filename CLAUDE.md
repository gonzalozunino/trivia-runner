# Trivia Runner: project rules

A Spanish trivia + runner game for primary-school kids, in the style of Geometry Dash. The engine works with any topic. The full build opens on a catalog: subject → topic → game, where the games are Trivia Runner and the standalone pages of `games/`, all fed by the chosen topic's questions; `--topic=<id>` builds Trivia Runner with one topic and no catalog. A topic is split into independent, selectable levels; each level has its own difficulty (facil → demonio) and asks about its own part of the topic. Plain HTML/CSS/JS (ES modules), no framework.

## Architecture rules (always follow)

Markup defines structure. Styles define appearance. Logic defines behavior. Data defines content and configuration.

1. **Separate layers.** HTML only in `index.html`; CSS only in `styles/`; behavior in `src/`; engine tuning in `src/data/`; topic content in `topics/`. No inline styles in markup, no colors or copy hardcoded in logic.
2. **The engine knows no topic.** Nothing in `src/` may mention a specific subject (organs, planets…). Topic-specific content, wording, characters and sceneries live in `topics/<id>/`. A new topic must need no engine changes.
3. **Data-driven.** Numbers (physics, speeds, difficulty, scoring, timings), obstacle patterns, texts, sounds and music live in `src/data/`. Change them there, not in gameplay code.
4. **Modules with one job.** The game core (`src/game`, `src/systems`, `src/entities`, `src/topic`) must not touch the DOM, canvas or audio; it reports what happened through events (see the header of `src/game/Game.js`). `src/main.js` wires modules together and holds no rules or drawing.
5. **Dependencies point inward:** `ui`, `render`, `audio`, `input`, `characters` → `game` → `systems`/`entities`/`topic` → `data`/`utils`. Topics may import drawing helpers from `src/characters/face.js` and `src/render/canvasUtils.js` for their own hero and sceneries.
6. **Before changing code:** read the relevant modules, put the change in the right layer, reuse existing systems, avoid new dependencies and duplicated code.
7. **After changing code:** run `npm test` (and `npm run test:e2e` when touching navigation or `games/`), run the game (`npm run dev`, also with `--topic=sistema-solar`), and explain any new module or dependency.

## Folder map

| Folder | Responsibility |
|---|---|
| `topics/<id>/index.js` | A topic: levels (each with difficulty, questions, optional `general`, scenery, collectible, finish), general questions, optional concepts/sequence/categories, wording, hero, sceneries |
| `topics/index.js` | The catalog: every topic (`TOPICS`) and the subjects (`SUBJECTS`, from `subjects.js`); `repaso.js` builds one 6.º grado review topic per subject from `banco-6to-grado.js` |
| `src/activeCatalog.js` | What this build ships: the whole catalog, or one topic with `--topic=<id>` |
| `games/` | The other catalog games: self-contained HTML pages (own markup, style and logic) that get their questions only through `games/shared/bridge.js` (`TR.preguntas()`); `games/index.js` lists every game for the catalog. Layer rules 1-5 apply to the engine, not inside these pages |
| `games/shared/nav.js` + `styles/nav.css` | The in-game "☰ Menú" (change game, subject, topic, main menu), one implementation for all 9 games: Trivia Runner mounts it from `src/ui/NavView.js`, the pages of `games/` get it inlined with the bridge, which also freezes the page while it is open. Its texts are `NAV_TEXTS` in `src/data/texts.js` |
| `src/topic/` | `validateTopic` (Spanish error messages for topic authors), `prepareTopic` (defaults), `defaults.js`, `validateCatalog`, `flattenTopic` (topic questions in the format of `games/`) |
| `index.html` | Markup: stage, HUD and overlay screens |
| `styles/` | Tokens, base, and one stylesheet per screen; `main.css` imports them |
| `src/data/` | Engine config: physics, difficulties (`DIFFICULTY`), layout, scoring, obstacle patterns and per-difficulty pools, texts, sounds, music, visuals, controls |
| `src/characters/` | Generic playable characters and the shared face helper; interface documented in `index.js` |
| `src/entities/` | Player state and movement |
| `src/systems/` | Level building, collisions (incl. jump pads), effects state, question factory/picker/history, level progress, records |
| `src/game/` | `Game` state machine and rules; `states.js` |
| `src/render/` | Canvas drawing: generic sceneries (interface in `scenery.js`), sprites, collectibles, effects, `Renderer` |
| `src/ui/` | DOM views, one per screen (catalog, menu, level select, level intro, quiz, pause, results, records), plus screen manager, stage scaling and `route.js` (which screen the address opens) |
| `src/audio/`, `src/input/`, `src/core/`, `src/utils/` | Audio engine, input → actions, game loop, helpers |
| `tests/` | `node --test` suites; every topic in `topics/` is validated automatically; `fixtures/miniTopic.js` proves the engine works with a bare topic; `solver.js` + `patterns.test.js` prove every pair of patterns is passable at each difficulty's speed; `e2e/navigation.mjs` (`npm run test:e2e`, Playwright on the build) walks the ☰ menu of all 9 games on desktop and phone |
| `scripts/` | Dev server and build (`--topic=<id>`); `gamesData.mjs` inlines the questions and the bridge into the pages of `games/` |

## Commands

- `npm install`: once, installs esbuild (only needed to build)
- `npm run dev [-- --topic=<id>]`: serves the game at http://localhost:8000 (modules don't load from `file://`)
- `npm test`: unit tests
- `npm run test:e2e`: builds and runs the browser tests of the in-game menu (needs Playwright's Chromium: `npx playwright install chromium`)
- `npm run build`: writes `dist/index.html` (catalog + Trivia Runner) and `dist/games/*.html`, all working offline
- `npm run build -- --topic=<id>`: writes `dist/<id>.html`, a single self-contained file with one topic

## Content conventions

- Obstacle patterns: after adding or changing one, `npm test` must still show every pattern pair passable (tests/patterns.test.js). Leave landing room after anything tall.
- Topics: every topic has an `area` (a subject id from `topics/subjects.js`) and is listed in `topics/index.js`; tests fail otherwise.
- Questions: the correct answer is always **first** in `answers`; they are shuffled at play time. Use `group` when two questions cover the same idea so they don't appear in the same game.
- Bank questions (`topics/banco-6to-grado.js`) keep their 6.º grado `curricula_pagina` and cite where the fact was checked in `fuente` and `fuente_url` (tests/banco.test.js).
- Concept names carry their Spanish article ("el hígado", "la Tierra"); generated questions rely on it.
- All player-facing text is in Spanish. The sistema digestivo topic follows the school syllabus: función del sistema digestivo; ingestión y digestión; órganos, glándulas y partes con su función; recorrido del alimento.
