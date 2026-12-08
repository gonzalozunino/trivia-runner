/* Puente entre el catálogo de Trivia Runner y los juegos de games/.
 * "npm run dev" y "npm run build" lo agregan a cada juego, junto con window.TRIVIA_TEMAS
 * (las preguntas de todos los temas, ver scripts/gamesData.mjs).
 *   ?tema=<id>  el juego usa solo las preguntas de ese tema, con la materia de su asignatura.
 *   sin tema    el juego usa todas las preguntas (los repasos de 6.º grado de cada asignatura).
 * API para los juegos:
 *   TR.preguntas()   [{ id, materia, dificultad (1-3), pregunta, opciones[4], correcta, explicacion }]
 *   TR.materias(l)   con tema: [la materia del tema] si está en la lista l; sin tema: null
 *   TR.tema          el tema elegido ({ id, nombre, asignatura, preguntas }) o null
 *   TR.menu          el menú del juego (open, close, isOpen), ver games/shared/nav.js
 */
(function () {
  var data = window.TRIVIA_TEMAS || { temas: [], menu: "../index.html" };
  var id = null;
  try { id = new URLSearchParams(window.location.search).get("tema"); } catch (e) { /* sin parámetros */ }
  var tema = data.temas.filter(function (t) { return t.id === id; })[0] || null;

  function todas() {
    var vistas = {}, out = [];
    data.temas.forEach(function (t) {
      if (!t.repaso) return;
      t.preguntas.forEach(function (q) { if (!vistas[q.id]) { vistas[q.id] = true; out.push(q); } });
    });
    return out;
  }

  window.TR = {
    tema: tema,
    materia: tema ? tema.asignatura.name : null,
    preguntas: function () { return (tema ? tema.preguntas : todas()).map(function (q) { return Object.assign({}, q); }); },
    materias: function (lista) {
      if (!tema) return null;
      return lista.indexOf(tema.asignatura.name) >= 0 ? [tema.asignatura.name] : null;
    },
  };

  // Menú del juego (games/shared/nav.js): cambiar de juego, de materia o volver al menú principal.
  // Mientras está abierto, el juego queda congelado (ver congelar()).
  var nav = data.nav;
  var archivo = (window.location.pathname.split("/").pop() || "");
  var juego = nav && nav.games.filter(function (g) { return g.file === archivo; })[0];
  document.addEventListener("DOMContentLoaded", function () {
    if (!nav || !window.TRNav) return;
    window.TR.menu = window.TRNav.mount({
      menu: data.menu, gamesDir: "", params: nav.params, texts: nav.texts, games: nav.games, subjects: nav.subjects,
      here: { gameId: juego ? juego.id : null, topic: tema ? { id: tema.id, name: tema.nombre } : null,
        subjectId: tema ? tema.asignatura.id : null },
      onOpen: congelar.pausar, onClose: congelar.seguir,
    });
  });
})();

/* Pausa cualquier juego sin tocar su código: mientras el menú está abierto, se detienen los cuadros
 * (requestAnimationFrame), el reloj (performance.now), los temporizadores y el sonido (AudioContext).
 * Al cerrar, todo sigue desde donde estaba. Va antes que los scripts del juego para envolverlos. */
var congelar = (function () {
  var w = window, pausado = false, desde = 0, perdido = 0;
  var ahora = performance.now.bind(performance);
  var raf = w.requestAnimationFrame.bind(w);
  var st = w.setTimeout.bind(w), ct = w.clearTimeout.bind(w), si = w.setInterval.bind(w);
  var cuadros = [], esperando = {}, sonidos = [];

  performance.now = function () { return (pausado ? desde : ahora()) - perdido; };
  w.requestAnimationFrame = function (cb) {
    if (!pausado) return raf(function () { cb(performance.now()); });
    cuadros.push(cb);
    return -cuadros.length;
  };
  w.setTimeout = function (fn, ms) {
    var args = [].slice.call(arguments, 2), id;
    id = st(function () {
      if (pausado) esperando[id] = function () { run(fn, args); };
      else run(fn, args);
    }, ms);
    return id;
  };
  w.clearTimeout = function (id) { delete esperando[id]; ct(id); };
  w.setInterval = function (fn, ms) {
    var args = [].slice.call(arguments, 2);
    return si(function () { if (!pausado) run(fn, args); }, ms);
  };
  var caf = w.cancelAnimationFrame.bind(w);
  w.cancelAnimationFrame = function (id) { if (id < 0) cuadros[-id - 1] = null; else caf(id); };
  function run(fn, args) { if (typeof fn === "function") fn.apply(w, args); }
  ["AudioContext", "webkitAudioContext"].forEach(function (name) {
    var Original = w[name];
    if (!Original) return;
    var Envuelto = function () {
      var ctx = new (Function.prototype.bind.apply(Original, [null].concat([].slice.call(arguments))))();
      sonidos.push(ctx);
      return ctx;
    };
    Envuelto.prototype = Original.prototype;
    w[name] = Envuelto;
  });

  return {
    pausar: function () {
      if (pausado) return;
      pausado = true;
      desde = ahora();
      sonidos.forEach(function (c) { if (c.state === "running") { c.__trPausado = true; c.suspend(); } });
    },
    seguir: function () {
      if (!pausado) return;
      pausado = false;
      perdido += ahora() - desde;
      sonidos.forEach(function (c) { if (c.__trPausado) { c.__trPausado = false; c.resume(); } });
      var pendientes = esperando; esperando = {};
      Object.keys(pendientes).forEach(function (id) { pendientes[id](); });
      var cola = cuadros; cuadros = [];
      cola.forEach(function (cb) { if (cb) raf(function () { cb(performance.now()); }); });
    },
  };
})();
