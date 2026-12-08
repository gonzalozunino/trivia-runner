// Turns a topic's written questions into the flat list the catalog games use (see games/shared/bridge.js):
// { id, dificultad, pregunta, opciones, correcta, explicacion }. Generated questions (concepts,
// sequence) are left out. Each question appears once, and the correct option moves around so a
// game that does not shuffle options still works.
import { GAME_QUESTION_DIFFICULTY } from "../data/config.js";
import { difficultyOf } from "./validateTopic.js";

export function flattenTopic(topic) {
  const seen = new Set();
  const out = [];
  const add = (question, dificultad, fallbackId) => {
    const id = question.id ?? fallbackId;
    if (seen.has(id)) return;
    seen.add(id);
    const correcta = out.length % question.answers.length;
    const opciones = question.answers.slice(1);
    opciones.splice(correcta, 0, question.answers[0]);
    out.push({ id, dificultad: question.dificultad ?? dificultad, pregunta: question.prompt, opciones, correcta, explicacion: question.explanation });
  };
  topic.levels.forEach((level, index) => {
    const dificultad = GAME_QUESTION_DIFFICULTY[difficultyOf(level, index)];
    (level.questions ?? []).forEach((q, k) => add(q, dificultad, `${topic.id}:${level.id}:${k}`));
  });
  (topic.generalQuestions ?? []).forEach((q, k) => add(q, GAME_QUESTION_DIFFICULTY.general, `${topic.id}:general:${k}`));
  return out;
}
