/* The console's pieces, any of them side by side, and the room each takes. The operator, 2026-10-23: "in the shape section, we can
 * have more than one shape open so I can put it side by side (like they should be displayed later on in the Gabe universe)"; then, of
 * g-console-25: "a mini map on the left side using 15% of the space, a middle section using 60% or 50%, between portrait and command
 * ... portrait 25% and command 15% ... We like to be able to adjust those widths, but ... the middle section is lower than the others,
 * so i need height controls too".
 * The console is the bar at the bottom of a screen. The screen's width (con-w) and the bar's height (con-h) give the room; each piece
 * takes a share of the screen's width (w-<piece>: its slot, its frame 4px in from each side) and a share of the bar's height
 * (h-<piece>), sitting on the bar's bottom edge or hanging from its top (con-align). A piece keeps its share whatever else shows, so
 * the bar is as wide as the slots of the pieces that show: at 100% the screen. The operator, 2026-10-25: "an option that hides the
 * minimap, or whatever other piece that I choose, but leaves the other pieces in the current layout ... so that it doesn't shift
 * them": con-off keeps a piece turned off as its empty slot, the bar as wide as the four. The widths go by 1% ("I would like to
 * fine-tune this"), the slider's ticks every 5% (lib/opt-slider.js). The operator, 2026-10-26: "a mode ... to see this in place on the
 * full width of the screen ... hide the sidebars ... at least in the bottom section": con-dock docks the console in Focus across the
 * window's bottom edge, the rail, the use case and the stage ending above it.
 * The kit's Shape tab picks one variant and draws no option (card: "shape" is drawn nowhere by the kit). Under the shapes this draws
 * a row per piece, in the console's order: its toggle, then its width and its height, the kit's own option rows (lib/opt-slider.js
 * makes them sliders); then the bar's total and the screen's three. A toggle is the piece's pin, the one the Fields tab sets: the
 * kit's click pins it, the line keeps it, the last piece shown stays. A piece that is off takes its other options out of the rail.
 * The operator, 2026-10-24: "highlight a whole section, like the middle section, the portrait section, or the Command section ...
 * Instead of highlighting specific sections inside". So each option the console shows names the pieces it tunes (own() below): the
 * pointer anywhere in a piece lights every control of it, and a control lights its pieces whole. Then: "an option that allows me to
 * see the elements as they are actually going to look in the output ... with the actual width", and "where the configured screen
 * will end and cap it there": Actual size (con-view) draws the console in its screen at 1:1 in Focus, docked at the bottom of a
 * screen con-w wide and con-sh high, what passes the screen's edge cut there, the stage scrolling the screen to its edges.
 * Browser file: ES5; the options and the room are read in node too (the kit's loader reads the block's options). */
(function () {
  var PIECES = [
    ["minimap", "globe", "The world at the console's left, the camera on this endpoint."],
    ["middle", "fnxmband", "The endpoint's elements by kind: its tabs, roles and cards in bands by stage. A function's card pressed opens its portrait."],
    ["portrait", "panel-right", "The picked function's portrait, in the view the command or its tabs pick."],
    ["command", "cmdgrid", "The six views and the eight parts, then a view's sections: the half you act with."]];
  var IDS = PIECES.map(function (p) { return p[0]; }), GAP = 8;
  /* a piece's share of the screen's width: [least, most, as it opens] (his: minimap 15, middle 50 or 60, portrait 25, command 15; the
     middle opens at 45 so the four make the screen) */
  var SHARE = { minimap: [5, 30, 15], middle: [20, 70, 45], portrait: [10, 40, 25], command: [5, 30, 15] };
  var NAME = { minimap: "the minimap", middle: "the middle", portrait: "the portrait", command: "the command" };
  function num(v, d) { var n = +v; return isFinite(n) && n > 0 ? n : d; }
  /* the room, for o (an option's id -> its value) and the pieces that show: the screen W, the bar's height H, each piece's frame (w, h)
     and the bar's width (total, pct of the screen) */
  function geo(o, shown) {
    var W = num(o("con-w"), 1920), H = num(o("con-h"), 560), g = { W: W, H: H, top: o("con-align") === "top", hold: o("con-off") === "hold", w: {}, h: {}, pct: 0, total: 0 };
    IDS.forEach(function (p) {
      var s = num(o("w-" + p), SHARE[p][2]), slot = Math.round(W * s / 100);
      g.w[p] = slot - GAP; g.h[p] = Math.round(H * num(o("h-" + p), 100) / 100);
      if (shown[p] || g.hold) { g.pct += s; g.total += slot; }   /* a piece off that keeps its place keeps its slot in the bar */
    });
    return g;
  }
  /* the variant's width at density d, as the kit's matrix and Focus read it: the bar's, with the pieces the view shows */
  function width(d, opts) {
    var V = typeof LAB !== "undefined" && LAB.view ? LAB.view() : null, shown = {};
    IDS.forEach(function (p) {
      shown[p] = true;
      if (V && LAB.fieldState) { V.variant = "console"; V.density = d; shown[p] = LAB.fieldState("function", V, p) !== "hide"; }
    });
    return geo(function (k) { return (opts || {})[k]; }, shown).total || 200;
  }
  function options(vals, steps) {
    LAB.icons({ "fnx-w": '<path d="m18 8 4 4-4 4"/><path d="M2 12h20"/><path d="m6 8-4 4 4 4"/>', "fnx-h": '<path d="M12 2v20"/><path d="m8 18 4 4 4-4"/><path d="m8 6 4-4 4 4"/>',
      "fnx-sh": '<rect x="3" y="3" width="18" height="14" rx="2"/><path d="M12 6v8"/><path d="m10 8 2-2 2 2"/><path d="m10 12 2 2 2-2"/><path d="M8 21h8"/>' });
    var only = ["console"], card = "shape";
    var wide = IDS.map(function (p) {
      var s = SHARE[p];
      return { id: "w-" + p, name: NAME[p] + "'s width", icon: "fnx-w", on: [p], card: card, def: String(s[2]), only: only, slide: { unit: "%" }, values: steps(s[0], s[1], 1, "%"),
        about: "How much of the screen's width " + NAME[p] + " takes, its frame 4px in from each side. It keeps it whatever else shows; the bar is as wide as the pieces that show." };
    });
    var tall = IDS.map(function (p) {
      return { id: "h-" + p, name: NAME[p] + "'s height", icon: "fnx-h", on: [p], card: card, def: "100", only: only, slide: { unit: "%" }, values: steps(40, 100, 5, "%"),
        about: "How much of the bar's height " + NAME[p] + " takes: 100 the whole bar, lower to sit shorter than the others. What does not fit scrolls inside." };
    });
    var BAR = function (y) { return '<rect x="3" y="' + y[0] + '" width="5" height="' + y[1] + '" rx="1"/><rect x="10" y="' + y[2] + '" width="5" height="' + y[3] + '" rx="1"/><rect x="17" y="' + y[4] + '" width="4" height="' + y[5] + '" rx="1"/>'; };
    return [
      { id: "con-w", name: "the screen's width", icon: "monitor", card: card, def: "1920", only: only, slide: { unit: "px" }, values: steps(1280, 2560, 160, "px"),
        about: "The width of the screen the console spans, as the Gabe Universe draws it at the bottom: each piece's share is of this. Focus and the matrix scale the bar to fit the stage." },
      { id: "con-h", name: "the console's height", icon: "arrow-up-down", card: card, def: "560", only: only, slide: { unit: "px" }, values: steps(320, 800, 40, "px"),
        about: "The bar's height: each piece's height is a share of it. 560 is the endpoint lab's." },
      { id: "con-align", name: "where the pieces sit", icon: "panel-bottom", card: card, def: "bottom", only: only,
        about: "A piece shorter than the bar sits on its bottom edge, as a bar docked at the bottom of the screen, or hangs from its top.",
        values: vals([["bottom", "on the bottom", "Bottoms level: a shorter piece sits lower, its top under the others'.", BAR([4, 16, 10, 10, 7, 13]) + '<path d="M2 21.5h20"/>'],
          ["top", "from the top", "Tops level: a shorter piece ends higher.", BAR([4, 16, 4, 10, 4, 13]) + '<path d="M2 2.5h20"/>']]) },
      { id: "con-off", name: "a piece turned off", icon: "eye-off", card: card, def: "close", only: only,
        about: "What a piece you turn off leaves. Close up: the pieces after it move left into its room, and the bar is as wide as the pieces that show. Keep its place: its slot stays empty, every other piece where it was, the bar as wide as the four.",
        values: vals([["close", "close up", "The pieces after it move left into its room.", '<rect x="3" y="6" width="5" height="12" rx="1"/><rect x="10" y="6" width="5" height="12" rx="1"/><path d="M22 12h-4"/><path d="m20 10-2 2 2 2"/>'],
          ["hold", "keep its place", "Its slot stays empty; the others stay where they were.", '<rect x="3" y="6" width="5" height="12" rx="1"/><rect x="10" y="6" width="5" height="12" rx="1" stroke-dasharray="2 2"/><rect x="17" y="6" width="4" height="12" rx="1"/>']]) },
      { id: "con-dock", name: "where Focus draws the console", icon: "app-window", card: card, def: "stage", noLine: true, only: only,
        about: "In the stage: between the rail and the use case, as every block. Across the window: in Focus, the console docked at the window's bottom edge, the window's full width, the rail, the use case and the stage ending above it, so you tune while you see it in place. Fit scales it to the window's width; Actual size draws it at 1:1, a bar wider than the window scrolling sideways. Kept out of the lines: how you look at it, not a decision.",
        values: vals([["stage", "in the stage", "Between the rail and the use case.", '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M8 4v16"/><path d="M16 4v16"/><rect x="10" y="14" width="4" height="3" rx=".5"/>'],
          ["bottom", "across the window", "Docked at the window's bottom edge, the window's full width; the rail and the use case end above it.", '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M8 4v9"/><path d="M16 4v9"/><path d="M2 13h20"/>']]) },
      { id: "con-view", name: "how Focus draws the console", icon: "scan", card: card, def: "fit", noLine: true, only: only,
        about: "Fit: the console scaled to the stage, to see it whole. Actual size: in Focus, the console in its screen at 1:1, as wide as the screen and as tall, docked at its bottom; what passes the screen's edge is cut there, and the stage scrolls the screen to its edges. Kept out of the lines: how you look at it, not a decision.",
        values: vals([["fit", "fit", "Scaled to the stage, whole.", "@scan"],
          ["actual", "actual size", "In its screen at 1:1, cut at the screen's edge; scroll to see it all.", '<text x="12" y="16.5" text-anchor="middle" font-size="12" font-weight="700" stroke="none" fill="currentColor">1:1</text>']]) },
      { id: "con-sh", name: "the screen's height", icon: "fnx-sh", card: card, def: "1080", only: only, slide: { unit: "px" }, values: steps(720, 1440, 60, "px"),
        about: "The height of the screen the console sits at the bottom of: where Actual size ends the screen. The console's height is a share of it." }
    ].concat(wide, tall);
  }
  /* the pieces an option tunes, from what it names: a piece itself, a field or an element of the cards (the middle's, in the console)
     or of the portrait; the minimap's own by its name. Each option the console shows gets them after what it names (the Elements
     band stays the first id's), so a piece under the pointer lights all of its controls and a control lights its pieces whole */
  function ownersOf(o, B) {
    var all = (B.fields || []).concat(B.elements || []), s = [];
    var add = function (p) { if (s.indexOf(p) < 0) s.push(p); };
    (o.on || []).forEach(function (id) {
      if (IDS.indexOf(id) >= 0) return add(id);
      var e = all.filter(function (x) { return x.id === id; })[0], g = e && e.group || "";
      if (g === "Card") add("middle"); else if (/^Portrait/.test(g)) add("portrait");
    });
    if (/^mm-/.test(o.id)) add("minimap");
    return s;
  }
  function own(B) {
    (B.options || []).forEach(function (o) {
      if (!o.on || (o.only && o.only.indexOf("console") < 0)) return;
      ownersOf(o, B).forEach(function (p) { if (o.on.indexOf(p) < 0) o.on = o.on.concat([p]); });
    });
  }
  window.FNX_PIECES = { ids: IDS, geo: geo, width: width, options: options, own: own };
  if (typeof document === "undefined" || !window.LAB || !LAB.after) return;

  var h = LAB.h;
  /* the pieces an option tunes (own() named them); none, and it tunes the whole block */
  function owners(o) { var on = o.on || []; return IDS.filter(function (p) { return on.indexOf(p) >= 0; }); }
  /* Actual size, in Focus: the console in its screen at 1:1 (function.css .fnx-screen: the kit's zoom undone, the stage's box a
     scroller that stops at the screen's edges), the screen's corner saying its size and what it cuts */
  function frame(o, g, node) {
    var V = LAB.view ? LAB.view() : null, SH;
    if (!V || V.view !== "focus" || o("con-view") !== "actual" || o("con-dock") === "bottom") return node;   /* docked: the window is the screen */
    SH = num(o("con-sh"), 1080);
    return h("div.fnx-screen", { style: "width:" + g.W + "px;height:" + SH + "px", "data-fnx-screen": g.W + "x" + SH },
      h("p.fnx-scrcap", LAB.svg("monitor", 14), h("span", "The screen, " + g.W + " × " + SH + " at 1:1: the console " + g.H + " high at its bottom" +
        (g.total > g.W ? ", " + (g.total - g.W) + "px of it past the screen's right edge, cut there" : ""))), h("div.fnx-clip", node));
  }
  FNX_PIECES.frame = frame;
  function hide(n, off) { if (off) n.setAttribute("data-fnx-off", ""); else n.removeAttribute("data-fnx-off"); }
  function draw() {
    var st = LAB._st, def = st && st.def, V = LAB.view(), rail = document.getElementById("bl-rail"), R = LAB._ && LAB._.rail;
    if (!def || def.id !== "function" || !V || !rail || V.variant !== "console") return;
    var vars = rail.querySelector('[data-bl-rrow="variant"]');
    if (!vars || rail.querySelector('[data-bl-rrow="pieces"]')) return;
    var on = {}, n = 0, g, row = function (id) {
      var o = (def.options || []).filter(function (x) { return x.id === id; })[0];
      return o && R && R.optRow ? R.optRow(def, V, o) : null;
    };
    IDS.forEach(function (p) { on[p] = LAB.fieldState("function", V, p) !== "hide"; if (on[p]) n++; });
    g = geo(function (k) { return V.opts[k]; }, on);
    var head = h("div.fnx-phead",
      h("span.bl-kv-i", { role: "img", "aria-label": "the console's pieces", "data-tip": "the console's pieces",
        "data-tip-b": "Any of the four side by side, left to right as the console lays them: press one to show it, again to hide it. The last one shown stays. The same switch as the piece's row in Fields." }, LAB.svg("columns-3", 15)),
      h("span.fnx-ph", { "data-tip": "width", "data-tip-b": "Each piece's share of the screen's width (the screen below). A piece keeps it whatever else shows." }, LAB.svg("fnx-w", 13), h("span", "width")),
      h("span.fnx-ph", { "data-tip": "height", "data-tip-b": "Each piece's share of the console's height (below). A shorter piece sits on the bar's bottom edge, or hangs from its top." }, LAB.svg("fnx-h", 13), h("span", "height")));
    var rows = PIECES.map(function (p) {
      var f = (def.fields || []).filter(function (x) { return x.id === p[0]; })[0] || { label: p[0] }, up = on[p[0]], last = up && n === 1;
      return h("div.fnx-prow", { class: up ? null : "fnx-poff" },
        h("button.fnx-ptog", { type: "button", class: up ? "on" : "", "aria-pressed": up ? "true" : "false", disabled: last,
          "data-bl-field": p[0], "data-v": up ? "hide" : "auto", "data-bl-row": p[0], "aria-label": f.label + (up ? ", shown" : ", hidden"),
          "data-tip": f.label + (up ? " · shown" : " · hidden"), "data-tip-b": p[2] + "\n" + (last ? "The last piece shown: turn another on first." : up ? "Press to hide it." : "Press to show it, in its place.") },
          LAB.svg(p[1], 16)),
        row("w-" + p[0]), row("h-" + p[0]));
    });
    var over = g.pct > 100, total = h("p.fnx-ptotal", { class: over ? "fnx-over" : null, "data-fnx-total": String(g.pct) },
      "The bar: " + g.pct + "% of the screen, " + g.total + " of " + g.W + "px" + (over ? ", wider than the screen" : ""));
    vars.insertAdjacentHTML("afterend", String(h("div.fnx-pieces", { "data-bl-rrow": "pieces", role: "group", "aria-label": "the console's pieces: " + n + " of 4 shown" },
      head, rows, total, row("con-off"), row("con-dock"), row("con-w"), row("con-h"), row("con-align"), row("con-view"), row("con-sh"))));
    /* the other options of a piece that is off, out of the rail; a band, then a group, left with none goes too */
    (def.options || []).forEach(function (o) {
      var r = o.card !== "shape" && rail.querySelector('[data-bl-rrow="opt:' + o.id + '"]'), s = owners(o);
      if (r) hide(r, s.length > 0 && !s.some(function (p) { return on[p]; }));
    });
    [].forEach.call(rail.querySelectorAll(".bl-band"), function (b) { hide(b, !b.querySelector('[data-bl-rrow^="opt:"]:not([data-fnx-off])')); });
    [].forEach.call(rail.querySelectorAll(".bl-egroup"), function (g2) { hide(g2, !g2.querySelector(".bl-band:not([data-fnx-off])")); });
  }
  /* Actual size: the screen opens scrolled to its bottom, where the console sits; a scroll the reader made holds across a redraw */
  var SCR = null;
  function scroller() {
    var s = document.querySelector("#bl-stage .bl-live .fnx-screen"), box = s && s.closest(".bl-live");
    if (!box) { SCR = null; return; }
    /* just switched on: the stage brings the screen's foot, where the console is docked, into view, once the hooks after this one
       have laid the page out */
    if (!SCR) requestAnimationFrame(function () {
      var stage = document.getElementById("bl-stage"), sr = stage.getBoundingClientRect(), br = box.getBoundingClientRect();
      if (box.isConnected && (br.bottom > sr.bottom || br.top < sr.top)) stage.scrollTop += br.bottom - sr.bottom;
    });
    box.scrollTop = SCR ? SCR[0] : box.scrollHeight; box.scrollLeft = SCR ? SCR[1] : 0;
    box.addEventListener("scroll", function () { SCR = [box.scrollTop, box.scrollLeft]; }, { passive: true });
  }
  /* the piece under the pointer, outlined whole while the rail lights its controls; across a gap it stays, as the rail's light does,
     until another box takes the pointer or Escape clears it, and a redraw draws it again */
  var OVER = null;
  function outline() {
    [].forEach.call(document.querySelectorAll("#bl-stage .fnx-pon"), function (n) { if (n.getAttribute("data-bl-f") !== OVER) n.classList.remove("fnx-pon"); });
    var n = OVER && document.querySelector('#bl-stage .bl-live .fnx-console > [data-bl-f="' + OVER + '"]');
    if (n) n.classList.add("fnx-pon");
  }
  document.addEventListener("mouseover", function (e) {
    var t = e.target, live = t && t.closest && t.closest("#bl-stage .bl-live");
    if (!live) return;
    var p = t.closest(".fnx-console > [data-bl-f]"), id = p ? p.getAttribute("data-bl-f") : t.closest("[data-bl-f]") ? null : OVER;
    if (id !== OVER) { OVER = id; outline(); }
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && OVER) { OVER = null; outline(); } });
  /* across the window (con-dock), in Focus: the console's box fixed along the window's foot (function.css), refitted to the
     window's width, then measured, the rail, the use case and the stage ending at its top edge (--fnx-dock) */
  function dock() {
    var st = LAB._st, V = LAB.view(), body = document.body;
    var on = !!(st && st.def && st.def.id === "function" && V && V.view === "focus" && V.variant === "console" && V.opts["con-dock"] === "bottom");
    var c = on ? [].filter.call(document.querySelectorAll("#bl-stage .bl-live .fnx-console"), function (x) { return !x.closest(".bl-today-frame") && !x.closest(".bl-cell"); })[0] : null;
    var box = c && c.closest(".bl-live");
    body.classList.toggle("fnx-dock", !!box);
    body.classList.toggle("fnx-dock-1to1", !!box && V.opts["con-view"] === "actual");
    if (!box) { body.style.removeProperty("--fnx-dock"); return; }
    box.classList.add("fnx-docked");
    if (LAB.fitAll) LAB.fitAll();
    body.style.setProperty("--fnx-dock", box.offsetHeight + "px");
  }
  window.addEventListener("resize", function () { requestAnimationFrame(dock); });   /* after the kit's own refit */
  LAB.after.push(draw, scroller, outline, dock);
})();
