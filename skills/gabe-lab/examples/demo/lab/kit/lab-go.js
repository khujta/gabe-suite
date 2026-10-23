/* gabe-lab kit - lab-go.js: go to it on the stage, Go back, and Undo (part 3 of the page; lab-stage.js wires the events).
 *
 * In Focus the rail names things the stage draws: a Look part's name, an Elements band's icon, a look picked in the rail, the
 * "hidden - show" pill. Each goes to its box on the stage - jump(id), id a part's id or "el:<element id>". A part this layout
 * leaves out is DRAWN FIRST (a variant that draws it picked, its field pinned to show) and a part inside a closed fold, a folded
 * section or another tab is OPENED to; the stage then scrolls to it and rings it for a moment. A Go back pill over the stage
 * holds where the jump started - the stage's and the rail's scroll, the rail's tab, the variant, the pins, the folds and
 * stage tabs it opened - and one tap puts them all back, however many jumps came between (the first of a chain is what is kept).
 * Because going to a part can turn something on the owner did not ask for, every redraw also keeps the view it replaced:
 * Undo (the head bar's button, Ctrl/Cmd+Z) steps back through them, this visit only - never stored, never in a line.
 * Needs lab-rail.js (R.focusMap, R.targetsOf, R.railTab) and lab-stage.js. Internals: LAB._.go. ES5 on purpose: pages open from disk. */
(function () {
  "use strict";
  var W = typeof window !== "undefined" ? window : globalThis;
  var LAB = W.LAB, _ = LAB && LAB._, R = _ && _.rail, S = _ && _.stage;
  if (!R || !R.focusMap || !R.targetsOf || !R.railTab || !S || !LAB.render) throw new Error("lab-go.js needs lab-rail.js and lab-stage.js loaded before it");
  var h = LAB.h, find = _.find, has = _.has;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var cssq = function (s) { return typeof CSS !== "undefined" && CSS.escape ? CSS.escape(String(s)) : String(s).replace(/["\\\]]/g, "\\$&"); };
  var st = function () { return LAB._st; };
  var reduced = function () { return !!(W.matchMedia && W.matchMedia("(prefers-reduced-motion: reduce)").matches); };
  var liveEl = function () { return $("#bl-stage .bl-live"); };
  /* a function replacer: a name holding "$&" or "$1" is put in as written */
  var fill = function (key, name) { return LAB.str(key).replace("{name}", function () { return name; }); };

  /* GEN moves on each time the Go back is let go (Go back, the dismiss, Undo, leaving Focus): a jump's late step that finds
     it moved does not bring the pill back */
  var BACK = null, GEN = 0, RINGT = 0;
  var UNDO = [], LAST = null, LASTID = null, UNDOING = false;

  /* ---------- where a thing is drawn ---------- */
  /* the marked boxes of a field on the live block (a shadow root's are the light-DOM ghost boxes laid over them), the ones in
     view first: a field drawn both in an open header and in another tab is gone to where it already shows */
  var shown = function (x) { return x.getClientRects().length > 0; };
  function boxesOf(fid, live) {
    var bs = $$('[data-bl-f="' + cssq(fid) + '"]', live);
    return bs.filter(shown).concat(bs.filter(function (x) { return !shown(x); }));
  }
  /* a field a shadow root draws out of sight (in a closed pane, details or fold) has no ghost box yet - a ghost is laid only
     over a box with a size: its island is what is opened to, and the ghost is looked for again once it is laid */
  function islandOf(fids, live) {
    var hosts = $$(".bl-island", live), i, j;
    for (i = 0; i < fids.length; i++) for (j = 0; j < hosts.length; j++) {
      var sr = hosts[j].shadowRoot;
      if (sr && sr.querySelector('[data-bl-f="' + cssq(fids[i]) + '"]')) return hosts[j];
    }
    return null;
  }
  /* the fields a part draws, its own first, then those only it reads, then the rest it reads */
  function partFields(p) {
    var fm = R.focusMap(), own = p.field && p.field !== _.MORE ? [p.field] : [], only = [], rest = [];
    Object.keys(fm).forEach(function (f) {
      if (own.indexOf(f) >= 0 || !fm[f].some(function (q) { return q.id === p.id; })) return;
      (fm[f].length === 1 ? only : rest).push(f);
    });
    return own.concat(only, rest);
  }
  /* part.spot: a part whose look is a whole pane or a tab bar is rung as that, not at the first of its fields */
  function spotOf(p, el, live) {
    if (!p.spot) return el;
    var pane = el.closest("[data-bl-pane]"), box = el.closest("[data-bl-tabs]");
    if (p.spot === "pane" && pane && live.contains(pane)) return pane;
    if (p.spot === "tabbar" && box && live.contains(box)) {
      var own = function (b) { return b.closest("[data-bl-tabs]") === box; };
      return $$('[role="tablist"]', box).filter(own)[0] || $$(".bv-tabbar", box).filter(own)[0] || el;
    }
    return el;
  }
  /* what to go to: { name, part?, ids? } for a part's id or "el:<id>" (an Elements band: the boxes its hover lights) */
  function resolve(id) {
    var def = st().def;
    if (id.indexOf("el:") === 0) {
      var eid = id.slice(3), band = $('#bl-rail [data-bl-rrow="el:' + cssq(eid) + '"]'), e = find(def.elements || [], eid) || find(def.fields, eid);
      return { name: e ? e.label : eid, ids: band ? R.targetsOf(band) : [eid] };
    }
    var p = find(def.parts || [], id);
    return p ? { name: p.name, part: p } : null;
  }
  /* the fields to look for: a part's (none while the variant shown does not draw it), an Elements band's */
  function fieldsOf(t) {
    if (!t.part) return t.ids;
    var s = st(), v = _.shown(s.def, s.V);
    return t.part.only && t.part.only.indexOf(v.id) < 0 ? [] : partFields(t.part);
  }
  /* its box on the stage: { el, els } (els are what is rung; inside: only its island was found), or null when this layout
     does not draw it */
  function boxOf(t) {
    var live = liveEl(), fs = live ? fieldsOf(t) : [], i, bs, el;
    for (i = 0; i < fs.length; i++) {
      bs = boxesOf(fs[i], live);
      if (!bs.length) continue;
      if (!t.part) return { el: bs[0], els: bs };
      el = spotOf(t.part, bs[0], live);
      return { el: el, els: [el] };
    }
    var host = fs.length ? islandOf(fs, live) : null;
    if (!host) return null;
    el = t.part ? spotOf(t.part, host, live) : host;
    return { el: el, els: [el], inside: true };
  }

  /* ---------- drawn first ----------
     A part another screen draws opens that screen (its own, part.screen, else the first that draws it); a part its variant
     leaves out is drawn by a layout that does (the recommended one first); a field the layout hides - or folds behind a "more"
     row that is hidden - is pinned to show. Each is kept in BACK to be undone, with the layout it was done in and what it was
     set to. True when anything moved. */
  function drawFirst(t, back) {
    var s = st(), def = s.def, V = s.V, changed = false, p = t.part;
    var now = _.screenOf(def, V), to0 = p ? _.screenFor(def, p, V) : null;
    if (to0 && now && to0.id !== now.id) {
      back.screens.push([now.id, to0.id]);
      V.screen = to0.id; changed = true;
      back.did.push(fill("opened", to0.name));
    }
    var v = _.shown(def, V);
    if (p && p.only && p.only.indexOf(v.id) < 0) {
      var to = _.layoutsOf(def).filter(function (x) { return p.only.indexOf(x.id) >= 0; }).sort(function (a, b) { return (S.starred(def, V, b) ? 1 : 0) - (S.starred(def, V, a) ? 1 : 0); })[0];
      if (to) {
        back.variants.push([V.mode, V.variant, to.id]);
        V.variant = to.id; v = to; changed = true;
        back.did.push(fill("picked", to.name));
      }
    }
    (p ? (p.field ? [p.field] : []) : t.ids).forEach(function (fid) {
      if (!R.fieldGone(def, V, v, fid)) return;
      var f = find(def.fields, fid);
      back.fields.push([V.mode, fid, has(V.fields, fid) ? V.fields[fid] : null]);
      V.fields[fid] = "show"; changed = true;
      back.did.push(fill("shown", f.short || R.shortLabel(f.label)));
    });
    return changed;
  }

  /* ---------- opened to ----------
     Walking up from the box to the stage: a closed <details> is opened, a folded section unfolded (LAB.toggleFold), the tab
     holding a hidden pane picked (a click on its button: the stage keeps the tab it picked across redraws). Each is kept. */
  function reveal(el, back) {
    var moved = false;
    for (var n = el; n && n.id !== "bl-stage"; n = n.parentElement) {
      if (n.tagName === "DETAILS" && !n.open) { n.open = true; back.shut.push(n); moved = true; }
      if (n.hasAttribute("data-bl-foldbox") && n.classList.contains("bl-folded")) {
        var fk = n.getAttribute("data-bl-foldbox"), head = $('[data-bl-fold="' + cssq(fk) + '"]', n) || $('[data-bl-fold="' + cssq(fk) + '"]');
        if (head) { LAB.toggleFold(head); back.folds.push(fk); moved = true; }
      }
      if (!n.hasAttribute("data-bl-pane") || n.classList.contains("on")) continue;
      var box = n.closest("[data-bl-tabs]"), own = function (b) { return b.closest("[data-bl-tabs]") === box; };
      var was = box && $$("[data-bl-tab].on", box).filter(own)[0], go = box && $$('[data-bl-tab="' + cssq(n.getAttribute("data-bl-pane")) + '"]', box).filter(own)[0];
      if (!go) continue;
      if (was) back.tabs.push({ box: box, key: box.getAttribute("data-bl-tabs"), tab: was.getAttribute("data-bl-tab") });
      go.click();
      moved = true;
    }
    return moved;
  }

  /* the part of the stage in view: the stage itself on a wide screen, the window under the fixed bar in the narrow-screen layout */
  function viewBox(stage) {
    var oy = W.getComputedStyle(stage).overflowY;
    if (oy === "auto" || oy === "scroll") { var b = stage.getBoundingClientRect(); return { top: b.top, bottom: b.bottom }; }
    var bar = $("#bl-top");
    return { top: bar ? bar.getBoundingClientRect().bottom : 0, bottom: W.innerHeight };
  }
  var railTabId = function () { var on = $("#bl-rail .bl-rtab.on"); return on ? on.getAttribute("data-bl-rtab") : null; };

  /* the ring: one at a time, so a second jump to the same place keeps its ring for the full time. It is taken off by a look on
     the stage, not by the boxes it was put on: a ghost box laid again (an island that resized) carries it over */
  var unring = function () { $$("#bl-stage .bl-jump").forEach(function (x) { x.classList.remove("bl-jump"); }); };
  function ring(els) {
    clearTimeout(RINGT);
    unring();
    void els[0].offsetWidth;
    els.forEach(function (x) { x.classList.add("bl-jump"); });
    RINGT = setTimeout(function () { unring(); RINGT = 0; }, 1900);
  }

  function jump(id) {
    var s = st(), stage = $("#bl-stage"), r = $("#bl-rail");
    if (!s || !s.def || s.V.view !== "focus" || !stage || !r || typeof id !== "string") return;
    var t = resolve(id);
    if (!t) return;
    var back = BACK || { from: id, stage: stage.scrollTop, page: W.pageYOffset || 0, rail: r.scrollTop, drawer: r.classList.contains("bl-rail-open"), tab: railTabId(), fields: [], variants: [], screens: [], shut: [], tabs: [], folds: [], did: [] };
    var gen = GEN;
    /* the narrow-screen layout's drawer covers the stage: it closes (after the rail's scroll is kept) so the jump can be seen */
    if (r.classList.contains("bl-rail-open")) {
      r.classList.remove("bl-rail-open");
      var tg = $('[data-bl-act="rail-toggle"]');
      if (tg) tg.setAttribute("aria-expanded", "false");
    }
    var box = boxOf(t);
    if (!box && drawFirst(t, back)) { LAB.render(); box = boxOf(t); }
    var opened = box ? reveal(box.el, back) : false;
    /* kept now, not when the scroll lands: a second jump before then (Enter held on a link repeats it) adds to this one */
    if (opened || back.did.length || !box) BACK = back;
    if (!box && !liveEl()) return;
    /* a fold opened to it eases open first, so the stage is scrolled to where it ends up */
    setTimeout(function () {
      if (gen !== GEN || st().V.view !== "focus") return;
      /* an island opened to has laid its ghost boxes by now; one that opened nothing has no box to show */
      if (box && box.inside) { var again = boxOf(t); box = again && !again.inside ? again : opened ? box : null; }
      /* the ghost box found after a redraw is laid again when its island settles (often before this step): look again */
      if (box && !box.el.isConnected) box = boxOf(t) || box;
      var target = box ? box.el : liveEl();
      if (!target || !target.isConnected) { if (BACK === back) pill(t.name, !box); return; }
      var vb = viewBox(stage), b = target.getBoundingClientRect();
      var seen = b.top >= vb.top + 8 && b.bottom <= vb.bottom - 8;
      if (!seen) target.scrollIntoView({ block: b.height > (vb.bottom - vb.top) * 0.7 ? "start" : "center", behavior: reduced() ? "auto" : "smooth" });
      ring(box ? box.els : [target]);
      if (!seen || opened || back.did.length || !box) { if (!BACK) BACK = back; if (BACK === back) pill(t.name, !box); }
    }, opened ? 380 : 0);
  }

  /* ---------- the Go back pill ---------- */
  function pill(name, none) {
    var el = $("#bl-back");
    if (!BACK) { if (el) el.remove(); return; }
    if (!el) { el = document.createElement("div"); el.id = "bl-back"; el.setAttribute("role", "status"); document.body.appendChild(el); }
    var did = BACK.did, lead = none ? fill("drawsNothing", name) : name;
    /* "Done so far shown" already names what was gone to: it is not said twice */
    var said = did.length && !none && did[0].indexOf(name) === 0;
    var what = (said ? "" : lead + " · ") + (did.length ? did.join(", ") + " — " + LAB.str(did.length > 1 ? "backUndoesMany" : "backUndoesOne") : LAB.str("backWhere"));
    el.innerHTML = h("div.bl-back-in",
      h("button.bl-back-go", { type: "button", "data-bl-back": "" }, LAB.svg("arrow-left", 14), h("span", LAB.str("goBack"))),
      h("span.bl-back-what", what),
      h("button.bl-back-x", { type: "button", "data-bl-back-x": "", "aria-label": LAB.str("stay") }, LAB.svg("x", 13))).__html;
  }
  /* the pill's button had the keyboard: it goes back to the link the jumps started from, not to the end of the page */
  var inPill = function () { var a = document.activeElement; return !!(a && a.closest && a.closest("#bl-back")); };
  function refocus(b) {
    var l = $$("#bl-rail [data-bl-jump]").filter(function (x) { return x.getAttribute("data-bl-jump") === b.from; })[0];
    if (l) l.focus({ preventScroll: true });
  }
  function backClear() {
    GEN++;
    if (!BACK) return;
    var b = BACK, kb = inPill();
    BACK = null;
    pill();
    if (kb) refocus(b);
  }
  function goBack() {
    var b = BACK, s = st(), stage = $("#bl-stage"), r = $("#bl-rail");
    if (!b || !s || !stage || !r) return;
    var kb = inPill();
    GEN++;
    BACK = null;
    pill();
    /* what was drawn first is put back in the layout it was done in (another may be picked now), and only where it still
       stands: a pick made since is the owner's own, and kept */
    var V = s.V, moved = false;
    var lay = function (m) { return m === V.mode ? V : V.modes && V.modes[m]; };
    b.fields.slice().reverse().forEach(function (x) {
      var o = lay(x[0]);
      if (!o || !o.fields || o.fields[x[1]] !== "show") return;
      if (x[2] == null) delete o.fields[x[1]]; else o.fields[x[1]] = x[2];
      moved = true;
    });
    b.variants.slice().reverse().forEach(function (x) {
      var o = lay(x[0]);
      if (!o || o.variant !== x[2]) return;
      o.variant = x[1];
      moved = true;
    });
    /* the screen is the page's, not a layout's: put back while it still shows the one the jump opened */
    (b.screens || []).slice().reverse().forEach(function (x) {
      if (V.screen !== x[1]) return;
      V.screen = x[0];
      moved = true;
    });
    if (moved) LAB.render();
    b.shut.forEach(function (d) { if (d.isConnected) d.open = false; });
    b.folds.forEach(function (k) {
      var head = _.folds[k] ? null : $('[data-bl-fold="' + cssq(k) + '"]');
      if (head) LAB.toggleFold(head);
    });
    b.tabs.slice().reverse().forEach(function (x) {
      var box = x.box.isConnected ? x.box : x.key ? $('#bl-stage [data-bl-tabs="' + cssq(x.key) + '"]') : null;
      var go = box && $$('[data-bl-tab="' + cssq(x.tab) + '"]', box).filter(function (y) { return y.closest("[data-bl-tabs]") === box; })[0];
      if (go) go.click();
    });
    /* the drawer of the narrow-screen layout, if the jump closed it, opens again where it was left */
    if (b.drawer && !r.classList.contains("bl-rail-open")) {
      r.classList.add("bl-rail-open");
      var tg = $('[data-bl-act="rail-toggle"]');
      if (tg) tg.setAttribute("aria-expanded", "true");
    }
    if (b.tab && b.tab !== railTabId()) R.railTab(b.tab);
    r.scrollTop = b.rail;
    var how = reduced() ? "auto" : "smooth";
    stage.scrollTo({ top: b.stage, behavior: how });
    if ((W.pageYOffset || 0) !== b.page) W.scrollTo({ top: b.page, behavior: how });
    if (kb) refocus(b);
  }

  /* ---------- undo ----------
     The view as it was before each redraw that changed it, this visit only, the last first. render() calls track() before it
     draws, so the head bar's button reads the count it has now. */
  function track(V, def) {
    if (LASTID !== def.id) { UNDO = []; LAST = null; LASTID = def.id; }
    var snap = JSON.stringify(V);
    if (LAST !== null && snap !== LAST && !UNDOING) { UNDO.push(LAST); if (UNDO.length > 80) UNDO.shift(); }
    LAST = snap;
    if (V.view !== "focus") backClear();
  }
  function undo() {
    var s = st();
    if (!s || !s.def || !UNDO.length) return;
    var a = document.activeElement, onBtn = !!(a && a.closest && a.closest(".bl-head-undo"));
    var was = JSON.parse(UNDO.pop());
    /* a new view object: the rest of the page reads it from the state each time, as Load does */
    s.V = LAB.flat(was, was.mode);
    if (LAB.labMode() !== s.V.mode) LAB.setLabMode(s.V.mode);
    if (LAB.labSkin(s.def) !== s.V.skin) LAB.setLabSkin(s.V.skin);
    backClear();
    UNDOING = true;
    try { LAB.render(); } finally { UNDOING = false; }
    /* the last one undone leaves the button disabled, which cannot hold the keyboard: it moves to its neighbour */
    if (onBtn && !UNDO.length) { var c = $("#bl-rail .bl-head-copy"); if (c) c.focus({ preventScroll: true }); }
  }

  _.go = {
    jump: jump, back: goBack, backClear: backClear, undo: undo, track: track,
    undoCount: function () { return UNDO.length; },
    fieldsOf: function (id) { var t = typeof id === "string" ? resolve(id) : null; return t ? fieldsOf(t) : []; },
    hasBack: function () { return !!BACK; }
  };
})();
