// What the in-game menu (games/shared/nav.js) needs to know about the catalog: the games and,
// for each subject, the ids of its topics. Used by Trivia Runner (ui/NavView.js) and by the
// games of games/ (scripts/gamesData.mjs).
import { topicsOfSubject } from "./validateCatalog.js";

export function navCatalog({ topics, subjects, games }) {
  return {
    games: games.map(({ id, name, emoji, runner, file }) => ({ id, name, emoji, runner, file })),
    subjects: subjects.map(({ id, name, shortName, emoji }) => ({
      id, name, shortName, emoji, topics: topicsOfSubject(topics, id).map(t => t.id),
    })),
  };
}
