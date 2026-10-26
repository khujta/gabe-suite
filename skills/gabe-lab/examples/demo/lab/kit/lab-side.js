/* gabe-lab kit - lab-side.js: the Use case panel, the block page's right-hand column (#bl-side).
 *
 * A block page has three areas, each with its own job:
 *   - the top bar: which page, which view (Matrix, Focus, Components), Today beside, and in its corner the layout being set;
 *   - the settings rail on the left: everything that reaches your lines, in tabs (lab-rail.js, lab-rail-cards.js);
 *   - this panel on the right: what the stage shows, none of it in your lines - the captured state the stage draws, the
 *     capture's stamp, the screen (def.screens), the block's own row (def.caseRow) and the options that only pick what is
 *     shown (option.noLine).
 * Folded, the panel is a column of icons at the page's right edge and the stage takes the room: the screens stay one click
 * each - or, on a block with no screens, the captured states (data-bl-side-set, so the open panel's rows hold the only
 * data-bl-set buttons) - the rest an icon that opens the panel at its row. Folded or open holds on every block page (this browser only); a lab whose block needs the
 * stage's width opens it folded on a window under useCaseFoldUnder, until it is opened there. On a narrow screen the panel
 * sits under the rail's drawer, above the stage, and its folded column is a row.
 * Clicks are the stage's (lab-stage.js); the lights, hover cards and latest marks reach in here from lab-rail.js.
 * Needs lab-rail.js. ES5 on purpose. */
(function () {
  "use strict";
  var W = typeof window !== "undefined" ? window : globalThis;
  var LAB = W.LAB, _ = LAB && LAB._, R = _ && _.rail;
  if (!R || !R.optRow || !R.focusKey) throw new Error("lab-side.js needs lab-rail.js loaded before it");
  var h = LAB.h, find = _.find, tip = R.tip, say = R.say;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var cssq = function (s) { return typeof CSS !== "undefined" && CSS.escape ? CSS.escape(String(s)) : String(s).replace(/["\\\]]/g, "\\$&"); };
  var lc = function (s) { return String(s).toLowerCase(); };
  var stateName = function (s) { return String(s.key).replace(/[.-]+/g, " "); };
  var statesOf = function (def) { return def.states.filter(function (s) { return LAB.doc(s.key); }); };
  /* the capture's stamp: "captured <date> - <sha>"; the top bar's on a page with no block */
  _.stamp = function () {
    var c = LAB.captured();
    if (!c) return "no capture";
    return "captured " + (c.captured_at ? String(c.captured_at).slice(0, 10) : "?") + (c.sha ? " · " + c.sha + (c.dirty ? "*" : "") : "");
  };

  /* ---------- Preview: which captured moment of the app the stage draws ---------- */
  R.previewRow = function (def, V) {
    var states = statesOf(def), cur = find(states.map(function (s) { return { id: s.key, label: s.label }; }), V.state);
    var groups = R.stateGroups(states);
    var baseLabel = function (key) { var b = find(states.map(function (s) { return { id: s.key, label: s.label }; }), key); return (b ? b.label : key).replace(/^[^·]*·\s*/, "").toLowerCase(); };
    return h("div.bl-preview", { "data-bl-rrow": "state", class: groups.length > 1 ? "bl-preview-g" : null },
      h("span.bl-preview-k", tip({}, LAB.str("preview"), LAB.str("previewTip")), LAB.svg("eye", 13)),
      groups.map(function (g) {
        var seg = h("div.bl-seg.bl-iseg", { role: "group", "aria-label": g.name || "State" }, g.states.map(function (s) {
          var gl = LAB.glyph({ glyph: s.glyph || (s.icon ? "@" + s.icon : null), name: stateName(s) }, 14);
          return h("button", tip({ type: "button", class: s.key === V.state ? "on" : "", "data-bl-set": "state", "data-v": s.key, "aria-label": s.label }, s.label,
            s.base ? "Built from the " + baseLabel(s.base) + " capture, as the app would draw it here." : "Preview the block as the app drew it here."), gl);
        }));
        return g.name ? h("div.bl-pgroup", h("span.bl-pgroup-k", g.name), seg) : seg;
      }),
      h("span.bl-preview-l", cur ? cur.label : ""));
  };
  /* the Screen row, under Preview: which screen of the block the stage draws, and under it how the app gets there.
     Steps (screen.step) in a row are joined by a chevron */
  R.screenRow = function (def, V) {
    var scr = _.screenOf(def, V);
    return h("div.bl-preview.bl-preview-opt.bl-screens", { "data-bl-rrow": "screen" },
      h("span.bl-preview-k", tip({}, LAB.str("screenPick"), def.screensWhat || LAB.str("screenPickTip")), LAB.str("screenPick")),
      h("div.bl-seg.bl-seg-wrap", { role: "group", "aria-label": LAB.str("screenPick") }, def.screens.map(function (s, i) {
        return [s.step && i && def.screens[i - 1].step ? h("span.bl-screen-sep", { "aria-hidden": "true" }, "›") : null,
          h("button", tip({ type: "button", class: s.id === scr.id ? "on" : "", "aria-pressed": s.id === scr.id ? "true" : "false", "data-bl-set": "screen", "data-v": s.id, "aria-label": s.name },
            s.name, (s.what || "") + (s.how ? "\n" + s.how : "")), s.icon ? LAB.svg(s.icon, 13) : null, h("span", s.name))];
      })),
      scr.how || scr.what ? h("p.bl-screen-how", { "data-bl-how": scr.id }, scr.how || scr.what) : null);
  };

  /* ---------- the panel ---------- */
  R.sidePanel = function (def, V) {
    var states = statesOf(def), cur = find(states.map(function (s) { return { id: s.key, label: s.label }; }), V.state);
    var scr = def.screens ? _.screenOf(def, V) : null, opts = R.blockOpts(def, V, true), names = opts.map(function (o) { return o.name; });
    var caseName = LAB.str("caseName"), stamp = _.stamp();
    var what = [LAB.str("preview")].concat(scr ? [LAB.str("screenPick")] : [], def.caseRow ? [caseName] : [], names).map(lc).join(", ");
    var fold = function (shut) {
      return h("button.bl-side-fold", tip({ type: "button", "data-bl-side": shut ? "open" : "shut", "aria-expanded": shut ? "false" : "true", "aria-controls": "bl-side-open", "aria-label": LAB.str(shut ? "useCaseOpen" : "useCaseFold") },
        LAB.str(shut ? "useCaseOpen" : "useCaseFoldShort"), shut ? say("useCaseOpenTip", "what", what) : LAB.str("useCaseFoldTip")),
        LAB.svg(shut ? "panel-right-open" : "panel-right-close", 16));
    };
    /* a folded icon: the panel opened at its row */
    var to = function (row, icon, name, story) {
      return h("button.bl-side-to", tip({ type: "button", "data-bl-side": "open", "data-bl-side-to": row, "aria-label": name }, name, story + "\n" + LAB.str("useCaseTo")), LAB.svg(icon, 15));
    };
    var strip = h("div.bl-side-strip", fold(true),
      scr ? h("div.bl-side-g", { role: "group", "aria-label": LAB.str("screenPick") }, def.screens.map(function (s) {
        return h("button", tip({ type: "button", class: s.id === scr.id ? "on" : "", "data-bl-side-set": "screen", "data-v": s.id, "aria-label": s.name }, s.name, s.what || ""), LAB.svg(s.icon || "square-dashed", 15));
      })) : states.length > 1 ? R.stateGroups(states).map(function (g) {
        /* no screens: the pick made most here is the captured moment, one click each, a group per state group */
        return h("div.bl-side-g", { role: "group", "aria-label": g.name || LAB.str("preview") }, g.states.map(function (s) {
          return h("button", tip({ type: "button", class: s.key === V.state ? "on" : "", "data-bl-side-set": "state", "data-v": s.key, "aria-label": s.label }, s.label, LAB.str("previewTip")),
            LAB.glyph({ glyph: s.glyph || (s.icon ? "@" + s.icon : null), name: stateName(s) }, 15));
        }));
      }) : null,
      h("div.bl-side-g", to("state", "eye", LAB.str("preview") + " · " + (cur ? cur.label : ""), LAB.str("previewTip")),
        def.caseRow ? to("case", "palette", caseName, def.caseWhat || caseName) : null,
        opts.length ? to("shown", "scan-eye", names.join(", "), say("shownTip", "names", names.map(lc).join(", "))) : null));
    return [strip,
      h("div.bl-side-open", { id: "bl-side-open" },
        h("div.bl-side-bar", LAB.svg("scan-eye", 15), h("span.bl-side-t", LAB.str("useCase")), fold(false)),
        h("header.bl-head",
          R.previewRow(def, V),
          h("p.bl-side-cap", { title: stamp }, stamp),
          def.screens ? R.screenRow(def, V) : null,
          /* the block's own row under the screens (caseRow: what a run of the app the stage draws, say) */
          def.caseRow ? h("div.bl-case", { "data-bl-rrow": "case" }, def.caseRow(V)) : null,
          /* the options that pick what is shown (noLine); the others are the rail's */
          opts.length ? h("div.bl-opts", { "data-bl-rrow": "shown" }, opts.map(function (o) { return R.optRow(def, V, o); })) : null))];
  };

  /* ---------- folded or open ---------- */
  var SHUT = false, FLASHT = 0;
  R.sideShut = function () { return SHUT; };
  /* folded as a page opens, unless this browser opened or folded it: on a window under the lab's useCaseFoldUnder, where the
     panel takes the stage's width (on a narrow screen it sits above the stage) */
  R.sideDefault = function () { var u = LAB.config().useCaseFoldUnder; return !!u && W.innerWidth > 900 && W.innerWidth < u; };
  /* the stage takes or gives the room (a resize, so each piece fits again), and the focus moves to the button that undoes
     it - or, from a folded icon, to the row it names, lit a moment */
  R.sideFold = function (shut, to) {
    SHUT = !!shut;
    LAB.store.setLab("side", SHUT ? "shut" : "open");
    document.body.classList.toggle("bl-side-shut", SHUT);
    R.tipHide();
    W.dispatchEvent(new Event("resize"));
    var s = $("#bl-side"), row = s && !SHUT && to ? $('[data-bl-rrow="' + cssq(to) + '"]', s) : null;
    if (!s) return;
    if (row) {
      var still = W.matchMedia && W.matchMedia("(prefers-reduced-motion: reduce)").matches;
      row.scrollIntoView({ block: "nearest", behavior: still ? "auto" : "smooth" });
      row.classList.remove("bl-rgo"); void row.offsetWidth; row.classList.add("bl-rgo");
      clearTimeout(FLASHT); FLASHT = setTimeout(function () { row.classList.remove("bl-rgo"); }, 1600);
    }
    var f = row ? $("button, select, input", row) : $(SHUT ? ".bl-side-strip [data-bl-side]" : ".bl-side-open [data-bl-side]", s);
    if (f) f.focus({ preventScroll: true });
  };
  /* drawn on every pick, before the rail (whose latest marks count what the panel holds): its scroll and focus kept */
  R.drawSide = function (def, V) {
    var s = $("#bl-side");
    if (!s) return;
    var keep = s.scrollTop, back = R.focusKey(s);
    s.innerHTML = _.kids(R.sidePanel(def, V), []).join("");
    s.scrollTop = keep;
    $$(".bl-seg button, .bl-side-g button", s).forEach(function (b) { b.setAttribute("aria-pressed", b.classList.contains("on") ? "true" : "false"); });
    var again = back ? $$(back, s).filter(function (x) { return x.getClientRects().length; })[0] : null;
    if (again) again.focus({ preventScroll: true });
  };
  /* a block page: the panel before the stage (so a narrow screen stacks rail, panel, stage), open unless this browser folded it */
  R.sideBoot = function () {
    var stage = $("#bl-stage");
    if (!stage) return;
    if (!$("#bl-side")) {
      var sd = document.createElement("aside");
      sd.id = "bl-side"; sd.setAttribute("aria-label", LAB.str("useCase"));
      stage.parentNode.insertBefore(sd, stage);
    }
    var kept = LAB.store.getLab("side");
    SHUT = kept === "shut" || (kept !== "open" && R.sideDefault());
    document.body.classList.add("bl-sided");
    document.body.classList.toggle("bl-side-shut", SHUT);
  };
})();
