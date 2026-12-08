// The three catalog screens: subjects (each with how many topics it has), the topics of one subject,
// and the games for one topic. Works with the raw topic modules: a topic is prepared only when played.
import { byId, focusSoon } from "./dom.js";
import { difficultyLabel } from "./labels.js";
import { GAME_NAME, TEXTS } from "../data/texts.js";
import { format } from "../utils/text.js";
import { difficultyOf } from "../topic/validateTopic.js";
import { topicsOfSubject } from "../topic/validateCatalog.js";

const part = (tag, className, text = "") => {
  const el = document.createElement(tag);
  el.className = className;
  el.textContent = text;
  return el;
};

const topicCount = count =>
  count === 0 ? TEXTS.subjectNoTopics : format(count === 1 ? TEXTS.subjectOneTopic : TEXTS.subjectTopics, { count });

/** A wide card: picture, name, description and a detail line, with a play mark. */
function optionCard({ picture, name, pitch, detail, color, onClick }) {
  const button = part("button", "catalog-option");
  button.type = "button";
  button.style.setProperty("--subject", color);
  button.addEventListener("click", onClick);
  const text = part("span", "catalog-option__text");
  text.append(part("span", "catalog-option__name", name), part("span", "catalog-option__pitch", pitch),
    part("span", "catalog-option__detail", detail));
  button.append(picture, text, part("span", "catalog-option__play", TEXTS.play));
  return button;
}

export class CatalogView {
  /**
   * @param {{topics: object[], subjects: object[], games: object[]}} catalog
   * @param {{onSubject, onTopic, onGame, onBack}} handlers
   *   onSubject(subjectId) · onTopic(subjectId, topicId) · onGame(game, topicId) · onBack(screen) from "topics" or "games"
   */
  constructor({ topics, subjects, games }, handlers) {
    Object.assign(this, { topics, subjects, games, handlers });
    byId("subjects-title").textContent = GAME_NAME;
    byId("topics-back").addEventListener("click", () => handlers.onBack("topics"));
    byId("games-back").addEventListener("click", () => handlers.onBack("games"));
  }

  subject(id) {
    return this.subjects.find(s => s.id === id) ?? null;
  }

  topic(subjectId, topicId) {
    return topicsOfSubject(this.topics, subjectId).find(t => t.id === topicId) ?? null;
  }

  renderSubjects() {
    const cards = this.subjects.map(subject => {
      const count = topicsOfSubject(this.topics, subject.id).length;
      const button = part("button", `subject-option${count ? "" : " subject-option--empty"}`);
      button.type = "button";
      button.title = subject.name;
      button.style.setProperty("--subject", subject.color);
      button.addEventListener("click", () => this.handlers.onSubject(subject.id));
      button.append(
        part("span", "subject-option__emoji", subject.emoji),
        part("span", "subject-option__name", subject.shortName ?? subject.name),
        part("span", "subject-option__count", topicCount(count)),
      );
      return button;
    });
    byId("subjects-list").replaceChildren(...cards);
    focusSoon(cards[0]);
  }

  renderTopics(subjectId) {
    const subject = this.subject(subjectId);
    byId("topics-title").textContent = format(TEXTS.topicsTitle, subject);
    const cards = topicsOfSubject(this.topics, subject.id).map(topic => {
      const picture = part("span", "catalog-option__picture");
      if (topic.hero) picture.innerHTML = topic.hero.portrait("happy");
      else picture.textContent = topic.levels[0]?.emoji ?? subject.emoji;
      const difficulties = topic.levels.map((level, index) => difficultyOf(level, index));
      return optionCard({
        picture, name: topic.subject, pitch: topic.pitch, color: subject.color,
        detail: format(TEXTS.topicLevels, {
          count: topic.levels.length,
          from: difficultyLabel(difficulties[0]),
          to: difficultyLabel(difficulties[difficulties.length - 1]),
        }),
        onClick: () => this.handlers.onTopic(subject.id, topic.id),
      });
    });
    byId("topics-list").replaceChildren(...cards);
    byId("topics-empty").hidden = cards.length > 0;
    focusSoon(cards[0] ?? byId("topics-back"));
  }

  renderGames(subjectId, topicId) {
    const subject = this.subject(subjectId);
    const topic = this.topic(subjectId, topicId);
    byId("games-title").textContent = format(TEXTS.gamesTitle, { topic: topic.subject });
    const cards = this.games.map(game => optionCard({
      picture: part("span", "catalog-option__picture", game.emoji),
      name: game.name, pitch: game.pitch, detail: game.players, color: subject.color,
      onClick: () => this.handlers.onGame(game, topic.id),
    }));
    byId("games-list").replaceChildren(...cards);
    focusSoon(cards[0]);
  }
}
