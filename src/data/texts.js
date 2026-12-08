// Text shown by the engine (static copy lives in index.html). Placeholders look like {name}.
// Topics can override the end-of-level texts and question wording; see src/topic/defaults.js.

export const GAME_NAME = "Trivia Runner";

export const MASCOT_LINES = {
  ask: ["¡Tú puedes!", "Piénsalo bien…", "¡Esta es fácil!", "Mmm… ¿cuál será?", "¡Concéntrate!", "¡Vamos, crack!"],
  correct: ["¡Genial!", "¡Increíble!", "¡Eres un genio!", "¡Correcto!", "¡Bravo!", "¡Toma ya!"],
  wrong: ["¡Uy, casi!", "¡Ay, no!", "¡Ups!", "¡Por poquito!"],
};

/** Name and face of each difficulty (keys match DIFFICULTY in config.js). */
export const DIFFICULTY_LABELS = {
  facil: { label: "Fácil", icon: "🙂" },
  normal: { label: "Normal", icon: "😐" },
  dificil: { label: "Difícil", icon: "😠" },
  "muy-dificil": { label: "Muy difícil", icon: "😡" },
  extremo: { label: "Extremo", icon: "🤯" },
  demonio: { label: "Demonio", icon: "👹" },
};

export const TEXTS = {
  documentTitle: "{subject} · {game}",
  menuLead: "Eres {hero}, {tagline}. {pitch}",
  difficulty: "{icon} {label}",
  helpDifficulties: "Cada nivel tiene su dificultad: {list}. Cuanto más difícil, más rápido, con menos vidas y saltos más complejos.",
  levelHearts: "❤️ x{hearts} · ❓ x{questions}",
  bestProgress: "Mejor avance: {best}%",
  completed: "✅ Completado",
  quizCounter: "Pregunta {number} de {total} · {emoji} {level}",
  streak: "🔥 Racha x{streak}",
  correctTitle: "✅ ¡Correcto!",
  wrongTitle: "❌ La respuesta era:",
  explanationPrefix: "💡 ",
  continue: "Seguir ▶",
  seeResults: "Ver resultado",
  loseTitle: "¡Oh no, te quedaste sin vidas!",
  loseText: "Llegaste al {percent}% de {level}. Respondiste bien {correct} de {asked} preguntas. ¡Inténtalo otra vez!",
  loseTextEarly: "Llegaste al {percent}% de {level}. ¡Inténtalo otra vez!",
  newBest: "🏅 ¡Nuevo récord de avance en este nivel!",
  finalScore: "⭐ {score} puntos",
  score: "⭐ {score}",
  percent: "{percent}%",
  recordsEmpty: "Todavía no hay récords. ¡Sé el primero!",
  recordLevel: "{level} · {percent}%",
  anonymous: "Anónimo",
  muteOn: "🔇",
  muteOff: "🔊",
  topicError: "El tema tiene errores:",
  catalogError: "El catálogo tiene errores:",
  subjectTopics: "{count} temas",
  subjectOneTopic: "1 tema",
  subjectNoTopics: "Muy pronto",
  topicsTitle: "{emoji} {name}",
  topicLevels: "{count} niveles · de {from} a {to}",
  gamesTitle: "🎮 {topic}",
  play: "▶",
};

/** In-game menu (games/shared/nav.js), in Trivia Runner and in every game of games/. */
export const NAV_TEXTS = {
  toggle: "☰ Menú",
  toggleTitle: "Cambiar de juego o de materia",
  title: "Menú",
  close: "Cerrar el menú",
  playing: "Estás jugando {game}.",
  playingTopic: "Estás jugando {game} con {topic}.",
  games: "🎮 Cambiar de juego",
  subjects: "📚 Cambiar de materia",
  otherTopic: "🔎 Otro tema de {subject}",
  home: "🏠 Menú principal",
  resume: "▶ Seguir jugando",
};

export const MEDALS = ["🥇", "🥈", "🥉"];
