/* Menú de navegación dentro de un juego: el mismo en Trivia Runner y en todas las páginas de games/.
 * Un botón "☰ Menú" abajo al centro abre un panel para cambiar de juego (mismo tema), cambiar de
 * materia, elegir otro tema de la materia o volver al menú principal. Su aspecto está en styles/nav.css.
 * Es un script común (sin import/export) para que el build lo pueda pegar dentro de cada juego;
 * Trivia Runner lo importa desde src/ui/NavView.js.
 *
 *   TRNav.mount(opciones) -> { open(), close(), isOpen() }
 *     menu        dirección de la página del catálogo ("index.html" o "../index.html")
 *     gamesDir    dirección de la carpeta de juegos ("games/" o "")
 *     params      nombres de los parámetros: { subject, topic, play }
 *     here        { gameId, topic: {id, name} | null, subjectId | null }
 *     games       [{ id, name, emoji, runner?, file? }]          (games/index.js)
 *     subjects    [{ id, name, shortName?, emoji, topics: [ids] }] (topics/subjects.js + sus temas)
 *     texts       NAV_TEXTS de src/data/texts.js
 *     onOpen, onClose   para pausar y seguir el juego
 * Mientras el panel está abierto, las teclas y toques no le llegan al juego.
 */
(function () {
  function el(tag, className, text) {
    var e = document.createElement(tag);
    if (className) e.className = className;
    if (text != null) e.textContent = text;
    return e;
  }
  function fill(template, values) {
    return template.replace(/\{(\w+)\}/g, function (m, k) { return values[k] != null ? values[k] : m; });
  }
  function query(pairs) {
    var parts = [];
    for (var i = 0; i < pairs.length; i += 2) if (pairs[i + 1]) parts.push(encodeURIComponent(pairs[i]) + "=" + encodeURIComponent(pairs[i + 1]));
    return parts.length ? "?" + parts.join("&") : "";
  }

  function mount(o) {
    var t = o.texts, p = o.params, here = o.here;
    var topicId = here.topic ? here.topic.id : null;
    var subject = o.subjects.filter(function (s) { return s.id === here.subjectId; })[0] || null;

    function gameHref(g) {
      if (g.runner) return topicId ? o.menu + query([p.play, topicId]) : o.menu;
      return o.gamesDir + g.file + query([p.topic, topicId]);
    }
    function subjectHref(s) {  // con un solo tema, directo a sus juegos
      return o.menu + query([p.subject, s.id, p.topic, s.topics.length === 1 ? s.topics[0] : null]);
    }
    function link(className, href, text) {
      var a = el("a", className, text);
      a.href = href;
      return a;
    }

    var root = el("div", "tr-nav");
    var toggle = el("button", "tr-nav__toggle", t.toggle);
    toggle.type = "button";
    toggle.title = t.toggleTitle;
    toggle.setAttribute("aria-haspopup", "dialog");
    toggle.setAttribute("aria-expanded", "false");

    var backdrop = el("div", "tr-nav__backdrop");
    backdrop.hidden = true;
    var panel = el("div", "tr-nav__panel");
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-modal", "true");
    panel.setAttribute("aria-labelledby", "tr-nav-title");

    var head = el("div", "tr-nav__head");
    var title = el("h2", "tr-nav__title", t.title);
    title.id = "tr-nav-title";
    var close = el("button", "tr-nav__close", "✕");
    close.type = "button";
    close.setAttribute("aria-label", t.close);
    var current = o.games.filter(function (g) { return g.id === here.gameId; })[0];
    var now = el("p", "tr-nav__now", fill(here.topic ? t.playingTopic : t.playing, {
      game: current ? current.emoji + " " + current.name : "",
      topic: here.topic ? here.topic.name : "",
    }));
    head.append(title, close);

    var games = el("div", "tr-nav__games");
    o.games.forEach(function (g) {
      var a = link("tr-nav__game", gameHref(g), "");
      a.dataset.game = g.id;
      a.append(el("span", "tr-nav__emoji", g.emoji), el("span", "tr-nav__name", g.name));
      if (g.id === here.gameId) a.setAttribute("aria-current", "page");
      games.append(a);
    });

    var subjects = el("div", "tr-nav__subjects");
    o.subjects.forEach(function (s) {
      if (!s.topics.length) return;
      var a = link("tr-nav__subject", subjectHref(s), "");
      a.dataset.subject = s.id;
      a.title = s.name;
      a.append(el("span", "tr-nav__emoji", s.emoji), el("span", "tr-nav__name", s.shortName || s.name));
      if (subject && s.id === subject.id) a.setAttribute("aria-current", "true");
      subjects.append(a);
    });

    var actions = el("div", "tr-nav__actions");
    var resume = el("button", "tr-nav__btn tr-nav__btn--primary", t.resume);
    resume.type = "button";
    resume.dataset.nav = "resume";
    if (subject && subject.topics.length > 1) {
      var other = link("tr-nav__btn", o.menu + query([p.subject, subject.id]), fill(t.otherTopic, { subject: subject.shortName || subject.name }));
      other.dataset.nav = "topics";
      actions.append(other);
    }
    var home = link("tr-nav__btn", o.menu, t.home);
    home.dataset.nav = "home";
    actions.append(home, resume);

    panel.append(head, now, el("h3", "tr-nav__label", t.games), games,
      el("h3", "tr-nav__label", t.subjects), subjects, actions);
    backdrop.append(panel);
    root.append(toggle, backdrop);
    document.body.append(root);

    var openNow = false;
    function open() {
      if (openNow) return;
      openNow = true;
      backdrop.hidden = false;
      toggle.setAttribute("aria-expanded", "true");
      if (o.onOpen) o.onOpen();
      resume.focus({ preventScroll: true });
      panel.scrollTop = 0;
    }
    function shut() {
      if (!openNow) return;
      openNow = false;
      backdrop.hidden = true;
      toggle.setAttribute("aria-expanded", "false");
      if (o.onClose) o.onClose();
      toggle.blur();
    }

    toggle.addEventListener("click", function () { openNow ? shut() : open(); });
    close.addEventListener("click", shut);
    resume.addEventListener("click", shut);
    backdrop.addEventListener("click", function (e) { if (e.target === backdrop) shut(); });

    // Los toques y teclas del menú no le llegan al juego…
    ["pointerdown", "pointerup", "mousedown", "mouseup", "touchstart", "touchend", "click", "keydown", "keyup", "wheel"]
      .forEach(function (type) { root.addEventListener(type, function (e) { e.stopPropagation(); }); });
    // …y con el menú abierto, tampoco las de afuera. Esc lo cierra.
    ["keydown", "keyup", "keypress"].forEach(function (type) {
      window.addEventListener(type, function (e) {
        if (!openNow) return;
        if (type === "keydown" && e.key === "Escape") { e.preventDefault(); shut(); }
        if (!root.contains(e.target)) { e.stopImmediatePropagation(); e.preventDefault(); }
        if (type === "keydown" && e.key === "Tab") trapFocus(e);
      }, true);
    });
    // El foco no sale del menú mientras está abierto (aunque el juego quiera llevárselo).
    document.addEventListener("focusin", function (e) { if (openNow && !root.contains(e.target)) resume.focus({ preventScroll: true }); });
    function trapFocus(e) {
      var items = panel.querySelectorAll("a, button");
      var first = items[0], last = items[items.length - 1];
      if (!panel.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
      else if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }

    return { open: open, close: shut, isOpen: function () { return openNow; }, element: root };
  }

  window.TRNav = { mount: mount };
})();
