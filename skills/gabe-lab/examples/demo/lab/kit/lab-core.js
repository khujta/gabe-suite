/* gabe-lab kit - lab-core.js (part 1 of 2: the pure core).
 *
 * window.LAB is the lab's one namespace. This file holds what draws a block without touching a document: the config
 * (LAB.config), the markup builder (LAB.h / LAB.raw), the shared view primitives (LAB.ui), the storage + hash
 * injection points (LAB.env, LAB.store), the icon lookup (LAB.svg), the field model (priority against the density
 * dial, owner pins, the reserved "more" pin), the looks of a part, the order/regions model, and the per-render draw
 * context every variant draws with (makeCtx). It loads in node with "globalThis.window = globalThis": nothing here
 * reads document, localStorage, location or history except through LAB.env, and only in a browser.
 * lab-core-lines.js (part 2) adds the view model, the hash, the line grammar, the registry and the composition API.
 * Cross-file internals live on LAB._ ; window globals the kit uses: LAB, LAB_CONFIG, LAB_SNAP, LAB_RULINGS,
 * LAB_ICONS, LAB_GLYPHS. ES5 on purpose: pages open from disk. */
(function () {
  "use strict";
  var W = typeof window !== "undefined" ? window : globalThis;
  var LAB = (W.LAB = W.LAB || {});
  var _ = (LAB._ = LAB._ || {});

  var has = function (o, k) { return o != null && Object.prototype.hasOwnProperty.call(o, k); };
  var find = function (list, id) { for (var i = 0; i < (list || []).length; i++) if (list[i].id === id) return list[i]; return null; };
  var clone = function (o) { return JSON.parse(JSON.stringify(o)); };
  var isArr = Array.isArray;
  var ESC = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return ESC[c]; }); };
  _.has = has; _.find = find; _.clone = clone; _.esc = esc;
  LAB.version = "0.7.0";

  /* a console.error that never throws, and one that speaks once per key (a failing extractor draws N times) */
  var logErr = function (msg) { try { console.error(msg); } catch (e) { /* no console */ } };
  var ONCE = Object.create(null);
  _.log = logErr;
  _.once = function (key, msg) { if (ONCE[key]) return; ONCE[key] = 1; logErr(msg); };
  LAB.problems = [];
  _.report = function (msg) { LAB.problems.push(msg); logErr(msg); };

  /* ---------- config: defaults + validation (contract section 3) ---------- */
  var ID_RE = /^[a-z][a-z0-9-]*$/, SLUG_RE = /^[a-z0-9][a-z0-9.-]*$/;
  _.ID_RE = ID_RE; _.SLUG_RE = SLUG_RE;
  var DEF_DENSITIES = ["Glance", "Compact", "Balanced", "Full"];
  var DEF_ICON_SETS = [
    { id: "line", name: "Line", about: "Outline icons." },
    { id: "tint", name: "Tinted", about: "Outline icons, each in a toned square." },
    { id: "none", name: "Off", about: "No icons, the words alone." }
  ];
  var DEF_SKINS = [
    { id: "today", name: "Today", about: "The app's look as it ships" },
    { id: "apple", name: "Apple", about: "Apple HIG pass", css: "kit/skins/apple.css" }
  ];
  /* the faces a field's type can take (the Fields tab's font glyph): the skin's three, then a roster. A stack that starts
     with var( is read from the stage, so the skin decides the face */
  var DEF_FONTS = [
    { id: "head", name: "Title face", about: "The skin's title face", stack: "var(--bv-head)" },
    { id: "text", name: "Text face", about: "The skin's text face", stack: "var(--bv-font)" },
    { id: "mono", name: "Mono face", about: "The skin's mono face", stack: "var(--bv-mono)" },
    { id: "segoe", name: "Segoe UI", about: "Windows' system face", stack: "'Segoe UI', system-ui, sans-serif" },
    { id: "cm", name: "Computer Modern", about: "TeX's face, as 3Blue1Brown sets it", stack: "'CMU Serif', 'Latin Modern Roman', 'Computer Modern', KaTeX_Main, serif" },
    { id: "consolas", name: "Consolas", about: "Windows' mono face", stack: "Consolas, 'Cascadia Mono', ui-monospace, monospace" }
  ];
  /* a field's size: a number and a unit. rem follows the reader's text size, em the block's own, vw the window's width;
     px, pt and in are fixed. rem and em step by 1/32 (half a pixel at a 16px root), so every whole and half pixel is a stop. px is what one unit is worth in pixels (em at the 16px root, vw at the window's width) */
  var UNITS = {
    rem: { min: 0.5, max: 4, step: 0.03125, px: 16, about: "follows the reader's text size; the same at every width" },
    em: { min: 0.5, max: 4, step: 0.03125, px: 16, about: "follows the block's own text size" },
    vw: { min: 0.5, max: 5, step: 0.05, px: 0, about: "a share of the window's width: it grows and shrinks with the screen" },
    px: { min: 8, max: 64, step: 1, px: 1, about: "fixed pixels" },
    pt: { min: 6, max: 48, step: 0.5, px: 4 / 3, about: "fixed points, as print sets them" },
    in: { min: 0.08, max: 0.67, step: 0.01, px: 96, about: "fixed inches" }
  };
  var UNIT_IDS = ["rem", "em", "vw", "px", "pt", "in"];
  var SIZE_RE = /^(\d+(?:\.\d+)?)(rem|em|vw|px|pt|in)$/;
  _.UNITS = UNITS; _.UNIT_IDS = UNIT_IDS; _.SIZE_RE = SIZE_RE;
  var unitPx = function (u) { return UNITS[u].px || ((typeof window !== "undefined" && window.innerWidth ? window.innerWidth : 1440) / 100); };
  /* "1.25rem" -> { n: 1.25, unit: "rem", px: 20 } or null */
  _.sizeOf = function (str) { var m = SIZE_RE.exec(String(str || "")); return m ? { n: +m[1], unit: m[2], px: +m[1] * unitPx(m[2]) } : null; };
  /* px in a unit, rounded to its step */
  _.sizeIn = function (px, u) { var U = UNITS[u], n = Math.round(px / unitPx(u) / U.step) * U.step; n = Math.min(U.max, Math.max(U.min, n)); return +n.toFixed(5) + u; };
  /* a field's type token value: "1.25rem", "/head" or "1.25rem/head" */
  _.typeStr = function (t) { return t ? (t.size || "") + (t.font ? "/" + t.font : "") : ""; };
  /* the reverse, with the reason it fails (null when it reads) */
  _.typeRead = function (val) {
    var m = /^([^/]*)(?:\/(.*))?$/.exec(String(val)), size = m[1] || null, font = m[2] == null ? null : m[2], fonts = LAB.config().fonts;
    if (!size && !font) return { why: "names neither a size nor a font" };
    if (size) {
      var z = _.sizeOf(size);
      if (!z) return { why: 'size "' + size + '" is not a number and a unit (' + UNIT_IDS.join(", ") + ")" };
      if (z.n < UNITS[z.unit].min || z.n > UNITS[z.unit].max) return { why: 'size "' + size + '" is outside ' + UNITS[z.unit].min + "–" + UNITS[z.unit].max + z.unit };
    }
    if (font != null && !fonts.some(function (f) { return f.id === font; })) return { why: 'font "' + font + '" is not one of the lab\'s (' + fonts.map(function (f) { return f.id; }).join(", ") + ")" };
    var t = {};
    if (size) t.size = size;
    if (font) t.font = font;
    return { t: t };
  };
  /* two sizes the same to a quarter pixel (an option's declared size against the one Fields set) */
  _.sameSize = function (a, b) { var x = _.sizeOf(a), y = _.sizeOf(b); return !!(x && y && Math.abs(x.px - y.px) < 0.25); };
  var DEF_STRINGS = {
    copy: "Copy", copied: "Copied", copyLines: "Copy lines", copyAll: "Copy every line", pasteTo: "paste back to Claude",
    recommended: "Recommended", ruled: "Ruled", clearPins: "Clear pins", load: "Load", pastePlaceholder: "Paste lines to load them",
    noCapture: "Not in this capture", todayCaption: "the app as it ships, not your picks", todayWord: "Today",
    untouched: "# recommended, untouched", ruledUntouched: "# ruled, untouched", allLines: "All lines", screen: "Screen",
    matrix: "Matrix", focus: "Focus", components: "Components", todayBeside: "Today beside", markFields: "Mark fields",
    needsCode: "Needs code", more: "more", rulingNote: "The owner's ruling", cut: "cut — open in Focus",
    /* the rail: its tab bar, the Layout picker, the hidden-part pill and the Order note (a project may re-word any of them) */
    settings: "Settings", layout: "Layout", view: "View", inOtherShapes: "in other shapes",
    layoutTip: "The layout this page sets. Each block keeps its own variant, density, pins, looks, options and regions for each layout; the icons and the skin are shared.",
    tabShape: "Shape", tabShapeTip: "The variant and the density: how much of the block shows.",
    tabElements: "Elements", tabElementsTip: "The options that change one element of the block, grouped by element.",
    tabOrder: "Order", tabOrderTip: "The block's parts in their regions: drag one to its place.",
    tabLook: "Look", tabLookTip: "The icon set, the skin and the look of each part.",
    tabFields: "Fields", tabFieldsTip: "Each field: show it, fold it, hide it, or leave it to the density.",
    orderOwn: "its own", orderOwnNote: "{name} lays itself out in one strip, so it keeps its own order. The other variants take the regions.",
    hiddenShow: "hidden · show", showField: "Show {field}", showFieldIn: "Show {field} in this layout", hiddenTitle: "Hidden in this layout", hiddenPinned: "Pinned to hide", hiddenPast: "Past the density",
    hiddenWhy: "{why}{in}, so these looks change nothing on the stage. Click to show it; the Fields tab pins it to show.", hiddenIn: " in {mode}",
    elementsOne: "1 element", elementsN: "{n} elements",
    /* a block's screens (the Screen row, the Shape note) and the Look tab's sections */
    screenPick: "Screen", screenPickTip: "Which screen of the block the stage draws. Like Preview, it changes nothing in your lines: they keep every screen's looks.",
    screenNote: "{screen} draws {name} whatever the layout. The layout picked here is the one the other screens draw.",
    lookShow: "show", lookShowName: "Show {name}", lookShowTip: "Puts {screen} on the stage, as the Screen row does. It changes nothing in your lines.", lookOnShow: "on show", lookOnShowTip: "The stage draws this section now.",
    lookAlso: "Drawn here too, set under {at}:", lookAlsoTip: "Drawn here too, in the look picked under {at}. Click to go to it.", drawnOn: "Drawn on {screen}.",
    /* going to a part on the stage (Focus), the Go back pill and Undo */
    jumpTip: "Click to go to it on the stage", jumpDrawFirst: "drawn there first, and Go back undoes that", jumpTo: "Go to {name} on the stage",
    goBack: "Go back", stay: "Stay here", backUndoesOne: "Go back undoes it", backUndoesMany: "Go back undoes them", backWhere: "back to where you were",
    drawsNothing: "{name} draws nothing in this preview", picked: "{name} picked", shown: "{name} shown", opened: "{name} opened",
    undo: "Undo", undoTip: "Undo the last action", undoNone: "Nothing to undo yet: your changes on this visit are kept here, the last one first.",
    undoKept: "Puts the page back as it was before your last change — {n} kept this visit. Ctrl+Z does it too.",
    /* the latest round's marks (each block's own, the newest since: among its choices): the head chip, its card, and the line a
       marked choice's hover card ends on */
    latestTitle: "Latest round · {round}", latestGo: "Latest round: {n} marked. Step through them",
    latestTip: "What this block's latest round added to its choices, marked in the rail: {names}.\nClick to step through them: each opens its tab and comes into view.",
    latestSay: "Added in this block's latest round ({round}): marked in the rail until a round adds to this block again.",
    latestMore: "{n} more in other layouts or screens", latestAway: "Not in the rail for this layout or screen: {names}.",
    /* the Use case panel (what the stage shows, none of it in the lines), and the rail's "The block" bands with their Go to */
    useCase: "Use case", useCaseOpen: "Open the use case", useCaseFold: "Fold the use case to a column", useCaseFoldShort: "Fold to a column",
    useCaseOpenTip: "What the stage shows, in full: {what}.", useCaseTo: "Opens the panel at it.",
    useCaseFoldTip: "Folds this panel to a column of icons at the page's right edge, and the stage takes the room. The screens stay one click away. Every block page keeps it folded or open (this browser only).",
    preview: "Preview", previewTip: "Which captured moment of the app the stage draws. It changes nothing in your lines.", caseName: "Case",
    shownTip: "Which {names} the stage shows. It changes nothing in your lines.",
    theBlock: "The block", theBlockShape: "Where the whole {name} sits, how big it is, how it is arranged and what opens or folds, each in your lines. How it is drawn is in Look.",
    theBlockLook: "How the whole {name} is drawn, each in your lines. Where it sits and how big it is are in Shape; a part's own options are under its looks below.",
    goTo: "Go to {screen}", goToTip: "Drawn on {screen}, not on the screen on show. Goes there, this row lit, so a pick shows on the stage; picking a value here goes there too. Undo comes back. It is in your lines either way.",
    drawnThere: "Drawn on {screen}, not on this screen: picking it shows {screen}. It is in your lines either way.",
    markFieldsTip: "Outlines each field on the stage, so you can see which one a row tunes.", markFieldsRow: "Mark fields on the stage"
  };
  var CFG = null, CFG_RAW, CFG_SRC;
  /* why an attribute name cannot be the capture's selector attribute ("" when it can): class and style hold several words, so
     [class="x"] misses an element that carries a second class; the rest is the HTML attribute-name grammar */
  var ATTR_RE = /^[a-zA-Z_:][-a-zA-Z0-9_:.]*$/;
  var attrWhy = function (a) {
    if (/^(class|style)$/i.test(a)) return "cannot select parts (an element's " + a.toLowerCase() + " is rarely one exact value); use a data- attribute the app sets on its parts";
    return ATTR_RE.test(a) ? "" : "is not a valid attribute name (letters, digits, - _ : . only)";
  };

  function normConfig(raw) {
    var errs = [], c = {};
    var bad = function (m) { errs.push("LAB_CONFIG: " + m); };
    raw = raw && typeof raw === "object" ? raw : {};
    c.brand = typeof raw.brand === "string" && raw.brand ? raw.brand : "Block lab";
    c.storage = typeof raw.storage === "string" && raw.storage ? raw.storage : "gabe-lab";
    if (/[:\s]/.test(c.storage)) bad("storage \"" + c.storage + "\" must not contain ':' or whitespace (it is the localStorage namespace)");
    c.theme = raw.theme === "light" || raw.theme === "auto" || raw.theme === "dark" ? raw.theme : "dark";
    if (raw.theme != null && c.theme !== raw.theme) bad("theme \"" + raw.theme + "\" is not dark, light or auto");
    /* the latest round is each block's own (0.7.0): the newest since: among its choices (lab-rail-cards.js R.roundOf), so a
       round that adds to one block leaves the others' marks. A lab-wide round would move them all */
    if (raw.latest != null) bad("latest is retired: each block marks its own latest round, the newest since: among its choices - remove latest from lab.config.js");
    /* a window narrower than this (px) opens the Use case panel folded, so the stage keeps the room a wide block needs, until
       the panel is opened there (lab-side.js) */
    c.useCaseFoldUnder = raw.useCaseFoldUnder == null ? 0 : Math.round(+raw.useCaseFoldUnder);
    if (raw.useCaseFoldUnder != null && !(c.useCaseFoldUnder > 0)) { bad("useCaseFoldUnder must be a window width in pixels (1600)"); c.useCaseFoldUnder = 0; }
    /* the density dial: N names, 2..6 */
    var dn = isArr(raw.densities) ? raw.densities.filter(function (s) { return typeof s === "string" && s; }) : null;
    if (raw.densities != null && (!dn || dn.length !== raw.densities.length)) bad("densities must be a list of names");
    if (dn && dn.length >= 2 && dn.length <= 6) c.densities = dn;
    else {
      if (dn) bad("densities has " + dn.length + " names; the dial takes 2 to 6");
      c.densities = dn && dn.length > 6 ? dn.slice(0, 6) : DEF_DENSITIES.slice();
    }
    c.N = c.densities.length;
    /* the modes: layouts a block keeps its own variant, density and pins for */
    var ms = isArr(raw.modes) && raw.modes.length ? raw.modes : [{ id: "default", name: "Default", density: 2 }];
    if (raw.modes != null && !(isArr(raw.modes) && raw.modes.length)) bad("modes needs at least one mode");
    var seen = {};
    c.modes = [];
    ms.forEach(function (m) {
      m = m && typeof m === "object" ? m : {};
      var id = typeof m.id === "string" ? m.id : "";
      if (!SLUG_RE.test(id)) { bad("mode id \"" + id + "\" must match " + SLUG_RE); return; }
      if (seen[id]) { bad("mode id \"" + id + "\" is used twice"); return; }
      seen[id] = 1;
      var d = Math.round(+m.density);
      if (!(d >= 1 && d <= c.N)) { if (m.density != null) bad("mode \"" + id + "\" density " + m.density + " is outside 1.." + c.N); d = Math.min(2, c.N); }
      c.modes.push({ id: id, name: m.name || id.charAt(0).toUpperCase() + id.slice(1), density: d, about: m.about || "" });
    });
    if (!c.modes.length) c.modes.push({ id: "default", name: "Default", density: Math.min(2, c.N), about: "" });
    c.modeIds = c.modes.map(function (m) { return m.id; });
    c.single = c.modes.length === 1;
    /* icon sets and skins: ids are line tokens, so they carry the slug grammar */
    var listOf = function (key, defs) {
      var src = isArr(raw[key]) && raw[key].length ? raw[key] : defs, ids = {}, out = [];
      if (raw[key] != null && !(isArr(raw[key]) && raw[key].length)) bad(key + " needs at least one entry");
      src.forEach(function (x) {
        x = x && typeof x === "object" ? x : {};
        var id = typeof x.id === "string" ? x.id : "";
        if (!SLUG_RE.test(id)) { bad(key + " id \"" + id + "\" must match " + SLUG_RE); return; }
        if (ids[id]) { bad(key + " id \"" + id + "\" is used twice"); return; }
        ids[id] = 1;
        var o = {}, k;
        for (k in x) if (has(x, k)) o[k] = x[k];
        o.name = x.name || id.charAt(0).toUpperCase() + id.slice(1);
        o.about = x.about || "";
        out.push(o);
      });
      return out.length ? out : defs.map(clone);
    };
    c.iconSets = listOf("iconSets", DEF_ICON_SETS);
    c.skins = listOf("skins", DEF_SKINS);
    c.fonts = listOf("fonts", DEF_FONTS).filter(function (f) {
      if (typeof f.stack === "string" && f.stack.trim()) return true;
      bad("fonts id \"" + f.id + "\" needs a stack (the CSS font-family it sets)"); return false;
    });
    if (!c.fonts.length) c.fonts = DEF_FONTS.map(clone);
    /* blocks and extra pages */
    c.blocks = [];
    var bseen = {};
    (isArr(raw.blocks) ? raw.blocks : []).forEach(function (b) {
      b = b && typeof b === "object" ? b : {};
      if (!ID_RE.test(b.id || "")) { bad("block id \"" + b.id + "\" must match " + ID_RE); return; }
      if (bseen[b.id]) { bad("block id \"" + b.id + "\" is used twice"); return; }
      bseen[b.id] = 1;
      c.blocks.push({ id: b.id, title: b.title || b.id, icon: b.icon || null, files: isArr(b.files) ? b.files.slice() : [] });
    });
    c.pages = (isArr(raw.pages) ? raw.pages : []).filter(function (p) { return p && p.href && p.title; }).map(function (p) { return { href: p.href, title: p.title }; });
    var cap = raw.capture && typeof raw.capture === "object" ? raw.capture : {};
    var base = typeof cap.base === "string" ? cap.base : "capture/";
    /* the selector attribute the capture marks parts with; explicit says the config named it (else the snapshot's own is followed) */
    var attrOk = typeof cap.attr === "string" && cap.attr !== "";
    if (cap.attr != null && !attrOk) bad("capture.attr must be an attribute name, such as \"data-testid\"");
    var why = attrOk ? attrWhy(cap.attr) : "";
    if (why) { bad("capture.attr \"" + cap.attr + "\" " + why); attrOk = false; }
    c.capture = { attr: attrOk ? cap.attr : "data-testid", explicit: attrOk, base: base && base.slice(-1) !== "/" ? base + "/" : base };
    c.tokens = raw.tokens && typeof raw.tokens === "object" ? raw.tokens : {};
    c.screen = raw.screen && typeof raw.screen === "object" ? raw.screen : null;
    c.strings = {};
    var k2;
    for (k2 in DEF_STRINGS) c.strings[k2] = DEF_STRINGS[k2];
    if (raw.strings && typeof raw.strings === "object") for (k2 in raw.strings) if (has(raw.strings, k2)) c.strings[k2] = String(raw.strings[k2]);
    c.problems = errs;
    errs.forEach(logErr);
    return c;
  }
  /* LAB.config() the normalised LAB_CONFIG (defaults filled, validated; problems console.error'd once); LAB.config(obj)
     replaces the source (tools and tests) */
  LAB.config = function (raw) {
    if (raw !== undefined) { CFG_RAW = raw; CFG = null; }
    var src = CFG_RAW !== undefined ? CFG_RAW : W.LAB_CONFIG;
    if (!CFG || src !== CFG_SRC) { CFG_SRC = src; CFG = normConfig(src); }
    return CFG;
  };
  /* the attribute the kit reads the capture by: the config's capture.attr when it names one, else the one the capture was
     taken with (LAB_SNAP.attr), else data-testid. A config that names a different one than the snapshot records is
     reported once, naming both and the two files, since every cell would read empty */
  LAB.captureAttr = function () {
    var c = LAB.config().capture, sn = W.LAB_SNAP, sa = sn && typeof sn.attr === "string" && sn.attr && !attrWhy(sn.attr) ? sn.attr : "";
    if (c.explicit) {
      if (sa && sa !== c.attr) _.once("attr-mismatch", "LAB: capture.attr is \"" + c.attr + "\" in lab.config.js but the capture was taken with \"" + sa +
        "\" (capture/snapshot.js records it): the kit follows the config, so cells will read empty. Make the two agree, or drop capture.attr from lab.config.js to follow the snapshot.");
      return c.attr;
    }
    return sa || c.attr;
  };
  LAB.str = function (key) { var s = LAB.config().strings; return has(s, key) ? s[key] : key; };
  LAB.densityName = function (n) { var d = LAB.config().densities; return d[n - 1] != null ? d[n - 1] : String(n); };
  LAB.densities = function () { var N = LAB.config().N, out = []; for (var i = 1; i <= N; i++) out.push(i); return out; };
  var NLEV = function () { return LAB.config().N; };
  _.N = NLEV;
  /* icon sets and skins as maps, for validation and the rail */
  LAB.iconSetsFor = function (def) {
    var sets = LAB.config().iconSets.slice();
    if (def && def.art && def.art.id && !find(sets, def.art.id)) sets.push({ id: def.art.id, name: def.art.name || def.art.id, about: def.art.about || "", art: true });
    return sets;
  };
  /* what a set does when a block draws an icon: "none" off, "tint" in a toned square, "art" the block's own image, else a line icon */
  _.iconKind = function (def, setId) {
    if (def && def.art && def.art.id === setId) return "art";
    var s = find(LAB.config().iconSets, setId);
    if (s && (s.kind === "none" || s.kind === "tint" || s.kind === "line")) return s.kind;
    return setId === "none" ? "none" : setId === "tint" ? "tint" : "line";
  };
  LAB.stateLetter = { show: "S", fold: "F", hide: "H" };

  /* ---------- env: storage + hash injection (the kit never reaches for localStorage / location on its own in node) ---------- */
  var ENV = {};
  var inBrowser = function () { return typeof W.document !== "undefined" && W.document != null; };
  /* LAB.env({storage, hash}): storage is a localStorage-like {getItem,setItem,removeItem} (null = none); hash is
     {get(): string, set(string)} (null = none). Left alone, a browser gets window.localStorage and location. */
  LAB.env = function (o) {
    if (o && typeof o === "object") {
      if (has(o, "storage")) ENV.storage = o.storage;
      if (has(o, "hash")) ENV.hash = o.hash;
    }
    return ENV;
  };
  function storage() {
    if (ENV.storage !== undefined) return ENV.storage;
    if (!inBrowser()) return null;
    try { return W.localStorage || null; } catch (e) { return null; }
  }
  var rd = function (k) { var s = storage(); if (!s) return null; try { return s.getItem(k); } catch (e) { return null; } };
  var wr = function (k, v) { var s = storage(); if (!s) return; try { s.setItem(k, v); } catch (e) { /* storage blocked: the line still copies */ } };
  var rm = function (k) { var s = storage(); if (!s) return; try { s.removeItem(k); } catch (e) { /* storage blocked */ } };
  /* block lines live at "<storage>:<blockId>", lab-wide keys (skin, mode, railFolds, railTab) at "<storage>::<key>": a block id
     never holds ':', so the two never meet */
  var bkey = function (id) { return LAB.config().storage + ":" + id; };
  var lkey = function (k) { return LAB.config().storage + "::" + k; };
  LAB.store = {
    get: function (id) { return rd(bkey(id)); },
    set: function (id, line) { wr(bkey(id), line); },
    del: function (id) { rm(bkey(id)); },
    getLab: function (k) { return rd(lkey(k)); },
    setLab: function (k, v) { wr(lkey(k), v); },
    delLab: function (k) { rm(lkey(k)); },
    key: bkey, labKey: lkey,
    railFolds: function () { try { var o = JSON.parse(rd(lkey("railFolds"))); return o && typeof o === "object" ? o : {}; } catch (e) { return {}; } },
    setRailFolds: function (o) { wr(lkey("railFolds"), JSON.stringify(o || {})); },
    /* the rail's open tab, lab-wide (every block, every variant): the viewer's own convenience, never in the hash or the lines */
    railTab: function () { var t = rd(lkey("railTab")); return t ? String(t) : "shape"; },
    setRailTab: function (id) { wr(lkey("railTab"), String(id)); }
  };
  LAB.hash = function () {
    var h = ENV.hash;
    if (h === undefined) {
      if (!inBrowser()) return "";
      try { return String(W.location.hash || ""); } catch (e) { return ""; }
    }
    try { return h && h.get ? String(h.get() || "") : ""; } catch (e2) { return ""; }
  };
  LAB.setHash = function (s) {
    var h = ENV.hash;
    s = String(s).charAt(0) === "#" ? String(s) : "#" + s;
    if (h === undefined) {
      if (!inBrowser()) return;
      try { W.history.replaceState(null, "", s); } catch (e) { /* a sandboxed frame: the hash stays as it was */ }
      return;
    }
    try { if (h && h.set) h.set(s); } catch (e2) { /* the injected hash refused */ }
  };

  /* ---------- markup: h("div.cls", {attrs}, ...children) -> Raw; strings are escaped, Raw is not ---------- */
  function Raw(s) { this.__html = s; }
  Raw.prototype.toString = function () { return this.__html; };
  _.Raw = Raw;
  LAB.raw = function (s) { return new Raw(String(s)); };
  LAB.isRaw = function (x) { return x instanceof Raw; };
  function kids(list, out) {
    for (var i = 0; i < list.length; i++) {
      var k = list[i];
      if (k == null || k === false || k === "") continue;
      if (isArr(k)) kids(k, out);
      else out.push(k instanceof Raw ? k.__html : esc(k));
    }
    return out;
  }
  _.kids = kids;
  var VOID = /^(img|input|br|hr|meta|link|source|area|col|wbr)$/;
  LAB.h = function (sel, attrs) {
    var parts = String(sel).split("."), tag = parts[0] || "div", cls = parts.slice(1), a = "";
    var rest = Array.prototype.slice.call(arguments, 2);
    if (attrs != null && (typeof attrs !== "object" || attrs instanceof Raw || isArr(attrs))) { rest.unshift(attrs); attrs = null; }
    if (attrs) for (var k in attrs) {
      if (!has(attrs, k)) continue;
      var v = attrs[k];
      if (v == null || v === false) continue;
      if (k === "class") { if (v !== "") cls.push(v); }
      else a += " " + k + (v === true ? "" : '="' + esc(v) + '"');
    }
    var cs = cls.join(" ").replace(/\s+/g, " ").trim();
    if (cs) a = ' class="' + esc(cs) + '"' + a;
    return new Raw("<" + tag + a + ">" + (VOID.test(tag) ? "" : kids(rest, []).join("") + "</" + tag + ">"));
  };
  var h = LAB.h;
  /* a part's corner where no region title takes it (ctx.arrange): its own row over the part, right-aligned */
  LAB.cornerRow = function (node) { return h("div.bv-row.bv-corner.bv-corner-in", node); };

  /* ---------- the primitives variants draw with (lab.css styles the bv-* classes) ---------- */
  var U = (LAB.ui = {});
  U.tone = function (t) { return t ? "bv-" + t : ""; };
  /* the texts a list's columns can set apart (0.8.2): data-bl-tc="label" on a name, "value" on what it says */
  U.chip = function (text, tone, icon) { return text ? h("span.bv-chip", { class: U.tone(tone) }, icon || null, h("span", { "data-bl-tc": "value" }, text)) : null; };
  U.dot = function (tone) { return h("span.bv-dot", { class: U.tone(tone) }); };
  U.bar = function (pct, tone) {
    var p = Math.max(0, Math.min(100, pct || 0));
    return h("span.bv-bar", { class: U.tone(tone) }, h("i", { style: "width:" + p.toFixed(1) + "%" }));
  };
  U.kv = function (k, v, tone, sub) { return v == null || v === "" ? null : h("div.bv-kv", h("span.bv-k", { "data-bl-tc": "label" }, k), h("span.bv-v", { class: U.tone(tone), "data-bl-tc": "value" }, v), sub ? h("span.bv-kv-sub", sub) : null); };
  U.tile = function (k, v, sub, tone) { return v == null || v === "" ? null : h("div.bv-tile", h("span.bv-k", { "data-bl-tc": "label" }, k), h("span.bv-big", { class: U.tone(tone), "data-bl-tc": "value" }, v), sub ? h("span.bv-sub", sub) : null); };
  /* tone colours the title (ok, bad, warn, info) */
  U.sec = function (title, icon, body, extra, tone) {
    var b = kids([body], []).join("");
    return b ? h("section.bv-sec", h("div.bv-sec-h", { class: U.tone(tone) }, icon || null, h("span", title), extra || null), LAB.raw(b)) : null;
  };
  U.btn = function (text, icon, pri) { return h("button.bv-btn", { class: pri ? "bv-pri" : "", type: "button" }, icon || null, text ? h("span", text) : null); };
  /* a series of numbers as a filled line */
  U.spark = function (series, tone, height) {
    var n = series.length, max = Math.max.apply(null, series.concat([1])), H = height || 28;
    if (!n) return null;
    var pts = series.map(function (v, i) { return (n === 1 ? 0 : (i / (n - 1)) * 100).toFixed(2) + "," + (H - (v / max) * (H - 2)).toFixed(2); });
    return LAB.raw('<svg class="bv-spark ' + U.tone(tone) + '" viewBox="0 0 100 ' + H + '" preserveAspectRatio="none" height="' + H + '"><polygon points="0,' + H + " " + pts.join(" ") + " 100," + H + '"/><polyline points="' + pts.join(" ") + '"/></svg>');
  };
  /* a share (0-1) drawn three ways: a thin meter, a small ring, ten blocks; and a status word */
  var clamp01 = function (f) { return Math.max(0, Math.min(1, f || 0)); };
  U.meter = function (f, tone) { return h("span.bv-meter", { class: U.tone(tone) }, h("i", { style: "width:" + (clamp01(f) * 100).toFixed(1) + "%" })); };
  U.ring = function (f, tone, size) {
    var s = size || 22, r = s / 2 - 3, c = 2 * Math.PI * r;
    return LAB.raw('<svg class="bv-mring ' + U.tone(tone) + '" width="' + s + '" height="' + s + '" viewBox="0 0 ' + s + " " + s + '"><circle class="bg" cx="' + s / 2 + '" cy="' + s / 2 + '" r="' + r +
      '"/><circle class="fg" cx="' + s / 2 + '" cy="' + s / 2 + '" r="' + r + '" stroke-dasharray="' + (c * clamp01(f)).toFixed(1) + " " + c.toFixed(1) + '"/></svg>');
  };
  U.blocks10 = function (f, tone) { var n = Math.round(clamp01(f) * 10), out = []; for (var i = 0; i < 10; i++) out.push(h("i", { class: i < n ? "on" : "" })); return h("span.bv-blocks10", { class: U.tone(tone) }, out); };
  U.word = function (text, tone) { return text ? h("span.bv-word", { class: U.tone(tone) }, text) : null; };
  /* one row of tick cells, each a tone */
  U.cells = function (tones, open) {
    var w = 100 / Math.max(tones.length, 1);
    return LAB.raw('<svg class="bv-cells" viewBox="0 0 100 4" preserveAspectRatio="none">' + tones.map(function (t, i) {
      return '<rect class="bv-c-' + t + (open === i ? " bv-c-open" : "") + '" x="' + (i * w + w * 0.06).toFixed(3) + '" y="0" width="' + (w * 0.88).toFixed(3) + '" height="4"/>';
    }).join("") + "</svg>");
  };
  /* tabs a variant can draw: buttons and panes inside one data-bl-tabs container; the stage switches them. The look
     is segmented (default), underline or pills; "accordion" draws each pane as its own disclosure instead.
     opt.open is the tab drawn open (the first by default); opt.key names the set, and the stage then keeps the
     tab picked in it across redraws for as long as opt.open stays the same (_.tabmem). A tab may bring its own
     button attributes (t.attrs) and an icon (t.icon) before its label */
  var TABMEM = (_.tabmem = Object.create(null));
  U.tabs = function (list, look, opt) {
    opt = opt || {};
    list = list.filter(function (t) { return t && t.body; });
    if (!list.length) return null;
    var ids = list.map(function (t) { return t.id; }), first = ids.indexOf(opt.open) >= 0 ? opt.open : ids[0];
    var mem = opt.key && TABMEM[opt.key], open = mem && mem.def === first && ids.indexOf(mem.id) >= 0 ? mem.id : first;
    var attrs = function (t, base) { var a = base; Object.keys(t.attrs || {}).forEach(function (k) { a[k] = t.attrs[k]; }); return a; };
    if (look === "accordion") return h("div.bv-accs", list.map(function (t) { return h("details.bv-acc", { open: t.id === open }, h("summary", t.icon || null, t.label), h("div.bv-pane.on", t.body)); }));
    return h("div.bv-tabs", { "data-bl-tabs": opt.key || "", "data-bl-tabs-def": opt.key ? first : null, class: look ? "bv-tabs-" + look : "" },
      h("div.bv-tabbar", { role: "tablist" }, list.map(function (t) {
        return h("button.bv-tab", attrs(t, { class: t.id === open ? "on" : "", type: "button", role: "tab", "aria-selected": t.id === open ? "true" : "false", "data-bl-tab": t.id }), t.icon || null, t.label ? h("span.bv-tab-l", t.label) : null);
      })),
      list.map(function (t) { return h("div.bv-pane", { class: t.id === open ? "on" : "", role: "tabpanel", "data-bl-pane": t.id }, t.body); }));
  };
  /* sections a variant lets you fold: a header button carrying data-bl-fold and its box carrying data-bl-foldbox, one
     key. Folds are kept by key for the page's life, so a redraw draws them folded again, and every copy of a key on
     the page folds together (LAB.toggleFold, in lab-capture.js, flips them in the document) */
  var FOLDS = (_.folds = Object.create(null));
  LAB.folded = function (key) { return FOLDS[key] === true; };

  /* ---------- icons: block-registered -> LAB_SNAP.icons -> LAB_ICONS -> null (and the miss is remembered) ---------- */
  var BLOCK_ICONS = {}, MISSING = {};
  var ICON_ALIAS = {
    "alert-triangle": "triangle-alert", "alert-circle": "circle-alert", "check-circle": "circle-check", "x-circle": "circle-x",
    "help-circle": "circle-help", "filter": "funnel", "home": "house", "edit": "square-pen", "trash": "trash-2", "more-horizontal": "ellipsis",
    "more-vertical": "ellipsis-vertical", "cog": "settings", "unlock": "lock-open", "bar-chart": "chart-no-axes-column", "loader": "loader-circle"
  };
  /* LAB.icons({name: "<svg inner>" | {vb: "0 0 20 20", d: "<inner>"}}) registers icons a block draws that the kit set lacks */
  LAB.icons = function (map) {
    if (map && typeof map === "object") Object.keys(map).forEach(function (k) { BLOCK_ICONS[k] = map[k]; delete MISSING[k]; });
    return BLOCK_ICONS;
  };
  var iconFrom = function (x) {
    if (typeof x === "string") return { vb: "0 0 24 24", d: x };
    if (x && typeof x === "object" && typeof x.d === "string") return { vb: x.vb || "0 0 24 24", d: x.d };
    return null;
  };
  LAB.iconDef = function (name) {
    var tables = [BLOCK_ICONS, W.LAB_SNAP && W.LAB_SNAP.icons, W.LAB_ICONS], names = [name];
    if (has(ICON_ALIAS, name)) names.push(ICON_ALIAS[name]);
    for (var n = 0; n < names.length; n++) for (var i = 0; i < tables.length; i++) {
      var t = tables[i];
      if (t && has(t, names[n])) { var d = iconFrom(t[names[n]]); if (d) return d; }
    }
    return null;
  };
  LAB.svg = function (name, size) {
    var d = LAB.iconDef(name);
    if (!d) { MISSING[name] = 1; return null; }
    var s = size || 14;
    return LAB.raw('<svg class="bv-svg" viewBox="' + esc(d.vb) + '" width="' + s + '" height="' + s + '" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d.d + "</svg>");
  };
  LAB.missingIcons = function () { return Object.keys(MISSING).sort(); };
  LAB.iconNames = function () {
    var seen = {};
    [BLOCK_ICONS, W.LAB_SNAP && W.LAB_SNAP.icons, W.LAB_ICONS].forEach(function (t) { if (t) Object.keys(t).forEach(function (k) { seen[k] = 1; }); });
    return Object.keys(seen).sort();
  };

  /* the app's tokens as custom properties for every piece root (contract section 6) */
  var TOKEN_VARS = { font: "--app-font", bg: "--app-bg", fg: "--app-fg", muted: "--app-muted", surface: "--app-surface", border: "--app-border",
    accent: "--app-accent", accentFg: "--app-accent-fg", radius: "--app-radius", mono: "--app-mono", heading: "--app-heading" };
  LAB.appStyle = function () {
    var snap = (W.LAB_SNAP && W.LAB_SNAP.tokens) || {}, own = LAB.config().tokens || {}, out = "", got = {};
    Object.keys(TOKEN_VARS).forEach(function (k) {
      var v = has(own, k) && own[k] != null && own[k] !== "" ? own[k] : snap[k];
      if (v != null && v !== "") { out += TOKEN_VARS[k] + ":" + String(v).replace(/[;{}<>]/g, "") + ";"; got[k] = 1; }
    });
    /* headings follow the body font until the app draws them in another */
    if (!got.heading) out += "--app-heading:var(--app-font);";
    return out;
  };

  /* ---------- a variant's view of its fields at one density ---------- */
  var liveOpts = function () { var st = LAB._st; return (st && st.V && st.V.opts) || {}; };
  /* a variant's own priorities: a map, or a function of the options for a variant whose room changes what it reads */
  function prioOf(def, variant, fid, opts) {
    var p = typeof variant.prio === "function" ? variant.prio(opts || liveOpts()) : variant.prio;
    if (p && p[fid] != null) return p[fid];
    var f = find(def.fields, fid);
    return f ? f.prio : NLEV();
  }
  function autoState(p, d) { return p <= d ? "show" : p === d + 1 ? "fold" : "hide"; }
  /* the options a priority function reads that would move this field's state at this density: whatever draws the
     field depends on them */
  function prioDeps(def, variant, fid, d, opts, rec) {
    if (typeof variant.prio !== "function") return;
    var read = {}, spy = {};
    Object.keys(opts || {}).forEach(function (k) { Object.defineProperty(spy, k, { enumerable: true, get: function () { read[k] = 1; return opts[k]; } }); });
    var now = autoState(prioOf(def, variant, fid, spy), d);
    Object.keys(read).forEach(function (k) {
      var o = find(def.options || [], k);
      if (o && o.values.some(function (x) {
        var t = {}, j;
        for (j in opts) t[j] = opts[j];
        t[k] = x[0];
        return autoState(prioOf(def, variant, fid, t), d) !== now;
      })) rec[k] = 1;
    });
  }
  /* the block's "+ more" row is not one of its fields, but it pins like one: Auto draws it when a field folds, hide
     never does - a folded field is then drawn nowhere on the block (the Fields tab still lists it), so there Fold works as Hide */
  var MORE = "more";
  var morePin = function (k, s) { return k === MORE && s === "hide"; };
  function fieldState(def, variant, d, V, fid) { return (V.fields && V.fields[fid]) || autoState(prioOf(def, variant, fid, V.opts), d); }
  /* data-bl-f on the first opening tag (a custom tag with a hyphen, leading whitespace both fine) */
  var mark = function (fid, html) { return html.replace(/^(\s*<[a-zA-Z][a-zA-Z0-9-]*)/, '$1 data-bl-f="' + esc(fid) + '"'); };
  /* a field's type (the Fields tab's size and font) as the style of its first tag: a style it has keeps its rules, the type's
     come after them and win. Every variant takes it, the one flagged today: true too (that flag is the port checklist's); the
     Today frame is the capture as it ships and never passes through ctx.f, so it is never typed */
  _.typeCss = function (t) {
    var out = [], f = t && t.font ? find(LAB.config().fonts, t.font) : null;
    if (t && t.size && _.sizeOf(t.size)) out.push("font-size:" + t.size);
    if (f) out.push("font-family:" + f.stack);
    return out.join(";");
  };
  var typed = function (html, t) {
    var css = _.typeCss(t), m = css ? /^(\s*<[a-zA-Z][a-zA-Z0-9-]*)([^>]*?)(\/?)>/.exec(html) : null;
    if (!m) return html;
    var attrs = m[2], sm = /\sstyle="([^"]*)"/.exec(attrs);
    attrs = sm ? attrs.replace(sm[0], ' style="' + (sm[1].trim() ? sm[1].replace(/;?\s*$/, ";") : "") + esc(css) + '"') : attrs + ' style="' + esc(css) + '"';
    return m[1] + attrs + m[3] + ">" + html.slice(m[0].length);
  };
  /* a column of a list (0.8.2): the first tag in the field marked data-bl-tc="<column>" takes the column's type */
  var typedIn = function (html, col, t) {
    var css = _.typeCss(t), re = new RegExp('<[a-zA-Z][a-zA-Z0-9-]*(?:\\s[^>]*)?\\sdata-bl-tc="' + String(col).replace(/[^a-z0-9-]/g, "") + '"[^>]*>'), m = css ? re.exec(html) : null;
    if (!m) return html;
    var tag = m[0], end = /\/?>$/.exec(tag)[0], body = tag.slice(0, tag.length - end.length), sm = /\sstyle="([^"]*)"/.exec(body);
    body = sm ? body.replace(sm[0], ' style="' + (sm[1].trim() ? sm[1].replace(/;?\s*$/, ";") : "") + esc(css) + '"') : body + ' style="' + esc(css) + '"';
    return html.slice(0, m.index) + body + end + html.slice(m.index + tag.length);
  };
  _.prioOf = prioOf; _.autoState = autoState; _.prioDeps = prioDeps; _.MORE = MORE; _.morePin = morePin; _.fieldState = fieldState; _.mark = mark;

  /* a part's look: the owner's pick, else the variant's own default, else the recommended look */
  function recStyle(part) { return (part.styles.filter(function (s) { return s.rec; })[0] || part.styles[0]).id; }
  function baseStyle(variant, part) { return (variant.parts && variant.parts[part.id]) || recStyle(part); }
  function styleOf(def, variant, V, pid) {
    var part = find(def.parts || [], pid);
    if (!part) return null;
    return (V.parts && V.parts[pid]) || baseStyle(variant, part);
  }
  _.recStyle = recStyle; _.baseStyle = baseStyle; _.styleOf = styleOf;

  /* ---------- the order: def.order lists the parts that move; the view keeps the arrangement as one string - regions
     split by "/", the parts in each by "," - shared by every mode. Empty: the block's recommended regions (def.orderRec),
     or each variant's own order where it has none; "one" is the variant's own order as one list ---------- */
  function orderOf(def, s) {
    var ids = (def.order || []).map(function (o) { return o.id; }), seen = {};
    return String(s || "").split("/").map(function (r) {
      return r.split(",").filter(function (id) { if (ids.indexOf(id) < 0 || seen[id]) return false; seen[id] = 1; return true; });
    }).filter(function (r) { return r.length; });
  }
  var orderStr = function (rs) { return rs.filter(function (r) { return r.length; }).map(function (r) { return r.join(","); }).join("/"); };
  /* the arrangement written down: the recommended regions as empty, "one" kept where it differs from empty */
  var orderNorm = function (def, s) {
    if (s === "one") return def.orderRec ? "one" : "";
    var n = orderStr(orderOf(def, s));
    return def.orderRec && n === orderStr(orderOf(def, def.orderRec)) ? "" : n;
  };
  /* the arrangement drawn: the owner's, else the recommended regions; empty for one list */
  var orderNow = function (def, v) { return v.order === "one" ? "" : v.order || def.orderRec || ""; };
  /* the regions a variant draws from its parts (ids): the arrangement's, anything it leaves out in a last region */
  function regionsFor(def, s, ids) {
    var rs = orderOf(def, s).map(function (r) { return r.filter(function (id) { return ids.indexOf(id) >= 0; }); }).filter(function (r) { return r.length; });
    var placed = [].concat.apply([], rs), rest = ids.filter(function (id) { return placed.indexOf(id) < 0; });
    return rest.length ? rs.concat([rest]) : rs;
  }
  var drawnNode = function (n) { return isArr(n) ? n.some(drawnNode) : n != null && n !== false && n !== ""; };
  _.orderOf = orderOf; _.orderStr = orderStr; _.orderNorm = orderNorm; _.orderNow = orderNow; _.regionsFor = regionsFor; _.drawnNode = drawnNode;

  /* ---------- the draw context ---------- */
  /* pick: { part, style } - the Components view draws one part in a look the owner has not picked yet. data is what the
     block's extract returned (ctx.part draws a part from it). ctx.deps records what the drawing consulted - fields,
     other parts' looks, options, the icon set, the density, the variant - so the Components view can light the rail
     controls that change it */
  function makeCtx(def, variant, d, V, pick, data) {
    var folds = [], hovers = [], deps = { f: {}, c: {}, o: {}, ic: false, d: false, variant: false }, depth = 0, vcopy = null;
    var nameOf = function (fid) { var f = find(def.fields, fid); return f ? f.short || f.label : fid; };
    /* a field, option or part the drawing consults that the block never declared: its node would always draw and its rail pin do
       nothing, so it is named once per block (a console error, which the check fails on) */
    var undecl = function (kind, list, id) {
      if (!find(list, id) && !(kind === "field" && id === MORE)) _.once("undecl:" + kind + ":" + def.id + ":" + id, def.id + ": " + kind + " '" + id + "' is " + (kind === "field" ? "drawn" : "read") + " but not declared in " + kind + "s");
    };
    var state = function (fid) { undecl("field", def.fields, fid); deps.f[fid] = 1; if (!(V.fields && V.fields[fid])) prioDeps(def, variant, fid, d, V.opts, deps.o); return fieldState(def, variant, d, V, fid); };
    /* ctx.state(fid) is the field's state, as the origin drew it; coerced to a string it is the previewed state's key (also ctx.stateKey) */
    state.toString = function () { return String(V.state == null ? "" : V.state); };
    var ctx = {
      piece: def.id, deps: deps, stateKey: V.state,
      o: function (id) { undecl("option", def.options, id); deps.o[id] = 1; return V.opts[id]; },
      c: function (pid) { undecl("part", def.parts, pid); deps.c[pid] = 1; return pick && pick.part === pid ? pick.style : styleOf(def, variant, V, pid); },
      state: state,
      on: function (fid) { return state(fid) === "show"; },
      /* the field's markup when it shows; parked for ctx.more() when it folds; nothing when it hides */
      f: function (fid, node) {
        undecl("field", def.fields, fid);
        /* a field handed nothing to draw (a look without it, a capture without it) cannot change the part */
        if (node == null || node === false || node === "") return null;
        deps.f[fid] = 1;
        var html = node instanceof Raw ? node.__html : kids([node], []).join("");
        if (!html) return null;
        var s = state(fid);
        if (s === "hide") return null;
        html = mark(fid, html);
        if (V.type && V.type[fid]) html = typed(html, V.type[fid]);
        if (V.type && _.colsOf) _.colsOf(def, fid).forEach(function (c) { var t = V.type[fid + "." + c.id]; if (t) html = typedIn(html, c.id, t); });
        if (s === "fold") { folds.push({ fid: fid, html: html }); return null; }
        return LAB.raw(html);
      },
      /* a field drawn once per list item: a fold cannot park N copies in the drawer, so it folds to the item's
         tooltip and the drawer line names it once */
      fi: function (fid, node) {
        if (state(fid) === "fold") { if (hovers.indexOf(fid) < 0) hovers.push(fid); return null; }
        return ctx.f(fid, node);
      },
      /* the folds parked since the last take or more, for a variant that places them itself: ctx.more(word, taken) draws
         them where it likes (a head's folds in the head, the rest at the foot) */
      take: function () { return folds.splice(0); },
      /* the "+ N more" disclosure. Idempotent: whatever it drew is spent, so a second call (the variant's, then the
         frame's) draws nothing - never an empty details */
      more: function (word, taken) {
        var hover = !taken && hovers.length ? h("p.bv-more-hover", "On hover: " + hovers.splice(0).map(nameOf).join(", ")) : null;
        var items = taken ? taken.slice() : folds.splice(0);
        if (!items.length) return hover;
        deps.f[MORE] = 1;
        if (V.fields && V.fields[MORE] === "hide") return hover;
        /* a field drawn in two places folds as one */
        var fids = items.map(function (i) { return i.fid; }).filter(function (f, n, a) { return a.indexOf(f) === n; });
        var names = fids.map(nameOf);
        return [h("details.bv-more", { "data-bl-f": MORE }, h("summary", h("span.bv-more-n", "+" + fids.length), " ", word || LAB.str("more"), h("span.bv-more-names", " · " + names.join(", "))),
          h("div.bv-more-body", items.map(function (i) { return LAB.raw(i.html); }))), hover];
      },
      /* a variant's parts in its own order, [[id, node], ...]: as they come with no arrangement, else in the regions (the
         Order card's, the block's recommended ones until then), each a section the look (opt.look) sets apart and that
         names the parts it holds (data-bv-has), so a look can tell one region from another - and, where the block
         passes one (opt.head, or def.heads: { place: "title" }), opens on a title that names what it holds. A part may hand
         its corner too ([id, node, corner]): the title takes it into its row when the title is the part's own (opt.head
         deletes it from the map it is given), else it heads the part, right-aligned */
      arrange: function (list, opt) {
        opt = opt || {};
        deps.order = list.map(function (p) { return { id: p[0], drawn: drawnNode(p[1]) }; });
        var now = orderNow(def, V), corner = {}, by = {};
        list.forEach(function (p) { if (p[2] && drawnNode(p[1])) corner[p[0]] = p[2]; by[p[0]] = p[1]; });
        var cornered = function (id, node) { return corner[id] ? [LAB.cornerRow(corner[id]), node] : node; };
        /* opt.wrap draws the regions itself, handed each region's ids, its place and its parts drawn; one list is one region */
        var wrapped = function (rs) {
          return opt.wrap(rs.map(function (r) { return { ids: r.slice(), at: r.at, body: r.map(function (id) { return cornered(id, by[id]); }) }; }), corner);
        };
        if (!now || !(def.order || []).length) {
          if (!opt.wrap) return list.map(function (p) { return cornered(p[0], p[1]); });
          var one = list.filter(function (p) { return drawnNode(p[1]); }).map(function (p) { return p[0]; });
          one.at = 1;
          return wrapped(one.length ? [one] : []);
        }
        /* each region keeps its place in the arrangement (data-bv-at of data-bv-all), so a look that gives places a
           role (leading, centre, trailing) holds it when a region before it draws nothing */
        var all = regionsFor(def, now, list.map(function (p) { return p[0]; }));
        var rs = all.map(function (r, k) { var x = r.filter(function (id) { return drawnNode(by[id]); }); x.at = k + 1; return x; }).filter(function (r) { return r.length; });
        if (opt.wrap) return wrapped(rs);
        return h("div.bv-regions", { class: "bv-rg-" + (opt.look || "card"), "data-bv-regions": String(rs.length), "data-bv-all": String(all.length) },
          rs.map(function (r, i) {
            var hd = opt.head ? opt.head(r, corner) : def.heads && def.heads[String(r.at)] ? h("div.bv-region-h", def.heads[String(r.at)]) : null;
            return h("section.bv-region", { "data-bv-region": String(i + 1), "data-bv-at": String(r.at), "data-bv-has": r.join(" ") }, hd, r.map(function (id) { return cornered(id, by[id]); }));
          }));
      },
      /* an icon in the chosen set: line (the kit's set) | tinted (in a toned square) | the block's art image | off */
      ic: function (name, opt) {
        opt = opt || {};
        /* always + bare without art draws the same line icon in every set */
        if (!(opt.always && opt.bare && !opt.art)) deps.ic = true;
        var kind = _.iconKind(def, V.icons);
        if (kind === "none" && !opt.always) return null;
        if (kind === "art" && opt.art) return h("img.bv-art", { src: opt.art, alt: "", width: opt.size || 16, height: opt.size || 16 });
        var svg = LAB.svg(name, opt.size);
        if (!svg) return null;
        if (kind === "tint" && !opt.bare) return h("span.bv-ict", { class: U.tone(opt.tone || "info") }, svg);
        return svg;
      },
      /* a part of this block drawn in the look the view picked for it (a variant reusing another part's drawing) */
      part: function (pid) {
        var part = find(def.parts || [], pid);
        if (!part || typeof part.draw !== "function" || data == null || depth > 3) return null;
        depth++;
        try { return part.draw(data, ctx); } finally { depth--; }
      },
      /* an element of the capture, replayed in its own app styles inside an isolation island */
      captured: function (el, opt) { return LAB.island ? LAB.island(el, opt) : null; }
    };
    Object.defineProperty(ctx, "d", { enumerable: true, get: function () { deps.d = true; return d; } });
    Object.defineProperty(ctx, "icons", { enumerable: true, get: function () { deps.ic = true; return V.icons; } });
    Object.defineProperty(ctx, "variant", { enumerable: true, get: function () { deps.variant = true; return variant.id; } });
    /* a block with screens: the layout a screen's own variant draws in (the one picked in Shape; a layout is its own), and
       the screen on show */
    Object.defineProperty(ctx, "layout", { enumerable: true, get: function () { deps.variant = true; return def.screens && _.screenAt && _.screenAt(def, variant.id) ? _.layoutOf(def, V).id : variant.id; } });
    Object.defineProperty(ctx, "screen", { enumerable: true, get: function () { var s = def.screens && _.screenOf ? _.screenOf(def, V) : null; return s ? s.id : null; } });
    /* a copy of the view, so a drawing can read mode, skin or the previewed state without moving anything */
    Object.defineProperty(ctx, "v", { enumerable: true, get: function () { if (!vcopy) { try { vcopy = clone(V); } catch (e) { vcopy = {}; } } return vcopy; } });
    return ctx;
  }
  _.makeCtx = makeCtx;

  /* a variant's width in px: one number, or one per density ({1: 64, 3: 200}) for a variant that grows, or a
     function of the density and the options; the block's own width is the fallback, in the same three shapes */
  function pickWidth(w, d, opts) {
    if (typeof w === "function") w = w(d, opts || liveOpts());
    if (w && typeof w === "object") {
      var keys = Object.keys(w).map(Number).filter(function (k) { return k === k; }).sort(function (a, b) { return a - b; });
      w = w[d] || w[keys.filter(function (k) { return k <= d; }).pop()] || w[keys[0]];
    }
    return typeof w === "number" && w > 0 ? w : null;
  }
  function widthOf(def, variant, d, opts) {
    return pickWidth(variant.width, d, opts) || pickWidth(def.width, d, opts) || 360;
  }
  var viewClass = function (def, variant, d, V, extra) {
    return ["bv-" + def.id, "bv-" + def.id + "-" + variant.id, "bv-d" + d, "bv-i-" + V.icons, "bv-skin-" + (V.skin || LAB.config().skins[0].id)].concat(extra ? [extra] : []).join(" ");
  };
  /* A cell with nothing to draw says which of three things happened, in words that point at the cause (data-bl-why):
     missing - the previewed state is not in the capture; empty - it is, but the block's extract found nothing in it (the
     selector attribute is the usual cause); error - the extract threw. cls is the paragraph's class, what the thing that drew nothing */
  function noneNote(def, V, data, cls, what) {
    var key = V.state == null ? "" : String(V.state), st = null, why, text, hint = "", i;
    for (i = 0; i < (def.states || []).length; i++) if (def.states[i].key === key) st = def.states[i];
    if (data && data.__error) { why = "error"; text = "Extract failed: " + data.__error; }
    else if (typeof LAB.doc !== "function" || !key || !LAB.doc(key)) { why = "missing"; text = LAB.str("noCapture") + (key ? ": " + key : ""); }
    else {
      why = "empty";
      text = what + " drew nothing for " + ((st && st.label) || key) + ".";
      hint = "Check that the selector attribute (" + (LAB.captureAttr ? LAB.captureAttr() : "capture.attr") + ") matches the capture.";
    }
    return h("p", { class: cls, "data-bl-why": why, title: hint || (why === "error" ? text : null) }, text, hint ? h("span.bv-none-hint", " " + hint) : null);
  }
  _.noneNote = noneNote;
  /* what one cell draws: the variant's markup in its frame, any folds it did not place appended */
  function drawPiece(def, variant, d, V, data, extraClass) {
    var ctx = makeCtx(def, variant, d, V, null, data), body;
    if (!data || data.__error) body = noneNote(def, V, data, "bv-none", def.title);
    else {
      try { body = variant.render(data, ctx); } catch (e) {
        _.once("render:" + def.id + ":" + variant.id, "LAB: block " + def.id + " variant " + variant.id + " threw while drawing: " + (e && e.message ? e.message : e));
        body = h("p.bv-none", { title: String(e && e.message ? e.message : e) }, "Draw failed");
      }
    }
    var rest = ctx.more();
    return h("div.bv", { class: viewClass(def, variant, d, V, extraClass), style: LAB.appStyle() + "width:" + widthOf(def, variant, d, V.opts) + "px" }, body, rest);
  }
  /* one part alone, in one look: the variant's frame and density (or den), so the piece's CSS still applies. .bare
     says the look drew no words of its own - every field it carries folded at that density. Null when it draws nothing */
  function drawPart(def, variant, part, sid, x, den, V) {
    den = den || V.density;
    var ctx = makeCtx(def, variant, den, V, { part: part.id, style: sid }, x);
    var inner = x ? kids([part.draw(x, ctx)], []).join("") : "", rest = kids([ctx.more()], []).join("");
    if (!inner) return null;
    var el = h("div.bv.bv-part", { class: viewClass(def, variant, den, V, "bv-pt-" + part.id), style: LAB.appStyle() + "width:" + (part.width || pickWidth(def.width, den, V.opts) || 360) + "px" }, LAB.raw(inner), LAB.raw(rest));
    el.bare = !inner.replace(/<[^>]*>/g, "").trim();
    el.deps = ctx.deps;
    return el;
  }
  /* what changes a part drawn in one look, as rail rows: the fields it consulted, the looks of the parts it consulted
     (its own first), the options it or its data read, the icon set, the density (read, or behind any field left to
     follow it), the variant (read, or deciding a consulted field's priority or a consulted part's default look). The
     skin and the previewed state change every part: "all" */
  function depsOf(def, variant, part, sid, deps, dataOpts, V) {
    var fields = Object.keys(deps.f), parts = Object.keys(deps.c).filter(function (c) { return c !== part.id; }), opts = Object.keys(deps.o);
    Object.keys(dataOpts || {}).forEach(function (o) { if (opts.indexOf(o) < 0) opts.push(o); });
    var loose = fields.filter(function (f) { return !(V.fields && V.fields[f]); });
    var prios = def.variants.map(function (v) { return typeof v.prio === "function" ? v.prio(V.opts || {}) : v.prio || {}; });
    var byVariant = deps.variant || loose.some(function (f) { return prios.some(function (p) { return p[f] != null; }); }) ||
      parts.some(function (c) { return !(V.parts && V.parts[c]) && def.variants.some(function (v) { return v.parts && v.parts[c]; }); });
    var x = [];
    if (deps.ic) x.push("icons");
    if (deps.d || loose.length) x.push("density");
    if (byVariant) x.push("variant");
    return { part: part.id, look: sid, f: fields, c: parts, o: opts, x: x };
  }
  function counts(def, variant, d, V) {
    var c = { show: 0, fold: 0, hide: 0 };
    def.fields.forEach(function (f) { if ((!f.only || f.only.indexOf(variant.id) >= 0) && !(_.unlisted && _.unlisted(def, "field", f.id, V))) c[fieldState(def, variant, d, V, f.id)]++; });
    return c;
  }
  _.pickWidth = pickWidth; _.widthOf = widthOf; _.drawPiece = drawPiece; _.drawPart = drawPart; _.depsOf = depsOf; _.counts = counts; _.viewClass = viewClass;

  /* public: pure, take the def, the variant and the view explicitly. The by-id forms the pages call (LAB.fieldState(id, v, fid),
     LAB.widthOf(id, v), LAB.styleOf ...) are in lab-core-lines.js; the def-taking forms of those are LAB._.<name> */
  LAB.makeCtx = makeCtx; LAB.drawPiece = drawPiece; LAB.drawPart = drawPart; LAB.depsOf = depsOf; LAB.recStyle = recStyle;
  LAB.orderOf = orderOf; LAB.orderStr = orderStr; LAB.orderNorm = orderNorm; LAB.orderNow = orderNow; LAB.regionsFor = regionsFor;
  LAB.MORE = MORE; LAB.morePin = morePin;
})();
