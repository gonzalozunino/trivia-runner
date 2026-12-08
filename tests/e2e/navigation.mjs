// Pruebas de uso en el navegador: desde cada uno de los 9 juegos, en computadora y en celular,
// abrir el menú del juego, cambiar de juego, cambiar de materia y volver al menú principal.
// Usa el build (dist/), servido en /trivia-runner/ como en GitHub Pages.
//   npm run test:e2e                  (hace el build y corre las pruebas)
//   node tests/e2e/navigation.mjs --shots=<carpeta>   también guarda capturas del menú abierto
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { chromium, devices } from "playwright";
import { GAMES } from "../../games/index.js";
import { TOPICS } from "../../topics/index.js";

const BASE = "/trivia-runner/";
const TOPIC = "sistema-solar";             // un tema de Ciencias Naturales (que tiene varios temas)
const OTHER_SUBJECT = { id: "matematica", topic: TOPICS.find(t => t.area === "matematica" && t.repaso).id };
const shots = process.argv.find(a => a.startsWith("--shots="))?.slice(8);

// Botones para empezar a jugar en cada juego (si no aparecen, se prueba desde su pantalla inicial).
const START = {
  "trivia-runner": [/Jugar/, /Fácil|Nivel|1/, /Vamos/],
  "chispa-corre": [/A correr/], "lumi-puertas-del-saber": [/Jugar/], "serpentina-sabia": [/A jugar/],
  "vuelo-sabio": [/A volar/], "guardianes-del-arbol": [/defender/], "cascada-del-saber": [/A jugar/],
  "pique-sabio": [], "regata-del-saber": [/Zarpar/],
};
const VIEWPORTS = {
  computadora: { viewport: { width: 1280, height: 720 } },
  "celular vertical": devices["iPhone 13"],
  "celular horizontal": devices["iPhone 13 landscape"],
};

/* ---------- servidor estático de dist/ ---------- */
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css" };
const server = createServer(async (req, res) => {
  const path = new URL(req.url, "http://x").pathname;
  if (!path.startsWith(BASE)) return res.writeHead(404).end();
  const rel = normalize(decodeURIComponent(path.slice(BASE.length))).replace(/^(\.\.[/\\])+/, "");
  const file = join("dist", rel === "." || rel === "" ? "index.html" : rel);
  try {
    const body = await readFile(file);
    res.writeHead(200, { "Content-Type": TYPES[extname(file)] ?? "application/octet-stream" }).end(body);
  } catch { res.writeHead(404).end(); }
});
await new Promise(r => server.listen(0, r));
const origin = `http://localhost:${server.address().port}`;

const gameUrl = (game, topic) => game.runner
  ? `${origin}${BASE}?jugar=${topic}` : `${origin}${BASE}games/${game.file}?tema=${topic}`;

/* ---------- pasos ---------- */
const failures = [];
let passed = 0;
async function check(name, fn) {
  try { await fn(); passed++; }
  catch (error) { failures.push(`${name}\n    ${error.message.split("\n")[0]}`); }
}
function expect(ok, message) { if (!ok) throw new Error(message); }

async function startPlaying(page, game) {
  for (const label of START[game.id]) {
    const button = page.getByRole("button", { name: label }).filter({ visible: true }).first();
    if (await button.count()) await button.click({ timeout: 2000 }).catch(() => {});
    await page.waitForTimeout(250);
  }
}

/** Abre el menú con el botón "☰ Menú": tiene que verse y no estar tapado por el juego. */
async function openMenu(page) {
  const toggle = page.locator(".tr-nav__toggle");
  await toggle.waitFor({ state: "visible", timeout: 5000 });
  const box = await toggle.boundingBox();
  const viewport = page.viewportSize();
  expect(box && box.y + box.height <= viewport.height && box.x >= 0 && box.x + box.width <= viewport.width,
    "el botón ☰ Menú queda fuera de la pantalla");
  const onTop = await page.evaluate(([x, y]) => document.elementFromPoint(x, y)?.closest(".tr-nav__toggle") != null,
    [box.x + box.width / 2, box.y + box.height / 2]);
  expect(onTop, "el botón ☰ Menú está tapado por otro elemento");
  await toggle.click();
  const panel = page.locator(".tr-nav__panel");
  await panel.waitFor({ state: "visible", timeout: 2000 });
  return panel;
}

async function gameMenuState(page) {
  return page.evaluate(() => ({
    game: document.querySelector(".tr-nav__game[aria-current]")?.dataset.game,
    subject: document.querySelector(".tr-nav__subject[aria-current]")?.dataset.subject,
    topic: window.TR?.tema?.id ?? new URLSearchParams(location.search).get("jugar"),
  }));
}

/* ---------- pruebas ---------- */
const browser = await chromium.launch();
for (const [deviceName, options] of Object.entries(VIEWPORTS)) {
  const context = await browser.newContext(options);
  for (const [index, game] of GAMES.entries()) {
    const next = GAMES[(index + 1) % GAMES.length];
    const name = step => `${game.name} (${deviceName}): ${step}`;
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", e => errors.push(e.message));

    await check(name("abrir el menú mientras se juega"), async () => {
      await page.goto(gameUrl(game, TOPIC));
      await startPlaying(page, game);
      const panel = await openMenu(page);
      const state = await gameMenuState(page);
      expect(state.game === game.id, `el menú marca el juego "${state.game}"`);
      expect(state.subject === "ciencias-naturales", `el menú marca la materia "${state.subject}"`);
      const box = await panel.boundingBox();
      expect(box.height <= page.viewportSize().height + 1, "el menú no entra en la pantalla");
      const fit = await panel.evaluate(p => ({ top: p.scrollTop, wide: p.scrollWidth - p.clientWidth,
        title: p.querySelector(".tr-nav__title").getBoundingClientRect().top >= 0 }));
      expect(fit.top === 0 && fit.title, "el menú no se abre mostrando su título");
      expect(fit.wide <= 1, "el menú se sale de costado");
      for (const [role, label] of [["button", /Seguir jugando/], ["link", /Menú principal/], ["link", /Otro tema de Naturales/]]) {
        expect(await panel.getByRole(role, { name: label }).isVisible(), `falta "${label.source}" en el menú`);
      }
      if (shots) await page.screenshot({ path: `${shots}/${deviceName.replace(/ /g, "-")}-${game.id}.png` });
    });

    await check(name("el juego queda en pausa con el menú abierto y sigue al cerrarlo"), async () => {
      if (game.runner) {
        const paused = await page.locator("#pause").isVisible();
        await page.getByRole("button", { name: /Seguir jugando/ }).click();
        expect(paused, "Trivia Runner no se pausó");
        return;
      }
      const t1 = await page.evaluate(() => performance.now());
      await page.waitForTimeout(300);
      const t2 = await page.evaluate(() => performance.now());
      expect(t2 === t1, "el reloj del juego siguió corriendo con el menú abierto");
      await page.getByRole("button", { name: /Seguir jugando/ }).click();
      await page.waitForTimeout(200);
      const t3 = await page.evaluate(() => performance.now());
      expect(t3 > t2, "el juego no siguió al cerrar el menú");
      expect(await page.locator(".tr-nav__panel").isHidden(), "el menú no se cerró");
    });

    await check(name("Esc cierra el menú"), async () => {
      await openMenu(page);
      await page.keyboard.press("Escape");
      expect(await page.locator(".tr-nav__panel").isHidden(), "Esc no cerró el menú");
    });

    await check(name(`cambiar de juego (a ${next.name}, mismo tema)`), async () => {
      await (await openMenu(page)).locator(`.tr-nav__game[data-game="${next.id}"]`).click();
      await page.waitForLoadState("load");
      await page.locator(".tr-nav__toggle").waitFor({ timeout: 5000 });
      const state = await gameMenuState(page);
      expect(state.game === next.id, `se abrió "${state.game}"`);
      expect(state.topic === TOPIC, `se abrió con el tema "${state.topic}"`);
    });

    await check(name("cambiar de materia y volver a este juego"), async () => {
      await page.goto(gameUrl(game, TOPIC));
      await startPlaying(page, game);
      await (await openMenu(page)).locator(`.tr-nav__subject[data-subject="${OTHER_SUBJECT.id}"]`).click();
      await page.locator("#games").waitFor({ state: "visible", timeout: 5000 });
      await page.locator("#games-list .catalog-option", { hasText: game.name }).click();
      await page.waitForLoadState("load");
      await page.locator(".tr-nav__toggle").waitFor({ timeout: 5000 });
      const state = await gameMenuState(page);
      expect(state.game === game.id, `se abrió "${state.game}"`);
      expect(state.topic === OTHER_SUBJECT.topic, `se abrió con el tema "${state.topic}"`);
      expect(state.subject === OTHER_SUBJECT.id, `el menú marca la materia "${state.subject}"`);
    });

    await check(name("otro tema de la misma materia"), async () => {
      await page.goto(gameUrl(game, TOPIC));
      await (await openMenu(page)).getByRole("link", { name: /Otro tema de/ }).click();
      await page.locator("#topics").waitFor({ state: "visible", timeout: 5000 });
      expect(await page.locator("#topics-list .catalog-option").count() > 1, "no aparecen los temas de la materia");
    });

    await check(name("volver al menú principal"), async () => {
      await page.goto(gameUrl(game, TOPIC));
      await startPlaying(page, game);
      await (await openMenu(page)).getByRole("link", { name: /Menú principal/ }).click();
      await page.locator("#subjects").waitFor({ state: "visible", timeout: 5000 });
      expect(await page.locator(".tr-nav__toggle").count() === 0, "el catálogo no debería mostrar el botón ☰ Menú");
    });

    await check(name("sin errores en la página"), async () => {
      expect(errors.length === 0, errors.join(" | "));
    });
    await page.close();
  }
  await context.close();
}
await browser.close();
server.close();

console.log(`${passed} pruebas pasaron, ${failures.length} fallaron.`);
if (failures.length) {
  console.log(`\n✗ ${failures.join("\n✗ ")}`);
  process.exit(1);
}
