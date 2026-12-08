// Prepares the catalog games of games/ (used by build.mjs and serve.mjs): adds window.TRIVIA_TEMAS
// (every topic's questions, flattened) and games/shared/bridge.js before </head>.
import { readFile } from "node:fs/promises";
import { TOPICS, SUBJECTS } from "../topics/index.js";
import { flattenTopic } from "../src/topic/flattenTopic.js";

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
  return { menu, temas };
}

const safeJson = value => JSON.stringify(value).replace(/</g, "\\u003c");

/** The game page with its questions and the bridge inlined. */
export async function prepareGame(file, { menu = "../index.html" } = {}) {
  const [html, bridge] = await Promise.all([readFile(file, "utf8"), readFile("games/shared/bridge.js", "utf8")]);
  if (!html.includes("</head>")) throw new Error(`${file}: missing </head>`);
  const scripts = `<script>window.TRIVIA_TEMAS = ${safeJson(gamesData(menu))};</script>\n<script>${bridge.replace(/<\/script/gi, "<\\/script")}</script>\n`;
  return html.replace("</head>", () => scripts + "</head>");
}
