/* gabe-lab kit - lab-glyphs.js: the small drawings the rail's controls carry, so each reads at a glance.
 *
 * window.LAB_GLYPHS holds generic glyphs drawn on lucide's 24-unit grid with its 2-unit stroke (they sit with the icons):
 * a fill gauge per density for any dial of 2 to 6 levels, a screen of panels per mode (derived from the mode's density),
 * the icon-set glyphs (line, tinted, off), the skin glyphs (today, a rounded-glass one), the view switches (matrix, focus,
 * parts), a placement set (top, bottom, left, right, centre, off) and the sketch renderer that turns a block's wireframe rows into a glyph. LAB.glyph(spec) draws any of them and a
 * block's own: glyph (svg inner markup, or "@lucide-name") beats sketch beats the monogram - the first letters of the name
 * in a rounded square - so a control never draws blank. Loads before lab-core.js, so it only uses LAB at call time. ES5. */
(function () {
  "use strict";
  var W = typeof window !== "undefined" ? window : globalThis;
  var LAB = (W.LAB = W.LAB || {});
  var isArr = Array.isArray;
  var ESC = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return ESC[c]; }); };
  var num = function (x) { return Math.round(x * 100) / 100; };

  /* outline rect, filled rect, dim filled rect, line, circle, path (filled when asked) */
  var R = function (x, y, w, h, r) { return '<rect x="' + num(x) + '" y="' + num(y) + '" width="' + num(w) + '" height="' + num(h) + '" rx="' + (r || 0) + '"/>'; };
  var F = function (x, y, w, h, r) { return '<rect x="' + num(x) + '" y="' + num(y) + '" width="' + num(w) + '" height="' + num(h) + '" rx="' + (r || 0) + '" fill="currentColor" stroke="none"/>'; };
  var D = function (x, y, w, h, r) { return '<rect x="' + num(x) + '" y="' + num(y) + '" width="' + num(w) + '" height="' + num(h) + '" rx="' + (r || 0) + '" fill="currentColor" fill-opacity=".3" stroke="none"/>'; };
  var L = function (x1, y1, x2, y2) { return '<path d="M' + num(x1) + " " + num(y1) + "L" + num(x2) + " " + num(y2) + '"/>'; };
  var C = function (cx, cy, r) { return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '"/>'; };
  var P = function (d, fill) { return '<path d="' + d + '"' + (fill ? ' fill="currentColor" stroke="none"' : "") + "/>"; };
  var cat = function () { return Array.prototype.join.call(arguments, ""); };
  var each = function (xs, ys, fn) { var out = ""; ys.forEach(function (y) { xs.forEach(function (x) { out += fn(x, y); }); }); return out; };
  var screen = R(2, 4, 20, 16, 2);

  /* density: N rows, as many lit as the density shows, spread over the same height whatever N is */
  var density = {};
  [2, 3, 4, 5, 6].forEach(function (N) {
    density[N] = {};
    for (var n = 1; n <= N; n++) {
      var out = "";
      for (var i = 0; i < N; i++) out += '<path d="M4 ' + num(6 + (i * 12) / (N - 1)) + 'H20"' + (i < n ? "" : ' stroke-opacity=".28"') + "/>";
      density[N][n] = out;
    }
  });

  /* mode: a screen of panels, more and smaller at a low density, fewer and larger at a high one (grid shapes, richest first) */
  var SHAPES = [[3, 2], [2, 2], [3, 1], [2, 1], [1, 1]];
  function panels(cols, rows) {
    var x0 = 4.5, y0 = 7, w = 15, h = 10, gap = 1.6, cw = (w - (cols - 1) * gap) / cols, rh = (h - (rows - 1) * gap) / rows, out = "";
    for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) out += F(x0 + c * (cw + gap), y0 + r * (rh + gap), cw, rh, 0.75);
    return screen + out;
  }
  var modeShape = function (d, N) { return SHAPES[Math.round(((d - 1) / Math.max(N - 1, 1)) * (SHAPES.length - 1))]; };
  var modeGlyph = function (d, N) { var s = modeShape(d, N); return panels(s[0], s[1]); };

  /* icon sets: the same heart as a line, on a tint, and none (the words alone, a line of text) */
  var HEART = "M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5";
  var icons = {
    line: '<path d="' + HEART + '"/>',
    tint: '<rect x="1" y="1" width="22" height="22" rx="6" fill="currentColor" fill-opacity=".3" stroke="none"/><g transform="translate(5.5 5.5) scale(.54)" stroke-width="3.6"><path d="' + HEART + '"/></g>',
    none: cat(L(4, 8, 20, 8), L(4, 12.5, 20, 12.5), L(4, 17, 13, 17))
  };
  /* skins: the app as captured (a clock turned back), and a rounder glass one */
  var skin = {
    today: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/>',
    apple: cat(R(3, 4, 18, 16, 6), D(3, 4, 18, 16, 6), L(7.5, 8.5, 12, 8.5))
  };
  /* the view switches: a grid of cells, one cell in focus beside a strip, the parts a block is built from */
  var view = {
    matrix: each([3.5, 10, 16.5], [3.5, 10, 16.5], function (x, y) { return F(x, y, 4, 4, 1); }),
    focus: cat(R(2, 3, 20, 18, 2), F(5, 6, 9, 12, 1.5), L(17, 7, 19.5, 7), L(17, 12, 19.5, 12), L(17, 17, 19.5, 17)),
    parts: cat(R(3, 3, 8, 8, 1.5), F(13, 3, 8, 8, 1.5), C(7, 17, 4), R(13, 13, 8, 8, 4))
  };

  /* placement: where something sits in a screen (a bar at the top, at the bottom, down the left or the right, a card in the
     middle, or nowhere). A block's option can carry one as its glyph: LAB_GLYPHS.place.top is svg inner markup like any other */
  var place = {
    top: cat(screen, F(5.5, 6.5, 13, 3.5, 1)), bottom: cat(screen, F(5.5, 14, 13, 3.5, 1)),
    left: cat(screen, F(5, 7, 4, 10, 1)), right: cat(screen, F(15, 7, 4, 10, 1)),
    centre: cat(screen, F(8, 9, 8, 6, 1.5)), off: cat(screen, L(6, 17, 18, 7))
  };

  /* ---------- sketch: a block's wireframe as a glyph ----------
     [[1,3,0,1],[5]] - rows top to bottom, each a run of bars left to right whose widths are relative units; a 0 is a
     small fixed gap. {dir:"col", rows:[[1],[4]]} - the same turned: columns left to right, each a stack of bars whose
     heights are relative units. Rows share one scale (so [[2],[5]] shows a short bar over a long one); {frame:false}
     drops the outline around them */
  function runs(list, room, along, bar, gap) {
    var units = 0, fixed = 0, prev = false;
    list.forEach(function (w) { if (w > 0) { units += w; if (prev) fixed += gap; prev = true; } else { fixed += bar; prev = false; } });
    return { units: units, fixed: fixed };
  }
  function sketch(spec) {
    var dir = "row", rows = spec, frame = true, out = "";
    if (spec && !isArr(spec) && typeof spec === "object") { dir = spec.dir === "col" ? "col" : "row"; rows = spec.rows; frame = spec.frame !== false; }
    if (!isArr(rows) || !rows.length) return "";
    rows = rows.map(function (r) { return (isArr(r) ? r : [r]).map(function (w) { return +w >= 0 ? +w : 0; }); });
    var col = dir === "col", X0 = 4, Y0 = 5, LONG = col ? 14 : 16, ACROSS = col ? 16 : 14, GAP = 1.2, HOLE = 1.8;
    var n = rows.length, thick = Math.max(1.5, Math.min(col ? 6 : 4, (ACROSS - (n - 1) * 2) / n)), total = n * thick + (n - 1) * 2;
    var scale = Infinity;
    rows.forEach(function (r) {
      var u = runs(r, LONG, 0, HOLE, GAP);
      if (u.units > 0) scale = Math.min(scale, (LONG - u.fixed) / u.units);
    });
    if (scale === Infinity) return "";
    rows.forEach(function (r, i) {
      var at = (col ? X0 + (ACROSS - total) / 2 : Y0 + (ACROSS - total) / 2) + i * (thick + 2), pos = col ? Y0 : X0, prev = false;
      r.forEach(function (w) {
        if (w > 0) {
          if (prev) pos += GAP;
          out += col ? F(at, pos, thick, w * scale, Math.min(thick / 2, 1)) : F(pos, at, w * scale, thick, Math.min(thick / 2, 1));
          pos += w * scale; prev = true;
        } else { pos += HOLE; prev = false; }
      });
    });
    return (frame ? R(2, 3, 20, 18, 2.5) : "") + out;
  }

  /* ---------- the monogram: the first letters of the name in a rounded square, for a control with nothing drawn ---------- */
  function initials(name) {
    var words = String(name == null ? "" : name).replace(/[^A-Za-z0-9À-￿]+/g, " ").trim().split(/\s+/).filter(Boolean);
    if (!words.length) return "?";
    if (words.length > 1) return (words[0].charAt(0) + words[1].charAt(0)).toUpperCase();
    var w = words[0];
    return w.length > 1 ? w.charAt(0).toUpperCase() + w.charAt(1).toLowerCase() : w.toUpperCase();
  }
  var SVG_OPEN = function (size, cls) {
    return '<svg class="bv-svg bl-gly' + (cls ? " " + cls : "") + '" viewBox="0 0 24 24" width="' + size + '" height="' + size +
      '" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
  };
  var rawOf = function (s) { return LAB.raw ? LAB.raw(s) : { __html: s, toString: function () { return s; } }; };
  function monogram(name, size) {
    var t = initials(name);
    return rawOf(SVG_OPEN(size || 16, "bl-glyph-mono") + '<rect x="1.5" y="1.5" width="21" height="21" rx="6" fill="currentColor" fill-opacity=".14"/><text x="12" y="15.8" text-anchor="middle" font-family="system-ui,sans-serif" font-size="' +
      (t.length > 1 ? 10 : 12) + '" font-weight="700" fill="currentColor" stroke="none">' + esc(t) + "</text></svg>");
  }

  /* ---------- LAB.glyph(spec, size) ----------
     spec: "@lucide-name" | svg inner markup | { glyph, sketch, name } (glyph, then sketch, then the monogram of name) |
     { kind: "density", n, N } | { kind: "mode", density, N, id } | { kind: "icons", id } | { kind: "skin", id } |
     { kind: "view", id } | { kind: "place", id } - a kit kind falls back to the monogram of name / id. Always a Raw svg, never blank */
  function wrap(inner, size) { return rawOf(SVG_OPEN(size || 16) + inner + "</svg>"); }
  function lucide(name, size) { var s = LAB.svg ? LAB.svg(name, size || 16) : null; return s; }
  function fromString(s, size, name) {
    if (s.charAt(0) === "@") return lucide(s.slice(1), size) || monogram(name || s.slice(1), size);
    return s.replace(/\s/g, "") ? wrap(s, size) : monogram(name, size);
  }
  function kitGlyph(spec, size) {
    var N = spec.N || (LAB.config ? LAB.config().N : 4), id = spec.id, inner = null;
    if (spec.kind === "density") inner = density[N] && density[N][spec.n];
    else if (spec.kind === "mode") inner = modeGlyph(spec.density || 1, N);
    else if (spec.kind === "icons") inner = icons[id];
    else if (spec.kind === "skin") inner = skin[id];
    else if (spec.kind === "view") inner = view[id];
    else if (spec.kind === "place") inner = place[id];
    return inner ? wrap(inner, size) : null;
  }
  function glyph(spec, size) {
    if (spec == null) return monogram("?", size);
    if (typeof spec === "string") return fromString(spec, size, "");
    var name = spec.name || spec.label || spec.id || "";
    if (typeof spec.glyph === "string" && spec.glyph) return fromString(spec.glyph, size, name);
    if (spec.sketch) { var sk = sketch(spec.sketch); if (sk) return wrap(sk, size); }
    if (spec.kind) { var k = kitGlyph(spec, size); if (k) return k; }
    return monogram(name, size);
  }
  LAB.glyph = glyph;
  LAB.sketch = sketch;
  LAB.monogram = monogram;
  /* the kit's own glyphs by control, with the config's item ({ id, name, glyph, sketch }) winning over the generic drawing */
  LAB.glyphDensity = function (n, size) { var N = LAB.config ? LAB.config().N : 4; return glyph({ kind: "density", n: n, N: N, name: String(n) }, size); };
  LAB.glyphMode = function (m, size) {
    var N = LAB.config ? LAB.config().N : 4;
    return glyph({ glyph: m.glyph, sketch: m.sketch, kind: "mode", density: m.density, N: N, id: m.id, name: m.name || m.id }, size);
  };
  LAB.glyphIcons = function (set, size) { return glyph({ glyph: set.glyph, sketch: set.sketch, kind: "icons", id: set.id, name: set.name || set.id }, size); };
  LAB.glyphSkin = function (sk, size) { return glyph({ glyph: sk.glyph, sketch: sk.sketch, kind: "skin", id: sk.id, name: sk.name || sk.id }, size); };
  LAB.glyphView = function (id, size) { return glyph({ kind: "view", id: id, name: id }, size); };
  LAB.glyphPlace = function (id, size) { return glyph({ kind: "place", id: id, name: id }, size); };

  W.LAB_GLYPHS = {
    density: density, icons: icons, skin: skin, view: view, place: place, shapes: SHAPES,
    mode: function (d, N) { return modeGlyph(d, N); },
    /* the pieces a block's own glyph strings can be built from: outline rect, filled, dim filled, line, circle, path */
    kit: { R: R, F: F, D: D, L: L, C: C, P: P, cat: cat, each: each }
  };
})();
