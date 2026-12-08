/* Puente entre el catálogo de Trivia Runner y los juegos de games/.
 * "npm run dev" y "npm run build" lo agregan a cada juego, junto con window.TRIVIA_TEMAS
 * (las preguntas de todos los temas, ver scripts/gamesData.mjs).
 *   ?tema=<id>  el juego usa solo las preguntas de ese tema, con la materia de su asignatura.
 *   sin tema    el juego usa todas las preguntas (los repasos de 6.º grado de cada asignatura).
 * API para los juegos:
 *   TR.preguntas()   [{ id, materia, dificultad (1-3), pregunta, opciones[4], correcta, explicacion }]
 *   TR.materias(l)   con tema: [la materia del tema] si está en la lista l; sin tema: null
 *   TR.tema          el tema elegido ({ id, nombre, asignatura, preguntas }) o null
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

  // Botón para volver a la lista de juegos del tema (o al inicio del catálogo).
  document.addEventListener("DOMContentLoaded", function () {
    var a = document.createElement("a");
    var params = tema ? "?asignatura=" + encodeURIComponent(tema.asignatura.id) + "&tema=" + encodeURIComponent(tema.id) : "";
    a.href = data.menu + params;
    a.textContent = "⌂ " + (tema ? "Juegos de " + tema.nombre : "Trivia Runner");
    a.title = "Volver al menú de Trivia Runner";
    a.className = "tr-volver";
    var css = document.createElement("style");
    css.textContent = ".tr-volver{position:fixed;left:50%;transform:translateX(-50%);bottom:6px;z-index:2147483000;" +
      "font:600 12px/1.2 system-ui,sans-serif;background:rgba(25,22,48,.8);color:#fff;padding:5px 12px;border-radius:999px;" +
      "text-decoration:none;box-shadow:0 2px 8px rgba(0,0,0,.25);white-space:nowrap;max-width:90vw;overflow:hidden;text-overflow:ellipsis}";
    document.head.appendChild(css);
    document.body.appendChild(a);
  });
})();
