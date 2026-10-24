/* The console's pieces, any of them side by side, and the room each takes. The operator, 2026-10-23: "in the shape section, we can
 * have more than one shape open so I can put it side by side (like they should be displayed later on in the Gabe universe)"; then, of
 * g-console-25: "a mini map on the left side using 15% of the space, a middle section using 60% or 50%, between portrait and command
 * ... portrait 25% and command 15% ... We like to be able to adjust those widths, but ... the middle section is lower than the others,
 * so i need height controls too".
 * The console is the bar at the bottom of a screen. The screen's width (con-w) and the bar's height (con-h) give the room; each piece
 * takes a share of the screen's width (w-<piece>: its slot, its frame 4px in from each side) and a share of the bar's height
 * (h-<piece>), sitting on the bar's bottom edge or hanging from its top (con-align). A piece keeps its share whatever else shows, so
 * the bar is as wide as the slots of the pieces that show: at 100% the screen.
 * The kit's Shape tab picks one variant and draws no option (card: "shape" is drawn nowhere by the kit). Under the shapes this draws
 * a row per piece, in the console's order: its toggle, then its width and its height, the kit's own option rows (lib/opt-slider.js
 * makes them sliders); then the bar's total and the screen's three. A toggle is the piece's pin, the one the Fields tab sets: the
 * kit's click pins it, the line keeps it, the last piece shown stays. A piece that is off takes its other options out of the rail.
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
    var W = num(o("con-w"), 1920), H = num(o("con-h"), 560), g = { W: W, H: H, top: o("con-align") === "top", w: {}, h: {}, pct: 0, total: 0 };
    IDS.forEach(function (p) {
      var s = num(o("w-" + p), SHARE[p][2]), slot = Math.round(W * s / 100);
      g.w[p] = slot - GAP; g.h[p] = Math.round(H * num(o("h-" + p), 100) / 100);
      if (shown[p]) { g.pct += s; g.total += slot; }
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
    LAB.icons({ "fnx-w": '<path d="m18 8 4 4-4 4"/><path d="M2 12h20"/><path d="m6 8-4 4 4 4"/>', "fnx-h": '<path d="M12 2v20"/><path d="m8 18 4 4 4-4"/><path d="m8 6 4-4 4 4"/>' });
    var only = ["console"], card = "shape";
    var wide = IDS.map(function (p) {
      var s = SHARE[p];
      return { id: "w-" + p, name: NAME[p] + "'s width", icon: "fnx-w", on: [p], card: card, def: String(s[2]), only: only, slide: { unit: "%" }, values: steps(s[0], s[1], 5, "%"),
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
          ["top", "from the top", "Tops level: a shorter piece ends higher.", BAR([4, 16, 4, 10, 4, 13]) + '<path d="M2 2.5h20"/>']]) }
    ].concat(wide, tall);
  }
  window.FNX_PIECES = { ids: IDS, geo: geo, width: width, options: options };
  if (typeof document === "undefined" || !window.LAB || !LAB.after) return;

  var h = LAB.h;
  /* the pieces an option tunes: the ones it names, the minimap's own, else by the shapes it shows in (in the console the cards are
     the middle's); none, and it tunes the whole block */
  function owners(o) {
    var on = o.on || [], only = o.only || [], s = IDS.filter(function (p) { return on.indexOf(p) >= 0; });
    if (/^mm-/.test(o.id)) s.push("minimap");
    if (!s.length && only.indexOf("card") >= 0) s.push("middle");
    if (!s.length && only.indexOf("portrait") >= 0) s.push("portrait");
    return s;
  }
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
      head, rows, total, row("con-w"), row("con-h"), row("con-align"))));
    /* the other options of a piece that is off, out of the rail; a band, then a group, left with none goes too */
    (def.options || []).forEach(function (o) {
      var r = o.card !== "shape" && rail.querySelector('[data-bl-rrow="opt:' + o.id + '"]'), s = owners(o);
      if (r) hide(r, s.length > 0 && !s.some(function (p) { return on[p]; }));
    });
    [].forEach.call(rail.querySelectorAll(".bl-band"), function (b) { hide(b, !b.querySelector('[data-bl-rrow^="opt:"]:not([data-fnx-off])')); });
    [].forEach.call(rail.querySelectorAll(".bl-egroup"), function (g2) { hide(g2, !g2.querySelector(".bl-band:not([data-fnx-off])")); });
  }
  LAB.after.push(draw);
})();
