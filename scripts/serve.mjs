// Tiny static server for development (ES modules do not load from file://).
//   npm run dev                          -> every topic, with the subject and game pickers
//   npm run dev -- --topic=sistema-solar -> that topic only, without editing files
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { topicFromArgs, activeCatalogSource } from "./topicOption.mjs";
import { prepareGame } from "./gamesData.mjs";

const PORT = Number(process.env.PORT) || 8000;
const ROOT = process.cwd();
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".json": "application/json" };
const chosenTopic = topicFromArgs();

createServer(async (req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^(\.\.[/\\])+/, "");
  const file = join(ROOT, path.endsWith("/") ? path + "index.html" : path);
  try {
    const isGame = /^[/\\]games[/\\][^/\\]+\.html$/.test(path);
    const body = chosenTopic && path === "/src/activeCatalog.js" ? activeCatalogSource(chosenTopic)
      : isGame ? await prepareGame(file)  // with the questions of every topic (as of server start)
      : await readFile(file);
    res.writeHead(200, { "Content-Type": TYPES[extname(file)] ?? "application/octet-stream", "Cache-Control": "no-store" });
    res.end(body);
  } catch {
    res.writeHead(404).end("Not found");
  }
}).listen(PORT, () => console.log(`Trivia Runner${chosenTopic ? ` (${chosenTopic})` : ""}: http://localhost:${PORT}`));
