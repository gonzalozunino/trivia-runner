// The in-game menu while playing Trivia Runner: the same panel as in the games of games/
// (games/shared/nav.js, styles/nav.css) to change game, subject or go back to the catalog.
import "../../games/shared/nav.js";
import { ROUTE_PARAMS } from "../data/config.js";
import { NAV_TEXTS } from "../data/texts.js";
import { navCatalog } from "../topic/navCatalog.js";

export class NavView {
  /**
   * @param {{topic: object, topics: object[], subjects: object[], games: object[]}} catalog
   *   topic: the raw topic module being played
   * @param {{onOpen, onClose}} handlers  pause and resume the game
   */
  constructor({ topic, topics, subjects, games }, { onOpen, onClose }) {
    this.menu = window.TRNav.mount({
      menu: window.location.pathname, gamesDir: "games/", params: ROUTE_PARAMS, texts: NAV_TEXTS,
      ...navCatalog({ topics, subjects, games }),
      here: { gameId: games.find(g => g.runner)?.id, topic: { id: topic.id, name: topic.subject }, subjectId: topic.area },
      onOpen, onClose,
    });
  }

  isOpen() {
    return this.menu.isOpen();
  }
}
