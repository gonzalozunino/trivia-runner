// Prepares the catalog games of games/ (used by build.mjs and serve.mjs): adds window.TRIVIA_TEMAS
// (every topic's questions, flattened, and what the in-game menu needs), the in-game menu
// (games/shared/nav.js and styles/nav.css) and games/shared/bridge.js before </head>.
import { readFile } from "node:fs/promises";
import { TOPICS, SUBJECTS } from "../topics/index.js";
import { GAMES } from "../games/index.js";
import { ROUTE_PARAMS } from "../src/data/config.js";
import { NAV_TEXTS } from "../src/data/texts.js";
import { flattenTopic } from "../src/topic/flattenTopic.js";
import { navCatalog } from "../src/topic/navCatalog.js";

/** @param menu address of the catalog page, relative to the game page */
export function gamesData(menu) {
  const temas = TOPICS.map(topic => {
    const subject = SUBJECTS.find(s => s.id === topic.area);
    return {
      id: topic.id, nombre: topic.subject, repaso: Boolean(topic.repaso),
      asignatura: { id: subject.id, name: subject.name },
      preguntas: flattenTopic(topic).map(q => ({ ...q, materia: subject.name })),
    };
  });
  const nav = { params: ROUTE_PARAMS, texts: NAV_TEXTS, ...navCatalog({ topics: TOPICS, subjects: SUBJECTS, games: GAMES }) };
  return { menu, temas, nav };
}

const safeJson = value => JSON.stringify(value).replace(/</g, "\\u003c");

/** The game page with its questions and the bridge inlined. */
export async function prepareGame(file, { menu = "../index.html" } = {}) {
  const [html, nav, navCss, bridge] = await Promise.all([file, "games/shared/nav.js", "styles/nav.css", "games/shared/bridge.js"]
    .map(path => readFile(path, "utf8")));
  if (!html.includes("</head>")) throw new Error(`${file}: missing </head>`);
  const script = code => `<script>${code.replace(/<\/script/gi, "<\\/script")}</script>\n`;
  const scripts = script(`window.TRIVIA_TEMAS = ${safeJson(gamesData(menu))};`) + `<style>${navCss}</style>\n` + script(nav) + script(bridge);
  return html.replace("</head>", () => scripts + "</head>");
}
