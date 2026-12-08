// Repasos de 6.º grado: un tema por asignatura, armado con el banco de preguntas (banco-6to-grado.js).
// Cada repaso tiene un nivel por dificultad del banco (fáciles, medias, difíciles); si un nivel
// tiene pocas preguntas propias, completa con las demás de la asignatura ("general: true").
import { BANCO } from "./banco-6to-grado.js";
import { SUBJECTS } from "./subjects.js";

const LEVELS = [
  { dificultad: 1, id: "faciles", name: "Preguntas fáciles", shortName: "Fáciles", emoji: "🌱", difficulty: "facil" },
  { dificultad: 2, id: "medias", name: "Preguntas medias", shortName: "Medias", emoji: "🌿", difficulty: "normal" },
  { dificultad: 3, id: "dificiles", name: "Preguntas difíciles", shortName: "Difíciles", emoji: "🌳", difficulty: "dificil" },
];

/** A bank question in topic format: the correct answer goes first. */
const toQuestion = q => ({
  id: q.id,
  dificultad: q.dificultad,
  prompt: q.pregunta,
  answers: [q.opciones[q.correcta], ...q.opciones.filter((_, i) => i !== q.correcta)],
  explanation: q.explicacion,
});

function repaso(subject) {
  const questions = BANCO.filter(q => q.materia === subject.name).map(toQuestion);
  const label = subject.shortName ?? subject.name;
  return {
    id: `repaso-${subject.id}`,
    subject: `Repaso de ${label}`,
    area: subject.id,
    pitch: `Las preguntas de ${subject.name} de 6.º grado, de las más fáciles a las más difíciles.`,
    repaso: true,
    levels: LEVELS.filter(level => questions.some(q => q.dificultad === level.dificultad)).map(level => ({
      id: level.id, name: level.name, shortName: level.shortName, emoji: level.emoji, difficulty: level.difficulty,
      general: true,
      intro: `${level.name} de ${label}. Si te faltan, el nivel suma otras de la asignatura.`,
      questions: questions.filter(q => q.dificultad === level.dificultad),
    })),
    generalQuestions: questions,
  };
}

/** Only subjects that have questions in the bank. */
export const REPASOS = SUBJECTS.filter(s => BANCO.some(q => q.materia === s.name)).map(repaso);
