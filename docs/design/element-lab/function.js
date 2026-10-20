/* The function block (D-144, the spike): one function of the Examples bench, its card at the head of its column and its
 * portrait under it, drawn by the frozen page's OWN code (_ae-bench.js xBlock, _ae-port.js pfFrame) over the lifted data, so
 * every pixel is the page's; the lab only sets the look (the rail's picks) the way the page's controls set it.
 *
 * How it draws. A variant builds the page's live nodes (xBlock, pfFrame), puts each in a chain of the captured ancestors
 * (so the page's descendant selectors match) and hands it to LAB.island. The island is a string, so the live node is
 * registered and, once the stage has hydrated, swapped back into the shadow root (LAB.after): the diagram's wires, its
 * resize observers and the chips' measures stay the page's own. Fields are marked on the live nodes; a light-DOM ghost box
 * over each one lets the rail light it. Folded parts and sections are parked in islands of their own, in "+N more".
 *
 * The density dial is the page's width switch (words.ex.width: most compact, compact, shorter, dynamic): the card's column
 * keeps its box and the card is drawn at 48 / 64 / 80 / 100 % of it. The portrait never changes with it (D-087).
 * Not carried (said at Gate 2): each line's own form and size, a section's rows and layout, the hover cards.
 * Browser file: ES5. The page's pieces load after this file (lab.config.js files), so nothing here runs them at load. */
(function () {
  var h = LAB.h, K = "fn", STATE0 = "fn-accessor";
  var WIDTHS = ["tight", "compact", "shorter", "dynamic"];                     /* density 1..4 = the page's data-w */
  var CARD = ["icon", "name", "commit", "file", "count", "role", "via", "pat"];  /* xPartsOf("fn"), the card's parts */
  var FORMS = ["role", "count", "file", "via", "pat"];                         /* EX.forms.fn: the parts with forms */
  var SIDE = /^side-\d+$/;
  var ORDER = ["icon", "name", "side-1", "commit", "file", "side-2", "count", "role", "via", "side-3", "pat"];
  /* the portrait's views (PTV.fn) and each one's sections (data-ps), as the capture holds them for the five roles */
  var VIEWS = [["over", "Overview"], ["calls", "Call chain"], ["data", "Data"], ["decides", "Decides"], ["record", "Record"], ["tests", "Tests"]];
  var SECS = {
    over: [["plain", "in one line"], ["diagram", "diagram"]],
    calls: [["callers", "who calls it"], ["self", "this function"], ["calls", "functions it calls"], ["story", "the run, told"]],
    data: [["tables", "tables it touches"], ["below", "tables through its calls"]],
    decides: [["own", "its own checks"], ["through", "refusals through its calls"], ["raises", "errors it raises"]],
    record: [["about", "its facts"], ["tables", "tables it touches"], ["calls", "functions it calls"], ["pat", "patterns it takes part in"], ["tests", "tests through it"]],
    tests: [["sum", "about the proof"]]
  };
  var CHIPVIEWS = { calls: 1, data: 1, decides: 1 };                            /* D-134: where the chips option is drawn */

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

  /* ---------- the page's code, ready to draw ---------- */
  var STUBBED = false;
  function ready() {
    if (typeof xBlock !== "function" || typeof pfFrame !== "function" || typeof BYID === "undefined") return false;
    if (!STUBBED) {
      STUBBED = true;
      /* the page saves its bench to localStorage and redraws its own sections: in the lab both would reach another page's
         keys (pages opened from disk share one storage) or sections that are not here */
      window.xSave = window.knSave = window.pfPut = window.pfRe = function () {};
      XS.pv = {}; XS.pt = {}; XS.at = XW.pf.at.pick;
      /* the forms, their words and the parts' names below are the page's, copied (its pieces load after this file): a drift
         is an error, never a quiet miss */
      FORMS.forEach(function (p) {
        var F = EX.forms[K][p];
        if (!F || F.opts.join() !== PFORMS[p].join() || F.def !== PFORMS[p][0]) console.error("function: the forms of '" + p + "' are not EX.forms.fn's (" + (F ? F.opts.join() : "none") + ")");
      });
      Object.keys(LOOKS).forEach(function (s) {
        var f = XW.form[s];
        if (!f || f.name !== LOOKS[s][0] || f.plain !== LOOKS[s][1]) console.error("function: the words of the look '" + s + "' are not XW.form's (" + (f ? f.name : "none") + ")");
      });
      CARD.forEach(function (p) {
        var n = XW.parts[K][p], f = BLOCK.fields.filter(function (x) { return x.id === p; })[0];
        if (!n || !f || f.label !== n.name || (PNAME[p] && PNAME[p].toLowerCase() !== n.name)) console.error("function: the name of the part '" + p + "' is not XW.parts.fn's (" + (n ? n.name : "none") + ")");
      });
    }
    return true;
  }
  function itemOf(d) {
    var r = BYID[d.ep], e = r && ((r.ex || {}).fn || []).filter(function (x) { return x[0] === d.id; })[0];
    return e ? { k: K, id: e[0], role: e[1], ep: r.id, o: e[2] } : null;
  }
  function note(t) { return h("p.bv-none", t); }

  /* the column's look from the rail: EX.look.fn, then each option and each part's form, as the page's FORMAT tab sets them.
     A portrait alone keeps the page's own look: asked of the frozen page for the five functions in their six views, no
     option and no form changes a pixel of the portrait (eight options rename classes on the Overview's diagram and on the
     Record's tables and functions, which no rule reads there; the chip box and fill would draw the Record's test pills, and
     no test runs through any of the five), so it reads none of them */
  function lookOf(ctx, rows, off, alone) {
    var L = JSON.parse(JSON.stringify(EX.look[K]));
    L.mode = L.mode || {};
    if (!alone) {
      L.railSide = ctx.o("edge-side"); L.railStyle = ctx.o("edge-pattern"); L.railW = +ctx.o("edge-width");
      L.rwBox = ctx.o("chip-box"); L.rwA = +ctx.o("chip-fill"); L.cntBox = ctx.o("count-box"); L.cntA = +ctx.o("count-fill");
      L.sqEnc = ctx.o("mark-enc"); L.sqShape = ctx.o("mark-shape");
      FORMS.forEach(function (p) { L.mode[p] = ctx.c(p); });
    }
    if (rows) { L.rows = rows; L.off = off; L.was = {}; }
    return xFix(K, L);
  }
  /* the card as the page draws it in its column (xCol): the look on the .exw, the block inside */
  function blockOf(it, L, open) {
    XS.col[K].look = L; XS.col[K].open = !!open;
    var w = xLookOn(el("div", "exw form-block"), L), blk = xBlock(K, it, L);
    w.appendChild(blk);
    [].forEach.call(blk.querySelectorAll("[data-part]"), function (n) { n.setAttribute("data-bl-f", n.getAttribute("data-part")); });
    var sq = blk.querySelector(".sqs"); if (sq) sq.setAttribute("data-bl-f", "marks");
    return { w: w, blk: blk };
  }

  /* ---------- islands that keep the live node ---------- */
  var LIVE = {}, liveN = 0;
  function build(chain) {
    var at = null;
    chain.forEach(function (c) {
      var n = document.createElement(c[0]);
      Object.keys(c[1]).forEach(function (k) { if (k !== "data-lab") n.setAttribute(k, c[1][k]); });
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
      if (!swapped && !root.querySelector("[data-fnx-live]")) return;
      if (!root.__fnx) { root.__fnx = 1; root.addEventListener("click", onClick); }
      if (host.parentNode && host.parentNode.classList.contains("fnx-wrap")) ghosts(host.parentNode, root);
    });
    LIVE = {};
  }
  /* a light-DOM box over each field drawn in the shadow root: the rail lights fields by the boxes under the pointer */
  function ghosts(wrap, root) {
    var lay = function () {
      [].slice.call(wrap.children).forEach(function (g) { if (g.classList.contains("fnx-g")) wrap.removeChild(g); });
      var W = wrap.getBoundingClientRect(), s = wrap.offsetWidth ? W.width / wrap.offsetWidth : 1;
      [].forEach.call(root.querySelectorAll("[data-bl-f]"), function (n) {
        var r = n.getBoundingClientRect(); if (r.width < 1 || r.height < 1) return;
        var g = document.createElement("span");
        g.className = "fnx-g"; g.setAttribute("data-bl-f", n.getAttribute("data-bl-f"));
        g.style.left = (r.left - W.left) / s + "px"; g.style.top = (r.top - W.top) / s + "px";
        g.style.width = r.width / s + "px"; g.style.height = r.height / s + "px";
        wrap.appendChild(g);
      });
    };
    lay();
    var app = root.querySelector(".lab-app-root");
    if (app && typeof ResizeObserver !== "undefined") new ResizeObserver(lay).observe(app);
  }
  function optOk(id, v) { var o = BLOCK.options.filter(function (x) { return x.id === id; })[0]; return o && o.values.some(function (x) { return x[0] === v; }); }
  function act(e, id, v) { e.stopPropagation(); e.preventDefault(); if (optOk(id, v) && LAB.setOpt) LAB.setOpt(id, v); }
  function onClick(e) {
    var t = e.target, q, V;
    if (!t || !t.closest || !LAB.view()) return;                               /* All lines and Screen: a drawing, no rail */
    if ((q = t.closest(".ptv[data-pv]"))) return act(e, "view", q.getAttribute("data-pv"));
    if ((q = t.closest("[data-pdg]"))) return act(e, "diagram", q.getAttribute("data-pdg"));
    if ((q = t.closest('.pfsw[data-sw="xdeep"] [data-swv]'))) return act(e, "story", q.getAttribute("data-swv"));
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
  function cardFor(d, ctx, it) {
    var A = arranged(ctx), L = lookOf(ctx, A.rows, A.off), B = blockOf(it, L, ctx.o("list") === "open");
    var ms = ctx.state("marks"), sq = B.blk.querySelector(".sqs");
    if (ms !== "show" && sq) sq.parentNode.removeChild(sq);
    CARD.forEach(function (p) { if (ctx.state(p) === "fold" && d.parts.indexOf(p) >= 0) ctx.f(p, miniPart(d, ctx, it, p)); });
    if (ms === "fold" && d.marks) ctx.f("marks", miniMarks(d, ctx, it));
    return B;
  }

  /* ---------- the portrait ---------- */
  function portraitFor(d, ctx, it, blk) {
    var view = ctx.o("view"), T = JSON.parse(JSON.stringify(PTDEF[K + ":" + view] || {})), fold = [];
    T.off = [];
    SECS[view].forEach(function (s) { var st = ctx.state(view + "." + s[0]); if (st === "hide") T.off.push(s[0]); else if (st === "fold") fold.push(s[0]); });
    if (CHIPVIEWS[view]) T.cp = ctx.o("chips");
    if (view === "calls") T.sw = { xdeep: ctx.o("story") };
    if (view === "over") { T.lay = T.lay || {}; T.lay.diagram = ctx.o("diagram"); }
    XS.pv[K] = view; XS.box = d.box; XS.pt = {}; XS.pt[K + ":" + view] = T;
    var pf = pfFrame(K, blk), body = pf.querySelector(".ptbody"), parked = [];
    [].forEach.call(pf.querySelectorAll(".ptbody > [data-ps]"), function (s) {
      var q = s.getAttribute("data-ps").replace(/-\d+$/, ""), fid = view + "." + q;
      if (!SECS[view].some(function (x) { return x[0] === q; })) return;
      s.setAttribute("data-bl-f", fid);
      if (fold.indexOf(q) >= 0) { s.parentNode.removeChild(s); parked.push([fid, s]); }
    });
    parked.forEach(function (x) { ctx.f(x[0], island(x[1], d.pfChain, d.pfW, 0, [pf.cloneNode(false), body.cloneNode(false)])); });
    return pf;
  }

  /* ---------- the variants ---------- */
  function draw(d, ctx, card, port) {
    if (!ready()) return note("The frozen page's code did not load: check lab.config.js files.");
    var it = itemOf(d); if (!it) return note("Not in the lifted data: " + d.id + " on " + d.ep);
    hook();
    S.open = d.open;
    var label = d.id.replace(/^fn:/, ""), out = [], B;
    if (card) { B = cardFor(d, ctx, it); out.push(island(B.w, d.cardChain, d.cardW, ctx.d, null, "card of " + label)); }
    if (port) {
      if (!B) B = blockOf(it, lookOf(ctx, null, null, true), false);
      out.push(island(portraitFor(d, ctx, it, B.blk), d.pfChain, d.pfW, 0, null, "portrait of " + label));
    }
    return out.length > 1 ? h("div.fnx-col", out) : out[0];
  }

  var LOOKS = {
    chip: ["in its box", "The word in its coloured box."], word: ["the word", "The value alone, without a box or a glyph."],
    dot: ["a dot", "A dot in its colour; the word is on the hover."], badge: ["number and unit, boxed", "The number and what it counts, in a box."],
    number: ["the number, boxed", "The number alone, in a box; what it counts is on the hover."], words: ["number and unit", "The number and what it counts, without a box."],
    bare: ["the number", "The number alone; what it counts is on the hover."], both: ["glyph and word", "The part's glyph and its value."],
    icon: ["the glyph", "The glyph alone; the value is on the hover."], label: ["name and word", "The part's name before its value: class User."]
  };
  /* EX.forms.fn: each part's forms, the first the page's default (D-093); their words are XW.form's */
  var PFORMS = { role: ["chip", "word", "dot"], count: ["badge", "number", "words", "bare"], file: ["both", "word", "icon", "label"], via: ["both", "word", "icon", "label"], pat: ["both", "word", "icon", "label"] };
  var PNAME = { role: "Role", count: "Lines", file: "File", via: "Where", pat: "Pattern" };
  function partOf(p) {
    return {
      id: p, name: PNAME[p], field: p, what: "How the card draws its " + PNAME[p].toLowerCase() + " (the page's 'shown as').",
      styles: PFORMS[p].map(function (s, i) { return { id: s, name: LOOKS[s][0], summary: LOOKS[s][1], rec: i === 0, today: i === 0 }; }),
      has: function (d) { return d.parts.indexOf(p) >= 0; },
      only: ["column", "card"],
      draw: function (d, ctx) { return draw(d, ctx, true, false); }
    };
  }
  function vals(list) { return list.map(function (x) { return x[2] ? [String(x[0]), x[1], x[2]] : [String(x[0]), x[1]]; }); }

  var BLOCK = {
    id: "function",
    title: "Function",
    what: "A function of the Examples bench: its card at the head of the column and its portrait under it, drawn by the frozen page's own code.",
    icon: "code",
    width: wCard, todayWidth: wPort, mxCols: 4,
    states: [
      { key: "fn-accessor", label: "function · accessor", group: "Role", icon: "database" },
      { key: "fn-caller", label: "function · caller", group: "Role", icon: "network" },
      { key: "fn-pure", label: "function · pure", group: "Role", icon: "sigma" },
      { key: "fn-gate", label: "function · gate (another endpoint's)", group: "Role", icon: "shield-check" },
      { key: "fn-none", label: "function · no role known", group: "Role", icon: "circle-help" }
    ],
    /* Today is the column as the page ships it: the card over the portrait in the view the rail picks */
    today: function (doc, v) {
      var view = (v && v.opts && v.opts.view) || "over", card = cardOf(doc);
      var pf = portraitOf(view === "over" ? doc : LAB.doc(v.state + "." + view) || doc), box = doc.createElement("div");
      if (!card || !pf) return null;
      box.setAttribute("style", "display:flex;flex-direction:column;gap:12px");
      box.innerHTML = '<div style="width:' + card.getAttribute("data-lab-w-dynamic") + 'px">' + LAB.chainHtml(card) + "</div>" +
        '<div style="width:' + pf.getAttribute("data-lab-w") + 'px">' + LAB.chainHtml(pf) + "</div>";
      return { el: box, chain: false };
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
    fields: [
      { id: "icon", label: "glyph", group: "Card", prio: 1, only: ["column", "card"] },
      { id: "name", label: "name", group: "Card", prio: 1, only: ["column", "card"] },
      { id: "commit", label: "commit", group: "Card", prio: 1, only: ["column", "card"], about: "Drawn only for a function that commits; none of the five captured functions does." },
      { id: "file", label: "file", group: "Card", prio: 1, only: ["column", "card"] },
      { id: "count", label: "lines", group: "Card", prio: 1, only: ["column", "card"] },
      { id: "role", label: "role", group: "Card", prio: 1, only: ["column", "card"] },
      { id: "via", label: "where", group: "Card", prio: 1, only: ["column", "card"] },
      { id: "pat", label: "pattern", group: "Card", prio: 1, only: ["column", "card"], about: "The pattern this function takes part in, and its role there; the caller is the captured function that has one." },
      { id: "marks", label: "marks", group: "Card", prio: 1, only: ["column", "card"], about: "The strip of marks under the title lines: a mark per read or write of a table." }
    ].concat([].concat.apply([], VIEWS.map(function (v) {
      return SECS[v[0]].map(function (s) {
        return { id: v[0] + "." + s[0], label: s[1], short: s[1], group: "Portrait · " + v[1], prio: 1, only: ["column", "portrait"],
          about: "The " + v[1] + " view's section '" + s[1] + "'. It is drawn while the portrait shows " + v[1] + "." };
      });
    }))),
    parts: FORMS.map(partOf),
    variants: [
      { id: "column", name: "Column", rec: true, today: true, width: wPort, sketch: [[1, 3, 1], [3, 1], [5], [5], [4]],
        summary: "The card over its portrait, as the bench draws a function: the whole element in one place, the tallest cell.",
        about: "The bench's column as it ships: the card at the head, the portrait under it wearing the card's look. Every option and section shows here.",
        render: function (d, ctx) { return draw(d, ctx, true, true); } },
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
       so a line on the Call chain does not rule that the portrait opens there. The nine look options draw the card only:
       in the portrait they rename classes, never a pixel (see lookOf). The page's "marks coloured by" colours a table's
       or a schema's fields, never a function's marks, and its extra mark tells apart writes none of the five captured
       functions has: both are left out until a state shows them */
    options: [
      { id: "list", name: "the list under the card", def: "closed", noLine: true, only: ["column", "card"], values: vals([["closed", "closed", "The card as it opens: a click on it shows its list."], ["open", "open", "The list under the card, open."]]) },
      { id: "view", name: "the portrait's view", def: "over", noLine: true, only: ["column", "portrait"], values: vals(VIEWS.map(function (v) { return [v[0], v[1]]; })) },
      { id: "chips", name: "the chips sit", def: "end", only: ["column", "portrait"], values: vals([["end", "at the row's end", "Call chain, Data and Decides only (D-134)."], ["lead", "before the name"], ["after", "right after the name"]]) },
      { id: "story", name: "the story", def: "own", only: ["column", "portrait"], values: vals([["own", "of its own steps", "Call chain only (D-137)."], ["one", "with what each call it makes does"]]) },
      { id: "diagram", name: "the diagram", def: "hub", only: ["column", "portrait"], values: vals([["hub", "hub", "Overview only (D-136): each kind of thing tied to the function in a slot of its own."], ["outline", "outline", "A short tree."], ["rail", "rail", "A track down the left through its chain."]]) },
      { id: "edge-side", only: ["column", "card"], name: "edge", def: "left", values: vals([["left", "left"], ["right", "right"], ["top", "top"], ["bottom", "bottom"], ["none", "none"]]) },
      { id: "edge-pattern", only: ["column", "card"], name: "edge pattern", def: "solid", values: vals([["solid", "solid"], ["dashed", "dashed"], ["dotted", "dotted"]]) },
      { id: "edge-width", only: ["column", "card"], name: "edge thickness", def: "2", values: vals([[1, "1px"], [2, "2px"], [3, "3px"], [4, "4px"]]) },
      { id: "chip-box", only: ["column", "card"], name: "chip box", def: "pill", values: vals([["pill", "pill"], ["tag", "tag"], ["square", "square"], ["outline", "outline"], ["bare", "bare"]]) },
      { id: "chip-fill", only: ["column", "card"], name: "chip fill", def: "90", values: vals([[40, "40%"], [60, "60%"], [90, "90%"], [100, "100%"]]) },
      { id: "count-box", only: ["column", "card"], name: "count box", def: "pill", values: vals([["pill", "pill"], ["tag", "tag"], ["square", "square"], ["outline", "outline"], ["bare", "bare"]]) },
      { id: "count-fill", only: ["column", "card"], name: "count fill", def: "100", values: vals([[40, "40%"], [70, "70%"], [100, "100%"]]) },
      { id: "mark-enc", only: ["column", "card"], name: "marks drawn as", def: "symbol", values: vals([["symbol", "symbol"], ["colour", "colour"], ["char", "char"]]) },
      { id: "mark-shape", only: ["column", "card"], name: "mark corners", def: "round", values: vals([["round", "round"], ["square", "square"]]) }
    ],
    order: [
      { id: "icon", label: "glyph", field: "icon", icon: "code" },
      { id: "name", label: "name", field: "name", icon: "type" },
      { id: "commit", label: "commit", field: "commit", icon: "bookmark" },
      { id: "file", label: "file", field: "file", icon: "file" },
      { id: "count", label: "lines", field: "count", icon: "hash" },
      { id: "role", label: "role", field: "role", icon: "tag" },
      { id: "via", label: "where", field: "via", icon: "map-pin" },
      { id: "pat", label: "pattern", field: "pat", icon: "puzzle" },
      { id: "side-1", label: "| right side", icon: "columns-3", what: "What follows it in this line sits on the line's right." },
      { id: "side-2", label: "| right side", icon: "columns-3", what: "What follows it in this line sits on the line's right." },
      { id: "side-3", label: "| right side", icon: "columns-3", what: "What follows it in this line sits on the line's right." }
    ],
    orderRec: "icon,name,side-1,commit/file,side-2,count,role/via,side-3,pat",
    orderRecWhy: "The card's three lines as the page draws them (EX.look.fn.rows): glyph and name | commit · file | lines and role · where | pattern.",
    orderOnly: ["column", "card"],
    heads: { 1: "Line 1", 2: "Line 2", 3: "Line 3" }
  };
  LAB.block(BLOCK);
})();
