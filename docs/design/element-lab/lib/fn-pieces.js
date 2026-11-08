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
 * window's bottom edge, the rail, the use case and the stage ending above it. Then: "swap the portrait panel with the command
 * panel ... the portrait panel grows in height ... between a minimum and a maximum, and we should be able to take it from the edge
 * and drag it up or down": con-end puts either at the bar's right end, and pf-tall gives the portrait a height of its own (pf-h),
 * held between its least and its most (pf-min, pf-max), past the bar's top when it is taller (the bar grows to hold it, the
 * other pieces where they were); in Focus a grip on its free edge drags it (grip() below). The operator, 2026-10-29: "have the
 * portrait as the right panel, on top of the command. The command should be in the bottom-right corner. Next to it, to the left, we
 * will have the middle panel, and after that, we have the minimap, all with the same height ... The portrait will be moved to have
 * the same width as the command, and the height would be basically the space between the upper part of the command and the top
 * section ... our limit in the top section would be our header bar for the element lab": con-end's third, the portrait above the
 * command, makes the right column the command's slot, the portrait over it as wide, from the command's top up to the screen's top
 * (the console as tall as the screen, con-sh), and docked across the window up to the lab's top bar (column() below).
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
    var W = num(o("con-w"), 1920), H = num(o("con-h"), 560), lo = num(o("pf-min"), 320), hi = num(o("pf-max"), 1080), end = o("con-end"), stack = end === "stack";
    var gap = isFinite(parseFloat(o("con-gap"))) ? Math.max(0, parseFloat(o("con-gap"))) : GAP, edge = o("con-edge");
    var g = { W: W, H: H, SH: num(o("con-sh"), 1080), stack: stack, top: o("con-align") === "top", hold: o("con-off") === "hold", own: !stack && o("pf-tall") === "own", w: {}, h: {}, pct: 0, total: 0,
      order: end === "portrait" || stack ? ["minimap", "middle", "command", "portrait"] : IDS, lo: Math.min(lo, hi), hi: Math.max(lo, hi), raw: num(o("pf-h"), 560),
      gap: gap, end: Math.ceil(gap / 2), seam: gap };   /* the space between two pieces, half of it (a whole pixel) at the bar's ends; at none, two side by side share one
      border line, and the portrait sits on the command's top line (its frame scrolls on under its foot, so the command's border is the one line there) */
    var lead = true, last = null;
    g.order.forEach(function (p) {
      var s = num(o("w-" + p), SHARE[p][2]), slot = Math.round(W * s / 100);
      g.w[p] = slot - gap; g.h[p] = Math.round(H * num(o("h-" + p), 100) / 100);
      if (stack && p === "portrait") return;                               /* above the command, in its slot */
      if (shown[p] || g.hold || (stack && p === "command" && shown.portrait)) { g.pct += s; g.total += slot; }   /* a piece off that keeps its place keeps its slot in the bar */
      else return;
      /* at none, a piece after the first starts one pixel back over its neighbour's border (function.css): one pixel wider, so its
         right edge stays on its slot's, the bar still meets both ends, and the portrait over the command keeps the command's edges */
      if (!gap && !lead) g.w[p] += 1;
      lead = false; last = p;
    });
    if (last) g.w[last] -= 2 * g.end - gap;   /* at an odd space each end's whole pixel takes one more than the space: the right end's piece gives it back, the bar its slots' width */
    if (g.own) g.h.portrait = Math.max(g.lo, Math.min(g.hi, g.raw));   /* its own height, held between its least and its most */
    g.bh = Math.max(H, shown.portrait ? g.h.portrait : 0);              /* the bar, as tall as a portrait taller than it */
    if (stack) {   /* the right column: the portrait as wide as the command, from the command's top (the bar's foot when it is off) to the screen's */
      g.under = shown.command || g.hold ? g.h.command + g.seam : 0;
      g.w.portrait = g.w.command; g.h.portrait = Math.max(120, g.SH - g.under);
      g.bh = shown.portrait || g.hold ? Math.max(H, g.h.portrait + g.under) : H;
    }
    g.cls = [g.top ? "fnx-top" : "", stack ? "fnx-stack" : "", gap ? "" : "fnx-g0", edge === "even" || edge === "square" ? "fnx-e-" + edge : ""].join(" ").replace(/\s+/g, " ").trim() || null;
    g.css = "height:" + g.bh + "px;gap:" + gap + "px;padding:0 " + g.end + "px;--fnx-end:" + g.end + "px" + (stack ? ";--fnx-row:" + H + "px" : "");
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
      "fnx-sh": '<rect x="3" y="3" width="18" height="14" rx="2"/><path d="M12 6v8"/><path d="m10 8 2-2 2 2"/><path d="m10 12 2 2 2-2"/><path d="M8 21h8"/>',
      "fnx-swap": '<path d="m16 3 4 4-4 4"/><path d="M20 7H4"/><path d="m8 21-4-4 4-4"/><path d="M4 17h16"/>',
      "fnx-gap": '<rect x="2" y="5" width="7" height="14" rx="1.5"/><rect x="15" y="5" width="7" height="14" rx="1.5"/><path d="M11 12h2"/>',
      "fnx-edge": '<path d="M4 20v-9a7 7 0 0 1 7-7h9"/><path d="M9 20v-6a3 3 0 0 1 3-3h8" stroke-dasharray="2 2"/>' });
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
    var END = function (pf) { return '<path d="M2 20.5h20"/><rect x="2" y="12" width="7" height="6" rx="1"/>' + (pf ? '<rect x="11" y="12" width="4" height="6" rx="1"/><rect x="17" y="3" width="5" height="15" rx="1"/>' : '<rect x="11" y="5" width="5" height="13" rx="1"/><rect x="18" y="12" width="4" height="6" rx="1"/>'); };
    var OWN = { when: { "pf-tall": ["own"] }, on: ["portrait"], card: card, only: only, slide: { unit: "px" }, since: "2026-10-26 B" };
    var px = function (o) { Object.keys(OWN).forEach(function (k) { o[k] = OWN[k]; }); return o; };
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
      { id: "con-end", name: "the bar's right end", icon: "fnx-swap", on: ["portrait", "command"], card: card, def: "command", only: only, since: "2026-10-29",
        about: "Which of the two sits at the bar's right end, the other before it. The command: as the endpoint lab lays them. The portrait: the portrait at the screen's right edge, the command between the middle and it. Above the command: the command in the bottom-right corner, the middle and the minimap to its left, and the portrait over the command, as wide, up to the screen's top (the screen's height, below); across the window, up to the lab's top bar.",
        values: vals([["command", "the command", "The portrait, then the command at the right end.", END(false)],
          ["portrait", "the portrait", "The command, then the portrait at the right end.", END(true)],
          ["stack", "the portrait above the command", "The command in the bottom-right corner, the portrait over it up to the top.", '<path d="M2 20.5h20"/><rect x="2" y="13" width="5" height="5" rx="1"/><rect x="9" y="13" width="6" height="5" rx="1"/><rect x="17" y="13" width="5" height="5" rx="1"/><rect x="17" y="2" width="5" height="9" rx="1"/>']]) },
      { id: "pf-tall", name: "the portrait's height", icon: "fnx-h", on: ["portrait"], card: card, def: "bar", only: only, since: "2026-10-26 B",
        about: "A share of the bar: the portrait's height in its row above, as every piece's. Its own: a height in px, held between a least and a most, past the bar's top when it is taller (the bar grows to hold it, the other pieces where they were). In Focus, drag the portrait's free edge to set it.",
        values: vals([["bar", "a share of the bar", "Its height in its row above, a share of the bar's.", '<path d="M2 20.5h20"/><path d="M2 7h20" stroke-dasharray="2 2"/><rect x="8" y="10" width="8" height="8" rx="1"/>'],
          ["own", "its own", "A height of its own between a least and a most; drag its edge in Focus.", '<path d="M2 20.5h20"/><path d="M2 11h20" stroke-dasharray="2 2"/><rect x="8" y="5" width="8" height="13" rx="1"/><path d="M10 2.5h4"/>']]) },
      px({ id: "pf-min", name: "the portrait's least height", icon: "chevrons-down-up", def: "320", values: steps(160, 1440, 40, "px"),
        about: "The least the portrait's own height goes to, dragged or slid." }),
      px({ id: "pf-max", name: "the portrait's most height", icon: "chevrons-up-down", def: "1080", values: steps(160, 1440, 40, "px"),
        about: "The most the portrait's own height goes to, dragged or slid. At the screen's height (below) it reaches the screen's top." }),
      px({ id: "pf-h", name: "the portrait's own height", icon: "grip-horizontal", def: "560", values: steps(160, 1440, 10, "px"),
        about: "The portrait's height, by 10px, held between its least and its most. Dragging its free edge in Focus sets it too." }),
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
        about: "The height of the screen the console sits at the bottom of: where Actual size ends the screen, and where the portrait above the command reaches. The console's height is a share of it." },
      /* the operator, 2026-11-02: "can we make the margins reduce the space between the components ... That will also probably change
         the edges of each one of the sections ... suggest options to me based also on the Apple design scale" */
      { id: "con-gap", name: "the space between pieces", icon: "fnx-gap", on: IDS, card: card, def: String(GAP), only: only, slide: { unit: "px" }, values: steps(0, 12, 1, "px"), since: "2026-11-02",
        about: "The space between two pieces, and half of it (a whole pixel, rounded up) at the bar's ends and under the lab's top bar. Apple's layouts step in 4s: 8 between neighbouring groups (as today), 4 the tight step; 1 is a hairline apart. At 0 two pieces touch and share one border line, as the panes of a macOS split view do." },
      { id: "con-edge", name: "the pieces' corners", icon: "fnx-edge", on: IDS, card: card, def: "own", only: only, since: "2026-11-02",
        about: "Each its own: as drawn, the minimap 10px, the middle 14, the command and the portrait 16. One corner: all four at 16px, Apple's concentric rule (a frame's corner is the corner of what it holds plus the space around it: the 7px cells and tabs sit 8 to 10px in). Square: no corners, as macOS draws the panes of a split view (Finder, Mail, Xcode), best with no space between pieces.",
        values: vals([["own", "each its own", "As drawn: 10px on the minimap, 14 on the middle, 16 on the command and the portrait.", '<rect x="2" y="7" width="6" height="10" rx="1"/><rect x="10" y="7" width="5" height="10" rx="2.5"/><rect x="17" y="7" width="5" height="10" rx="1.8"/>'],
          ["even", "one corner, 16px", "All four at 16px, concentric with the 7px cells and tabs inside them.", '<rect x="2" y="7" width="6" height="10" rx="2.5"/><rect x="10" y="7" width="5" height="10" rx="2.5"/><rect x="17" y="7" width="5" height="10" rx="2.5"/>'],
          ["square", "square", "No corners, the panes of a macOS split view; with no space between them, two pieces share one line.", '<path d="M2 7h20v10H2z"/><path d="M9 7v10"/><path d="M15 7v10"/>']]) }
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
      h("p.fnx-scrcap", LAB.svg("monitor", 14), h("span", "The screen, " + g.W + " × " + SH + " at 1:1: " + (g.stack ? "the bar " + g.H + " high at its bottom, the portrait over the command up to its top" : "the console " + g.bh + " high at its bottom") +
        (g.total > g.W ? ", " + (g.total - g.W) + "px of it past the screen's right edge, cut there" : ""))), h("div.fnx-clip", node));
  }
  FNX_PIECES.frame = frame;
  /* the pieces' corners (con-edge) on the frames the islands draw: the middle's, the command's, the portrait's (the minimap's is in the
     light DOM, function.css). In the console only, not Today's */
  var A = ".lab-app-root", EDGE = null;
  FNX_PIECES.island = function (root, app, today, V) {
    var host = root.host, e = !today && V && V.variant === "console" && host && host.closest(".fnx-console") ? V.opts["con-edge"] : null;
    if (e === "even" || e === "square") app.setAttribute("data-fnx-edge", e); else app.removeAttribute("data-fnx-edge");
    if (!root.adoptedStyleSheets || typeof CSSStyleSheet === "undefined") return;
    if (!EDGE) { EDGE = new CSSStyleSheet(); EDGE.replaceSync(A + '[data-fnx-edge="even"] :is(.fnx-mid, .fnx-cmd, .expf){border-radius:16px !important}\n' +
      A + '[data-fnx-edge="square"] :is(.fnx-mid, .fnx-cmd, .expf){border-radius:0 !important}'); }
    if (root.adoptedStyleSheets.indexOf(EDGE) < 0) root.adoptedStyleSheets = root.adoptedStyleSheets.concat([EDGE]);
  };
  /* the pieces the view shows: a piece's pin, the one the Fields tab sets */
  function shownOf(V) { var on = {}; IDS.forEach(function (p) { on[p] = LAB.fieldState("function", V, p) !== "hide"; }); return on; }
  function hide(n, off) { if (off) n.setAttribute("data-fnx-off", ""); else n.removeAttribute("data-fnx-off"); }
  function draw() {
    var st = LAB._st, def = st && st.def, V = LAB.view(), rail = document.getElementById("bl-rail"), R = LAB._ && LAB._.rail;
    if (!def || def.id !== "function" || !V || !rail || V.variant !== "console") return;
    var vars = rail.querySelector('[data-bl-rrow="variant"]');
    if (!vars || rail.querySelector('[data-bl-rrow="pieces"]')) return;
    var on = {}, n = 0, g, row = function (id) {
      var o = (def.options || []).filter(function (x) { return x.id === id; })[0];
      return o && R && R.optRow && (!R.optShown || R.optShown(o, V, def)) ? R.optRow(def, V, o) : null;   /* the portrait's own three under its own */
    };
    on = shownOf(V); IDS.forEach(function (p) { if (on[p]) n++; });
    g = geo(function (k) { return V.opts[k]; }, on);
    var note = function (icon, t, b, v) { return h("span.fnx-pnote", { "data-tip": t, "data-tip-b": b }, LAB.svg(icon, 13), h("span", v)); };
    var head = h("div.fnx-phead",
      h("span.bl-kv-i", { role: "img", "aria-label": "the console's pieces", "data-tip": "the console's pieces",
        "data-tip-b": "Any of the four side by side, left to right as the console lays them: press one to show it, again to hide it. The last one shown stays. The same switch as the piece's row in Fields." }, LAB.svg("columns-3", 15)),
      h("span.fnx-ph", { "data-tip": "width", "data-tip-b": "Each piece's share of the screen's width (the screen below). A piece keeps it whatever else shows." }, LAB.svg("fnx-w", 13), h("span", "width")),
      h("span.fnx-ph", { "data-tip": "height", "data-tip-b": "Each piece's share of the console's height (below). A shorter piece sits on the bar's bottom edge, or hangs from its top." }, LAB.svg("fnx-h", 13), h("span", "height")));
    var rows = g.order.map(function (id) {
      var p = PIECES[IDS.indexOf(id)], f = (def.fields || []).filter(function (x) { return x.id === p[0]; })[0] || { label: p[0] }, up = on[p[0]], last = up && n === 1, col = p[0] === "portrait" && g.stack;
      return h("div.fnx-prow", { class: up ? null : "fnx-poff" },
        h("button.fnx-ptog", { type: "button", class: up ? "on" : "", "aria-pressed": up ? "true" : "false", disabled: last,
          "data-bl-field": p[0], "data-v": up ? "hide" : "auto", "data-bl-row": p[0], "aria-label": f.label + (up ? ", shown" : ", hidden"),
          "data-tip": f.label + (up ? " · shown" : " · hidden"), "data-tip-b": p[2] + "\n" + (last ? "The last piece shown: turn another on first." : up ? "Press to hide it." : "Press to show it, in its place.") },
          LAB.svg(p[1], 16)),
        /* above the command, its width and its height are the column's: read here, set by the command's width and the screen's height */
        col ? note("fnx-w", "the portrait's width", "As wide as the command, in the column over it: the command's width sets both.", g.w.portrait + "px") : row("w-" + p[0]),
        col ? note("fnx-h", "the portrait's height", "From the command's top up to the screen's top: the screen's height (below) sets it. Across the window, up to the lab's top bar.", g.h.portrait + "px") :
          p[0] === "portrait" && g.own ? note("grip-horizontal", "the portrait's own height", "Set below, between its least and its most, or by dragging its edge in Focus.", g.h.portrait + "px") : row("h-" + p[0]));
    });
    var over = g.pct > 100, total = h("p.fnx-ptotal", { class: over ? "fnx-over" : null, "data-fnx-total": String(g.pct) },
      "The bar: " + g.pct + "% of the screen, " + g.total + " of " + g.W + "px" + (over ? ", wider than the screen" : ""));
    var read = g.own ? h("p.fnx-ptotal", { "data-fnx-pread": String(g.h.portrait) }, "The portrait: " + g.h.portrait + "px high, between " + g.lo + " and " + g.hi +
      (g.raw !== g.h.portrait ? " (its own height " + g.raw + " held at its " + (g.raw > g.hi ? "most" : "least") + ")" : "") + "; the bar " + g.bh + "px. In Focus, drag its " + (g.top ? "bottom" : "top") + " edge.") :
      g.stack ? h("p.fnx-ptotal", { "data-fnx-pread": String(g.h.portrait) }, "The portrait over the command: " + g.w.portrait + " × " + g.h.portrait + "px, up to the " + g.SH +
        "px screen's top; across the window, up to the lab's top bar.") : null;
    vars.insertAdjacentHTML("afterend", String(h("div.fnx-pieces", { "data-bl-rrow": "pieces", role: "group", "aria-label": "the console's pieces: " + n + " of 4 shown" },
      head, rows, total, row("con-gap"), row("con-edge"), row("con-end"), g.stack ? null : [row("pf-tall"), row("pf-min"), row("pf-max"), row("pf-h")], read, row("con-off"), row("con-dock"), row("con-w"), row("con-h"), row("con-align"), row("con-view"), row("con-sh"))));
    /* the latest round's marks (kit 0.5.0: LAB_CONFIG.latest; 0.7.0: the block's newest since:): the kit put them on before these
       rows were in, so the tab's dot and the head chip's count are put on again with them */
    if (R && R.latestMarks) { var go = rail.querySelector("[data-bl-latest]"); if (go) go.disabled = false; R.latestMarks(rail, def); }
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
  /* the console Focus draws live, in Focus (not Today's, not a matrix cell's), or null */
  function live() {
    var st = LAB._st, V = LAB.view();
    if (!st || !st.def || st.def.id !== "function" || !V || V.view !== "focus" || V.variant !== "console") return null;
    return [].filter.call(document.querySelectorAll("#bl-stage .bl-live .fnx-console"), function (x) { return !x.closest(".bl-today-frame") && !x.closest(".bl-cell"); })[0] || null;
  }
  function dock() {
    var V = LAB.view(), body = document.body;
    var c = V && V.opts["con-dock"] === "bottom" ? live() : null, box = c && c.closest(".bl-live");
    var p = box && V.opts["con-end"] === "stack" ? c.querySelector(':scope > [data-bl-f="portrait"], :scope > [data-fnx-held="portrait"]') : null;
    body.classList.toggle("fnx-dock", !!box);
    body.classList.toggle("fnx-dock-1to1", !!box && V.opts["con-view"] === "actual");
    body.classList.toggle("fnx-dock-stack", !!p);
    if (!p) body.style.removeProperty("--fnx-pcol");
    if (!box) { body.style.removeProperty("--fnx-dock"); body.classList.remove("fnx-dock-rail"); return; }
    box.classList.add("fnx-docked");
    if (LAB.fitAll) LAB.fitAll();
    body.style.setProperty("--fnx-dock", box.offsetHeight + "px");
    if (p) column(V, c, p);
    rail(box, c);
  }
  /* docked, the bar's left end empty (the minimap off, its place kept): the rail goes on down to the window's foot, over that empty
     place, when the first piece drawn starts past the rail's right edge and the bar does not scroll sideways under it. The operator,
     2026-11-02: "when we hide the minimap, the menu on the left for the options for function goes all the way down to the bottom" */
  function rail(box, c) {
    var r = document.getElementById("bl-rail"), left = Infinity;
    [].forEach.call(c.querySelectorAll(":scope > [data-bl-f]"), function (x) { var b = x.getBoundingClientRect(); if (b.width) left = Math.min(left, b.left); });
    var still = box.scrollWidth <= box.clientWidth + 1 || getComputedStyle(box).overflowX === "visible";
    document.body.classList.toggle("fnx-dock-rail", !!r && still && r.getBoundingClientRect().right <= left);
  }
  /* docked, the portrait above the command: the box holds the bar alone (function.css), the portrait past its top, from the lab's
     top bar down to the command's top (the bar's foot when the command is off), and the stage and the use case end at its left edge */
  function column(V, c, p) {
    var on = shownOf(V), g = geo(function (k) { return V.opts[k]; }, on), z = c.getBoundingClientRect().width / c.offsetWidth || 1;
    var bar = document.getElementById("bl-top"), t = ((bar ? bar.getBoundingClientRect().bottom : 0) + g.end * z - c.getBoundingClientRect().top) / z;
    var foot = on.command || g.hold ? (g.top ? 0 : g.H - g.h.command) - g.seam : g.H, n = Math.max(0, Math.round(foot - t)), one = oneView(p);
    p.style.top = Math.round(t) + "px"; p.style.height = n + "px"; if (one) one.style.height = n + "px";
    document.body.style.setProperty("--fnx-pcol", Math.max(0, Math.round(document.documentElement.clientWidth - p.getBoundingClientRect().left + 4)) + "px");
  }
  /* the portrait's one view, inside its island, when its frame holds one (its height is set on it, not on the frame) */
  function oneView(p) {
    var isl = p.querySelectorAll(":scope > .fnx-wrap > .bl-island");
    return isl.length === 1 && isl[0].shadowRoot ? isl[0].shadowRoot.querySelector("[data-fnx-live]") : null;
  }
  /* the portrait's own height (pf-tall), in Focus: a grip on its free edge (its top when the pieces sit on the bar's bottom, its
     bottom when they hang from its top), dragged between its least and its most. The height follows the pointer's travel by 10px,
     the frame, its one view and the bar moving with it, the portrait's other edge held still on the screen (the stage scrolls
     when the bar grows down); the line takes it on release, Escape puts it back. Arrow keys on the grip step it by 10 (Shift: 50),
     Home and End go to its least and its most */
  var KEYF = false, GRIP = null;
  function grip() {
    var V = LAB.view(), c = V && V.opts["pf-tall"] === "own" && V.opts["con-end"] !== "stack" ? live() : null, p = c && c.querySelector(':scope > [data-bl-f="portrait"]');
    GRIP = null;
    if (!p) return;
    var g = geo(function (k) { return V.opts[k]; }, { portrait: true }), up = !g.top, now = g.h.portrait, drag = null;
    var one = oneView(p);
    var gr = document.createElement("div"), val, zoom = function () { return c.getBoundingClientRect().width / c.offsetWidth || 1; };
    if (getComputedStyle(c).position === "static") c.style.position = "relative";
    gr.className = "fnx-pgrip"; gr.tabIndex = 0;
    [["role", "separator"], ["aria-orientation", "horizontal"], ["aria-label", "the portrait's height"], ["aria-valuemin", g.lo], ["aria-valuemax", g.hi], ["aria-valuenow", now],
      ["data-tip", "the portrait's height · " + now + "px"], ["data-tip-b", "Drag " + (up ? "up to grow it, down" : "down to grow it, up") + " to shrink it: between " + g.lo + " and " + g.hi + "px, by 10. On the grip, arrow keys step it, Home and End go to its least and its most."]]
      .forEach(function (a) { gr.setAttribute(a[0], String(a[1])); });
    gr.innerHTML = String(LAB.svg("grip-horizontal", 14)) + '<b class="fnx-pval">' + now + "px</b>";
    val = gr.querySelector(".fnx-pval");
    c.appendChild(gr);
    var place = function () {
      var z = zoom(), t = up ? p.offsetTop : p.offsetTop + p.offsetHeight;
      gr.style.setProperty("--zi", String(1 / z));
      gr.style.left = p.offsetLeft + "px"; gr.style.width = p.offsetWidth + "px"; gr.style.top = Math.max(0, Math.min(c.offsetHeight - 12 / z, t - 6 / z)) + "px";
    };
    var held = function () { var r = p.getBoundingClientRect(); return up ? r.bottom : r.top; };
    var set = function (n) {   /* the frame, its one view and the bar at n, live; the other edge back where it was */
      var a = held(), d, box = c.closest(".bl-live");
      n = Math.max(g.lo, Math.min(g.hi, Math.round(n / 10) * 10));
      p.style.height = n + "px"; if (one) one.style.height = n + "px"; c.style.height = Math.max(g.H, n) + "px";
      d = held() - a; if (d) document.getElementById("bl-stage").scrollTop += d;
      if (document.body.classList.contains("fnx-dock") && box) document.body.style.setProperty("--fnx-dock", box.offsetHeight + "px");
      place(); val.textContent = n + "px"; gr.setAttribute("aria-valuenow", String(n));
      return n;
    };
    var end = function (keep) {
      var d = drag; if (!d) return;
      drag = null; gr.classList.remove("fnx-drag"); document.removeEventListener("keydown", esc, true);
      if (keep && d.n !== now) LAB.setOpt("pf-h", String(d.n)); else if (d.n !== now) LAB.render();
    };
    var esc = function (e) { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); end(false); } };
    gr.addEventListener("pointerdown", function (e) {
      if (e.button !== 0) return;
      e.preventDefault(); gr.setPointerCapture(e.pointerId);
      drag = { y: e.clientY, z: zoom(), n: now }; gr.classList.add("fnx-drag"); document.addEventListener("keydown", esc, true);
    });
    gr.addEventListener("pointermove", function (e) { if (drag) drag.n = set(now + (up ? drag.y - e.clientY : e.clientY - drag.y) / drag.z); });
    gr.addEventListener("pointerup", function () { end(true); });
    gr.addEventListener("pointercancel", function () { end(false); });
    gr.addEventListener("keydown", function (e) {
      var k = { ArrowUp: up ? 1 : -1, ArrowDown: up ? -1 : 1 }[e.key], n = k ? now + k * (e.shiftKey ? 50 : 10) : e.key === "Home" ? g.lo : e.key === "End" ? g.hi : null;
      if (n == null || drag) return;
      e.preventDefault(); n = Math.max(g.lo, Math.min(g.hi, n));
      if (n !== now) { KEYF = true; LAB.setOpt("pf-h", String(n)); }
    });
    place(); GRIP = place;
    if (KEYF) { KEYF = false; gr.focus({ preventScroll: true }); }
  }
  window.addEventListener("resize", function () { requestAnimationFrame(function () { dock(); if (GRIP) GRIP(); }); });   /* after the kit's own refit */
  LAB.after.push(draw, scroller, outline, dock, grip);
})();
