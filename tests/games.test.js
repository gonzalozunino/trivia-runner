import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { GAMES } from "../games/index.js";
import { TOPICS } from "../topics/index.js";
import { BANCO } from "../topics/banco-6to-grado.js";
import { flattenTopic } from "../src/topic/flattenTopic.js";
import { gamesData, prepareGame } from "../scripts/gamesData.mjs";

test("every game of the catalog exists and takes its questions from the bridge", () => {
  assert.equal(GAMES.filter(g => g.runner).length, 1, "Trivia Runner is one of the games");
  for (const game of GAMES.filter(g => !g.runner)) {
    const file = `games/${game.file}`;
    assert.ok(existsSync(file), `${file} is missing`);
    const html = readFileSync(file, "utf8");
    assert.match(html, /TR\.preguntas\(\)/, `${file} should use TR.preguntas()`);
    assert.doesNotMatch(html, /"6g-\d+"/, `${file} should not embed the question bank`);
  }
});

test("flattened questions keep the correct answer and are not repeated", () => {
  for (const topic of TOPICS) {
    const flat = flattenTopic(topic);
    assert.equal(new Set(flat.map(q => q.id)).size, flat.length, topic.id);
    const written = [...topic.levels.flatMap(l => l.questions ?? []), ...(topic.generalQuestions ?? [])];
    for (const q of flat) {
      const source = written.find(w => w.prompt === q.pregunta);
      assert.equal(q.opciones[q.correcta], source.answers[0], q.pregunta);
      assert.equal(q.opciones.length, 4);
      assert.ok([1, 2, 3].includes(q.dificultad), `${q.id}: dificultad ${q.dificultad}`);
    }
  }
});

test("every topic gives the games enough questions, with its subject as materia", () => {
  for (const tema of gamesData("../index.html").temas) {
    assert.ok(tema.preguntas.length >= 6, `${tema.id}: ${tema.preguntas.length} preguntas`);
    assert.ok(tema.preguntas.every(q => q.materia === tema.asignatura.name), tema.id);
  }
});

test("the 6.º grado review topics use the whole bank", () => {
  const ids = new Set(TOPICS.filter(t => t.repaso).flatMap(t => flattenTopic(t).map(q => q.id)));
  assert.deepEqual(BANCO.filter(q => !ids.has(q.id)).map(q => q.id), []);
});

test("prepareGame inlines the questions and the bridge", async () => {
  const html = await prepareGame("games/vuelo-sabio.html");
  assert.match(html, /window\.TRIVIA_TEMAS = \{/);
  assert.match(html, /window\.TR = \{/);
  assert.ok(html.indexOf("window.TR = {") < html.indexOf("</head>"));
  assert.match(html, /window\.TRNav = \{/, "the in-game menu");
  assert.match(html, /\.tr-nav__toggle/, "the in-game menu's style");
});
