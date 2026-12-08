// Bundles the game into a single self-contained HTML file that works when opened directly.
//   npm run build                         -> dist/index.html with the whole catalog (subjects, topics, games)
//                                            and dist/games/*.html, the other games, with every topic's questions
//   npm run build -- --topic=sistema-solar -> dist/sistema-solar.html: Trivia Runner with that topic only
import { build } from "esbuild";
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { topicFromArgs, activeCatalogSource } from "./topicOption.mjs";
import { prepareGame } from "./gamesData.mjs";

const chosenTopic = topicFromArgs();

/** Swaps src/activeCatalog.js for the topic given with --topic. */
const topicPlugin = {
  name: "active-catalog",
  setup(b) {
    if (!chosenTopic) return;
    b.onLoad({ filter: /[\\/]src[\\/]activeCatalog\.js$/ }, () => ({
      contents: activeCatalogSource(chosenTopic), resolveDir: resolve("src"), loader: "js",
    }));
  },
};

const bundle = async (entry, options = {}) => {
  const result = await build({ entryPoints: [entry], bundle: true, minify: true, write: false, ...options });
  return result.outputFiles[0].text;
};

const js = await bundle("src/main.js", { format: "iife", target: "es2022", plugins: [topicPlugin] });
const css = await bundle("styles/main.css");
const outputName = chosenTopic ?? "index";

let html = await readFile("index.html", "utf8");
const inline = (pattern, replacement) => {
  if (!pattern.test(html)) throw new Error(`index.html: could not find ${pattern}`);
  html = html.replace(pattern, () => replacement);
};
inline(/<link rel="stylesheet" href="styles\/main\.css">/, `<style>${css}</style>`);
inline(/<script type="module" src="src\/main\.js"><\/script>/, `<script>${js.replace(/<\/script/gi, "<\\/script")}</script>`);

await mkdir("dist", { recursive: true });
const output = `dist/${outputName}.html`;
await writeFile(output, html);
console.log(`${output} (${(html.length / 1024).toFixed(0)} KB)`);

if (!chosenTopic) {
  await mkdir("dist/games", { recursive: true });
  for (const name of (await readdir("games")).filter(n => n.endsWith(".html"))) {
    const game = await prepareGame(`games/${name}`);
    await writeFile(`dist/games/${name}`, game);
    console.log(`dist/games/${name} (${(game.length / 1024).toFixed(0)} KB)`);
  }
}
