/* gabe-lab kit - lab-index.js: the two pages that are not one block's.
 *
 *   LAB.index()   All lines: every block drawn in the lab's mode and skin from its saved picks, with the line to paste back.
 *                 Blocks the owner has not touched say so ("# recommended, untouched", "# ruled, untouched").
 *   LAB.screen()  the whole screen: config.screen's grid, each area drawing its block from the saved picks, or the captured
 *                 screen as it ships (Today). Click an area to open its block.
 * A block whose extractor fails never breaks either page. Needs lab-stage.js. ES5 on purpose: pages open from disk. */
(function () {
  "use strict";
  var W = typeof window !== "undefined" ? window : globalThis;
  var LAB = W.LAB, _ = LAB && LAB._, S = _ && _.stage;
  if (!S || !LAB.topBar || !LAB.chrome) throw new Error("lab-index.js needs lab-stage.js loaded before it");
  var h = LAB.h, find = _.find;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var dn = function (n) { return LAB.densityName(n); };

  /* the pages draw no rail: hidden, so the stage takes the whole width */
  var noRail = function () { var r = $("#bl-rail"); if (r) { r.hidden = true; r.innerHTML = ""; } };
  var modeSeg = function (cfg, mode) {
    return cfg.single ? null : [h("span.bl-dim", "Mode"), LAB.seg("mode", cfg.modes.map(function (m) { return [m.id, m.name, m.about]; }), mode, "data-bl-mode", "Mode")];
  };
  var skinSeg = function (cfg, skin) {
    return cfg.skins.length < 2 ? null : [h("span.bl-dim", "Skin"), LAB.seg("skin", cfg.skins.map(function (s) { return [s.id, s.name, s.about]; }), skin, "data-bl-skin", "Skin")];
  };
  /* the data a block draws from: its first captured state's (null when the capture has none) */
  var firstState = function (def, prefer) {
    if (prefer && find(def.states.map(function (s) { return { id: s.key }; }), prefer) && LAB.doc(prefer)) return prefer;
    var s = def.states.filter(function (x) { return LAB.doc(x.key); })[0];
    return s ? s.key : null;
  };
  var viewIn = function (id, mode, state) {
    var def = LAB.def(id), v = LAB.savedView(id, mode), key = firstState(def, state);
    if (key) v.state = key;
    return { def: def, v: v, key: key, x: key ? S.data(def, v, key) : null };
  };

  /* ---------- All lines ---------- */
  var ALL = "";
  function indexHtml() {
    var cfg = LAB.config(), mode = LAB.labMode(), skin = LAB.labSkin(null), all = [];
    var arts = cfg.blocks.map(function (b) { return b.id; }).concat(Object.keys(LAB.defs()).filter(function (k) { return !find(cfg.blocks, k); })).map(function (id) {
      var def = LAB.def(id), meta = find(cfg.blocks, id);
      if (!def) return h("article.bl-ix", { "data-piece": id }, h("header", h("span", meta ? meta.title : id), h("span.bl-dim", "not loaded")),
        h("p.bl-dim", "No script registered this block: check that " + id + ".js is on this page and calls LAB.block."));
      try {
        var own = LAB.isOwn(id), got = viewIn(id, mode, null), v = got.v, variant = find(def.variants, v.variant) || def.variants[0];
        var text = LAB.textOf(def, v), suffix = own ? "" : "  " + (LAB.ruling(id) ? LAB.str("ruledUntouched") : LAB.str("untouched"));
        all.push(text.split("\n").map(function (l) { return l + suffix; }).join("\n"));
        var w = _.widthOf(def, variant, v.density, v.opts);
        return h("article.bl-ix", { "data-piece": id, class: w > 640 ? "bl-ix-wide" : "" },
          h("header", h("a", { href: id + ".html#" + LAB.hashOf(v) }, def.title), h("span.bl-dim", variant.name + " · " + v.density + " " + dn(v.density) + (own ? " · your pick" : LAB.ruling(id) ? " · ruled" : " · recommended"))),
          h("div.bl-ix-fit", S.fit(_.drawPiece(def, variant, v.density, v, got.x), w)),
          h("code.bl-line", LAB.lineOf(def, v, mode)));
      } catch (e) {
        _.once("index:" + id, "LAB: the All lines page could not draw block " + id + ": " + (e && e.message ? e.message : e));
        return h("article.bl-ix", { "data-piece": id }, h("header", h("span", def.title), h("span.bl-dim", "could not be drawn")), h("p.bl-dim", "This block threw while drawing; the others are unaffected."));
      }
    });
    ALL = all.join("\n");
    return h("div.bl-index",
      h("div.bl-ix-head", h("h2", "Every block's lines"),
        h("p.bl-dim", "Each block page saves its " + (cfg.single ? "line" : "lines — one per layout mode") + " here as you change them (this browser only). Untouched blocks show their recommended lines; the cards draw the mode and skin picked here."),
        h("div.bl-row.bl-ix-skin", modeSeg(cfg, mode), skinSeg(cfg, skin)),
        h("pre.bl-all", { "data-testid": "bl-all-lines" }, ALL), h("button.bl-btn.bl-pri", { type: "button", "data-bl-act": "copy-all" }, LAB.str("copyAll"))),
      h("div.bl-ix-grid", arts));
  }
  LAB.index = function () {
    LAB.chrome(); noRail();
    var draw = function () {
      $("#bl-top").innerHTML = LAB.topBar("index");
      LAB.clearIslands();
      var stage = $("#bl-stage");
      stage.innerHTML = indexHtml().__html;
      LAB.hydrate(stage);
      S.fitAll();
      S.runAfter();
    };
    draw();
    document.addEventListener("click", function (e) {
      if (!e.target.closest) return;
      var cp = e.target.closest('[data-bl-act="copy-all"]'), sk = e.target.closest("[data-bl-skin]"), md = e.target.closest("[data-bl-mode]"), fold = e.target.closest("[data-bl-fold]");
      if (fold) LAB.toggleFold(fold);
      if (cp) LAB.copy(ALL, cp);
      if (sk) { LAB.setLabSkin(sk.getAttribute("data-v")); draw(); }
      if (md) { LAB.setLabMode(md.getAttribute("data-v")); draw(); }
    });
    window.addEventListener("resize", function () { S.fitAll(); });
  };

  /* ---------- Screen ---------- */
  var SCR = { view: "picks", state: null };
  function screenHtml() {
    var cfg = LAB.config(), sc = cfg.screen, mode = LAB.labMode(), skin = LAB.labSkin(null), keys = LAB.stateKeys();
    var width = +sc.width > 0 ? +sc.width : 1280, place = sc.place && typeof sc.place === "object" ? sc.place : {};
    var rows = Array.isArray(sc.areas) ? sc.areas.map(String) : [];
    var names = [];
    rows.forEach(function (r) { r.split(/\s+/).forEach(function (n) { if (n && n !== "." && names.indexOf(n) < 0) names.push(n); }); });
    if (!SCR.state || keys.indexOf(SCR.state) < 0) SCR.state = keys[0] || null;
    var snap = LAB.snap(), shot = snap && snap.states && SCR.state && snap.states[SCR.state] ? snap.states[SCR.state].html : null;
    var today = SCR.view === "today" && shot != null;
    var areas = names.map(function (n) {
      var id = place[n], def = id ? LAB.def(id) : null, style = "grid-area:" + n;
      if (!def) return h("div.bl-screen-area", { style: style, "data-area": n }, h("p.bl-dim", id ? id + " is not loaded" : n + " holds no block"));
      try {
        var got = viewIn(id, mode, SCR.state), variant = find(def.variants, got.v.variant) || def.variants[0];
        return h("div.bl-screen-area", { style: style, role: "link", tabindex: 0, "data-area": n, "data-bl-area": id, title: def.title + " — open its page", "aria-label": def.title + ", open its page" },
          _.drawPiece(def, variant, got.v.density, got.v, got.x));
      } catch (e) {
        _.once("screen:" + id, "LAB: the screen could not draw block " + id + ": " + (e && e.message ? e.message : e));
        return h("div.bl-screen-area", { style: style, "data-area": n }, h("p.bl-dim", def.title + " could not be drawn"));
      }
    });
    return h("div.bl-screen",
      h("div.bl-ix-head", h("h2", LAB.str("screen")),
        h("p.bl-dim", today ? "The captured screen as the app ships it, not your picks." : "Every area draws its block from your saved picks in the " + (cfg.single ? "lab" : find(cfg.modes, mode).name + " layout") + ". Click one to open its page."),
        h("div.bl-row.bl-ix-skin", modeSeg(cfg, mode), skinSeg(cfg, skin),
          h("span.bl-dim", "Show"), LAB.seg("view", [["today", LAB.str("todayWord"), LAB.str("todayCaption")], ["picks", "Your picks"]], SCR.view, "data-bl-sview", "Show"),
          keys.length > 1 ? [h("span.bl-dim", "State"), LAB.seg("state", keys.map(function (k) { return [k, k]; }), SCR.state, "data-bl-sstate", "Captured state")] : null)),
      h("div.bl-fit", { "data-w": width },
        today ? h("div.bl-today-frame", { class: "bl-today-screen", style: "width:" + width + "px;max-height:none" }, LAB.island(shot))
          : h("div.bl-screen-grid", { style: "width:" + width + "px;grid-template-columns:" + (sc.columns || "1fr") + ";grid-template-rows:" + (sc.rows || "auto") + ";grid-template-areas:" + rows.map(function (r) { return '"' + r.replace(/"/g, "") + '"'; }).join(" ") }, areas)));
  }
  LAB.screen = function () {
    LAB.chrome(); noRail();
    var draw = function () {
      $("#bl-top").innerHTML = LAB.topBar("screen");
      LAB.clearIslands();
      var stage = $("#bl-stage");
      if (!LAB.config().screen) { stage.innerHTML = h("p.bl-dim", "LAB_CONFIG has no screen: add one to compose the whole screen.").__html; return; }
      stage.innerHTML = screenHtml().__html;
      LAB.hydrate(stage);
      $$(".bl-screen-area > *", stage).forEach(function (el) { el.setAttribute("inert", ""); });
      S.fitAll();
      S.runAfter();
    };
    draw();
    var open = function (a) { var id = a.getAttribute("data-bl-area"); if (id) location.href = id + ".html"; };
    document.addEventListener("click", function (e) {
      if (!e.target.closest) return;
      var sk = e.target.closest("[data-bl-skin]"), md = e.target.closest("[data-bl-mode]"), sv = e.target.closest("[data-bl-sview]"), ss = e.target.closest("[data-bl-sstate]"), ar = e.target.closest("[data-bl-area]");
      if (sk) { LAB.setLabSkin(sk.getAttribute("data-v")); draw(); }
      else if (md) { LAB.setLabMode(md.getAttribute("data-v")); draw(); }
      else if (sv) { SCR.view = sv.getAttribute("data-v"); draw(); }
      else if (ss) { SCR.state = ss.getAttribute("data-v"); draw(); }
      else if (ar) open(ar);
    });
    document.addEventListener("keydown", function (e) {
      if ((e.key === "Enter" || e.key === " ") && e.target.matches && e.target.matches("[data-bl-area]")) { e.preventDefault(); open(e.target); }
    });
    window.addEventListener("resize", function () { S.fitAll(); });
  };
})();
