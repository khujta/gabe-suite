/* gabe-lab kit - lab-stage.js: the page. The top bar, the redraw, the events, Copy, and LAB.boot(id).
 *
 * A block page is #bl-top + #bl-rail + #bl-side (the Use case panel, lab-side.js) + #bl-stage. LAB.boot(id) reads the block's
 * saved lines (a hash in the URL then sets what it names), wires the document once, and draws. Every pick re-draws the whole
 * page from the view V (LAB._st.V) - the top bar, the panel, the rail, the stage - then puts back the rail's scroll, the
 * focused control and a half-pasted Load box, and saves
 * the block's lines in this browser. Pieces and Today are drawn into the DOM through LAB.island, so LAB.hydrate runs after
 * every write. The picks are the stage's, the hover cards, deps and the Order drag are lab-rail.js's.
 * Needs lab-side.js and lab-stage-views.js. ES5 on purpose: pages open from disk. */
(function () {
  "use strict";
  var W = typeof window !== "undefined" ? window : globalThis;
  var LAB = W.LAB, _ = LAB && LAB._, R = _ && _.rail, S = _ && _.stage;
  if (!R || !R.wire || !R.drawSide || !S || !S.matrix || !LAB.rail) throw new Error("lab-stage.js needs lab-side.js and lab-stage-views.js loaded before it");
  var h = LAB.h, find = _.find, has = _.has;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var cssq = function (s) { return typeof CSS !== "undefined" && CSS.escape ? CSS.escape(String(s)) : String(s).replace(/["\\\]]/g, "\\$&"); };
  var st = function () { return LAB._st; };

  /* work to run after every redraw of a page that draws blocks (a block page, All lines, Screen), once the stage is
     hydrated and fitted; a piece's own hook never stops the page */
  LAB.after = [];
  S.runAfter = function () { LAB.after.forEach(function (fn) { try { fn(); } catch (e) { /* the page goes on */ } }); };

  /* ---------- page chrome ---------- */
  /* LAB_CONFIG.theme on <html>: dark and light are fixed, auto follows the system (no attribute) */
  LAB.chrome = function () {
    if (typeof document === "undefined") return;
    var t = LAB.config().theme, root = document.documentElement;
    if (t === "dark" || t === "light") root.setAttribute("data-theme", t); else root.removeAttribute("data-theme");
    if (!$("#bl-live")) {
      var live = document.createElement("div");
      live.id = "bl-live"; live.className = "bl-sr"; live.setAttribute("aria-live", "polite"); live.setAttribute("role", "status");
      document.body.appendChild(live);
    }
  };
  var say = function (msg) { var el = $("#bl-live"); if (el) { el.textContent = ""; el.textContent = msg; } };

  /* the capture's stamp (lab-side.js), the one item the bar lets shrink; a block page has it in the Use case panel */
  var stamp = _.stamp;
  /* every block the bar links: the config's, then any registered one the config forgot */
  var navBlocks = function () {
    var cfg = LAB.config(), out = cfg.blocks.map(function (b) { return { id: b.id, title: b.title }; });
    Object.keys(LAB.defs()).forEach(function (k) { if (!find(out, k)) out.push({ id: k, title: LAB.def(k).title }); });
    return out;
  };
  /* active: a block id, "index", "screen", or a config page's href. On a block page the bar holds the pages, the view, Today
     beside and the layout being set; Mark fields is the Fields tab's, the capture's stamp the Use case panel's */
  LAB.topBar = function (active, asHtml) {
    var cfg = LAB.config(), s = st(), def = s && s.def, V = s && s.V, onBlock = !!(def && V && def.id === active);
    var link = function (href, title, on, key) { return h("a", { href: href, class: on ? "on" : "", "data-piece": key, "aria-current": on ? "page" : null }, title); };
    var bar = h("div.bl-topin",
      h("span.bl-brand", cfg.brand),
      h("nav.bl-pieces", { "aria-label": "Blocks and pages" }, navBlocks().map(function (b) { return link(b.id + ".html", b.title, b.id === active, b.id); }),
        link("index.html", LAB.str("allLines"), active === "index", "index"),
        cfg.screen ? link("screen.html", LAB.str("screen"), active === "screen", "screen") : null,
        cfg.pages.map(function (p) { return link(p.href, p.title, p.href === active, p.href); })),
      onBlock ? h("div.bl-seg", { role: "group", "aria-label": LAB.str("view") },
        h("button", { type: "button", class: V.view === "matrix" ? "on" : "", "aria-pressed": V.view === "matrix" ? "true" : "false", "data-bl-set": "view", "data-v": "matrix" }, LAB.str("matrix")),
        h("button", { type: "button", class: V.view === "focus" ? "on" : "", "aria-pressed": V.view === "focus" ? "true" : "false", "data-bl-set": "view", "data-v": "focus" }, LAB.str("focus")),
        (def.parts || []).length ? h("button", { type: "button", class: V.view === "parts" ? "on" : "", "aria-pressed": V.view === "parts" ? "true" : "false", "data-bl-set": "view", "data-v": "parts" }, LAB.str("components")) : null) : null,
      onBlock && V.view === "focus" ? h("label.bl-tog", h("input", { type: "checkbox", "data-bl-toggle": "today", checked: V.today }), LAB.str("todayBeside")) : null,
      onBlock ? null : h("span.bl-cap", { title: stamp() }, stamp()),
      /* the layout being set, the bar's last item (a block page with two layouts or more; narrow screens take the rail's Layout card) */
      onBlock ? R.modePick(def, V) : null);
    return asHtml === false ? bar : bar.__html;
  };
  /* ---------- the bar, drawn: its nav gives way ----------
     The nav shrinks and scrolls on its own so the bar's right end - the layout being set - always shows: the page picked is
     kept in view after each draw, an edge with more behind it fades, and the wheel scrolls it sideways when it overflows. */
  var navEl = function () { return $("#bl-top .bl-pieces"); };
  function navFade() {
    var nav = navEl();
    if (!nav) return;
    var more = nav.scrollWidth - nav.clientWidth;
    nav.classList.toggle("bl-fade-l", more > 1 && nav.scrollLeft > 1);
    nav.classList.toggle("bl-fade-r", more > 1 && nav.scrollLeft < more - 1);
  }
  var TOPWIRED = false;
  LAB.drawTop = function (active) {
    var top = $("#bl-top");
    if (!top) return;
    top.innerHTML = LAB.topBar(active);
    var nav = navEl(), on = nav && $("a.on", nav);
    if (on && nav.scrollWidth > nav.clientWidth) nav.scrollLeft = on.offsetLeft - nav.offsetLeft - (nav.clientWidth - on.offsetWidth) / 2;
    navFade();
    if (TOPWIRED || typeof window === "undefined") return;
    TOPWIRED = true;
    window.addEventListener("resize", navFade);
    document.addEventListener("scroll", function (e) { if (e.target && e.target.matches && e.target.matches("#bl-top .bl-pieces")) navFade(); }, true);
    document.addEventListener("wheel", function (e) {
      var n = e.target.closest && e.target.closest("#bl-top .bl-pieces");
      if (!n || n.scrollWidth <= n.clientWidth || Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
      n.scrollLeft += e.deltaY;
      e.preventDefault();
    }, { passive: false });
  };
  /* a labelled group of buttons (the index and the screen use it); list is [[value, label, title?]] */
  LAB.seg = function (k, list, cur, attr, label) {
    return h("div.bl-seg.bl-seg-wrap", { role: "group", "aria-label": label || k }, list.map(function (x) {
      var a = { type: "button", class: String(x[0]) === String(cur) ? "on" : "", "data-v": x[0] };
      a[attr || "data-bl-set"] = k;
      if (x[2]) a.title = x[2];
      return h("button", a, x[1]);
    }));
  };
  /* a page of the lab that is not a block (a notes page, say): the lab's chrome and its top bar */
  LAB.page = function (active) {
    LAB.chrome();
    LAB.drawTop(active);
    R.wire();
  };

  /* ---------- the redraw ---------- */
  var fitAll = function () { S.fitAll(); };
  LAB.fitAll = fitAll;
  function stageHtml(def, V) {
    if (V.view === "parts" && (def.parts || []).length) return S.partsView(def, V);
    if (V.view === "focus") return S.focus(def, V);
    return S.matrix(def, V);
  }
  function render() {
    var s = st(), def = s.def, V = s.V;
    LAB.stash(V);
    /* the view as it was is kept for Undo, and a Go back pill goes with Focus (lab-go.js) */
    if (_.go) _.go.track(V, def);
    R.tipHide();
    LAB.clearIslands();
    /* the bar's buttons (the view, the layout) keep the keyboard's focus across the redraw, as the rail's do */
    var act = document.activeElement, topBack = act && act.matches && act.matches("#bl-top [data-bl-set]") ? '[data-bl-set="' + cssq(act.getAttribute("data-bl-set")) + '"][data-v="' + cssq(act.getAttribute("data-v")) + '"]' : null;
    LAB.drawTop(def.id);
    if (topBack) { var tb = $("#bl-top " + topBack); if (tb) tb.focus({ preventScroll: true }); }
    /* a look picked from the keyboard keeps its cell focused across the redraw */
    var cellBack = act && act.matches && act.matches("#bl-stage [data-bl-pcell]") ? [act.getAttribute("data-bl-pcell"), act.getAttribute("data-v")] : null;
    /* the Use case panel first, so the rail's latest marks count what it holds */
    R.drawSide(def, V);
    var r = $("#bl-rail"), keep = r.scrollTop, back = R.focusKey(r), paste = $(".bl-paste", r), pasted = paste ? paste.value : "", bad = paste ? paste.classList.contains("bl-bad") : false;
    r.innerHTML = _.kids(LAB.rail(), []).join("");
    R.latestMarks(r, def);
    R.fit();
    r.scrollTop = keep;
    var np = $(".bl-paste", r);
    if (np && pasted) { np.value = pasted; if (bad) np.classList.add("bl-bad"); }
    $$(".bl-seg button, .bl-var", r).forEach(function (b) { b.setAttribute("aria-pressed", b.classList.contains("on") ? "true" : "false"); });
    if (back) { var again = $(back, r); if (again) again.focus({ preventScroll: true }); }
    var stage = $("#bl-stage");
    stage.innerHTML = stageHtml(def, V).__html;
    LAB.hydrate(stage);
    document.body.classList.toggle("bl-marks", !!V.marks);
    fitAll();
    if (cellBack) { var cb = $('#bl-stage [data-bl-pcell="' + cssq(cellBack[0]) + '"][data-v="' + cssq(cellBack[1]) + '"]'); if (cb) cb.focus({ preventScroll: true }); }
    S.runAfter();
    /* the Fields rows' Auto (the size and face the stage draws) is read once the stage is drawn */
    if (R.typeFill) R.typeFill();
    /* the rail's scroll once more after the hooks: one that reshapes the rail moved what the scroll above put back */
    R.railKeep(r, keep);
    /* after the hooks, so a box one lays (a ghost over a shadow root) is there to light again and to flash */
    R.depsAgain();
    R.flashNow();
    LAB.writeHash(V);
    /* saved only once it differs from the recommended lines, so opening a page is not a pick */
    LAB.persist(def.id, V);
  }
  LAB.render = function () { if (st() && st().def) render(); };

  /* ---------- picks ---------- */
  function set(k, v) {
    var s = st(), V = s.V, cfg = LAB.config();
    if (k === "density") v = +v;
    if (k === "state" && find(s.def.states.map(function (x) { return { id: x.key }; }), v)) V.state = v;
    /* a screen's own variant is no layout: naming it opens its screen */
    else if (k === "variant" && find(s.def.variants, v)) { if (_.screenAt(s.def, v)) V.screen = _.screenAt(s.def, v).id; else V.variant = v; }
    else if (k === "screen" && s.def.screens && find(s.def.screens, v)) V.screen = v;
    else if (k === "density" && v >= 1 && v <= cfg.N) V.density = v;
    else if (k === "icons" && find(LAB.iconSetsFor(s.def), v)) V.icons = v;
    else if (k === "view" && (v === "matrix" || v === "focus" || (v === "parts" && (s.def.parts || []).length))) V.view = v;
    else if (k === "skin" && find(cfg.skins, v)) { V.skin = v; LAB.setLabSkin(v); }
    else if (k === "mode" && find(cfg.modes, v)) { LAB.flat(LAB.stash(V), v); LAB.setLabMode(v); }
    render();
  }
  /* a field's pin (auto lets the density decide) */
  function pin(fid, sv) {
    var V = st().V;
    if (sv === "auto") delete V.fields[fid]; else V.fields[fid] = sv;
    render();
  }
  /* ---------- a field's type (the Fields tab) and the look's options that set it ----------
     An option may declare type: { <field>: { <value>: "<size>[/<font>]" } }: its CSS draws those. Picking one of its values
     clears what the Fields tab set for those parts, so the option draws them again; a size or face set in Fields that equals one
     of its values picks that value instead of being kept apart; one that equals none stays, and the option shows it is set apart */
  function optTypes(def) { return (def.options || []).filter(function (o) { return o.type; }); }
  function typeClearFor(def, V, oid) {
    var o = find(def.options || [], oid);
    if (!o || !o.type || !V.type) return;
    Object.keys(o.type).forEach(function (fid) {
      var t = V.type[fid]; if (!t) return;
      Object.keys(o.type[fid]).forEach(function (vid) {
        var d = _.typeRead(o.type[fid][vid]).t || {};
        if (d.size) delete t.size;
        if (d.font) delete t.font;
      });
      if (!t.size && !t.font) delete V.type[fid];
    });
  }
  /* the type keys a control sets: one key (a field, or a column of one, "cost.label"), or what a list's band has ticked
     ("@<group>", def.lists; R.tyTicks, 0.8.2) */
  function tyKeys(def, key) { var tg = R.tyTarget(def, key); return tg ? tg.apply : []; }
  function flashKeys(def, ks) {
    var fids = [];
    ks.forEach(function (k) { var f = _.typeKey(def, k).fid || k; if (fids.indexOf(f) < 0) fids.push(f); });
    R.flashSet(fids);
  }
  function typeSet(key, part, val) {
    var s = st(), def = s.def, V = s.V, ks = tyKeys(def, key);
    if (!ks.length) return;
    V.type = V.type || {};
    ks.forEach(function (k) { typeApply(def, V, k, part, val); });
    flashKeys(def, ks);
    render();
  }
  /* a tick on a list (0.8.2): what its band sets, in the order ticked (the first is the default the band shows). One ticked
     takes the size and face the default carries, so it follows the band; one unticked keeps what it has. The ticks are this
     visit's only, never in a line */
  function typeTick(g, v) {
    var s = st(), def = s.def, V = s.V, all = R.tyMembers(def, g), was = R.tyTicks(def, g).slice(), on = was.slice(), lead = was[0] || null;
    var colOf = function (k) { return k.slice(k.lastIndexOf(".") + 1); };
    if (v === "all") on = on.concat(all.filter(function (k) { return on.indexOf(k) < 0; }));
    else if (v === "none") on = [];
    else if (v.indexOf("col:") === 0) {
      var ks = all.filter(function (k) { return colOf(k) === v.slice(4); }), every = ks.length && ks.every(function (k) { return on.indexOf(k) >= 0; });
      on = every ? on.filter(function (k) { return ks.indexOf(k) < 0; }) : on.concat(ks.filter(function (k) { return on.indexOf(k) < 0; }));
    } else if (v.indexOf("key:") === 0) {
      var k1 = v.slice(4), i = on.indexOf(k1);
      if (all.indexOf(k1) < 0) return;
      if (i >= 0) on.splice(i, 1); else on.push(k1);
    } else return;
    R.tySetTicks(def, g, on);
    var t = lead ? (V.type || {})[lead] || {} : {}, added = on.filter(function (k) { return was.indexOf(k) < 0; });
    if (lead && added.length && (t.size || t.font)) {
      V.type = V.type || {};
      added.forEach(function (k) { if (t.size) typeApply(def, V, k, "size", t.size); if (t.font) typeApply(def, V, k, "font", t.font); });
    }
    flashKeys(def, added.length ? added : was.filter(function (k) { return on.indexOf(k) < 0; }));
    render();
  }
  function typeApply(def, V, fid, part, val) {
    var t = Object.assign({}, V.type[fid] || {});
    if (val) t[part] = val; else delete t[part];
    if (val) optTypes(def).some(function (o) {
      var per = o.type[fid]; if (!per) return false;
      return o.values.some(function (x) {
        var d = _.typeRead(per[x[0]] || "").t; if (!d || !d[part]) return false;
        var same = part === "size" ? _.sameSize(d.size, val) : d.font === val;
        if (!same) return false;
        V.opts[o.id] = x[0]; delete t[part];
        return true;
      });
    });
    if (t.size || t.font) V.type[fid] = t; else delete V.type[fid];
  }
  LAB.setType = function (key, part, val) { if (st() && st().def) typeSet(key, part, val || null); };
  /* a list's ticks from a block's own control or a check: "all", "none", "col:<id>", "key:<type key>" */
  LAB.tickType = function (group, v) { if (st() && st().def) typeTick(group, v); };
  /* a control drawn inside a block that sets what the rail sets (a menu's layout switch picks its variant) */
  LAB.set = function (k, v) { if (st() && st().def) set(k, v); };
  /* ...and one that sets a rail option, so the line keeps it */
  LAB.setOpt = function (id, v) {
    var s = st(); if (!s || !s.def) return;
    var o = find(s.def.options || [], id);
    s.V.opts[id] = v;
    typeClearFor(s.def, s.V, id);
    if (o && o.on) R.flashSet(o.on);
    render();
  };
  LAB.view = function () { return st() && st().V ? JSON.parse(JSON.stringify(st().V)) : null; };
  LAB.counts = function (vid, d) { var s = st(); return _.counts(s.def, find(s.def.variants, vid) || s.def.variants[0], d, s.V); };

  /* ---------- Copy ---------- */
  function legacyCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text; document.body.appendChild(ta); ta.select();
    try { document.execCommand("copy"); } catch (e) { /* the line stays visible to copy by hand */ }
    ta.remove();
  }
  LAB.copy = function (text, btn) {
    var done = function () {
      say(LAB.str("copied"));
      if (!btn) return;
      /* a button that is only an icon (the head's Copy) shows a tick a moment: its markup stays */
      if (!btn.textContent.trim()) { btn.classList.add("bl-done"); setTimeout(function () { btn.classList.remove("bl-done"); }, 1200); return; }
      var lab = btn.querySelector("span") || btn, was = btn.getAttribute("data-label") || lab.textContent;
      btn.setAttribute("data-label", was);
      lab.textContent = LAB.str("copied");
      setTimeout(function () { lab.textContent = was; }, 1200);
    };
    try {
      navigator.clipboard.writeText(text).then(done, function () { legacyCopy(text); done(); });
    } catch (e) { legacyCopy(text); done(); }
  };

  /* ---------- Load: pasted lines, by block ---------- */
  /* This page's lines apply here, each line setting its own mode; another block's go after its saved lines (this page has
     not loaded that block, and its page reads them in turn, so they land as a paste there would). With none for this page,
     the first other block's page opens, in the mode its last line names - or the one nearest its density. */
  /* a line's name=value token, the value in the id grammar the config validates mode and skin ids with (dots allowed) */
  var VALUE = _.SLUG_RE.source.replace(/^\^|\$$/g, "");
  function tokenOf(line, name) { return new RegExp("(?:^|\\s)" + name + "=(" + VALUE + ")(?=\\s|$)").exec(line); }
  function load() {
    var s = st(), def = s.def, cfg = LAB.config(), ta = $(".bl-paste");
    var by = {}, order = [], skin = null;
    LAB.splitLines(ta.value).forEach(function (l) {
      var m = /^block:([a-z][a-z0-9-]*)\b/.exec(l), sk = tokenOf(l, "skin");
      if (!m || !(find(cfg.blocks, m[1]) || LAB.def(m[1]))) return;
      if (!by[m[1]]) { by[m[1]] = []; order.push(m[1]); }
      by[m[1]].push(l);
      if (sk && find(cfg.skins, sk[1])) skin = sk[1];
    });
    if (!order.length) { ta.classList.add("bl-bad"); say("No lines for any block of this lab"); return; }
    order.forEach(function (id) { if (id !== def.id) { var was = LAB.store.get(id); LAB.store.set(id, (was ? was + "\n" : "") + by[id].join("\n")); } });
    if (skin) LAB.setLabSkin(skin);
    if (!by[def.id]) {
      var last = by[order[0]][by[order[0]].length - 1], lm = tokenOf(last, "mode"), ld = /\bdensity=(\d+)\b/.exec(last);
      var mode = lm && find(cfg.modes, lm[1]) ? lm[1] : ld ? LAB.nearestMode(+ld[1]) : LAB.labMode();
      LAB.setLabMode(mode);
      location.href = order[0] + ".html";
      return;
    }
    var got = LAB.parseBlock(by[def.id].join("\n"), def.id, s.V);
    if (!got) { ta.classList.add("bl-bad"); return; }
    s.V = LAB.flat(got.v, got.mode);
    s.V.state = s.V.state || def.states[0].key;
    if (skin) s.V.skin = skin;
    LAB.setLabMode(got.mode); LAB.setLabSkin(s.V.skin);
    ta.value = "";
    if (_.go) _.go.backClear();
    render();
    var also = order.filter(function (id) { return id !== def.id; });
    if (also.length) $(".bl-paste").placeholder = "Also saved for " + also.map(function (id) { var b = find(cfg.blocks, id); return b ? b.title : id; }).join(", ");
  }

  /* ---------- events (once per page) ---------- */
  var WIRED = false;
  /* the rail or panel slider an input or change came from: its option (option.slide) and the value at its thumb */
  function slider(e) {
    var s = st(), el = e.target, id = el && el.getAttribute && el.getAttribute("data-bl-slide");
    var o = id && s && s.def ? (s.def.options || []).filter(function (x) { return x.id === id && x.slide; })[0] : null, x = o && o.values[+el.value];
    return x ? { el: el, o: o, v: x[0] } : null;
  }
  function wire() {
    if (WIRED) return;
    WIRED = true;
    R.wire();
    document.addEventListener("click", function (e) {
      var s = st(), t = e.target;
      if (!s || !s.def || !t.closest) return;
      var V = s.V, def = s.def;
      var tab = t.closest("[data-bl-tab]");
      if (tab) {
        var box = tab.closest("[data-bl-tabs]"), id = tab.getAttribute("data-bl-tab");
        if (!box) return;
        /* a set with a key keeps the tab picked across redraws (U.tabs reads it back), a tab a jump opened included */
        if (box.getAttribute("data-bl-tabs")) _.tabmem[box.getAttribute("data-bl-tabs")] = { def: box.getAttribute("data-bl-tabs-def"), id: id };
        /* only this set's own tabs and panes: a set drawn inside a pane keeps its own; every button for that tab lights,
           so a pane's own Back / Next moves the bar's mark too */
        $$("[data-bl-tab]", box).forEach(function (b) {
          if (b.closest("[data-bl-tabs]") !== box) return;
          var on = b.getAttribute("data-bl-tab") === id;
          b.classList.toggle("on", on);
          if (b.getAttribute("role") === "tab") b.setAttribute("aria-selected", on ? "true" : "false");
        });
        $$("[data-bl-pane]", box).forEach(function (p) { if (p.closest("[data-bl-tabs]") === box) p.classList.toggle("on", p.getAttribute("data-bl-pane") === id); });
        return;
      }
      var fold = t.closest("[data-bl-fold]");
      if (fold) return LAB.toggleFold(fold);
      /* Go back and its dismiss, and a rail name that goes to its box on the stage (Focus; lab-go.js) */
      var G = _.go;
      if (G) {
        if (t.closest("[data-bl-back]")) return G.back();
        if (t.closest("[data-bl-back-x]")) return G.backClear();
        var jp = t.closest("#bl-rail [data-bl-jump]");
        if (jp) return G.jump(jp.getAttribute("data-bl-jump"));
      }
      /* a Look section's Show puts its screen on the stage; a part it names as set in another goes to that row */
      var sh = t.closest("#bl-rail [data-bl-show]");
      if (sh) return set("screen", sh.getAttribute("data-bl-show"));
      var gt = t.closest("#bl-rail [data-bl-goto]");
      if (gt) { R.tipHide(); R.railGo(gt.getAttribute("data-bl-goto")); return; }
      /* the Use case panel folded or opened (at a row), and a folded screen icon */
      var sf = t.closest("#bl-side [data-bl-side]");
      if (sf) return R.sideFold(sf.getAttribute("data-bl-side") === "shut", sf.getAttribute("data-bl-side-to"));
      var ss = t.closest("#bl-side [data-bl-side-set]");
      if (ss) return set(ss.getAttribute("data-bl-side-set"), ss.getAttribute("data-v"));
      /* an option another screen draws: its Go to puts that screen on the stage, the row lit there (Undo comes back) */
      var go = t.closest("#bl-rail [data-bl-go]");
      if (go) { R.tipHide(); set("screen", go.getAttribute("data-bl-go")); R.railGo(null, go.getAttribute("data-bl-go-opt")); return; }
      /* a field's size or face: the first click opens its editor under the row (one open at a time), a second closes it */
      var ty = t.closest("#bl-rail [data-bl-tyopen],#bl-rail [data-bl-tyfont],#bl-rail [data-bl-tyunit],#bl-rail [data-bl-tysize],#bl-rail [data-bl-tytick]");
      if (ty) {
        R.tipHide();
        if (ty.hasAttribute("data-bl-tytick")) return typeTick(ty.getAttribute("data-bl-tytick").slice(1), ty.getAttribute("data-v") || "");
        if (ty.hasAttribute("data-bl-tyopen")) { var tf = ty.getAttribute("data-bl-tyopen"); R.tyOpen = R.tyOpen === tf ? null : tf; return render(); }
        if (ty.hasAttribute("data-bl-tyfont")) return typeSet(ty.getAttribute("data-bl-tyfont"), "font", ty.getAttribute("data-v") || null);
        if (ty.hasAttribute("data-bl-tysize")) return typeSet(ty.getAttribute("data-bl-tysize"), "size", null);
        /* a unit: a size set is kept as the same length in the new unit; on Auto, only the unit to edit in changes */
        var uf = ty.getAttribute("data-bl-tyunit"), uu = ty.getAttribute("data-v"), ufs = tyKeys(def, uf);
        R.tyUnit[uf] = uu;
        ufs.forEach(function (k) { R.tyUnit[k] = uu; });
        var conv = ufs.filter(function (k) { var c = ((V.type || {})[k] || {}).size; return c && _.sizeOf(c).unit !== uu; });
        if (conv.length) { V.type = V.type || {}; conv.forEach(function (k) { typeApply(def, V, k, "size", _.sizeIn(_.sizeOf(V.type[k].size).px, uu)); }); flashKeys(def, conv); }
        return render();
      }
      var b = t.closest("[data-bl-set],[data-bl-opt],[data-bl-field],[data-bl-cell],[data-bl-part],[data-bl-pcell],[data-bl-act]");
      if (!b) return;
      /* a pick in the rail or the panel flashes what it changes once the stage is drawn again */
      if (b.closest("#bl-rail, #bl-side")) R.flashSet(b);
      if (b.hasAttribute("data-bl-set")) return set(b.getAttribute("data-bl-set"), b.getAttribute("data-v"));
      /* a value picked on a row another screen draws shows that screen too, so the pick is seen */
      if (b.hasAttribute("data-bl-opt")) {
        V.opts[b.getAttribute("data-bl-opt")] = b.getAttribute("data-v");
        typeClearFor(def, V, b.getAttribute("data-bl-opt"));
        var aw = b.closest("[data-bl-away]");
        if (!aw) return render();
        set("screen", aw.getAttribute("data-bl-away")); R.railGo(null, b.getAttribute("data-bl-opt")); return;
      }
      var pid = b.getAttribute("data-bl-part") || b.getAttribute("data-bl-pcell");
      if (pid) {
        /* a look clicked is a pick even when this variant draws it anyway: the looks are shared by every mode, so the
           other modes' variants take it too (Recommended gives every part back to its variant) */
        V.parts[pid] = b.getAttribute("data-v");
        var fromRail = !!b.closest("#bl-rail");
        render();
        /* in Focus, a look picked in the rail is shown where its part is drawn */
        if (fromRail && V.view === "focus" && G) G.jump(pid);
        return;
      }
      if (b.hasAttribute("data-bl-field")) return pin(b.getAttribute("data-bl-field"), b.getAttribute("data-v"));
      /* a cell of a screen's own variant keeps the layout picked */
      if (b.hasAttribute("data-bl-cell")) { if (!_.screenAt(def, b.getAttribute("data-bl-cell"))) V.variant = b.getAttribute("data-bl-cell"); V.density = +b.getAttribute("data-d"); V.view = "focus"; return render(); }
      var a = b.getAttribute("data-bl-act");
      if (a === "copy") { LAB.copy(LAB.textOf(def, V), b); }
      else if (a === "undo") { if (G) G.undo(); }
      else if (a === "rec") { var d = LAB.defaults(def); V.modes = d.modes; LAB.flat(V, V.mode); V.icons = d.icons; V.opts = d.opts; V.parts = d.parts; V.order = d.order; V.type = d.type || {}; render(); }
      else if (a === "order-groups") { V.order = _.orderNorm(def, def.orderSuggest); render(); }
      else if (a === "order-reset") { V.order = _.orderNorm(def, "one"); render(); }
      else if (a === "order-rec") { V.order = ""; render(); }
      else if (a === "clear") { V.fields = {}; render(); }
      /* the Look pane's "hidden · show" pill: the same pin as the F button on the field's row; the tab stays Look */
      else if (a === "field-show" && find(def.fields, b.getAttribute("data-f"))) {
        /* the pill goes once the field shows, so a keyboard's focus moves to the part's own look instead of falling to the page */
        var prow = b.closest("[data-bl-prow]"), prid = prow && prow.getAttribute("data-bl-prow"), had = document.activeElement === b;
        pin(b.getAttribute("data-f"), "show");
        var np = had && prid ? $('#bl-rail [data-bl-prow="' + cssq(prid) + '"] button.on[data-bl-part]') || $('#bl-rail [data-bl-prow="' + cssq(prid) + '"] button[data-bl-part]') : null;
        if (np) np.focus({ preventScroll: true });
        /* in Focus, the part whose field it showed is gone to */
        if (prid && st().V.view === "focus" && G) G.jump(prid);
      }
      else if (a === "load") load();
    });
    document.addEventListener("change", function (e) {
      var s = st(), k = e.target.getAttribute && e.target.getAttribute("data-bl-toggle");
      if (k && s && s.V) { s.V[k] = e.target.checked; render(); }
      var tr = e.target.closest && e.target.closest("#bl-rail input[data-bl-tyrange]");
      if (tr) { typeSet(tr.getAttribute("data-bl-tyrange"), "size", tr.value + tr.getAttribute("data-unit")); return; }
      /* a slider picks on release: its stop's tick is clicked, so the pick runs as a click on it would (its flash, Go to, Undo) */
      var sl = slider(e);
      if (sl) { var tk = $('[data-bl-opt="' + cssq(sl.o.id) + '"][data-v="' + cssq(sl.v) + '"]', sl.el.closest(".bl-slide")); if (tk) tk.click(); }
    });
    /* while the thumb moves: the value at the row's end, and the block's slide.live shows it on the stage (the pick draws it after) */
    document.addEventListener("input", function (e) {
      var tr = e.target.closest && e.target.closest("#bl-rail input[data-bl-tyrange]");
      if (tr) {
        var tv = tr.value + tr.getAttribute("data-unit"), to = $(".bl-ty-v", tr.parentNode), tfid = tr.getAttribute("data-bl-tyrange");
        if (to) to.textContent = tv;
        tr.setAttribute("aria-valuetext", tv);
        tyKeys(st().def, tfid).forEach(function (k) { R.typeNodes(k).forEach(function (n) { n.style.fontSize = tv; }); });
        return;
      }
      var sl = slider(e), out = sl && $(".bl-slide-v", sl.el.closest(".bl-slide"));
      if (!sl) return;
      var unit = sl.o.slide.unit || "";
      if (out) out.textContent = sl.v + unit;
      sl.el.setAttribute("aria-valuetext", sl.v + unit);
      if (sl.o.slide.live) { try { sl.o.slide.live(isNaN(+sl.v) ? sl.v : +sl.v); } catch (er) { console.warn("gabe-lab: slide.live of " + sl.o.id + " threw", er); } }
    });
    document.addEventListener("keydown", function (e) {
      var s = st();
      /* a key typed in a shadow root reaches the page as its host: the box that has the keyboard is the path's first */
      var tg = (e.composedPath && e.composedPath()[0]) || e.target;
      if (!s || !s.V || !e.target.matches || !tg.matches) return;
      var typing = tg.matches("input:not([type=range]), textarea, select, [contenteditable]") || !!tg.isContentEditable;
      /* Escape leaves Focus, unless a block on the stage took it for its own way back (it called preventDefault) */
      if (e.key === "Escape" && s.V.view === "focus" && !typing && !e.defaultPrevented) set("view", "matrix");
      if ((e.key === "Enter" || e.key === " ") && e.target.matches("[data-bl-cell],[data-bl-pcell],[data-bl-jump]")) { e.preventDefault(); e.target.click(); }
      /* Ctrl/Cmd+Z, but never while text is being typed (the Load box keeps its own undo) */
      if (_.go && (e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && (e.key === "z" || e.key === "Z") && !typing) {
        e.preventDefault();
        _.go.undo();
      }
    });
    window.addEventListener("resize", fitAll);
    /* images and fonts settle after the first draw and move what a cell cuts */
    window.addEventListener("load", fitAll);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitAll);
  }
  LAB._wire = wire;

  /* ---------- entry point: a block page ---------- */
  LAB.boot = function (id) {
    LAB.chrome();
    var def = LAB.def(id);
    if (!def) {
      var msg = 'LAB.boot: block "' + id + '" is not registered (is its script loaded, and does it call LAB.block?)';
      _.report(msg);
      var stage = $("#bl-stage");
      if (stage) stage.innerHTML = h("p.bl-dim", msg).__html;
      return;
    }
    /* the first state the capture has: a lab opened on a capture that lacks the block's default state still draws */
    var V = LAB.readHash(def, LAB.savedView(id));
    if (!LAB.doc(V.state)) {
      var first = def.states.filter(function (x) { return LAB.doc(x.key); })[0];
      if (first) V.state = first.key;
    }
    LAB._st = { def: def, V: V, render: render };
    R.sideBoot();
    wire();
    render();
  };
})();
