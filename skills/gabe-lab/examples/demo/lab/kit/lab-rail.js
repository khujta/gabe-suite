/* gabe-lab kit - lab-rail.js: the settings rail (part 2 of 2: lab-rail-cards.js builds the cards, this file assembles them).
 *
 * LAB.rail() is the rail's markup for the page's block and view (LAB._st = { def, V, render }, set by lab-stage.js).
 * This file also owns the rail's behaviours, wired once by LAB._.rail.wire():
 *   - hover cards: one floating card beside the rail, after a short rest (at once while one is showing);
 *   - what changes a component: the Components cell (or a marked field or element) under the pointer lights the rail
 *     controls it consulted or that declare it (option.on); a lit control out of the rail's view is scrolled to once the
 *     pointer rests (450 ms);
 *   - the other way: a rail control under the pointer or the keyboard outlines what it changes on the stage, and a change
 *     flashes it once the stage is drawn again;
 *   - the tab bar: a tab is a class flip (no redraw), moved with the arrow keys, Home and End; a hover lights a tab's count
 *     and never opens a tab;
 *   - the Order pane: a part dragged between regions, or moved with the arrow keys;
 *   - the card folds (no redraw) and the drawer toggle on narrow screens;
 *   - the rail stays put across a pick: the control used keeps its place on the screen (R.railKeep, after the hooks).
 * The Use case panel on the right (lab-side.js) shares the hover cards, the lights and the latest marks: its preview, screens
 * and noLine options light as the rail's do, and a hover card beside it opens to its left.
 * Clicks on the rail's pick controls are the stage's (lab-stage.js). Needs lab-rail-cards.js. ES5 on purpose. */
(function () {
  "use strict";
  var W = typeof window !== "undefined" ? window : globalThis;
  var LAB = W.LAB, _ = LAB && LAB._, R = _ && _.rail;
  if (!R || !R.card) throw new Error("lab-rail.js needs lab-rail-cards.js loaded before it");
  var h = LAB.h, find = _.find, esc = _.esc, MORE = _.MORE;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var cssq = function (s) { return typeof CSS !== "undefined" && CSS.escape ? CSS.escape(String(s)) : String(s).replace(/["\\\]]/g, "\\$&"); };
  var st = function () { return LAB._st; };

  /* ---------- the rail ---------- */
  LAB.rail = function () {
    /* variant: what the stage draws (a screen's own, or the layout picked in Shape); what the stage previews is the Use case
       panel's (lab-side.js) */
    var s = st(), def = s.def, V = s.V, variant = _.shown(def, V);
    return [R.headBar(def), R.layoutCard(def, V),
      R.tabs([R.shapeCard(def, V, variant), R.elementsCard(def, V), R.orderCard(def, V, variant), R.lookCard(def, V, variant), R.fieldsCard(def, V, variant)]),
      R.linesCard(def, V)];
  };
  /* the sticky tab bar sits just under the head bar: its height less the rail's 10px of padding the bar is pulled over */
  /* (a fixed rail has no offsetParent, so "is it drawn" is asked of its client rects, here and in the hover roll) */
  R.fit = function () {
    var r = $("#bl-rail"), hb = r && $(".bl-head-bar", r);
    if (hb && r.getClientRects().length) r.style.setProperty("--bl-head-h", Math.max(0, hb.offsetHeight - 10) + "px");
  };

  /* ---------- hover cards ---------- */
  var TIP = null, TIPEL = null, TIPWAIT = 0, TIPLEFT = 0;
  function tipShow(el) {
    if (!el || !el.isConnected) return;
    if (!TIP) { TIP = document.createElement("div"); TIP.id = "bl-tip"; TIP.setAttribute("role", "tooltip"); document.body.appendChild(TIP); }
    var t = el.getAttribute("data-tip"), b = el.getAttribute("data-tip-b");
    TIP.innerHTML = (t ? "<b>" + esc(t) + "</b>" : "") + (b ? "<p>" + esc(b) + "</p>" : "");
    TIP.classList.add("on");
    /* beside the rail on its right, beside the Use case panel on its left - while the panel is a column of its own (a narrow
       screen stacks it, and the card goes under the control) */
    var r = el.getBoundingClientRect(), rail = el.closest("#bl-rail"), bw = TIP.offsetWidth, bh = TIP.offsetHeight;
    var sd = el.closest("#bl-side"), sdx = sd && getComputedStyle(sd).position === "fixed" ? sd : null;
    var x = rail ? rail.getBoundingClientRect().right + 10 : sdx ? sdx.getBoundingClientRect().left - bw - 10 : Math.max(8, Math.min(r.left, innerWidth - bw - 8));
    var y = rail || sdx ? r.top + r.height / 2 - bh / 2 : r.bottom + 8;
    y = Math.max(8, Math.min(y, innerHeight - bh - 8));
    TIP.style.left = x + "px"; TIP.style.top = y + "px";
    TIP.style.setProperty("--ay", Math.max(10, Math.min(bh - 10, r.top + r.height / 2 - y)) + "px");
    TIP.classList.toggle("bl-tip-side", !!rail);
    TIP.classList.toggle("bl-tip-sider", !!sdx);
    if (TIPEL && TIPEL !== el) TIPEL.removeAttribute("aria-describedby");
    el.setAttribute("aria-describedby", "bl-tip");
    TIPEL = el;
  }
  function tipHide() {
    clearTimeout(TIPWAIT);
    if (TIP && TIP.classList.contains("on")) { TIP.classList.remove("on"); TIPLEFT = Date.now(); }
    if (TIPEL) TIPEL.removeAttribute("aria-describedby");
    TIPEL = null;
  }
  function tipOver(el) {
    if (el === TIPEL) return;
    clearTimeout(TIPWAIT);
    if (!el) return tipHide();
    var warm = TIPEL || Date.now() - TIPLEFT < 500;
    if (warm) tipShow(el); else TIPWAIT = setTimeout(function () { tipShow(el); }, 300);
  }
  LAB.tip = { show: tipShow, hide: tipHide };

  /* ---------- what changes a component ----------
     The Components view's cell under the pointer (or keyboard focus) lights the rail controls it consulted: its look, its
     fields, the other parts' looks it draws, the options, the icon set, the density, the variant - and, fainter, the skin
     and the previewed state, which change every part. The light stays while the pointer crosses to the rail, so a lit
     control can be scrolled to and clicked, and comes back on the same cell after a redraw. In the matrix a field under the
     pointer lights its own row; in Focus it lights its row, the fields around it and the parts that draw it, in their look,
     and after a short rest scrolls the rail to them. In both, a marked box (a field or an element) lights every option that
     declares it (on), and its band in the Elements card; the boxes around it light theirs fainter. An option that declares
     on is lit by the declaration only, so a block whose parts all read every option still lights the right ones. */
  var DEPKEY = null, DEPHERE = null, DEPAROUND = [], DEPROLL = 0, FOCUSMAP = null;
  var DEPCLS = ["bl-dep", "bl-dep-all", "bl-dep-look", "bl-dep-here"];
  /* the Focus view's parts by the fields they read, each drawn once in its look; rebuilt after each redraw */
  function focusMap() {
    if (FOCUSMAP) return FOCUSMAP;
    FOCUSMAP = {};
    var s = st(), def = s.def, V = s.V, v = _.shown(def, V), d0 = LAB.extractWith(def.id, V, V.state);
    (def.parts || []).forEach(function (p) {
      if (p.only && p.only.indexOf(v.id) < 0) return;
      var el = null;
      try { el = d0 && !d0.__error ? LAB.drawPart(def, v, p, _.styleOf(def, v, V, p.id), d0, V.density, V) : null; } catch (e) { el = null; }
      /* reads: the fields a part declares it draws, in place of those its drawing asked for */
      var fs = Array.isArray(p.reads) ? p.reads.slice() : el ? Object.keys(el.deps.f).filter(function (f) { return f !== MORE; }) : [];
      if (p.field && fs.indexOf(p.field) < 0) fs.push(p.field);
      fs.forEach(function (f) { (FOCUSMAP[f] = FOCUSMAP[f] || []).push(p); });
    });
    return FOCUSMAP;
  }
  /* (lab-go.js finds where a part is drawn by the fields it reads) */
  R.focusMap = focusMap;
  function depsRoll() {
    clearTimeout(DEPROLL);
    DEPROLL = setTimeout(function () {
      var r = $("#bl-rail");
      if (!r || !r.getClientRects().length) return;
      /* only a lit control in the open tab (a closed pane is hidden, so it has no offsetParent): another tab shows its count and
         stays put. A control under the sticky tab bar counts as out of view */
      var box = r.getBoundingClientRect(), bar = $(".bl-rtabs", r), top = bar ? Math.max(box.top, bar.getBoundingClientRect().bottom) : box.top;
      var hits = $$(".bl-dep-here", r).filter(function (x) { return x.offsetParent; });
      var seen = hits.some(function (x) { var b = x.getBoundingClientRect(); return b.bottom > top + 8 && b.top < box.bottom - 8; });
      var to = hits.filter(function (x) { return x.matches(".bl-field"); })[0] || hits[0];
      if (to && !seen) to.scrollIntoView({ block: "center", behavior: "smooth" });
    }, 450);
  }
  function depsClear() {
    DEPCLS.forEach(function (c) { $$("#bl-rail ." + c + ", #bl-side ." + c).forEach(function (x) { x.classList.remove(c); }); });
    $$("#bl-rail [data-deps]").forEach(function (x) { x.removeAttribute("data-deps"); });
    $$("#bl-rail [data-away]").forEach(function (x) { x.removeAttribute("data-away"); });
  }
  function depsShow(cell, fid, around) {
    var s = st(), V = s.V, def = s.def;
    var key = cell ? cell.getAttribute("data-bl-pcell") + ":" + cell.getAttribute("data-v") : null;
    fid = fid || null; around = around || [];
    if (key === DEPKEY && fid === DEPHERE && around.join(" ") === DEPAROUND.join(" ")) return;
    clearTimeout(DEPROLL);
    depsClear();
    DEPKEY = key; DEPHERE = fid; DEPAROUND = around;
    var r = $("#bl-rail");
    if (!r) return;
    /* the Use case panel's rows light as the rail's do (the preview, a noLine option) */
    var sd = $("#bl-side"), lit = function (sel, cls) { $$(sel, r).concat(sd ? $$(sel, sd) : []).forEach(function (x) { x.classList.add(cls || "bl-dep"); }); };
    var away = 0;
    if (cell) {
      cssProbe(cell);
      var dp = null;
      try { dp = JSON.parse(cell.getAttribute("data-bl-deps") || "null"); } catch (e) { dp = null; }
      if (!dp) return;
      /* the fields the part reads: those it declares (reads), else those its drawing asked for; its own field either way */
      var pp = find(def.parts || [], dp.part) || {}, rf = Array.isArray(pp.reads) ? pp.reads.slice() : dp.f.slice();
      if (pp.field && rf.indexOf(pp.field) < 0) rf.push(pp.field);
      lit('.bl-part[data-bl-prow="' + cssq(dp.part) + '"]');
      lit('[data-bl-part="' + cssq(dp.part) + '"][data-v="' + cssq(dp.look) + '"]', "bl-dep-look");
      dp.c.forEach(function (c) { lit('.bl-part[data-bl-prow="' + cssq(c) + '"]'); });
      rf.forEach(function (f) { lit('.bl-field[data-bl-row="' + cssq(f) + '"]'); });
      /* fields this part reads that the current shape leaves out of the rail */
      away = rf.filter(function (f) { return !$('.bl-field[data-bl-row="' + cssq(f) + '"]', r); }).length;
      /* an option that declares what it changes lights for a part that reads a box it names, whatever the drawing read */
      (def.options || []).forEach(function (o) {
        if (o.on ? o.on.some(function (e) { return rf.indexOf(e) >= 0; }) : dp.o.indexOf(o.id) >= 0) lit('[data-bl-rrow="opt:' + cssq(o.id) + '"]');
      });
      dp.x.forEach(function (x) { lit('[data-bl-rrow="' + x + '"]'); });
      lit('[data-bl-rrow="skin"]', "bl-dep-all"); lit('[data-bl-rrow="state"]', "bl-dep-all");
    }
    if (fid) {
      lit('.bl-field[data-bl-row="' + cssq(fid) + '"]', "bl-dep-here");
      var ons = [fid].concat(around);
      (def.options || []).forEach(function (o) {
        var hit = (o.on || []).filter(function (e) { return ons.indexOf(e) >= 0; });
        if (hit.length) lit('[data-bl-rrow="opt:' + cssq(o.id) + '"]', hit.indexOf(fid) >= 0 ? "bl-dep-here" : "bl-dep");
      });
      ons.forEach(function (e) { lit('[data-bl-rrow="el:' + cssq(e) + '"]', "bl-dep-all"); });
    }
    if (fid && !cell && V.view === "focus") {
      var fm = focusMap(), v = _.shown(def, V);
      [fid].concat(around).forEach(function (f, i) {
        if (i) lit('.bl-field[data-bl-row="' + cssq(f) + '"]');
        (fm[f] || []).forEach(function (p) {
          lit('.bl-part[data-bl-prow="' + cssq(p.id) + '"]', p.field === fid ? "bl-dep-here" : "bl-dep");
          lit('[data-bl-part="' + cssq(p.id) + '"][data-v="' + cssq(_.styleOf(def, v, V, p.id)) + '"]', "bl-dep-look");
        });
      });
    }
    /* each tab says how many of its controls are lit - the open one too, scrolled away or not, and the closed ones, whose panes
       are hidden but in the page - and the Fields pane how many fields the part reads that this shape leaves out of the rail.
       A hover never opens a tab. The cards that remain (Layout, Your lines) count theirs the old way */
    $$("[data-bl-rpane]", r).forEach(function (p) {
      var id = p.getAttribute("data-bl-rpane"), n = $$(".bl-dep, .bl-dep-here", p).length, tb = $('[data-bl-rtab="' + cssq(id) + '"]', r), hd = $(".bl-rpane-h", p);
      if (n && tb) tb.setAttribute("data-deps", String(n));
      if (away && id === "fields" && hd) hd.setAttribute("data-away", away + " " + LAB.str("inOtherShapes"));
    });
    $$(".bl-card:not(.bl-rpane)", r).forEach(function (c) {
      var n = $$(".bl-dep, .bl-dep-here", c).length, hd = $(".bl-card-h", c);
      if (n && hd) hd.setAttribute("data-deps", n + " lit");
    });
  }
  function depsOver(t, x, y) {
    var stage = $("#bl-stage"), V = st().V;
    if (!stage || !stage.contains(t)) return;
    var cell = t.closest("[data-bl-deps]"), box = cell || t.closest(".bl-cell") || t.closest(".bl-live"), here = t.closest("[data-bl-f]");
    /* in Components the light stays until another cell takes it or Escape clears it, so the pointer can cross the labels and gaps */
    if (!cell && V.view === "parts") return;
    if (here && box && !box.contains(here)) here = null;
    /* a cell's drawing is inert, so the pointer passes through it (and a shadow root's ghost boxes take no pointer): the box
       under the pointer is the smallest marked box holding it, and the larger ones holding it are around it */
    var hits = [];
    if (box) {
      /* under a real marked box, only the ghosts can hold a smaller one: they take no pointer, so closest() never meets them */
      $$(here ? ".bl-ghost[data-bl-f]" : "[data-bl-f]", box).forEach(function (m) {
        var r = m.getBoundingClientRect(), a = r.width * r.height;
        if (a > 0 && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) hits.push({ m: m, a: a });
      });
      if (here && hits.length) { var hr = here.getBoundingClientRect(); hits.push({ m: here, a: hr.width * hr.height }); }
      hits.sort(function (p, q) { return p.a - q.a; });
      if (hits.length) here = hits[0].m;
    }
    /* in Focus the light also stays across a gap (no cell, nothing under the pointer), so the pointer can cross to the rail */
    if (!cell && !here && V.view === "focus") return;
    /* the fields holding the one under the pointer light too, fainter */
    var around = [], hf = here ? here.getAttribute("data-bl-f") : null;
    var near = function (f) { if (f !== hf && around.indexOf(f) < 0) around.push(f); };
    for (var up = here && here.parentElement && here.parentElement.closest("[data-bl-f]"); up && box && box.contains(up); up = up.parentElement && up.parentElement.closest("[data-bl-f]")) near(up.getAttribute("data-bl-f"));
    hits.slice(1).forEach(function (q) { near(q.m.getAttribute("data-bl-f")); });
    var was = DEPHERE;
    depsShow(cell, hf, around);
    if (!cell && V.view === "focus" && DEPHERE && DEPHERE !== was) depsRoll();
  }
  /* after a redraw the rail was rebuilt: light the same cell and field again, where the new stage still has them */
  R.depsAgain = function () {
    var dk = DEPKEY ? DEPKEY.split(":") : null, dh = DEPHERE, onStage = function (f) { return !!$('#bl-stage [data-bl-f="' + cssq(f) + '"]'); };
    var again = dk ? $('#bl-stage [data-bl-pcell="' + cssq(dk[0]) + '"][data-v="' + cssq(dk[1]) + '"]') : null;
    var ar = dh && onStage(dh) ? DEPAROUND.filter(onStage) : [];
    DEPKEY = DEPHERE = null; DEPAROUND = []; FOCUSMAP = null;
    if (dh && !onStage(dh)) dh = null;
    if (again || dh) depsShow(again, dh, ar);
  };
  R.depsShow = depsShow;

  /* ---------- the stage follows the rail ----------
     A rail control names what it changes: an option that declares on, its fields and elements; a field row, a part's looks
     and an element's band, their own id. The control under the pointer (or the keyboard's focus) outlines those boxes on the
     stage (bl-hl); a change flashes them (bl-flash, about a second) once the stage is drawn again and its LAB.after hooks ran,
     so a box a hook lays (LAB.ghosts) is there to flash. Controls that change everything (the variant, the density) name none. */
  R.targetsOf = function (c) {
    var s = st(), def = s && s.def;
    if (!c || !c.closest || !def) return [];
    var rr = c.closest('#bl-rail [data-bl-rrow^="opt:"], #bl-side [data-bl-rrow^="opt:"]'), o = rr ? find(def.options || [], rr.getAttribute("data-bl-rrow").slice(4)) : null;
    if (o && o.on) return o.on.slice();
    var row = c.closest("[data-bl-row]");
    return row ? [row.getAttribute("data-bl-row")] : [];
  };
  var HL = [];
  function hlApply(ids) {
    $$("#bl-stage .bl-hl").forEach(function (x) { x.classList.remove("bl-hl"); });
    HL = ids || [];
    var stage = $("#bl-stage");
    if (stage) HL.forEach(function (id) { $$('[data-bl-f="' + cssq(id) + '"]', stage).forEach(function (x) { x.classList.add("bl-hl"); }); });
  }
  R.hlAgain = function () { if (HL.length) hlApply(HL); };
  var FLASH = [], FLASHT = 0;
  R.flashSet = function (c) { FLASH = Array.isArray(c) ? c.slice() : R.targetsOf(c); };
  R.flashNow = function () {
    var ids = FLASH, stage = $("#bl-stage");
    FLASH = [];
    clearTimeout(FLASHT);
    $$("#bl-stage .bl-flash").forEach(function (x) { x.classList.remove("bl-flash"); });
    if (stage) ids.forEach(function (id) { $$('[data-bl-f="' + cssq(id) + '"]', stage).forEach(function (x) { x.classList.add("bl-flash"); }); });
    if (ids.length) FLASHT = setTimeout(function () { $$("#bl-stage .bl-flash").forEach(function (x) { x.classList.remove("bl-flash"); }); }, 1200);
    R.hlAgain();
  };

  /* What a part's wrapper classes change, tried on a hidden copy of the hovered cell's part: each density it would draw at,
     each other variant's and icon set's class (.bv-dN, .bv-<block>-<variant>, .bv-i-<set>). A class that changes the copy's
     sizes or colours makes the part depend on that control, though its drawing never asked. Stylesheets linked from disk
     cannot be read (file:// throws on cssRules), so the copy is the test. */
  var SIGPROPS = ["fontSize", "lineHeight", "fontWeight", "fontFamily", "letterSpacing", "paddingTop", "paddingRight", "paddingBottom", "paddingLeft",
    "rowGap", "columnGap", "display", "color", "backgroundColor", "borderTopWidth", "borderTopColor", "gridTemplateColumns", "width", "height", "fill", "stroke"];
  function sigOf(root) {
    var els = [root].concat(Array.prototype.slice.call(root.querySelectorAll("*"), 0, 400));
    return els.map(function (el) { var cs = getComputedStyle(el); return SIGPROPS.map(function (k) { return cs[k]; }).join("|") + "|" + el.offsetWidth + "x" + el.offsetHeight; }).join("\n");
  }
  function cssProbe(cell) {
    if (cell.hasAttribute("data-bl-css")) return;
    cell.setAttribute("data-bl-css", "");
    var s = st(), def = s.def, V = s.V, dp = null, w = $(".bv-part", cell);
    try { dp = JSON.parse(cell.getAttribute("data-bl-deps") || "null"); } catch (e) { dp = null; }
    if (!dp || !w) return;
    var copy = w.cloneNode(true), x = dp.x;
    copy.classList.add("bl-probe"); copy.setAttribute("aria-hidden", "true");
    w.parentNode.appendChild(copy);
    var base = sigOf(copy);
    var now = function (re) { return Array.prototype.filter.call(copy.classList, function (c) { return re.test(c); })[0]; };
    var moves = function (from, to) {
      if (!from || from === to) return false;
      copy.classList.replace(from, to);
      var changed = sigOf(copy) !== base;
      copy.classList.replace(to, from);
      return changed;
    };
    var vid = _.shown(def, V).id, dNow = now(/^bv-d\d+$/), vNow = "bv-" + def.id + "-" + vid, iNow = now(/^bv-i-[\w-]+$/);
    var dens = (cell.getAttribute("data-bl-dens") || "").split(",").filter(Boolean);
    if (x.indexOf("density") < 0 && dens.some(function (n) { return moves(dNow, "bv-d" + n); })) x.push("density");
    /* only a layout is a pick: a screen's own variant is drawn whatever Shape says */
    if (x.indexOf("variant") < 0 && _.layoutsOf(def).some(function (v) { return v.id !== vid && moves(vNow, "bv-" + def.id + "-" + v.id); })) x.push("variant");
    if (x.indexOf("icons") < 0 && LAB.iconSetsFor(def).some(function (k) { return k.id !== V.icons && moves(iNow, "bv-i-" + k.id); })) x.push("icons");
    copy.remove();
    cell.setAttribute("data-bl-deps", JSON.stringify(dp));
  }

  /* ---------- the Order card: drag, drop, arrows ---------- */
  /* where a dragged part would land: { gap: i } - a new region before region i (the last row: after them all) - or
     { region, index }, before the chip under the pointer's half */
  function dropAt(e) {
    var el = e.target.closest && e.target.closest("#bl-rail [data-bl-gap], #bl-rail [data-bl-region]");
    if (!el) return null;
    if (el.hasAttribute("data-bl-gap")) return { gap: +el.getAttribute("data-bl-gap"), el: el };
    var ri = el.getAttribute("data-bl-region");
    if (ri === "new") return { gap: R.orderRs.length, el: el };
    var chips = $$("[data-bl-item]", el), k = chips.length;
    for (var i = 0; i < chips.length; i++) { var b = chips[i].getBoundingClientRect(); if (e.clientY < b.top + b.height / 2) { k = i; break; } }
    return { region: +ri, index: k, el: el, before: chips[k] || null };
  }
  function dropMark(at) {
    $$(".bl-drop-on, .bl-drop-before, .bl-drop-end").forEach(function (x) { x.classList.remove("bl-drop-on", "bl-drop-before", "bl-drop-end"); });
    if (!at) return;
    at.el.classList.add("bl-drop-on");
    if (at.region != null) (at.before || at.el).classList.add(at.before ? "bl-drop-before" : "bl-drop-end");
  }
  var regionsCopy = function () { return R.orderRs.map(function (r) { return r.slice(); }); };
  var setOrder = function (rs) { var s = st(); s.V.order = _.orderNorm(s.def, _.orderStr(rs)); s.render(); };
  function orderMove(id, at) {
    var rs = regionsCopy(), from = null;
    rs.forEach(function (r, ri) { var k = r.indexOf(id); if (k >= 0) from = [ri, k]; });
    if (!from) return;
    /* the part leaves its region first; an emptied region stays in place until the end, so every index still holds */
    rs[from[0]].splice(from[1], 1);
    if (at.gap != null) rs.splice(at.gap, 0, [id]);
    else rs[at.region].splice(at.region === from[0] && from[1] < at.index ? at.index - 1 : at.index, 0, id);
    setOrder(rs);
  }
  /* a part a step up or down: across into the next region at its edge; down past the last part, a region of its own */
  function orderStep(id, dir) {
    var rs = regionsCopy(), ri = -1, k = -1;
    rs.forEach(function (r, i) { var j = r.indexOf(id); if (j >= 0) { ri = i; k = j; } });
    if (ri < 0) return;
    var r = rs[ri];
    if (dir < 0) {
      if (k > 0) { r.splice(k, 1); r.splice(k - 1, 0, id); }
      else if (ri > 0) { r.splice(k, 1); rs[ri - 1].push(id); }
      else return;
    } else if (k < r.length - 1) { r.splice(k, 1); r.splice(k + 1, 0, id); }
    else if (ri < rs.length - 1) { r.splice(k, 1); rs[ri + 1].unshift(id); }
    else if (r.length > 1) { r.splice(k, 1); rs.push([id]); }
    else return;
    setOrder(rs);
  }
  R.orderMove = orderMove; R.orderStep = orderStep;

  /* ---------- the tab bar ----------
     A tab is a class flip, as a fold is: the stage, the focus and a half-pasted Load box stay. Scrolled past the bar, the new
     pane opens just under it; a control lit from the stage in the new pane is brought into view. */
  function railTab(id) {
    var r = $("#bl-rail"), bar = r && $(".bl-rtabs", r);
    if (!bar || !$('[data-bl-rtab="' + cssq(id) + '"]', bar)) return;
    R.setTab(id);
    $$("[data-bl-rtab]", bar).forEach(function (b) {
      var on = b.getAttribute("data-bl-rtab") === id;
      b.classList.toggle("on", on); b.setAttribute("aria-selected", on ? "true" : "false"); b.tabIndex = on ? 0 : -1;
    });
    var p = null;
    $$("[data-bl-rpane]", r).forEach(function (x) { x.hidden = x.getAttribute("data-bl-rpane") !== id; if (!x.hidden) p = x; });
    tipHide();
    if (!p) return;
    var under = p.getBoundingClientRect().top - bar.getBoundingClientRect().bottom - 6;
    if (under < 0) r.scrollTop += under;
    var lit = $(".bl-dep-here", p) || $(".bl-dep", p);
    if (lit) {
      var lb = lit.getBoundingClientRect(), rb = r.getBoundingClientRect();
      if (lb.top < bar.getBoundingClientRect().bottom || lb.bottom > rb.bottom) lit.scrollIntoView({ block: "center", behavior: "smooth" });
    }
  }
  R.railTab = railTab;
  /* a part a Look section names as set in another (data-bl-goto), or an option's row once its Go to put the screen that draws
     it on the stage (oid): the row brought into view (its tab opened) and lit a moment, its look or its value picked focused */
  var GOTO = 0;
  R.railGo = function (pid, oid) {
    var row = oid ? $('#bl-rail [data-bl-rrow="opt:' + cssq(oid) + '"]') : $('#bl-rail .bl-part[data-bl-prow="' + cssq(pid) + '"]');
    if (!row) return false;
    var pane = row.closest("[data-bl-rpane]");
    if (pane && pane.hidden) railTab(pane.getAttribute("data-bl-rpane"));
    var still = W.matchMedia && W.matchMedia("(prefers-reduced-motion: reduce)").matches;
    row.scrollIntoView({ block: "center", behavior: still ? "auto" : "smooth" });
    row.classList.remove("bl-rgo"); void row.offsetWidth; row.classList.add("bl-rgo");
    clearTimeout(GOTO); GOTO = setTimeout(function () { row.classList.remove("bl-rgo"); }, 1600);
    var f = oid ? $("[data-bl-slide]", row) || $("[data-bl-opt].on", row) || $("[data-bl-opt]", row) : $("[data-bl-part].on", row) || $("[data-bl-part]", row);
    if (f) f.focus({ preventScroll: true });
    return true;
  };
  /* ---------- the latest round's marks, once the rail is drawn: a dot on each tab, look section and card holding one; the
     head chip counts what this layout and screen draw, its card names the rest, and a click steps through them ---------- */
  R.latestMarks = function (r, def) {
    var all = R.latestOf(def), go = $("[data-bl-latest]", r);
    if (!all.length || !go) return;
    var mark = ".bl-latest, .bl-latest-v", say = LAB.str;
    $$("[data-bl-rpane]", r).forEach(function (p) {
      var tb = $('[data-bl-rtab="' + cssq(p.getAttribute("data-bl-rpane")) + '"]', r);
      if (tb && $(mark, p)) tb.classList.add("bl-has-latest");
    });
    $$(".bl-lg, .bl-card:not(.bl-rpane)", r).forEach(function (g) { if ($(mark, g)) g.classList.add("bl-has-latest"); });
    /* a mark in the Use case panel counts as the rail's; folded, the panel's button and the icon of the row holding it carry the dot */
    var sd = $("#bl-side"), at = function (x) { return $(x.sel, r) || (sd && $(x.sel, sd)); }, open = sd && $(".bl-side-open", sd);
    var here = all.filter(at), gone = all.filter(function (x) { return !at(x); });
    if (open && $(mark, open)) $$(".bl-side-strip [data-bl-side]", sd).forEach(function (b) {
      var to = b.getAttribute("data-bl-side-to"), row = to && $('[data-bl-rrow="' + cssq(to) + '"]', open);
      if (!to || (row && $(mark, row))) b.classList.add("bl-has-latest");
    });
    var names = function (xs) { return xs.map(function (x) { return x.name; }).join(", "); };
    $(".bl-latest-n", go).textContent = String(here.length);
    go.setAttribute("aria-label", say("latestGo").replace("{n}", here.length + (gone.length ? ", " + say("latestMore").replace("{n}", String(gone.length)) : "")));
    go.setAttribute("data-tip-b", say("latestTip").replace("{names}", function () { return here.length ? names(here) : "—"; }) +
      (gone.length ? "\n" + say("latestAway").replace("{names}", function () { return names(gone); }) : ""));
    if (!here.length) go.disabled = true;
  };
  var LATEST_AT = -1, LATEST_T = 0;
  R.latestNext = function () {
    var r = $("#bl-rail"), sd = $("#bl-side"), at = function (x) { return $(x.sel, r) || (sd && $(x.sel, sd)); };
    var here = R.latestOf(st().def).filter(at);
    if (!here.length) return;
    LATEST_AT = (LATEST_AT + 1) % here.length;
    var el = at(here[LATEST_AT]), p = el.closest("[data-bl-rpane]");
    if (p && p.hidden) railTab(p.getAttribute("data-bl-rpane"));
    if (R.sideShut && R.sideShut() && el.closest("#bl-side")) R.sideFold(false);
    var still = W.matchMedia && W.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ block: "center", behavior: still ? "auto" : "smooth" });
    $$(".bl-latest-flash").forEach(function (x) { x.classList.remove("bl-latest-flash"); });
    void el.offsetWidth; el.classList.add("bl-latest-flash");
    clearTimeout(LATEST_T); LATEST_T = setTimeout(function () { el.classList.remove("bl-latest-flash"); }, 1600);
  };
  /* the roving tabindex makes the bar one Tab stop; the arrows move and focus, no wrap; Home and End go to the ends */
  function tabKey(e, rt) {
    var ts = $$("#bl-rail [data-bl-rtab]"), at = ts.indexOf(rt), to = -1;
    if (e.key === "ArrowLeft") to = at - 1; else if (e.key === "ArrowRight") to = at + 1; else if (e.key === "Home") to = 0; else if (e.key === "End") to = ts.length - 1;
    else return false;
    e.preventDefault();
    if (ts[to]) { railTab(ts[to].getAttribute("data-bl-rtab")); ts[to].focus(); }
    return true;
  }

  /* ---------- listeners (once per page) ---------- */
  var WIRED = false;
  R.wire = function () {
    if (WIRED || typeof document === "undefined") return;
    WIRED = true;
    document.addEventListener("click", function (e) {
      var t = e.target;
      /* a rail card folds to its header and stays folded on every block page (this browser only); no redraw, so the stage,
         the rail's focus and a half-pasted Load box stay as they are */
      var rf = t.closest && t.closest("[data-bl-railfold]");
      if (rf) {
        var folded = R.toggleFold(rf.getAttribute("data-bl-railfold"));
        rf.setAttribute("aria-expanded", folded ? "false" : "true");
        rf.parentNode.classList.toggle("bl-card-folded", folded);
        rf.nextElementSibling.hidden = folded;
        return tipHide();
      }
      var rt = t.closest && t.closest("#bl-rail [data-bl-rtab]");
      if (rt) return railTab(rt.getAttribute("data-bl-rtab"));
      if (t.closest && t.closest("#bl-rail [data-bl-latest]")) { tipHide(); return R.latestNext(); }
      var tg = t.closest && t.closest('[data-bl-act="rail-toggle"]');
      if (tg) {
        var rail = $("#bl-rail"), open = rail.classList.toggle("bl-rail-open");
        tg.setAttribute("aria-expanded", open ? "true" : "false");
      }
    });
    /* a rail control outlines on the stage what it changes; a control with a story shows its hover card */
    document.addEventListener("mouseover", function (e) {
      tipOver(e.target.closest && e.target.closest("[data-tip]"));
      hlApply(R.targetsOf(e.target));
    });
    /* what changes the component under the pointer: once a frame at most */
    var depWait = 0, depLast = null;
    var depGo = function (e) { if (e && e.target && e.target.closest) depsOver(e.target, e.clientX, e.clientY); };
    document.addEventListener("mousemove", function (e) {
      /* leading and trailing: the first move of a burst is read at once, and the last one when the frame ends, so a quick
         flick that stops on a field lights it */
      if (depWait) { depLast = e; return; }
      depGo(e);
      depWait = setTimeout(function () { depWait = 0; var l = depLast; depLast = null; depGo(l); }, 16);
    });
    /* the Order card: a part dragged to its place in a region, between two regions, or onto the last row */
    var DRAG = null;
    document.addEventListener("dragstart", function (e) {
      var it = e.target.closest && e.target.closest("#bl-rail [data-bl-item]");
      if (!it) return;
      DRAG = it.getAttribute("data-bl-item");
      try { e.dataTransfer.setData("text/plain", DRAG); e.dataTransfer.effectAllowed = "move"; } catch (x) { /* the drop reads DRAG */ }
      /* the gaps open a tick later: Chrome drops a drag whose page moves under it inside dragstart */
      setTimeout(function () {
        if (!DRAG) return;
        it.classList.add("bl-item-drag");
        document.body.classList.add("bl-dragging");
        tipHide();
      }, 0);
    });
    var undrag = function () { DRAG = null; document.body.classList.remove("bl-dragging"); dropMark(null); $$(".bl-item-drag").forEach(function (x) { x.classList.remove("bl-item-drag"); }); };
    document.addEventListener("dragend", undrag);
    document.addEventListener("dragover", function (e) {
      if (!DRAG) return;
      var at = dropAt(e);
      dropMark(at);
      if (at) { e.preventDefault(); try { e.dataTransfer.dropEffect = "move"; } catch (x) { /* a mark is enough */ } }
    });
    document.addEventListener("drop", function (e) {
      if (!DRAG) return;
      var at = dropAt(e), id = DRAG;
      undrag();
      if (!at) return;
      e.preventDefault();
      orderMove(id, at);
    });
    document.addEventListener("keydown", function (e) {
      var it = e.target.closest && e.target.closest("#bl-rail [data-bl-item]");
      if (it && (e.key === "ArrowUp" || e.key === "ArrowDown")) { e.preventDefault(); orderStep(it.getAttribute("data-bl-item"), e.key === "ArrowUp" ? -1 : 1); return; }
      var rt = e.target.closest && e.target.closest("#bl-rail [data-bl-rtab]");
      if (rt && tabKey(e, rt)) return;
      if (e.key === "Escape") { tipHide(); depsShow(null, null); hlApply([]); }
    });
    window.addEventListener("resize", R.fit);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(R.fit);
    document.documentElement.addEventListener("mouseleave", tipHide);
    /* a keyboard focus shows the card at once; a click's focus does not */
    document.addEventListener("focusin", function (e) {
      var el = e.target.closest && e.target.closest("[data-tip]");
      if (el && e.target.matches(":focus-visible")) tipShow(el);
      if (e.target.matches && e.target.matches("[data-bl-deps]")) depsShow(e.target, null);
      if (e.target.closest && e.target.closest("#bl-rail, #bl-side")) hlApply(R.targetsOf(e.target));
    });
    document.addEventListener("focusout", function (e) {
      tipHide();
      if (e.target.closest && e.target.closest("#bl-rail, #bl-side") && !(e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest("#bl-rail, #bl-side"))) hlApply([]);
    });
    ["#bl-rail", "#bl-side"].forEach(function (id) {
      var el = $(id);
      if (el) el.addEventListener("scroll", function () {
        if (TIPEL && TIPEL.contains(document.activeElement)) tipShow(TIPEL); else tipHide();
      }, { passive: true });
    });
    R.railHoldWire();
  };
  R.tipHide = tipHide;

  /* a rail control (or row) as a selector that finds it again after the redraw: its first attribute of attrs, and its value */
  function keyOf(el, attrs) {
    for (var i = 0; i < attrs.length; i++) {
      var n = attrs[i], v = el.getAttribute(n);
      if (v !== null) return "[" + n + '="' + cssq(v) + '"]' + (el.hasAttribute("data-v") ? '[data-v="' + cssq(el.getAttribute("data-v")) + '"]' : "");
    }
    return null;
  }
  /* the focused rail (or Use case panel) control */
  var FOCUS_ATTRS = ["data-bl-set", "data-bl-opt", "data-bl-field", "data-bl-part", "data-bl-act", "data-bl-railfold", "data-bl-item", "data-bl-rtab", "data-bl-jump", "data-bl-latest",
    "data-bl-go", "data-bl-toggle", "data-bl-side-set", "data-bl-side-to", "data-bl-side", "data-bl-slide",
    "data-bl-tyopen", "data-bl-tyfont", "data-bl-tyunit", "data-bl-tysize", "data-bl-tyrange", "data-bl-tytick"];
  R.focusKey = function (r) {
    var a = document.activeElement;
    if (!a || !r.contains(a)) return null;
    if (a.matches(".bl-paste")) return ".bl-paste";
    return keyOf(a, FOCUS_ATTRS);
  };

  /* ---------- the rail stays put across a pick ----------
     Every pick draws the rail again and the block's hooks (LAB.after) may reshape it after (a row of buttons drawn as a
     slider, rows gathered into one); the scroll put back before them drifted by what they took away above the view, some
     hundreds of pixels a pick with the browser's scroll anchoring (lab.css turns that off). So a press, a key or a change on a
     rail control holds where that control sits on the screen (and its row, should the control not come back), and once the
     hooks have run render() calls R.railKeep, which scrolls the rail to put it back there. A redraw no rail control started
     keeps the scroll as it was. A tab, a card's fold or the scroll bar holds nothing (they draw nothing); a scroll of the rail,
     a drag or a press anywhere else lets the hold go. */
  var HOLD = null, HOLD_MS = 1500;
  var HOLD_ATTRS = ["data-bl-set", "data-bl-opt", "data-bl-field", "data-bl-part", "data-bl-act", "data-bl-item", "data-bl-jump", "data-bl-slide",
    "data-bl-tyopen", "data-bl-tyfont", "data-bl-tyunit", "data-bl-tysize", "data-bl-tyrange", "data-bl-tytick"];
  var ROW_ATTRS = ["data-bl-rrow", "data-bl-prow", "data-bl-row", "data-bl-crow", "data-bl-lrow"];
  var sel = function (attrs) { return attrs.map(function (n) { return "[" + n + "]"; }).join(", "); };
  function hold(e) {
    var r = $("#bl-rail"), t = e.target, at = [], c, row, k;
    HOLD = null;
    if (!r || !t || !t.closest || !r.contains(t) || t.closest("[data-bl-rtab], [data-bl-railfold]")) return;
    if ((c = t.closest(sel(HOLD_ATTRS))) && r.contains(c) && (k = keyOf(c, HOLD_ATTRS))) at.push([k, c]);
    if ((row = t.closest(sel(ROW_ATTRS))) && r.contains(row) && (k = keyOf(row, ROW_ATTRS))) at.push([k, row]);
    if (!at.length) return;
    var top = r.getBoundingClientRect().top;
    HOLD = { at: at.map(function (p) { return [p[0], p[1].getBoundingClientRect().top - top]; }), t: Date.now() };
  }
  /* the first held thing drawn again, scrolled back to where it sat; false when none of them is on the page */
  function place(r, hd) {
    var top = r.getBoundingClientRect().top;
    for (var i = 0; i < hd.at.length; i++) {
      var el = $$(hd.at[i][0], r).filter(function (x) { return x.getClientRects().length; })[0];
      if (el) { r.scrollTop += el.getBoundingClientRect().top - top - hd.at[i][1]; return true; }
    }
    return false;
  }
  R.railHoldWire = function () {
    ["pointerdown", "keydown", "change"].forEach(function (k) { document.addEventListener(k, hold, true); });
    document.addEventListener("dragstart", function () { HOLD = null; }, true);
    var r = $("#bl-rail");
    if (r) r.addEventListener("scroll", function () { HOLD = null; }, { passive: true });
  };
  /* keep: the rail's scroll before the redraw. A hook that reshapes the rail a microtask later is caught up with once, unless
     something set the scroll since (Go back puts back its own); a hook that waits a frame or a timer is too late (the block
     contract says so) */
  R.railKeep = function (r, keep) {
    var hd = HOLD && Date.now() - HOLD.t <= HOLD_MS ? HOLD : null;
    HOLD = null;
    if (!hd || !place(r, hd)) r.scrollTop = keep;
    var mine = r.scrollTop;
    if (hd && typeof Promise !== "undefined") Promise.resolve().then(function () { if (r.scrollTop === mine) place(r, hd); });
  };
})();
