// The topics this version of the game ships. By default, the whole catalog in topics/index.js:
// the game opens on the subject and game pickers.
// `npm run dev -- --topic=<id>` / `npm run build -- --topic=<id>` replace this module with a
// single topic (see scripts/topicOption.mjs); then the game opens straight on that topic's menu.
export { TOPICS as topics, SUBJECTS as subjects } from "../topics/index.js";
