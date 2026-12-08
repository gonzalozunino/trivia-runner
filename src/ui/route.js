// Which screen the page opens on, kept in the address so that links, reloads and the browser's
// back button work (parameter names in ROUTE_PARAMS):
//   nothing = subjects · subject = its topics · subject + topic = that topic's games · play = Trivia Runner
import { ROUTE_PARAMS } from "../data/config.js";

/** @returns {{subject: string|null, topic: string|null, play: string|null}} */
export function readRoute(search = window.location.search) {
  const params = new URLSearchParams(search);
  return { subject: params.get(ROUTE_PARAMS.subject), topic: params.get(ROUTE_PARAMS.topic), play: params.get(ROUTE_PARAMS.play) };
}

/** Loads the page on another screen: go({ play }), go({ subject, topic }), go() for the start… */
export function go(route = {}) {
  window.location.assign(addressOf(route));
}

/** Same as go(), but stays on the page: for moving between the catalog screens. */
export function push(route = {}) {
  window.history.pushState(null, "", addressOf(route));
}

/** Opens one of the games of games/ on a topic. */
export function openGame(file, topicId) {
  const params = new URLSearchParams({ [ROUTE_PARAMS.topic]: topicId });
  window.location.assign(`games/${file}?${params}`);
}

function addressOf(route) {
  const params = new URLSearchParams();
  for (const [key, name] of Object.entries(ROUTE_PARAMS)) if (route[key]) params.set(name, route[key]);
  const query = params.toString();
  return window.location.pathname + (query ? `?${query}` : "");
}
