/* The function block (D-144 the spike, D-145 Gate 2): one function of the Examples bench, its card at the head of its column
 * and its portrait under it, drawn by the frozen page's OWN code (_ae-bench.js xBlock, _ae-port.js pfFrame) over the lifted
 * data, so every pixel is the page's; the lab only sets the look (the rail's picks) the way the page's controls set it.
 *
 * When it registers. The page's pieces load after this file (lab.config.js files), and every word and glyph the rail shows
 * is theirs (XW, PF, EX.forms, XICON, PLICO, PICON, AE_DATA.icons): so this file only defines ELAB_FUNCTION, and
 * lib/fn-register.js, the block's last file, runs it once they are all there.
 *
 * How it draws. A variant builds the page's live nodes (xBlock, pfFrame), puts each in a chain of the captured ancestors
 * (so the page's descendant selectors match) and hands it to LAB.island. The island is a string, so the live node is
 * registered and, once the stage has hydrated, swapped back into the shadow root (LAB.after): the diagram's wires, its
 * resize observers and the chips' measures stay the page's own. Fields and elements (the card, the view tabs, the chips,
 * each section's rows) are marked on the live nodes and ghosts() (the kit's LAB.ghosts, read before written) lays a light-DOM box over each, so the rail and the stage
 * light each other. Folded parts and sections are parked in islands of their own, in "+N more".
 *
 * What it holds of the portrait (D-145, his: "Section layouts and row forms should go to the block"): each section's
 * layout and each row's form, in all six views and in "all six" (the views one under another). The sections and rows below
 * are what the 54 captured portraits draw; in the browser each is checked against the capture, a drift an error.
 *
 * The console (★) parts the two, as the endpoint lab lays its regions: the middle holds the endpoint's functions, a card each
 * in a row per level, and the card clicked opens in the portrait beside it, a frame of its own. Today is the page as it ships.
 *
 * The density dial is the page's width switch (words.ex.width: most compact, compact, shorter, dynamic): the card's column
 * keeps its box and the card is drawn at 48 / 64 / 80 / 100 % of it. The portrait never changes with it (D-087).
 * Browser file: ES5. */
(function () {
  var h = LAB.h, K = "fn", STATE0 = "fn-accessor";
  var WIDTHS = ["tight", "compact", "shorter", "dynamic"];                     /* density 1..4 = the page's data-w */
  var CARD = ["icon", "name", "commit", "file", "count", "role", "via", "pat"];  /* xPartsOf("fn"), the card's parts */
  var SIDE = /^side-\d+$/;
  var ORDER = ["icon", "name", "side-1", "commit", "file", "side-2", "count", "role", "via", "side-3", "pat"];
  var PICONS = { icon: "code", name: "type", commit: "bookmark", file: "file", count: "hash", role: "tag", via: "map-pin", pat: "puzzle" };
  /* the portrait's sections (data-ps) per view (PTV.fn), with the name each carries (data-pn) */
  var SECS = {
    over: [["plain", "in one line"], ["diagram", "diagram"]],
    calls: [["callers", "who calls it"], ["self", "this function"], ["calls", "functions it calls"], ["story", "the run, told"]],
    data: [["about", "its facts"], ["tables", "tables it touches"], ["below", "tables through its calls"]],
    decides: [["own", "its own checks"], ["through", "refusals through its calls"], ["raises", "errors it raises"]],
    record: [["about", "its facts"], ["tables", "tables it touches"], ["calls", "functions it calls"], ["pat", "patterns it takes part in"], ["tests", "tests through it"]],
    tests: [["sum", "about the proof"], ["tests", "tests through it"]]
  };
  /* the sections drawn in rows: "<its layout> <row>:<its form> ...", as the page draws them before he tailors a view (lay0,
     PTLAY0, data-pf0, PTPF0). A pattern's rows (pat-<id>) are one row here: one form for every pattern */
  var ROWS = {
    "over.plain": "beside plain:ilv doc:under",
    "calls.callers": "beside caller:ilv route:iv calledby:ilv",
    "calls.self": "beside self:ilv",
    "calls.calls": "beside call:ilv",
    "calls.story": "beside step:ilv",
    "data.about": "beside commits:iv",
    "data.tables": "beside table:iv",
    "data.below": "beside below:iv",
    "decides.own": "beside refuse:under",
    "decides.through": "beside callst:under",
    "decides.raises": "beside raise:under",
    "record.about": "beside role:iv entity:iv level:iv file:iv size:iv doc:under commits:iv raises:ilv",
    "record.pat": "above pat:ilv",
    "tests.sum": "cells tests:under npass:under corpus:under statuses:under",
    "tests.tests": "cells tpass:under"
  };
  var LAYS = ["beside", "above", "cells", "col2", "col2a"];                    /* PLAYS a section in rows takes */
  var CHIPVIEWS = { calls: 1, data: 1, decides: 1 };                            /* D-134: where the chips option is drawn */
  var PROOFK = { tests: "tests", npass: "pass", statuses: "statuses" };         /* the Tests rows the page names from PF.proof */
  /* the rail's glyph for a section the page draws plain, with no title icon (D-140: its facts, a pattern and the tests stay
     plain; the diagram has none): one per concept, the lab's pick. A section with neither is a drift */
  var SECICO = { "over.diagram": "share-2", "calls.self": "code", "data.about": "file-text", "record.about": "file-text", "record.pat": "puzzle",
    "record.tests": "list-checks", "tests.sum": "badge-check", "tests.tests": "list-checks" };
  var STATES = [
    { key: "fn-accessor", label: "function · accessor", group: "Role", icon: "database" },
    { key: "fn-caller", label: "function · caller", group: "Role", icon: "network" },
    { key: "fn-pure", label: "function · pure", group: "Role", icon: "sigma" },
    { key: "fn-gate", label: "function · gate (another endpoint's)", group: "Role", icon: "shield-check" },
    { key: "fn-none", label: "function · no role known", group: "Role", icon: "circle-help" },
    { key: "fn-commit", label: "function · commits", group: "Case", icon: "key-round" },
    { key: "fn-through", label: "function · refusals through its calls", group: "Case", icon: "route" },
    { key: "fn-saved", label: "function · a commit saves it", group: "Case", icon: "save" },
    { key: "fn-nokey", label: "function · by name only", group: "Case", icon: "unlink" }
  ];
  function rowsOf(id) {
    var p = ROWS[id].split(" ");
    return { lay: p[0], rows: p.slice(1).map(function (x) { var y = x.split(":"); return { rk: y[0], form: y[1] }; }) };
  }
  function viewOf(id) { return id.split(".")[0]; }
  function secOf(id) { return id.split(".")[1]; }
  function secName(id) { var s = SECS[viewOf(id)].filter(function (x) { return x[0] === secOf(id); })[0]; return s ? s[1] : id; }
  function fill(t, v) { return String(t).replace("{v}", v); }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function inner(svg) { return String(svg || "").replace(/^\s*<svg[^>]*>/, "").replace(/<\/svg>\s*$/, ""); }
  /* a row's name as the rail shows it, in the page's words (PF.ctl.rows, PF.r, PF.proof), or its section's when the page
     names its rows one by one (calls.self: L0, L1 ...). drift() holds it to the name the capture draws, so node (rule.mjs,
     where nothing draws) prints the browser's */
  function rowName(id, rk) {
    if (rk === "pat") return PF.ctl.rows.pat;
    return PF.ctl.rows[rk] || PF.r[rk] || (PROOFK[rk] && PF.proof[PROOFK[rk]]) || secName(id);
  }

  /* ---------- the capture: plain data from the detached document ---------- */
  var KEEP = /^(class|style|id|data-.+)$/;
  function chainOf(n) {
    var out = [], p = n.parentElement;
    while (p && !/^(body|html)$/i.test(p.tagName)) {
      var a = {}, i;
      for (i = 0; i < p.attributes.length; i++) if (KEEP.test(p.attributes[i].name)) a[p.attributes[i].name] = p.attributes[i].value;
      out.unshift([p.tagName.toLowerCase(), a]); p = p.parentElement;
    }
    return out;
  }
  function cardOf(doc) { return doc ? LAB.q(doc, "card-fn") : null; }
  function portraitOf(doc) { return doc ? LAB.q(doc, "portrait") : null; }
  function docOf(key, v) { return typeof LAB.doc === "function" ? LAB.doc(v === "over" ? key : key + "." + v) : null; }
  /* the endpoint the page had open while it was captured: the one a "this endpoint" state is drawn on */
  function openOf(doc) {
    var c = cardOf(doc), b = c && c.querySelector(".blk");
    if (b && !c.parentNode.querySelector(".exon")) return b.getAttribute("data-exep");
    var d0 = LAB.doc(STATE0), c0 = cardOf(d0), b0 = c0 && c0.querySelector(".blk");
    return b0 ? b0.getAttribute("data-exep") : null;
  }
  var CAPW = null;
  function capW() {
    if (CAPW) return CAPW;
    var doc = typeof LAB.doc === "function" ? LAB.doc(STATE0) : null, c = cardOf(doc), p = portraitOf(doc);
    if (!c || !p) return { card: null, pf: null };
    CAPW = { card: +c.getAttribute("data-lab-w-dynamic") || null, pf: +p.getAttribute("data-lab-w") || null };
    return CAPW;
  }
  function wCard() { return capW().card; }
  function wPort() { return capW().pf; }

  /* what the captured portraits draw, per section (view.sec) and row: its names, layouts, forms and glyph, and the states
     that draw it; the states whose Record draws test pills. Browser only (LAB.doc needs a DOMParser): in node the rail's
     words fall back to the page's tables */
  function fromCapture() {
    if (typeof DOMParser === "undefined" || typeof LAB.doc !== "function") return null;
    var C = { secs: {}, parts: {}, pills: [], n: 0 };
    STATES.forEach(function (st) {
      var cd = cardOf(LAB.doc(st.key)), b = cd && cd.querySelector(".blk");
      if (b) [].forEach.call(b.querySelectorAll("[data-part]"), function (n) { var p = n.getAttribute("data-part"); (C.parts[p] = C.parts[p] || []).indexOf(st.key) < 0 && C.parts[p].push(st.key); });
      PTV.fn.forEach(function (v) {
        var pf = portraitOf(docOf(st.key, v)), on = pf && pf.querySelector("nav.expfv .ptv.on");
        if (!pf) return console.error("function: no capture of " + st.key + " in the view '" + v + "'");
        if (!on || on.getAttribute("data-pv") !== v) return console.error("function: the capture of " + st.key + " for '" + v + "' shows another view");
        C.n++;
        if (v === "record" && pf.querySelector('.exptsec[data-ps="tests"] .cdpill')) C.pills.push(st.key);
        [].forEach.call(pf.querySelectorAll(".ptbody .exptsec[data-ps]"), function (s) {
          var id = v + "." + s.getAttribute("data-ps").replace(/-\d+$/, ""), S = C.secs[id], g = s.querySelector(":scope > .ptsec .fnsi svg");
          var pn = s.getAttribute("data-pn") || "", ly = s.getAttribute("data-lay");
          if (!S) S = C.secs[id] = { names: [], lays: [], glyph: null, states: [], rows: {} };
          if (S.names.indexOf(pn) < 0) S.names.push(pn);
          if (S.lays.indexOf(ly) < 0) S.lays.push(ly);
          if (S.states.indexOf(st.key) < 0) S.states.push(st.key);
          if (g && !S.glyph) S.glyph = { vb: g.getAttribute("viewBox") || "0 0 24 24", d: g.innerHTML };
          if (s.classList.contains("ptdiag") || s.classList.contains("pttab")) return;
          [].forEach.call(s.children, function (r) {
            if (!r.classList.contains("rcrow")) return;
            var q = r.getAttribute("data-row") || "row", rk = /^pat-/.test(q) ? "pat" : q, R = S.rows[rk], ic = r.querySelector(".rci svg");
            if (!R) R = S.rows[rk] = { names: [], forms: [], glyph: null, states: [] };
            var nm = rk === "pat" ? PF.ctl.rows.pat : pfRowName(q, [r]), f = r.getAttribute("data-pf");
            if (R.names.indexOf(nm) < 0) R.names.push(nm);
            if (R.forms.indexOf(f) < 0) R.forms.push(f);
            if (R.states.indexOf(st.key) < 0) R.states.push(st.key);
            if (ic && !R.glyph) R.glyph = { vb: ic.getAttribute("viewBox") || "0 0 24 24", d: ic.innerHTML };
          });
        });
      });
    });
    return C;
  }
  /* a section's glyph as the capture draws it, or, where the page draws it bare (the Record's tables and calls are tables,
     their header row their title), the glyph of the section of the same name in another view: one glyph per concept */
  function glyphOf(C, id) {
    var S = C && C.secs[id];
    if (!S || S.glyph) return S ? S.glyph : null;
    var twin = Object.keys(C.secs).filter(function (k) { return k !== id && secOf(k) === secOf(id) && C.secs[k].glyph && C.secs[k].names.join() === S.names.join(); })[0];
    return twin ? C.secs[twin].glyph : null;
  }
  /* the sections and rows above against the capture: every one drawn somewhere, and in every state that draws it named, laid
     and formed as written here; every row named as node names it; every section with a glyph */
  function drift(C) {
    var e = function (t) { console.error("function: " + t); };
    PTV.fn.forEach(function (v) {
      SECS[v].forEach(function (s) {
        var id = v + "." + s[0], S = C.secs[id];
        if (!S) return e("no capture draws the section " + id);
        if (S.names.join() !== s[1]) e("the section " + id + " is named '" + S.names.join("', '") + "' in the capture, not '" + s[1] + "'");
        if (!glyphOf(C, id) && !SECICO[id]) e("the section " + id + " has no glyph in the capture and none of the lab's (SECICO)");
      });
    });
    Object.keys(C.secs).forEach(function (id) {
      var S = C.secs[id], v = viewOf(id);
      if (!SECS[v] || !SECS[v].some(function (x) { return x[0] === secOf(id); })) return e("the capture draws a section this block lacks: " + id + " ('" + S.name + "')");
      var R = ROWS[id] ? rowsOf(id) : null, ks = Object.keys(S.rows);
      if (!R) { if (ks.length) e("the section " + id + " has rows (" + ks.join(", ") + ") this block does not tune"); return; }
      if (S.lays.join() !== R.lay) e("the section " + id + " is laid '" + S.lays.join("', '") + "' in the capture, not '" + R.lay + "'");
      ks.forEach(function (rk) { if (!R.rows.some(function (r) { return r.rk === rk; })) e("the section " + id + " has a row '" + rk + "' this block lacks"); });
      R.rows.forEach(function (r) {
        var x = S.rows[r.rk], nm;
        if (!x) return e("no capture draws the row " + id + "." + r.rk);
        if (x.forms.join() !== r.form) e("the row " + id + "." + r.rk + " is drawn '" + x.forms.join(", ") + "' in the capture, not '" + r.form + "'");
        nm = x.names.length === 1 ? x.names[0] : secName(id);
        if (nm !== rowName(id, r.rk)) e("the row " + id + "." + r.rk + " is named '" + nm + "' in the capture, '" + rowName(id, r.rk) + "' without it (node, rule.mjs)");
      });
    });
  }

  /* ---------- the page's code, ready to draw ---------- */
  var READY = false;
  function pageLoaded() { return typeof xBlock === "function" && typeof pfFrame === "function" && typeof BYID !== "undefined" && typeof PF !== "undefined" && typeof XW !== "undefined"; }
  function itemOf(d) {
    var r = BYID[d.ep], e = r && ((r.ex || {}).fn || []).filter(function (x) { return x[0] === d.id; })[0];
    return e ? { k: K, id: e[0], role: e[1], ep: r.id, o: e[2] } : null;
  }
  function note(t) { return h("p.bv-none", t); }

  /* the column's look from the rail: EX.look.fn, then each option and each part's form, as the page's FORMAT tab sets them.
     A portrait alone keeps the card's look but the chip box and fill, which draw its test pills (Record's "tests through
     it") as they draw the card's role */
  function lookOf(ctx, rows, off, alone) {
    var L = JSON.parse(JSON.stringify(EX.look[K]));
    L.mode = L.mode || {};
    L.rwBox = ctx.o("chip-box"); L.rwA = +ctx.o("chip-fill");
    if (!alone) {
      L.railSide = ctx.o("edge-side"); L.railStyle = ctx.o("edge-pattern"); L.railW = +ctx.o("edge-width");
      L.cntBox = ctx.o("count-box"); L.cntA = +ctx.o("count-fill");
      L.sqEnc = ctx.o("mark-enc"); L.sqShape = ctx.o("mark-shape"); L.fact = ctx.o("mark-fact");
      Object.keys(EX.forms[K]).forEach(function (p) { L.mode[p] = ctx.c(p); });
    }
    if (rows) { L.rows = rows; L.off = off; L.was = {}; }
    return xFix(K, L);
  }
  /* the card as the page draws it in its column (xCol): the look on the .exw, the block inside */
  function blockOf(it, L, open) {
    XS.col[K].look = L; XS.col[K].open = !!open;
    var w = xLookOn(el("div", "exw form-block"), L), blk = xBlock(K, it, L);
    w.appendChild(blk);
    blk.setAttribute("data-bl-f", "card");
    [].forEach.call(blk.querySelectorAll("[data-part]"), function (n) { n.setAttribute("data-bl-f", n.getAttribute("data-part")); });
    var sq = blk.querySelector(".sqs"); if (sq) sq.setAttribute("data-bl-f", "marks");
    return { w: w, blk: blk };
  }

  /* ---------- islands that keep the live node ---------- */
  var LIVE = {}, liveN = 0;
  /* the page rings the column it has active (.excol[data-active]) in its ink: on the stage there is one column, so the ring
     marks nothing, and in dark it reads as a white outline round the card. Today keeps it, as the page ships */
  var DROP = { "data-lab": 1, "data-active": 1 };
  function build(chain) {
    var at = null;
    chain.forEach(function (c) {
      var n = document.createElement(c[0]);
      Object.keys(c[1]).forEach(function (k) { if (!DROP[k]) n.setAttribute(k, c[1][k]); });
      if (at) at.appendChild(n);
      at = n;
    });
    return at;
  }
  /* node: a live node of the page; chain: its captured ancestors; extra: shallow clones under them; w: the island's width */
  function island(node, chain, w, dens, extra, label) {
    var at = build(chain) || document.createElement("div");
    var col = at.closest ? at.closest(".excol") : null;
    if (col && dens) col.setAttribute("data-w", WIDTHS[dens - 1]);
    (extra || []).forEach(function (x) { at.appendChild(x); at = x; });
    var n = String(++liveN);
    node.setAttribute("data-fnx-live", n);
    at.appendChild(node);
    LIVE[n] = node;
    return h("div.fnx-wrap", { style: w ? "width:" + w + "px" : null }, LAB.island(node, { chain: true }), label ? h("span.bl-sr", label) : null);
  }
  /* after the stage hydrated: each placeholder copy gives way to its live node; clicks inside set the rail's options */
  function swapAll() {
    var stage = document.getElementById("bl-stage");
    if (stage) [].forEach.call(stage.querySelectorAll(".bl-island[data-bl-hyd]"), function (host) {
      var root = host.shadowRoot; if (!root) return;
      var swapped = 0;
      [].forEach.call(root.querySelectorAll("[data-fnx-live]"), function (c) {
        var id = c.getAttribute("data-fnx-live"), live = LIVE[id];
        if (!live || live === c) return;
        delete LIVE[id]; live.setAttribute("data-lab-root", ""); c.parentNode.replaceChild(live, c); swapped++;
      });
      shared(root);
      themed(root, host);
      if (!swapped && !root.querySelector("[data-fnx-live]")) return;
      if (!root.__fnx) { root.__fnx = 1; root.addEventListener("click", onClick); }
      /* in the console the piece is the box under the pointer (lib/fn-pieces.js): its islands' ghost boxes are the block's own,
         which the kit's hover passes over, so a go-to and an option still find the fields inside it */
      if (host.parentNode && host.parentNode.classList.contains("fnx-wrap")) ghosts(host.parentNode, root, host.closest(".fnx-console") ? "fnx-ghost" : "bl-ghost");
    });
    LIVE = {};
  }
  /* the kit's LAB.ghosts with its reads before its writes: the kit measures a box after laying the last one's ghost, so each read
     laid the whole stage out again (40 of a click's 87 ms on the console). The same boxes, classes and kept lights; and the
     observer's first call, which only repeats the lay, is skipped while the drawing's size holds */
  var GKEEP = ["bl-hl", "bl-flash", "bl-jump", "fnx-once"];
  function ghosts(wrap, root, cls) {
    var app = root.querySelector(".lab-app-root"), size = "";
    function lay() {
      var kept = {}, frag = document.createDocumentFragment();
      [].slice.call(wrap.children).forEach(function (g) {
        if (!g.classList.contains(cls)) return;
        GKEEP.forEach(function (c) { if (g.classList.contains(c)) kept[g.getAttribute("data-bl-f") + " " + c] = 1; });
        wrap.removeChild(g);
      });
      var W = wrap.getBoundingClientRect(), s = wrap.offsetWidth ? W.width / wrap.offsetWidth : 1;
      var boxes = [].map.call(root.querySelectorAll("[data-bl-f]"), function (n) { return [n.getAttribute("data-bl-f"), n.getBoundingClientRect()]; });
      if (app) size = app.offsetWidth + "x" + app.offsetHeight;
      boxes.forEach(function (b) {
        var f = b[0], r = b[1], g = document.createElement("span");
        if (r.width < 1 || r.height < 1) return;
        g.className = cls + GKEEP.filter(function (c) { return kept[f + " " + c]; }).map(function (c) { return " " + c; }).join("");
        g.setAttribute("data-bl-f", f); g.setAttribute("aria-hidden", "true");
        g.style.left = (r.left - W.left) / s + "px"; g.style.top = (r.top - W.top) / s + "px";
        g.style.width = r.width / s + "px"; g.style.height = r.height / s + "px";
        frag.appendChild(g);
      });
      wrap.appendChild(frag);
    }
    lay();
    if (app && typeof ResizeObserver !== "undefined") new ResizeObserver(function () { if (app.offsetWidth + "x" + app.offsetHeight !== size) lay(); }).observe(app);
  }
  /* the page's dark palette is its own (.lab-app-root[data-theme="dark"] in snapshot.css) and the capture drew light: dark is set on
     every island on the stage, Today's too (the page's own theme, not a pick), and the light-DOM frame takes the island's dark ground */
  /* a new island's stylesheet loads after the render: its ground reads transparent until then, so the last one read is kept and the
     frame is set again when the sheet lands */
  var GROUND = {};
  /* the skin (rail > Look > Skin): Apple is the page's own Apple look (D-110 · D-137, html[data-skin="apple"] in the capture), set on
     every island but Today's, which keeps the look it ships with (the capture's "grp"); lib/fn-hover.js dresses its card the same way */
  function skinOf(host) {
    var V = LAB.view(), cap = (((window.LAB_SNAP || {}).html || {}).attrs || {})["data-skin"] || "";
    return V && V.skin === "apple" && !host.closest(".bl-today-frame") ? "apple" : cap;
  }
  /* the page's CSS parsed once for every island: the kit's <link> to capture/snapshot.css is fetched again on each redraw and lands
     after it, so a click drew the islands before their styles. lib/fn-snapcss.js holds the same file as text; a copy whose stamp is
     not the capture's leaves the kit's link (html[data-fnx-css] says which) and says so as a console error, which fails the
     check that follows every capture: the regeneration is never a step to remember */
  var SHEETS = null, STALE = false;
  function shared(root) {
    var c = window.ELAB_SNAPCSS, at = (window.LAB_SNAP || {}).captured_at, l = root.querySelector('link[rel="stylesheet"]'), s = root.querySelector("style");
    var stale = !!(c && c.at !== at), ok = !!(c && !stale && root.adoptedStyleSheets);
    document.documentElement.setAttribute("data-fnx-css", ok ? "shared" : stale ? "stale" : "kit");
    if (stale && !STALE) { STALE = true; console.error("function block: lib/fn-snapcss.js is stamped " + c.at + ", the capture " + at + ": run node lib/fn-snapcss.mjs"); }
    if (!ok || !l) return;
    if (!SHEETS) { SHEETS = [new CSSStyleSheet(), new CSSStyleSheet()]; SHEETS[0].replaceSync(c.css); SHEETS[1].replaceSync(s ? s.textContent : ""); }
    root.adoptedStyleSheets = SHEETS; l.remove(); if (s) s.remove();   /* the kit's order kept: the app's CSS, then the island's */
  }
  function themed(root, host) {
    var app = root.querySelector(".lab-app-root"), V = LAB.view(), dark = !!(V && V.opts && V.opts.theme === "dark"), frame = host.closest(".bv");
    if (!app) return;
    if (dark) app.setAttribute("data-theme", "dark"); else app.removeAttribute("data-theme");
    var skin = skinOf(host), key = skin + (dark ? ":dark" : "");
    if (skin) app.setAttribute("data-skin", skin); else app.removeAttribute("data-skin");
    if (window.FNX_CHIPS) FNX_CHIPS.island(root, app, !!host.closest(".bl-today-frame"), V);   /* the chip's face and letters, Today's as it ships */
    if (window.FNX_DAY) FNX_DAY.island(root, app, !!host.closest(".bl-today-frame"), V);   /* the portrait's light or dark, the card's name */
    if (window.FNX_FACE) FNX_FACE.island(root, app, !!host.closest(".bl-today-frame"), V);   /* the skin's one face on every text */
    [window.FNX_STEPS, window.FNX_TESTS, window.FNX_CMD, window.FNX_MID].forEach(function (X) { if (X) X.island(root, app, !!host.closest(".bl-today-frame"), V); });   /* the rows' own controls (the run, told's number column, a test's file), the command, the middle */
    if (!frame) return;
    if (!dark && skin !== "apple") return frame.style.removeProperty("--fnx-ground");
    var bg = [root.querySelector(".lab-app-body"), app].map(function (n) { return n && getComputedStyle(n).backgroundColor; })
      .filter(function (c) { return c && !/^(transparent|rgba\(.*,\s*0\))$/.test(c); })[0];
    if (bg) GROUND[key] = bg;
    else [].forEach.call(root.querySelectorAll('link[rel="stylesheet"]'), function (l) { if (!l.sheet) l.addEventListener("load", function () { themed(root, host); }, { once: true }); });
    if (bg || GROUND[key]) frame.style.setProperty("--fnx-ground", bg || GROUND[key]);
  }
  function optOk(id, v) { var o = BLOCK.options.filter(function (x) { return x.id === id; })[0]; return o && o.values.some(function (x) { return x[0] === v; }); }
  function act(e, id, v) { e.stopPropagation(); e.preventDefault(); if (optOk(id, v) && LAB.setOpt) LAB.setOpt(id, v); }
  function onClick(e) {
    var t = e.target, q, V;
    if (!t || !t.closest || !LAB.view()) return;                               /* All lines and Screen: a drawing, no rail */
    if ((q = t.closest(".ptv[data-pv]"))) return act(e, "view", q.getAttribute("data-pv"));
    if ((q = t.closest("[data-pdg]"))) return act(e, "diagram", q.getAttribute("data-pdg"));
    if ((q = t.closest('.pfsw[data-sw="xdeep"] [data-swv]'))) return act(e, "story", q.getAttribute("data-swv"));
    if ((q = t.closest("[data-fnx-pick]")) && (V = q.closest("[data-fnx-of]"))) {                /* the console: a card picked opens its portrait */
      e.stopPropagation(); e.preventDefault();
      PICK[V.getAttribute("data-fnx-of")] = q.getAttribute("data-fnx-pick");
      return LAB.render();
    }
    if (t.closest(".blk") && !t.closest(".exfl")) { V = LAB.view(); return act(e, "list", V && V.opts.list === "open" ? "closed" : "open"); }
  }
  var HOOKED = false;
  function hook() { if (!HOOKED && LAB.after) { HOOKED = true; LAB.after.push(swapAll); } }

  /* ---------- the card ---------- */
  /* the Order card's regions are the card's lines; a side marker in a line starts its right side (rows[i].l | rows[i].r) */
  function arranged(ctx) {
    var list = ORDER.map(function (id) {
      if (SIDE.test(id)) return [id, h("i.fnx-side")];
      return [id, ctx.state(id) === "show" ? h("i.fnx-p") : null];
    });
    var rows = [];
    ctx.arrange(list, { wrap: function (regions) {
      rows = regions.map(function (r) {
        var l = [], rr = [], side = false;
        r.ids.forEach(function (id) { if (SIDE.test(id)) side = true; else (side ? rr : l).push(id); });
        return { l: l, r: rr };
      });
      return null;
    } });
    var on = {}; rows.forEach(function (r) { r.l.concat(r.r).forEach(function (p) { on[p] = 1; }); });
    return { rows: rows, off: CARD.filter(function (p) { return !on[p]; }) };
  }
  /* one part alone, as its line in the card, for the "+N more" drawer */
  function miniPart(d, ctx, it, p) {
    var L = lookOf(ctx, [{ l: [p], r: [] }], CARD.filter(function (q) { return q !== p; })), B = blockOf(it, L, false);
    [].forEach.call(B.blk.querySelectorAll(".sqs, .bkfl"), function (n) { n.parentNode.removeChild(n); });
    return B.blk.querySelector("[data-part]") ? island(B.w, d.cardChain, d.cardW, 4) : null;
  }
  function miniMarks(d, ctx, it) {
    var L = lookOf(ctx, [], CARD.slice()), B = blockOf(it, L, false);
    [].forEach.call(B.blk.querySelectorAll(".bkfl"), function (n) { n.parentNode.removeChild(n); });
    return B.blk.querySelector(".sqs") ? island(B.w, d.cardChain, d.cardW, 4) : null;
  }
  function unmark(B, ms) { var sq = B.blk.querySelector(".sqs"); if (ms !== "show" && sq) sq.parentNode.removeChild(sq); }
  function cardFor(d, ctx, it, open) {
    var A = arranged(ctx), L = lookOf(ctx, A.rows, A.off), B = blockOf(it, L, open), ms = ctx.state("marks");
    unmark(B, ms);
    CARD.forEach(function (p) { if (ctx.state(p) === "fold" && d.parts.indexOf(p) >= 0) ctx.f(p, miniPart(d, ctx, it, p)); });
    if (ms === "fold" && d.marks) ctx.f("marks", miniMarks(d, ctx, it));
    return B;
  }

  /* ---------- the portrait ---------- */
  /* one view's tailoring from the rail, as the page's portrait controls write it (XS.pt["fn:<view>"]): sections hidden,
     each section's layout and each row's form, the chips, the story, the diagram */
  function ptOf(ctx, v, fold) {
    var T = JSON.parse(JSON.stringify(PTDEF[K + ":" + v] || {}));
    T.off = []; T.lay = T.lay || {}; T.form = T.form || {};
    SECS[v].forEach(function (s) { var id = v + "." + s[0], st = ctx.state(id); if (st === "hide") T.off.push(s[0]); else if (st === "fold") fold.push(id); });
    Object.keys(ROWS).forEach(function (id) {
      if (viewOf(id) !== v) return;
      var q = secOf(id);
      T.lay[q] = ctx.o(id + ".lay");
      rowsOf(id).rows.forEach(function (r) {
        var f = ctx.o(id + "." + r.rk + ".form");
        if (r.rk === "pat") Object.keys(XW.pat.p).forEach(function (p) { T.form[q + "/pat-" + p] = f; });
        else T.form[q + "/" + r.rk] = f;
      });
    });
    if (CHIPVIEWS[v]) T.cp = ctx.o("chips");
    if (v === "calls") T.sw = { xdeep: ctx.o("story") };
    if (v === "over") T.lay.diagram = ctx.o("diagram");
    return T;
  }
  /* the boxes the rail lights: each section (a nested one too: calls.calls sits in calls.self), each row it tunes, the view
     tabs and the chips */
  function markPortrait(pf, v) {
    [].forEach.call(pf.querySelectorAll(".ptbody .exptsec[data-ps]"), function (s) {
      var q = s.getAttribute("data-ps").replace(/-\d+$/, ""), id = v + "." + q;
      if (!SECS[v].some(function (x) { return x[0] === q; })) return;
      s.setAttribute("data-bl-f", id);
      if (!ROWS[id]) return;
      var rks = rowsOf(id).rows.map(function (r) { return r.rk; });
      [].forEach.call(s.children, function (r) {
        var rk = (r.getAttribute("data-row") || "").replace(/^pat-.*/, "pat");
        if (r.classList.contains("rcrow") && rks.indexOf(rk) >= 0) r.setAttribute("data-bl-f", id + "." + rk);
      });
    });
    var nav = pf.querySelector("nav.expfv"); if (nav) nav.setAttribute("data-bl-f", "views");
    [].forEach.call(pf.querySelectorAll(".fnch"), function (c) { c.setAttribute("data-bl-f", "row-chips"); });
  }
  /* the portrait in the view the rail picks, or all six one under another: [[view, frame], ...] */
  function portraitFor(d, ctx, it, blk) {
    var pick = ctx.o("view"), views = pick === "all" ? PTV.fn.slice() : [pick];
    XS.box = d.box;
    return views.map(function (v) {
      var fold = [], T = ptOf(ctx, v, fold);
      XS.pv[K] = v; XS.pt = {}; XS.pt[K + ":" + v] = T;
      var pf = pfFrame(K, blk), body = pf.querySelector(".ptbody");
      markPortrait(pf, v);
      /* a folded section goes to "+N more". One nested in it (calls.calls in calls.self) and not folded stays on the stage,
         after it, where the page draws it when the parent is hidden; inner sections first, so a folded nested one parks alone */
      [].slice.call(pf.querySelectorAll(".ptbody .exptsec[data-bl-f]")).reverse().forEach(function (s) {
        var id = s.getAttribute("data-bl-f");
        if (fold.indexOf(id) < 0) return;
        [].slice.call(s.querySelectorAll(".exptsec[data-bl-f]")).reverse().forEach(function (n) { s.parentNode.insertBefore(n, s.nextSibling); });
        s.parentNode.removeChild(s);
        ctx.f(id, island(s, d.pfChain, d.pfW, 0, [pf.cloneNode(false), body.cloneNode(false)]));
      });
      return [v, pf];
    });
  }

  /* ---------- the console (his: "the card and the portrait are completely different things"), the bar of four pieces: the minimap,
     the middle (lib/fn-middle.js: the endpoint's elements by kind, as the endpoint lab's middle), the portrait of the card clicked, and
     the command (lib/fn-command.js). Each piece is a field: any of them shows or hides on its own, in the room lib/fn-pieces.js gives
     it (its share of the screen's width and of the bar's height) ---------- */
  var PICK = {};                                         /* the card picked in the middle, per captured function: a click, not a decision */
  function wConsole(d, o) { return window.FNX_PIECES ? FNX_PIECES.width(d, o) : null; }
  function picked(d, it) { return itemOf({ ep: d.ep, id: PICK[d.ep + "|" + d.id] || d.id }) || it; }
  function cmdIsl(d) { return function (n, w, l) { return island(n, d.cardChain.slice(0, -1), w, 0, null, l); }; }
  function consoleOf(d, ctx, it) {
    var its = picked(d, it), A, B, label = its.id.replace(/^fn(name)?:/, ""), on = function (f) { return ctx.state(f) !== "hide"; };
    var g = FNX_PIECES.geo(ctx.o, { minimap: on("minimap"), middle: on("middle"), portrait: on("portrait"), command: on("command") });
    var mid = on("middle") && window.FNX_MID ? ctx.f("middle", FNX_MID.draw(d, ctx, its.id, g.w.middle, g.h.middle)) : null, pfs = [], port;
    A = arranged(ctx); B = blockOf(its, lookOf(ctx, A.rows, A.off), false);   /* the portrait wears the card's look, as the column's does */
    /* the portrait in a frame of its share, as wide as the frame (the page's 440px gives way): one view as tall as the frame, its body
       scrolling inside as the page's does; several one under another, the frame scrolling */
    if (on("portrait")) { pfs = portraitFor(d, ctx, its, B.blk); port = pfs.map(function (x) {
      x[1].style.width = "100%"; if (pfs.length === 1) x[1].style.height = g.h.portrait + "px";
      return island(x[1], d.pfChain, null, 0, null, "portrait of " + label + ", " + PF.v[x[0]].name); }); }
    /* the minimap (lib/fn-minimap.js): the world at the console's left, the camera on this endpoint; it never reads the pick */
    var mm = ctx.f("minimap", window.ELAB_MINIMAP ? ELAB_MINIMAP({ rows: AE_DATA.rows, ep: d.ep, kind: ctx.o("mm-world"), size: Math.max(40, Math.min(g.w.minimap, g.h.minimap) - 14),
      box: [g.w.minimap, g.h.minimap], day: ctx.o("mm-light") === "light", face: window.FNX_FACE ? FNX_FACE.stack(LAB.view(), false) : null }) : null);
    var cmd = on("command") && window.FNX_CMD ? ctx.f("command", FNX_CMD.draw(d, ctx, its, on("portrait") ? pfs : null, cmdIsl(d), g.w.command, g.h.command)) : null;
    /* a piece turned off that keeps its place (lib/fn-pieces.js con-off) leaves its frame's width empty, the others where they were */
    var held = function (p, n) { return n || !g.hold || on(p) ? n : h("div.fnx-held", { "aria-hidden": "true", "data-fnx-held": p, style: "width:" + g.w[p] + "px" }); };
    var P = { minimap: mm, middle: mid, portrait: port ? ctx.f("portrait", h("div.fnx-pslot", { style: "width:" + g.w.portrait + "px;height:" + g.h.portrait + "px" }, port)) : null, command: cmd };
    /* in the bar's order (con-end: the portrait or the command at its right end), as tall as a portrait of its own height taller than it */
    var bar = h("div.fnx-console", { class: g.top ? "fnx-top" : null, style: "height:" + g.bh + "px" }, g.order.map(function (p) { return held(p, P[p]); }));
    return FNX_PIECES.frame ? FNX_PIECES.frame(ctx.o, g, bar) : bar;   /* Actual size: in its screen at 1:1, in Focus */
  }

  /* ---------- the variants ---------- */
  function draw(d, ctx, card, port, cons) {
    if (!READY) return note("The frozen page's code did not load: check lab.config.js files.");
    var it = itemOf(d); if (!it) return note("Not in the lifted data: " + d.id + " on " + d.ep);
    hook();
    S.open = d.open;
    if (cons) return consoleOf(d, ctx, it);
    var label = d.id.replace(/^fn(name)?:/, ""), out = [], B;
    if (card) { B = cardFor(d, ctx, it, ctx.o("list") === "open"); out.push(island(B.w, d.cardChain, d.cardW, ctx.d, null, "card of " + label)); }
    if (port) {
      if (!B) B = blockOf(it, lookOf(ctx, null, null, true), false);
      portraitFor(d, ctx, it, B.blk).forEach(function (x) { out.push(island(x[1], d.pfChain, d.pfW, 0, null, "portrait of " + label + ", " + PF.v[x[0]].name)); });
    }
    return out.length > 1 ? h("div.fnx-col", out) : out[0];
  }
  function vals(list) {
    return list.map(function (x) { var y = [String(x[0]), String(x[1])]; if (x[2] || x[3]) y.push(x[2] || ""); if (x[3]) y.push(x[3]); return y; });
  }
  /* a scale the rail draws as a slider (lib/opt-slider.js): its steps, as the page's own sliders take them (_ae-bench.js xRange) */
  function steps(lo, hi, by, unit) { var out = []; for (var v = lo; v <= hi; v += by) out.push([v, v + unit]); return vals(out); }
  /* ...and its value seen while the thumb moves: the page's own variable on each card's frame (xLookOn), Today's as it ships */
  function liveOn(prop, px, thin, then) {
    return function (v) { [].forEach.call(document.querySelectorAll("#bl-stage .bl-island"), function (host) {
      if (!host.shadowRoot || host.closest(".bl-today-frame")) return;
      [].forEach.call(host.shadowRoot.querySelectorAll(".exw"), function (w) { w.style.setProperty(prop, v + px); if (thin) w.classList.toggle(thin, v < 50); });
      if (then) then(host.shadowRoot);
    }); };
  }
  /* a face's glyph: "ab" in it (lib/fn-chips.js holds the faces) */
  function faceG(f) { return '<text x="12" y="16.5" text-anchor="middle" font-size="13" font-weight="700" stroke="none" fill="currentColor" font-family=\'' + ((window.FNX_CHIPS || { FACE: {} }).FACE[f] || "inherit") + "'>ab</text>"; }
  function tintG(a) { return '<rect x="3" y="7" width="18" height="10" rx="5" fill="currentColor" fill-opacity="' + a + '"/>'; }

  /* ---------- the glyphs the page has none for: its card controls are selects (_ae-bench.js xPick) ---------- */
  var EB = '<rect x="4" y="5" width="16" height="14" rx="2" opacity=".4"/>', TX = '<path d="M13 7h8M13 12h8M13 17h6" opacity=".4"/>';
  var F = ' fill="currentColor" fill-opacity=".35"';
  var box = function (x, w, rx, inner0, line) { return '<rect x="' + x + '" y="7" width="' + w + '" height="10" rx="' + rx + '"' + (line === 1 ? "" : line === 2 ? ' stroke-dasharray="2 2" opacity=".35"' : F) + "/>" + inner0; };
  var CHIPIN = '<path d="M8 12h8"/>', ONE = '<path d="M10.5 10.6l2-1.4V15"/>', SQ = '<rect x="3" y="3" width="18" height="18" rx="4"/>';
  var MARK2 = function (rx) { return '<rect x="2.5" y="7.5" width="9" height="9" rx="' + rx + '" fill="currentColor" stroke="none"/><rect x="12.5" y="7.5" width="9" height="9" rx="' + rx + '" fill="currentColor" stroke="none"/>'; };
  var BOXES = function (x, w, inner0) {
    return { pill: box(x, w, 5, inner0), tag: box(x, w, 2, inner0), square: box(x, w, 0, inner0), outline: box(x, w, 3, inner0, 1), bare: box(x, w, 3, inner0, 2) };
  };
  var G = {
    list: { closed: '<rect x="3" y="4" width="18" height="8" rx="2"/><path d="M9 17l3 3 3-3"/>', open: '<rect x="3" y="3" width="18" height="6" rx="2"/><path d="M6 13h12M6 17h12M6 21h8"/>' },
    side: { left: EB + '<path d="M4.5 6.5v11" stroke-width="4"/>', right: EB + '<path d="M19.5 6.5v11" stroke-width="4"/>', top: EB + '<path d="M6.5 5.5h11" stroke-width="4"/>',
      bottom: EB + '<path d="M6.5 18.5h11" stroke-width="4"/>', none: EB + '<path d="M6 18L18 6"/>' },
    pat: { solid: '<path d="M7 4v16" stroke-width="3"/>' + TX, dashed: '<path d="M7 4v4M7 10v4M7 16v4" stroke-width="3"/>' + TX, dotted: '<path d="M7 4.5v.01M7 12v.01M7 19.5v.01" stroke-width="3.5"/>' + TX },
    chip: BOXES(2.5, 19, CHIPIN), count: BOXES(6, 12, ONE),
    /* where a chip's letters sit: the band of its letters low in the box, as the font's line puts it, or in the middle */
    mid: { font: '<rect x="2.5" y="6.5" width="19" height="11" rx="5.5"/><path d="M8.5 14.5h7" stroke-width="2.5"/>', letters: '<rect x="2.5" y="6.5" width="19" height="11" rx="5.5"/><path d="M8.5 12h7" stroke-width="2.5"/>',
      caps: '<rect x="2.5" y="6.5" width="19" height="11" rx="5.5"/><path d="M8.5 13h7M9.5 9.5v3.5" stroke-width="2.5"/>' },
    enc: { symbol: SQ + '<path d="M8 12.5l3 3 5-6"/>', colour: '<rect x="3" y="3" width="18" height="18" rx="4" fill="currentColor"/>', char: SQ + '<path d="M8.5 17L12 7l3.5 10M9.7 14h4.6"/>' },
    shape: { round: MARK2(3), square: MARK2(0) }
  };
  var DIAG = { hub: "Each kind of thing tied to the function in a slot of its own.", outline: "A short tree.", rail: "A track down the left through its chain." };
  function layGlyph(L) { return PLICO[L] || (L === "cells" ? XICON.lay.wrap : XICON.card[L === "beside" ? "cols" : "rows"]); }
  function picks(list, g, about) { return list.map(function (x) { return [x[0], x[1], about && about[x[0]] || x[2] || "", g[x[0]]]; }); }

  /* ---------- the block, once the page's pieces are there ---------- */
  var BLOCK = null;
  function register() {
    if (BLOCK) return;
    if (!pageLoaded()) return console.error("function: the frozen page's code did not load before lib/fn-register.js: check lab.config.js files");
    READY = true;
    /* the page saves its bench to localStorage and redraws its own sections: in the lab both would reach another page's keys
       (pages opened from disk share one storage) or sections that are not here */
    window.xSave = window.knSave = window.pfPut = window.pfRe = function () {};
    XS.pv = {}; XS.pt = {}; XS.at = XW.pf.at.pick;
    var C = fromCapture(), VN = {};
    if (C) drift(C);
    PTV.fn.forEach(function (v) { VN[v] = PF.v[v].name; });
    var stLabels = function (keys) { return STATES.filter(function (s) { return keys.indexOf(s.key) >= 0; }).map(function (s) { return s.label.replace(/^function · /, ""); }).join(", "); };
    var icons = {}, iconOf = function (name, g, fb) { if (!g) return fb; icons[name] = g; return name; };
    var KN = XW.knob.does, CT = XW.ctl, FM = XW.knob.fmt;

    /* each section's options in the portrait's order: the view's own switch where it draws (the diagram, the story), then
       the section's layout and each row's form, its rows named as the page names them (pfRowName), with the glyph they draw */
    var rowEls = [], secOpts = [], secIcon = {}, secRows = {};
    var special = {
      "over.diagram": { id: "diagram", name: "the diagram", icon: "network", on: ["over.diagram"], def: "hub", when: { view: ["over", "all"] }, only: ["console", "portrait"],
        about: "The style of the Overview's diagram. " + PF.v.over.plain,
        values: vals(FDSET.map(function (g) { return [g, PF.ctl.lays[g].name, DIAG[g], PLICO[g]]; })) },
      "calls.story": { id: "story", name: PF.sw.xdeep.name, icon: "list-todo", on: ["calls.story"], def: "own", when: { view: ["calls", "all"] }, only: ["console", "portrait"],
        values: vals(PSW.xdeep.map(function (g) { return [g, PF.sw.xdeep.opts[g], cap(fill(PF.sw.xdeep.copy, PF.sw.xdeep.opts[g])) + ".", FSI[g]]; })), about: PF.sh.fn.story }
    };
    /* a section's words: the page's own (PF.sh.fn) where it has them, then its rows, then the view it is drawn in */
    var secAbout = function (id) {
      var sh = PF.sh.fn[secOf(id)];
      return (sh ? sh + " " : "") + (secRows[id] ? fill(KN.ptSec, secRows[id].join(", ")) : KN.ptSecAlone) + " It is drawn while the portrait shows " + VN[viewOf(id)] + ".";
    };
    PTV.fn.forEach(function (v) {
      SECS[v].forEach(function (s0) {
        var id = v + "." + s0[0], S = C && C.secs[id], sn = s0[1];
        secIcon[id] = iconOf("fnsec-" + id.replace(".", "-"), glyphOf(C, id), SECICO[id]);
        if (special[id]) secOpts.push(special[id]);
        if (!ROWS[id]) return;
        var R = rowsOf(id), forms = [];
        secRows[id] = [];
        R.rows.forEach(function (r) {
          var x = S && S.rows[r.rk], eid = id + "." + r.rk, nm = rowName(id, r.rk), what = PF.fp.fn[r.rk] || fill(KN.ptRowOf, sn);
          var ic = iconOf("fnrow-" + eid.replace(/\./g, "-"), x && x.glyph, "minus");
          secRows[id].push(nm);
          rowEls.push({ id: eid, label: nm, icon: ic, group: "Portrait · " + VN[v], what: what });
          forms.push({ id: eid + ".form", name: nm, icon: ic, on: [id, eid], when: { view: [v, "all"] }, only: ["console", "portrait"], def: r.form,
            about: what + " " + fill(KN.elForm, nm) + (x ? " Drawn for: " + stLabels(x.states) + "." : ""),
            values: vals(window.PFORMS.map(function (f) { return [f, PF.ctl.forms[f].name, PF.ctl.forms[f].plain, PICON[f]]; })) });
        });
        secOpts.push({ id: id + ".lay", name: "how " + sn + " is laid", icon: "layout-grid", on: [id], when: { view: [v, "all"] }, only: ["console", "portrait"], def: R.lay,
          about: secAbout(id),
          values: vals(LAYS.map(function (L) { return [L, PF.ctl.lays[L].name, PF.ctl.lays[L].plain, layGlyph(L)]; })) });
        secOpts.push.apply(secOpts, forms);
        if (id === "over.plain" && window.FNX_FACE) secOpts.push.apply(secOpts, FNX_FACE.options(vals, steps));   /* the one line's face, italic, size */
        [window.FNX_STEPS, window.FNX_TESTS].forEach(function (X) { if (X && X.sec === id) secOpts.push.apply(secOpts, X.options(vals)); });   /* the run, told's number column · a test's file */
      });
    });
    LAB.icons(icons);

    var parts = Object.keys(EX.forms[K]).map(function (p) {
      var Fm = EX.forms[K][p], n = XW.parts[K][p].name;
      return {
        id: p, name: cap(n), field: p, reads: [p], what: fill(KN.elForm, n),
        styles: Fm.opts.map(function (s) { return { id: s, name: XW.form[s].name, summary: XW.form[s].plain, glyph: XICON.form[s], rec: s === Fm.def, today: s === Fm.def }; }),
        has: function (d) { return d.parts.indexOf(p) >= 0; },
        only: ["console", "card"],
        draw: function (d, ctx) { return draw(d, ctx, true, false); }
      };
    });
    var commitAbout = "Drawn only for a function that commits" + (C && C.parts.commit ? ": " + stLabels(C.parts.commit) : "") + ".";
    /* the chip box and fill draw the role's chip on the card and, in the portrait, the Record's test pills alone */
    var pills = " In the portrait it draws only the test pills of the Record's " + secName("record.tests") + (C ? ": " + (C.pills.length ? "drawn for " + stLabels(C.pills) : "no captured function has one") : "") + ".";
    var CHIPS = "Where the coloured chips sit on the rows of Call chain, Data and Decides: a call's type, a table's operation, a refusal's status.";

    BLOCK = {
      id: "function",
      title: "Function",
      what: "A function of the Examples bench: its card at the head of the column and its portrait under it, drawn by the frozen page's own code.",
      icon: "code",
      width: wCard, todayWidth: wPort, mxCols: 4,
      states: STATES,
      /* Today is the bench as the page ships it: the card in its column's panel over the portrait in the view the rail picks, or
         all six. The panel is the page's own box: an ancestor in an island loses its box (the kit's ISLAND_CSS), so the column is
         kept out of the chain's stripping. The page's ring round its active column is left off (his: "That shouldn't appear"):
         with one column it marks nothing, and in dark it reads as a white outline */
      today: function (doc, v) {
        var view = (v && v.opts && v.opts.view) || "over", card = cardOf(doc), views = view === "all" ? PTV.fn : [view], html = "";
        if (!card) return null;
        views.forEach(function (q) {
          var pf = portraitOf(q === "over" ? doc : LAB.doc(v.state + "." + q));
          if (pf) html += '<div style="width:' + pf.getAttribute("data-lab-w") + 'px">' + LAB.chainHtml(pf) + "</div>";
        });
        if (!html) return null;
        var el0 = doc.createElement("div");
        el0.setAttribute("style", "display:flex;flex-direction:column;gap:12px");
        var col = LAB.chainHtml(card).replace(/<div class="excol"[^>]*>/, function (t) { return t.replace(' data-active="true"', "").replace(" data-lab-chain", ""); });
        el0.innerHTML = '<div style="width:' + (card.getAttribute("data-lab-col-w") || card.getAttribute("data-lab-w-dynamic")) + 'px">' + col + "</div>" + html;
        return { el: el0, chain: false };
      },
      /* the card's island keeps the column's full width (data-lab-w-dynamic); the density narrows the card inside it */
      extract: function (doc) {
        var card = cardOf(doc), pf = portraitOf(doc), blk = card && card.querySelector(".blk");
        if (!blk || !pf) return null;
        return {
          id: blk.getAttribute("data-exid"), ep: blk.getAttribute("data-exep"), open: openOf(doc),
          parts: [].map.call(blk.querySelectorAll("[data-part]"), function (n) { return n.getAttribute("data-part"); }),
          marks: !!blk.querySelector(".sqs"), cardW: +card.getAttribute("data-lab-w-dynamic") || null, pfW: +pf.getAttribute("data-lab-w") || null,
          box: pf.getAttribute("data-box"), cardChain: chainOf(card), pfChain: chainOf(pf)
        };
      },
      elements: [
        { id: "card", label: "the card", icon: "square", group: "Card", what: "The function's card at the head of its column: its coloured edge, and the list a click on it opens." },
        { id: "views", label: "the portrait's views", icon: "panel-top", group: "Portrait", what: "The tabs at the top of the portrait: one view at a time, or all six one under another." },
        { id: "row-chips", label: "the chips", icon: "tags", group: "Portrait", what: CHIPS }
      ].concat(rowEls),
      fields: CARD.map(function (p) {
        var f = { id: p, label: XW.parts[K][p].name, group: "Card", prio: 1, only: ["console", "card"], icon: PICONS[p] };
        if (p === "commit") f.about = commitAbout;
        if (p === "pat") f.about = XW.parts[K].pat.plain;
        return f;
      }).concat([{ id: "marks", label: CT.marks, group: "Card", prio: 1, only: ["console", "card"], icon: "marks", about: KN.marks },
        { id: "minimap", label: "the minimap", group: "Console", prio: 1, isNew: true, only: ["console"], icon: "globe",
          about: "The world at the console's left, as the station's minimap draws it (g-console-25): every endpoint of the app a dot in its entity's island, the camera square on the one the middle shows. Static: north-up, no pan. The page draws none today." }]).concat(window.FNX_CMD ? FNX_CMD.fields() : [])
        .concat([].concat.apply([], PTV.fn.map(function (v) {
          return SECS[v].map(function (s) {
            var id = v + "." + s[0];
            return { id: id, label: s[1], short: s[1], group: "Portrait · " + VN[v], prio: 1, only: ["console", "portrait"], icon: secIcon[id], about: secAbout(id) };
          });
        }))),
      parts: parts,
      variants: [
        { id: "console", name: "Console", rec: true, width: function (d, o) { return wConsole(d, o); }, sketch: { dir: "col", rows: [[1, 1, 1], [1, 1, 1], [5]] },
          summary: "The bar: the minimap, the endpoint's elements by kind in the middle, the clicked card's portrait, and the command. Any of the four side by side, each its share of the screen's width and of the bar's height: the pieces under the shapes.",
          about: "The console as the endpoint lab lays it. The middle: the endpoint's head, a tab per kind of the page's bench, the lit kind's roles, its cards in bands by the stage of the request that reaches them, a legend; a function's card pressed opens its portrait, the picked one ringed. Each piece takes a share of the screen's width and of the bar's height, under the shapes; a shorter piece sits on the bar's bottom edge. The density is the page's width switch on every card; the middle keeps its width, so narrower cards fit more to a row. The minimap at the left is the world, static, its camera on this endpoint; the command at the right is the half you act with: the six views and the eight parts, then a view's sections. Each of the four pieces shows or hides on its own, any of them side by side: the pieces under the shapes, or Fields, the Console band. A piece off takes its options out of the rail. Cost: the widest cell.",
          render: function (d, ctx) { return draw(d, ctx, true, true, true); } },
        { id: "card", name: "Card", width: wCard, sketch: [[1, 3, 1], [3, 1], [2, 2]],
          summary: "The card alone, at the four widths: compare the lines and the forms without the portrait's height.",
          about: "The card as the column heads it. The density dial is the page's width switch: 48, 64, 80 and 100 % of the column.",
          render: function (d, ctx) { return draw(d, ctx, true, false); } },
        { id: "portrait", name: "Portrait", width: wPort, sketch: [[1, 3, 2], [5], [5], [5]],
          summary: "The portrait alone, in the view the rail picks: its sections without the card above it.",
          about: "The portrait the column opens under its card. The page draws it at one width; the density does not change it.",
          render: function (d, ctx) { return draw(d, ctx, false, true); } }
      ],
      /* which list is open and which view shows are what a click on the page changes, not a decision: kept out of the lines,
         so a line on the Call chain does not rule that the portrait opens there. Each option names what it changes (on), so
         it sits in the Elements card in that element's band; a portrait option shows while its view does (when) */
      options: [
        { id: "theme", name: "the cards: light or dark", icon: "credit-card", def: "light", noLine: true, card: "look",
          about: "The frozen page's own palette on every card the stage draws: light, as captured, or the dark one it draws when the reader's system asks for dark. Today follows too: the page's own theme, nothing picked on it. The portrait, the minimap and the hover card have their own switch beside it (lib/fn-day.js). Kept out of the lines: how the page is read, not a decision.",
          values: vals([["light", "light", "The catalog light palette, as the capture drew it.", "@sun"], ["dark", "dark", "The catalog dark palette, the page's own (its dark theme).", "@moon"]]) },
        { id: "hover-card", name: "the hover card", icon: "message-square", def: "page", card: "look",
          about: "The face of the card a hover shows (lib/fn-hover.js). The page's: as the frozen page draws it, in Apple's material under the Apple skin. The dashboard's: the claude-lab panel's card, its brief line in italics under the name, its type a step larger, its rows on the card, up to 400px wide. Today's card stays as it ships.",
          values: vals([["page", "the page's", "The frozen page's card (D-088), its Apple look under the Apple skin.", "@message-square"],
            ["board", "the dashboard's", "The claude-lab panel's card: the brief line in italics under the name (a function's one line, its docstring after it), 13px type, rows on the card with hairlines, 240 to 400px wide.", "@layout-template"]]) },
        { id: "hover-chips", name: "the hover card's chips", icon: "paintbrush", def: "30", card: "look", slide: { unit: "%" }, values: steps(0, 100, 5, "%"),
          about: "How strongly the hover card fills its chips: R and W on a table, a status code, the role's pill (lib/fn-chips.js). 100 is the page's solid colour; under 50 the letters take the colour and the box a tint, as the role's chip does. The status code is the portrait's pill. Today's card stays as it ships." },
        { id: "mm-world", name: "the minimap's world", icon: "globe", on: ["minimap"], def: "endpoints", only: ["console"],
          about: "What the minimap seats. Both read the station's seats and colours; the dots are the app's endpoints either way.",
          values: vals([["codebase", "codebase", "The station's whole roster, each island sized by its pieces: the endpoints' entities among the rest, the screens' homes included.", "@globe"],
            ["endpoints", "endpoints", "Only the entities that hold the app's endpoints, each island sized by them.", "@map-pin"]]) },
        { id: "list", name: "the list under the card", icon: "list", on: ["card"], def: "closed", noLine: true, only: ["card"],
          about: "The card as it opens, or with its list open under it, as a click on the card does. Kept out of the lines: a click, not a decision.",
          values: vals([["closed", "closed", "The card as it opens: a click on it shows its list.", G.list.closed], ["open", "open", "The list under the card, open.", G.list.open]]) },
        { id: "edge-side", name: CT.edgeSide, about: FM.edgeSide, icon: "panel-left", on: ["card"], def: "left", only: ["console", "card"],
          values: vals(picks([["left", "left"], ["right", "right"], ["top", "top"], ["bottom", "bottom"], ["none", "none"]], G.side)) },
        { id: "edge-pattern", name: CT.edgePat, about: FM.edgePat, icon: "grip-vertical", on: ["card"], def: "solid", only: ["console", "card"],
          values: vals(picks([["solid", "solid"], ["dashed", "dashed"], ["dotted", "dotted"]], G.pat)) },
        { id: "edge-width", name: CT.edgeW, about: FM.edgeW, icon: "ruler", on: ["card"], def: "2", only: ["console", "card"],
          slide: { unit: "px", live: liveOn("--rail-w", "px") }, values: steps(1, 8, 1, "px") },
        { id: "chip-box", name: CT.chipBox, about: FM.chipBox + pills, icon: "tag", on: ["role", "record.tests"], def: "pill", only: ["console", "card", "portrait"],
          values: vals(picks([["pill", "pill"], ["tag", "tag"], ["square", "square"], ["outline", "outline"], ["bare", "bare"]], G.chip)) },
        { id: "chip-fill", name: CT.chipFill, about: FM.chipFill + pills, icon: "paintbrush", on: ["role", "record.tests"], def: "75", only: ["console", "card", "portrait"],
          slide: { unit: "%", live: liveOn("--rw-a", "", "rw-thin") }, values: steps(0, 100, 5, "%") },
        { id: "chip-font", name: "the chip's face", icon: "type", on: ["role", "record.tests"], def: "page", only: ["console", "card", "portrait"],
          about: "The face of the role's chip, on the card, in the portrait's pills and on the hover card (lib/fn-chips.js). The page's: its mono face, the system face under the Apple skin." + pills,
          values: vals([["page", "the page's", "As the page sets it: its mono face, the system face (Segoe UI on Windows) under the Apple skin.", "@type"], ["mono", "mono", "A fixed-width face: Cascadia Mono, SF Mono, Menlo or Consolas.", faceG("mono")],
            ["sans", "system", "The system face: Segoe UI on Windows, SF on a Mac.", faceG("sans")], ["narrow", "condensed", "A condensed face: Bahnschrift on Windows, DIN Alternate on a Mac.", faceG("narrow")]]) },
        { id: "chip-mid", name: "the letters in a chip", icon: "chevrons-up-down", on: ["role", "record.tests"], def: "letters", only: ["console", "card", "portrait"],
          about: "Where a chip's letters sit: the role's chip, the portrait's pills and the hover card's flags (lib/fn-chips.js). A face with a tall ascent (Segoe UI) puts a word low in a box centred on its line.",
          values: vals([["font", "on the font's line", "As the page draws it: the box centred on the font's line, a word a little low under a tall face.", G.mid.font],
            ["letters", "on the small letters", "The box trimmed to a word's small letters (its x-height) and padded back to the same height: the body of the word in the middle, a tall letter (l, d) rising above it. A number or R/W sits on its capitals.", G.mid.letters],
            ["caps", "on the capitals", "The box trimmed to a word's capitals and tall letters (its cap height) and padded back to the same height: l and d in the middle, the small letters a hair low. A number or R/W sits on its capitals.", G.mid.caps]]) },
        { id: "count-box", name: CT.cntBox, about: FM.cntBox, icon: "box", on: ["count"], def: "pill", only: ["console", "card"],
          values: vals(picks([["pill", "pill"], ["tag", "tag"], ["square", "square"], ["outline", "outline"], ["bare", "bare"]], G.count)) },
        { id: "count-tint", name: "the count's colour", icon: "palette", on: ["count"], def: "grey", only: ["console", "card"],
          about: "What the count's box is filled from (lib/fn-chips.js), the fill slider setting how much. The page fills it from the card's own white, so on a white card no fill shows. The letters take the card's colour or the ink, whichever reads better on the box as drawn. Today's card stays as it ships.",
          values: vals([["page", "the page's", "The card's own white, as the page draws it: on a white card the fill and the box barely show.", tintG(0.12)],
            ["grey", "grey", "The page's muted grey: a light chip at a low fill, a solid one at a full fill.", tintG(0.45)], ["ink", "ink", "The page's ink: the strongest chip the count can wear.", tintG(1)]]) },
        { id: "count-fill", name: CT.cntFill, about: FM.cntFill, icon: "paintbrush", on: ["count"], def: "15", only: ["console", "card"],
          slide: { unit: "%", live: liveOn("--cnt-a", "", "", function (r) { if (window.FNX_CHIPS) FNX_CHIPS.inks(r); }) }, values: steps(0, 100, 5, "%") },
        { id: "mark-enc", name: CT.enc, about: FM.enc, icon: "shapes", on: ["marks"], def: "symbol", only: ["console", "card"],
          values: vals(picks([["symbol", "symbol"], ["colour", "colour"], ["char", "char"]], G.enc)) },
        { id: "mark-shape", name: CT.shape, about: FM.shape, icon: "square", on: ["marks"], def: "round", only: ["console", "card"],
          values: vals(picks([["round", "round"], ["square", "square"]], G.shape)) },
        { id: "mark-fact", name: XW.yn.title.replace(/:?\s*\{v\}/, ""), about: XW.yn.kinds[K].plain, icon: "save", on: ["marks"], def: EX.look[K].fact || "off", only: ["console", "card"],
          values: vals(Object.keys(XW.yn.opts).map(function (y) { return [y, XW.yn.opts[y].name, XW.yn.opts[y].plain, XICON.yn[y]]; })) },
        { id: "view", name: "the portrait's view", icon: "eye", on: ["views"], def: "over", noLine: true, only: ["console", "portrait"],
          about: "Which of the portrait's views the stage draws, or all six one under another, as the tabs at its top do. Kept out of the lines: a click, not a decision.",
          values: vals(PTV.fn.map(function (v) { return [v, VN[v], PF.v[v].plain, inner(AE_DATA.icons[PF.v[v].icon])]; }).concat([["all", "all six", "The six views, one under another.", "@rows-3"]])) },
        { id: "chips", name: PF.ctl.cp.label, about: CHIPS, icon: "tags", on: ["row-chips"], def: "end", when: { view: ["calls", "data", "decides", "all"] }, only: ["console", "portrait"],
          values: vals(PCP.map(function (g) { return [g, PF.ctl.cp.opts[g].name, cap(PF.ctl.cp.opts[g].copy) + ".", PCPICO[g]]; })) }
      ].concat(secOpts, window.FNX_CMD ? FNX_CMD.options(vals, steps) : [], window.FNX_MID ? FNX_MID.options(vals, steps) : [], window.FNX_PIECES ? FNX_PIECES.options(vals, steps) : []),
      order: ORDER.map(function (id) {
        if (SIDE.test(id)) return { id: id, label: "| right side", icon: "columns-3", what: "What follows it in this line sits on the line's right." };
        return { id: id, label: XW.parts[K][id].name, field: id, icon: PICONS[id] };
      }),
      orderRec: "icon,name,side-1,commit/file,side-2,count,role/via,side-3,pat",
      orderRecWhy: "The card's three lines as the page draws them (EX.look.fn.rows): glyph and name | commit · file | lines and role · where | pattern.",
      orderOnly: ["console", "card"],
      heads: { 1: "Line 1", 2: "Line 2", 3: "Line 3" }
    };
    if (window.FNX_DAY) [].splice.apply(BLOCK.options, [1, 0].concat(FNX_DAY.options(vals, steps, liveOn)));   /* the portrait's, the minimap's and the hover card's light or dark, the name's options, after the cards' */
    if (window.FNX_PIECES) FNX_PIECES.own(BLOCK);   /* each option names the console's pieces it tunes, so a piece lights whole */
    LAB.icons({ marks: KNICO.marks }); LAB.block(BLOCK);
  }
  window.ELAB_FUNCTION = register;
  /* what lib/fn-middle.js draws with: the console's own pieces */
  window.FNX_IN = { island: island, cardFor: cardFor, blockOf: blockOf, lookOf: lookOf, arranged: arranged, unmark: unmark, wCard: wCard };
})();
