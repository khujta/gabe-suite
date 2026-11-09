/* gabe-lab kit - lab-rail-cards.js: the panes of the settings rail (part 1 of 2; lab-rail.js assembles them).
 *
 * The rail is what reaches the lines: the block's name and a Copy pinned at the top, a TAB BAR, then one pane at a time:
 * Shape (variants, density, and "The block": the options that say where the block sits, how big it is, how it is arranged and
 * what opens - option.tab "shape") - Elements (the options that name what they change, by element) - Order (parts in regions) -
 * Look (icon set, skin, "The block": the block's other options, the looks of each part) - Fields (Mark fields, then show /
 * fold / hide pins) - and, below the panes, the Your lines card (the lines to paste back). What only changes what the stage
 * shows (the captured state, the screen, a block's own case row, the noLine options) is the Use case panel's (lab-side.js).
 * An option another screen draws stays listed, dimmed, with a Go to that screen. A builder that returns null is no tab. The
 * Layout (modes) picker lives in the top bar's right corner (R.modePick); the Layout card is its twin for the narrow drawer. A control drawn as a glyph or one word carries its story in a hover card
 * (data-tip, data-tip-b), so the rail stays short. Every name, icon, glyph and story comes from the block definition or
 * LAB_CONFIG (or LAB.str); nothing is named here.
 * Panes are pure functions of (def, V) that return a descriptor R.pane(); R.tabs() draws them as markup (LAB.h);
 * lab-rail.js flips the tabs and lab-stage.js owns the other events. Internals: LAB._.rail.
 * Needs lab-core.js, lab-core-lines.js and lab-glyphs.js first. ES5 on purpose: pages open from disk. */
(function () {
  "use strict";
  var W = typeof window !== "undefined" ? window : globalThis;
  var LAB = W.LAB, _ = LAB && LAB._;
  if (!_ || !_.makeCtx || !LAB.defs) throw new Error("lab-rail-cards.js needs lab-core.js and lab-core-lines.js loaded before it");
  var h = LAB.h, find = _.find, MORE = _.MORE, SL = LAB.stateLetter;
  var R = (_.rail = _.rail || {});

  /* attrs with a hover card: a title and a longer story (either may be empty) */
  var tip = function (a, t, b) { a["data-tip"] = t; if (b) a["data-tip-b"] = b; return a; };
  /* "Why each pick (reason, saving)" reads as "Why each pick" in the rail; the hover card keeps the whole label */
  var shortLabel = function (s) { return String(s).replace(/\s*\([^)]*\)\s*$/, ""); };
  R.tip = tip; R.shortLabel = shortLabel;
  /* a LAB.str with each {k} filled (every place it appears) */
  var say = function (key, k, v) { return LAB.str(key).split("{" + k + "}").join(v); };
  R.say = say;

  /* ---------- the latest round: each block keeps its own, the newest round among its own choices' tags (since: on an option,
     part, look, field or layout; valuesSince: { value: round } for a value added to an older option), so a round that adds to
     one block moves that block's marks and leaves the others' (the owner of the lab the kit came from, 2026-10-25: "We are
     always going to leave the latest lime dot per section active. Even if in another section we create new options, that will
     only affect the latest for the new section, but not for the others"). The rail, and only the rail, marks what carries it ---------- */
  /* a round id is its date, then letters after a space: "2026-10-25 AA" follows "2026-10-25 Z", which follows "2026-10-25" */
  R.laterRound = function (a, b) {
    var x = String(a).split(" "), y = String(b).split(" "), p = x[1] || "", q = y[1] || "";
    return x[0] !== y[0] ? x[0] > y[0] : p.length !== q.length ? p.length > q.length : p > q;
  };
  /* read once per block: a def does not change once LAB.block has it */
  var ROUND = { def: null, id: "" };
  R.roundOf = function (def) {
    if (!def) return "";
    if (ROUND.def === def) return ROUND.id;
    var m = "", tag = function (r) { if (typeof r === "string" && r && (!m || R.laterRound(r, m))) m = r; }, since = function (x) { if (x) tag(x.since); };
    (def.options || []).forEach(function (o) { since(o); Object.keys(o.valuesSince || {}).forEach(function (v) { tag(o.valuesSince[v]); }); });
    (def.parts || []).forEach(function (p) { since(p); (p.styles || []).forEach(since); });
    (def.fields || []).forEach(since);
    (def.variants || []).forEach(since);
    ROUND.def = def; ROUND.id = m;
    return m;
  };
  R.isLatest = function (def, x) { var l = R.roundOf(def); return !!(l && x && x.since === l); };
  R.latestV = function (def, o, v) { var l = R.roundOf(def); return !!(l && o.valuesSince && o.valuesSince[v] === l); };
  var latestSay = function (def) { return "\n" + LAB.str("latestSay").replace("{round}", function () { return R.roundOf(def); }); };
  /* what the latest round added to a block's choices, each with where the rail draws it */
  R.latestOf = function (def) {
    var out = [], q = function (s) { return String(s).replace(/["\\]/g, "\\$&"); };
    if (!R.roundOf(def)) return out;
    (def.options || []).forEach(function (o) {
      if (R.isLatest(def, o)) out.push({ name: o.name, sel: '[data-bl-rrow="opt:' + q(o.id) + '"]' });
      else o.values.forEach(function (x) { if (R.latestV(def, o, x[0])) out.push({ name: o.name + " › " + x[1], sel: '[data-bl-opt="' + q(o.id) + '"][data-v="' + q(x[0]) + '"]' }); });
    });
    (def.parts || []).forEach(function (p) {
      if (R.isLatest(def, p)) out.push({ name: p.name, sel: '.bl-part[data-bl-prow="' + q(p.id) + '"]' });
      else (p.styles || []).forEach(function (st) { if (R.isLatest(def, st)) out.push({ name: p.name + " › " + st.name, sel: '[data-bl-part="' + q(p.id) + '"][data-v="' + q(st.id) + '"]' }); });
    });
    (def.fields || []).forEach(function (f) { if (R.isLatest(def, f)) out.push({ name: f.label, sel: '.bl-field[data-bl-row="' + q(f.id) + '"]' }); });
    (def.variants || []).forEach(function (v) { if (R.isLatest(def, v)) out.push({ name: v.name, sel: '.bl-var[data-v="' + q(v.id) + '"]' }); });
    return out;
  };
  /* in the head bar, which stays while the rail scrolls: how many, the round in its card, a click that steps through them */
  R.latestGo = function (def) {
    var all = R.latestOf(def);
    return all.length ? h("button.bl-latest-go", tip({ type: "button", "data-bl-latest": "", "aria-label": LAB.str("latestGo").replace("{n}", String(all.length)) },
      LAB.str("latestTitle").replace("{round}", function () { return R.roundOf(def); }), LAB.str("latestTip").replace("{names}", function () { return all.map(function (x) { return x.name; }).join(", "); })),
      LAB.svg("sparkles", 13), h("b.bl-latest-n", String(all.length))) : null;
  };

  /* card folds persist across pages (this browser only) and fold without a redraw */
  var FOLDS = null;
  R.folds = function () { if (!FOLDS) FOLDS = LAB.store.railFolds(); return FOLDS; };
  R.toggleFold = function (id) {
    var f = R.folds();
    if (f[id]) delete f[id]; else f[id] = true;
    LAB.store.setRailFolds(f);
    return f[id] === true;
  };
  R.card = function (id, icon, title, aside, body) {
    var folded = R.folds()[id] === true;
    return h("section.bl-card", { class: "bl-c-" + id + (folded ? " bl-card-folded" : ""), "data-card": id },
      h("button.bl-card-h", { type: "button", "data-bl-railfold": id, "aria-expanded": folded ? "false" : "true" },
        h("span.bl-chev", LAB.svg("chevron-down", 12)), LAB.svg(icon, 14), h("span.bl-card-t", title), aside ? h("span.bl-card-a", aside) : null),
      h("div.bl-card-b", { hidden: folded ? "" : null }, body));
  };
  var card = R.card;

  /* ---------- panes and the tab bar ----------
     Every pane is in the DOM, the closed ones hidden, so the lit counts and the lit controls of a closed tab stay findable.
     The open tab is the viewer's (this browser, every block page); a page without it opens its first pane and leaves the
     stored one alone. With one pane there is no tab bar. */
  var TAB = null;
  R.openTab = function (ids) { var want = TAB || LAB.store.railTab(); return ids.indexOf(want) >= 0 ? want : ids[0]; };
  R.setTab = function (id) { TAB = id; LAB.store.setRailTab(id); };
  var cap = function (s) { return s.charAt(0).toUpperCase() + s.slice(1); };
  R.pane = function (id, icon, aside, body) { return { id: id, icon: icon, aside: aside, body: body }; };
  R.tabs = function (ps) {
    ps = ps.filter(Boolean);
    if (!ps.length) return null;
    var on = R.openTab(ps.map(function (p) { return p.id; })), many = ps.length > 1;
    var label = function (p) { return LAB.str("tab" + cap(p.id)); };
    return [many ? h("div.bl-rtabs", { role: "tablist", "aria-label": LAB.str("settings"), "data-n": String(ps.length) }, ps.map(function (p) {
      return h("button.bl-rtab", tip({ type: "button", role: "tab", id: "bl-rtab-" + p.id, class: "bl-c-" + p.id + (p.id === on ? " on" : ""), "data-bl-rtab": p.id,
        "aria-selected": p.id === on ? "true" : "false", "aria-controls": "bl-rpane-" + p.id, "aria-label": label(p), tabindex: p.id === on ? "0" : "-1" },
        label(p), LAB.str("tab" + cap(p.id) + "Tip")), LAB.svg(p.icon, 14), h("span", label(p)));
    })) : null,
    ps.map(function (p) {
      return h("section.bl-card.bl-rpane", { class: "bl-c-" + p.id, id: "bl-rpane-" + p.id, role: many ? "tabpanel" : null, "aria-labelledby": many ? "bl-rtab-" + p.id : null,
        "data-card": p.id, "data-bl-rpane": p.id, hidden: many && p.id !== on ? "" : null }, p.aside ? h("div.bl-rpane-h", p.aside) : null, h("div.bl-card-b", p.body));
    })];
  };
  /* a rail row's label drawn as an icon; its name and story in the hover card */
  var rowIcon = function (icon, name, story) { return h("span.bl-kv-i", tip({ role: "img", "aria-label": name }, name, story), LAB.svg(icon, 15)); };
  var dn = function (n) { return LAB.densityName(n); };
  var starred = function (flag) { return flag ? h("span.bl-rec", { "aria-hidden": "true" }, "★") : null; };

  /* the block's data from one captured state (null when the state lacks it, { __error } when the extract threw) */
  R.data = function (def, key, rec) { return LAB.extractWith(def.id, LAB._st.V, key, rec); };
  R.stateGroups = function (states) {
    var out = [];
    states.forEach(function (s) {
      var g = s.group || "", last = out[out.length - 1];
      if (last && last.name === g) last.states.push(s); else out.push({ name: g, states: [s] });
    });
    return out;
  };

  /* ---------- the head: the name, its story, Copy, and (narrow screens) the drawer toggle ---------- */
  R.headBar = function (def) {
    var open = typeof document !== "undefined" && document.getElementById("bl-rail") && document.getElementById("bl-rail").classList.contains("bl-rail-open");
    var undone = _.go ? _.go.undoCount() : 0;
    return h("div.bl-head-t.bl-head-bar", h("span.bl-head-i", LAB.svg(def.icon || "square-dashed", 18)), h("h2", def.title),
      h("button.bl-info", tip({ type: "button", "aria-label": "About the " + def.title.toLowerCase() }, def.title, def.what), LAB.svg("info", 15)),
      R.latestGo(def),
      /* Copy is its icon (a tick stands in for it a moment once copied), Undo beside it: the page as it was before the last change */
      h("button.bl-btn.bl-pri.bl-head-copy", tip({ type: "button", "data-bl-act": "copy", "aria-label": LAB.str("copyLines") }, LAB.str("copyLines"),
        "Every mode's line, every pick on this page, to " + LAB.str("pasteTo") + ". Your lines, at the end of the rail, shows them."), LAB.svg("copy", 14), LAB.svg("check", 14)),
      h("button.bl-btn.bl-head-undo", tip({ type: "button", "data-bl-act": "undo", "aria-label": LAB.str("undoTip"), disabled: undone ? null : "" }, LAB.str("undoTip"),
        undone ? LAB.str("undoKept").replace("{n}", String(undone)) : LAB.str("undoNone")), LAB.svg("undo-2", 14), h("span", LAB.str("undo"))),
      h("button.bl-rail-toggle", { type: "button", "data-bl-act": "rail-toggle", "aria-expanded": open ? "true" : "false", "aria-label": LAB.str("settings") }, h("span", LAB.str("settings")), h("span.bl-chev", LAB.svg("chevron-down", 14))));
  };

  /* an option shows while its variant is drawn (only: [variant ids]; with screens, the screen's own or the layout picked), while
     the block lists it (def.unlisted) and while each option it waits on (when: { id: [values] }) holds one of those values; a
     hidden option still reaches the line */
  R.optShown = function (o, V, def) {
    if (o.only && o.only.indexOf(def ? _.shown(def, V).id : V.variant) < 0) return false;
    if (def && _.unlisted(def, "option", o.id, V)) return false;
    return !o.when || Object.keys(o.when).every(function (k) { return o.when[k].indexOf(String(V.opts[k])) >= 0; });
  };
  /* a field this variant draws that the layout leaves off the stage: hidden (the density or a pin), or folded behind a "more" row
     that is hidden. Going to a part in Focus draws such a field first */
  R.fieldGone = function (def, V, variant, fid) {
    var f = fid && fid !== MORE ? find(def.fields, fid) : null;
    if (!f || (f.only && f.only.indexOf(variant.id) < 0)) return false;
    var st = _.fieldState(def, variant, V.density, V, f.id);
    return st === "hide" || (st === "fold" && V.fields[MORE] === "hide");
  };
  /* ---------- an option: a title over a line of glyphs once every value has its drawing, else its values in words;
     an option with an icon is one row, the icon in place of its title (the title and its story in the hover card).
     away: the screen that draws it when the one on show does not (R.awayOf) - its values dimmed, a Go to beside its name ---------- */
  R.optRow = function (def, V, o, away) {
    var drawnAll = !o.slide && o.values.every(function (x) { return !!x[3]; }), compact = !!o.icon, fresh = R.isLatest(def, o);
    var there = away ? "\n" + say("drawnThere", "screen", away.name) : "", go = away ? R.goTo(o, away) : null, over = R.optOver(def, V, o);
    var ovr = over.length ? h("span.bl-ovr", tip({}, "Set in Fields", over.join(", ") + (over.length > 1 ? " are" : " is") + " set in the Fields tab apart from these values. Pick one to go back to it."), "Fields") : null;
    return h("div.bl-preview.bl-preview-opt", { "data-bl-rrow": "opt:" + o.id, "data-bl-away": away ? away.id : null, class: (compact ? "bl-optk" : drawnAll ? "bl-opt-i" : "") + (fresh ? " bl-latest" : "") + (away ? " bl-opt-away" : "") + (over.length ? " bl-opt-ovr" : "") || null },
      compact ? [rowIcon(o.icon, o.name, o.about), go, ovr] : h("span.bl-preview-k", o.name, go, ovr),
      o.slide ? slideRow(def, V, o, fresh, there) : h(drawnAll ? "div.bl-seg.bl-iseg.bl-oseg" : "div.bl-seg.bl-seg-wrap", { role: "group", "aria-label": o.name }, o.values.map(function (x) {
        var on = !over.length && String(x[0]) === String(V.opts[o.id]), mark = drawnAll && String(x[0]) === String(o.def) ? h("span.bl-base", { "aria-hidden": "true" }, "•") : null, nv = !fresh && R.latestV(def, o, x[0]);
        return h("button", tip({ type: "button", class: (on ? "on" : "") + (nv ? " bl-latest-v" : ""), "data-bl-opt": o.id, "data-v": x[0], "aria-label": x[1] }, x[1], (x[2] || o.name + " the stage draws") + there + (fresh || nv ? latestSay(def) : "")),
          drawnAll ? LAB.glyph({ glyph: x[3], name: x[1] }, 18) : x[1], mark);
      })));
  };
  /* an option whose values are steps along one scale (option.slide; from element-lab's lib/opt-slider.js): a range across the row
     that picks on release (lab-stage.js; slide.live shows a value on the stage while the thumb moves), its value at the end, the
     buttons kept under it as its ticks, a click on one picking that stop. Past 21 stops a tick is drawn every fifth stop and the
     buttons sit in staggered rows (2; 3 past 40), each that many stops wide on its own stop: 51 in one row are 1.3px each and a
     click on one lands on its neighbour */
  var SLIDE_MANY = 21;
  function slideRow(def, V, o, fresh, there) {
    var vs = o.values, n = vs.length, unit = o.slide.unit || "", K = n > 40 ? 3 : n > SLIDE_MANY ? 2 : 1, at = -1;
    vs.forEach(function (x, i) { if (at < 0 && String(x[0]) === String(V.opts[o.id])) at = i; });
    vs.forEach(function (x, i) { if (at < 0 && x[0] === o.def) at = i; });
    var now = vs[Math.max(at, 0)][0] + unit;
    return h("div.bl-slide", h("div.bl-track",
        h("input", { type: "range", min: "0", max: String(n - 1), step: "1", value: String(Math.max(at, 0)), "data-bl-slide": o.id, "aria-label": o.name, "aria-valuetext": now }),
        h("div.bl-seg.bl-stops" + (K > 1 ? ".bl-rows" : ""), { role: "group", "aria-label": o.name, style: "--n:" + n + (K > 1 ? ";--k:" + K : "") }, vs.map(function (x, i) {
          var on = String(x[0]) === String(V.opts[o.id]), nv = !fresh && R.latestV(def, o, x[0]);
          return h("button", tip({ type: "button", tabindex: "-1", class: (on ? "on" : "") + (n > SLIDE_MANY && i % 5 ? " bl-minor" : "") + (nv ? " bl-latest-v" : "") || null,
            style: K > 1 ? "--i:" + i + ";--row:" + i % K : null, "data-bl-opt": o.id, "data-v": x[0], "aria-label": x[1] }, x[1],
            (x[2] || o.name + " the stage draws") + there + (fresh || nv ? latestSay(def) : "")), h("span", x[1]));
        }))),
      h("output.bl-slide-v", { "aria-hidden": "true" }, now));
  }
  /* the Go to on a row another screen draws: that screen on the stage, the row lit there (Undo comes back) */
  R.goTo = function (o, away) {
    var t = say("goTo", "screen", away.name);
    return h("button.bl-go", tip({ type: "button", "data-bl-go": away.id, "data-bl-go-opt": o.id, "aria-label": t }, t, say("goToTip", "screen", away.name)), LAB.svg("arrow-right", 12), h("span", t));
  };
  /* where an option the stage does not draw now is drawn: null while it is drawn here; else, for a block with screens, the
     first other screen whose variant draws it and that lists it (the row stays, dimmed, with its Go to); undefined when none
     does, or it waits on another option's value (when), or it only picks what is shown (noLine) - it is not listed */
  R.awayOf = function (def, V, o) {
    if (o.when && !Object.keys(o.when).every(function (k) { return o.when[k].indexOf(String(V.opts[k])) >= 0; })) return undefined;
    if (R.optShown(o, V, def)) return null;
    if (!def.screens || o.noLine) return undefined;
    var here = _.screenOf(def, V), layout = _.layoutOf(def, V);
    return def.screens.filter(function (s) {
      return s !== here && (!o.only || o.only.indexOf(s.variant || layout.id) >= 0) && !(def.unlisted && def.unlisted("option", o.id, layout.id, s.id));
    })[0];
  };
  /* the block's own options - not the Elements tab's (on), a card's (card) nor a part's (part): shown, those that only pick what
     the stage shows (noLine, the Use case panel's); else those in the lines, in the tab they name (tab "shape", else "look") */
  R.blockOpts = function (def, V, shown, tab) {
    return (def.options || []).filter(function (o) {
      return !o.card && !o.on && !o.part && !o.noLine === !shown && (!tab || (o.tab || "look") === tab) && R.awayOf(def, V, o) !== undefined;
    });
  };
  /* "The block" in a rail tab: a band head, then the options in a wrapping row (a glyph option is as wide as its glyphs, so two
     short ones share a line; one in words takes its own line) */
  R.optBand = function (def, V, rrow, opts, story) {
    return opts.length ? [
      h("div.bl-fg-h.bl-band-h", { "data-bl-rrow": "block-" + rrow }, LAB.svg(def.icon || "square-dashed", 12),
        h("span", tip({}, LAB.str("theBlock"), story), LAB.str("theBlock")), h("span.bl-fg-n", String(opts.length))),
      h("div.bl-opts", { "data-bl-rrow": rrow }, opts.map(function (o) { return R.optRow(def, V, o, R.awayOf(def, V, o)); }))
    ] : null;
  };

  /* ---------- Elements (a tab): the options that say what they change (on: [field or element ids]), one band per element ----------
     A band is the element's icon (its name and story in the hover card) beside the rows that change it, the band taking the
     first id an option names; bands sit under the element's group (a field's own group). Hovering a band lights the element
     on the stage; hovering the element lights its band. */
  R.elementsCard = function (def, V) {
    var bands = [], by = {}, focus = V.view === "focus", variant = _.shown(def, V);
    (def.options || []).forEach(function (o) {
      if (o.card || !o.on || o.part || !R.optShown(o, V, def)) return;
      var g = o.on[0];
      if (!by[g]) { by[g] = { id: g, opts: [] }; bands.push(by[g]); }
      by[g].opts.push(o);
    });
    if (!bands.length) return null;
    var groups = [], gs = {};
    bands.forEach(function (b) {
      var e = find(def.elements || [], b.id) || find(def.fields, b.id) || { id: b.id, label: b.id === MORE ? "“+ " + LAB.str("more") + "” row" : b.id };
      b.e = e;
      var gn = e.group || "";
      if (!gs[gn]) { gs[gn] = { name: gn, bands: [] }; groups.push(gs[gn]); }
      gs[gn].bands.push(b);
    });
    var band = function (b) {
      return h("div.bl-band", { "data-bl-rrow": "el:" + b.id, "data-bl-row": b.id },
        /* in Focus the element's icon goes to its boxes on the stage (a field of the band that is left off is drawn first) */
        h("span.bl-band-i", focus ? tip({ "data-bl-jump": "el:" + b.id, role: "button", tabindex: "0", class: "bl-part-go bl-band-go", "aria-label": LAB.str("jumpTo").replace("{name}", function () { return b.e.label; }) }, b.e.label,
          (b.e.what || b.e.about || "") + "\n" + LAB.str("jumpTip") + (R.fieldGone(def, V, variant, b.id) ? " \u2014 " + LAB.str("jumpDrawFirst") : "") + ".")
          : tip({ role: "img", "aria-label": b.e.label }, b.e.label, b.e.what || b.e.about || ""), LAB.svg(b.e.icon || "square-dashed", 16)),
        h("div.bl-band-b", b.opts.map(function (o) { return R.optRow(def, V, o); })));
    };
    return R.pane("elements", "blocks", LAB.str(bands.length > 1 ? "elementsN" : "elementsOne").replace("{n}", String(bands.length)), groups.map(function (g) {
      return g.name && groups.length > 1 ? h("div.bl-fgroup.bl-egroup", h("div.bl-fg-h", h("span", g.name), h("span.bl-fg-n", String(g.bands.length))), g.bands.map(band)) : g.bands.map(band);
    }));
  };

  /* ---------- Layout: the modes, and what each other mode uses ----------
     The picker is the top bar's last item (R.modePick; the mode glyph is redundant beside its buttons, so its chip draws two
     glyphs). The Layout card is its twin inside the narrow-screen drawer (three glyphs); lab-rail.css shows one of the two. */
  var modeBtn = function (m, V, named, size) {
    return h("button", tip({ type: "button", class: m.id === V.mode ? "on" : "", "aria-pressed": m.id === V.mode ? "true" : "false", "data-bl-set": "mode", "data-v": m.id, "aria-label": m.name + " layout" }, m.name + " layout",
      (m.about ? m.about + " " : "") + "This block keeps its own variant, density and pins for it; icons and looks are shared by every layout."), LAB.glyphMode(m, size), named ? h("span", m.name) : null);
  };
  var otherChip = function (def, V, m, withMode) {
    var ov = V.modes[m.id], ovar = find(def.variants, ov.variant) || def.variants[0], pins = Object.keys(ov.fields || {}).length;
    return h("span.bl-other", tip({ "aria-label": m.name + " uses " + ovar.name + " at " + ov.density }, m.name + " uses",
      ovar.name + " at density " + ov.density + " · " + dn(ov.density) + (pins ? ", " + pins + " pinned" : "") + ". Switch to change it."),
      withMode ? LAB.glyphMode(m, 14) : null, LAB.glyph({ glyph: ovar.glyph, sketch: ovar.sketch, name: ovar.name }, 14), LAB.glyphDensity(ov.density, 14));
  };
  R.modePick = function (def, V) {
    var cfg = LAB.config();
    if (cfg.single || cfg.modes.length < 2) return null;
    return h("div.bl-modepick", { role: "group", "aria-label": LAB.str("layout") },
      h("span.bl-modepick-k", tip({}, LAB.str("layout"), LAB.str("layoutTip")), LAB.str("layout")),
      h("div.bl-seg", cfg.modes.map(function (m) { return modeBtn(m, V, true, 16); })),
      h("span.bl-others", cfg.modes.filter(function (m) { return m.id !== V.mode; }).map(function (m) { return otherChip(def, V, m, false); })));
  };
  R.layoutCard = function (def, V) {
    var cfg = LAB.config();
    if (cfg.single) return null;
    var cur = find(cfg.modes, V.mode) || cfg.modes[0], others = cfg.modes.filter(function (m) { return m.id !== V.mode; });
    return card("layout", "app-window", LAB.str("layout"), cur.name, h("div.bl-kv-row",
      h("div.bl-seg.bl-fill.bl-iconly", { role: "group", "aria-label": LAB.str("layout") }, cfg.modes.map(function (m) { return modeBtn(m, V, false, 20); })),
      h("span.bl-others", others.map(function (m) { return otherChip(def, V, m, true); }))));
  };

  /* ---------- Shape: the variants, and the density dial ---------- */
  /* what a density does to this variant's fields */
  function densityStory(def, V, variant, n) {
    var N = LAB.config().N, c = _.counts(def, variant, n, V);
    return (n >= N ? "Every field has room. " : "Fields of priority " + (n === 1 ? "1" : "1–" + n) + " show, " + (n + 1) + " folds behind “+ " + LAB.str("more") + "”" + (n < N - 1 ? ", the rest hide. " : ". ")) +
      "Here: " + c.show + " show · " + c.fold + " fold · " + c.hide + " hide.";
  }
  /* variant is what the stage draws; the variants listed are the layouts (a screen's own variant is no layout to pick) */
  R.shapeCard = function (def, V, variant) {
    var cfg = LAB.config(), ruled = !!LAB.ruling(def.id), mv = LAB.markedVariant(def.id, V.mode), layout = _.layoutOf(def, V), scr = _.screenOf(def, V);
    var others = cfg.modes.filter(function (m) { return m.id !== V.mode; });
    var isMarked = function (v) { return ruled ? v.id === mv : !!v.rec; };
    return R.pane("shape", "shapes", layout.name + " · " + V.density, [
      scr && scr.variant ? h("p.bl-dim.bl-shape-note", { "data-bl-rrow": "screen-note" }, LAB.str("screenNote").replace("{screen}", function () { return scr.name; }).replace("{name}", function () { return variant.name; })) : null,
      h("div.bl-vars.bl-vars-i", { "data-bl-rrow": "variant" }, _.layoutsOf(def).map(function (v) {
        var users = others.filter(function (m) { return V.modes[m.id].variant === v.id; }), isOther = users.length > 0 && v.id !== layout.id, star = isMarked(v);
        return h("button.bl-var", tip({ type: "button", class: (v.id === layout.id ? "on" : "") + (isOther ? " bl-var-other" : "") + (R.isLatest(def, v) ? " bl-latest-v" : ""), "data-bl-set": "variant", "data-v": v.id,
          "aria-label": v.name + (star ? ", " + (ruled ? "ruled" : "recommended") : "") + (isOther ? ", " + users.map(function (m) { return m.name; }).join(" and ") + "'s pick" : "") },
          v.name + (star ? " ★ " + (ruled ? "ruled" : "recommended") : ""), (v.summary || "") + users.map(function (m) { return "\n" + m.name + " uses it at " + V.modes[m.id].density + "."; }).join("") + (R.isLatest(def, v) ? latestSay(def) : "")),
          LAB.glyph({ glyph: v.glyph, sketch: v.sketch, name: v.name }, 24), starred(star));
      })),
      h("div.bl-kv-row", { "data-bl-rrow": "density" }, rowIcon("rows-3", "Density", "How much of the block shows. Each field has a priority: it shows up to the density, folds one above it and hides past that, unless you pin it below."),
        h("div.bl-seg.bl-fill.bl-ticks", { role: "group", "aria-label": "Density" }, LAB.densities().map(function (n) {
          return h("button", tip({ type: "button", class: n === V.density ? "on" : "", "data-bl-set": "density", "data-v": n, "aria-label": n + " · " + dn(n) }, n + " · " + dn(n), densityStory(def, V, variant, n)),
            LAB.glyphDensity(n), h("span", String(n)));
        }))),
      R.optBand(def, V, "opts-shape", R.blockOpts(def, V, false, "shape"), say("theBlockShape", "name", def.title.toLowerCase()))
    ]);
  };

  /* ---------- Order: the variant's parts as chips in their regions ---------- */
  /* A chip is dragged to its place in a region, between two regions or onto the last row (a region of its own), or moved with
     the arrow keys (past the last part, down starts a region). What the variant passes is read off a dry drawing of it; a
     variant that lays itself out (a one-line strip) keeps its own order */
  R.orderRs = [];
  R.orderCard = function (def, V, variant) {
    if (!(def.order || []).length || (def.orderOnly && def.orderOnly.indexOf(variant.id) < 0)) return null;
    var x = R.data(def, V.state), ctx = _.makeCtx(def, variant, V.density, V, null, x && !x.__error ? x : null);
    if (x && !x.__error) { try { variant.render(x, ctx); } catch (e) { /* drawn without its parts: the card says so */ } }
    var list = ctx.deps.order;
    R.orderRs = [];
    if (!list) return R.pane("order", "layers", LAB.str("orderOwn"), h("p.bl-dim", LAB.str("orderOwnNote").replace("{name}", function () { return variant.name; })));
    var ids = list.map(function (p) { return p.id; }), drawn = {}, meta = function (id) { return find(def.order, id) || { id: id, label: id }; };
    list.forEach(function (p) { drawn[p.id] = p.drawn; });
    var now = _.orderNow(def, V), rs = R.orderRs = now ? _.regionsFor(def, now, ids) : [ids];
    var gap = function (i) { return h("div.bl-ogap", { "data-bl-gap": String(i), "aria-hidden": "true" }); };
    var chip = function (id, ri, k, r) {
      var m = meta(id);
      return h("button.bl-item", tip({ type: "button", draggable: "true", "data-bl-item": id, "data-bl-row": m.field || null, class: drawn[id] ? null : "bl-item-off",
        "aria-label": m.label + " — " + (now ? "region " + (ri + 1) + ", " : "") + (k + 1) + " of " + r.length + ". Arrow keys move it" },
        m.label, (m.what ? m.what + "\n" : "") + (drawn[id] ? "" : "Not drawn right now (the density or a pin); it keeps its place.\n") +
        "Drag it to its place, or move it with the up and down arrows. Down past the last part starts a region of its own."),
        LAB.svg("grip-vertical", 12), m.icon ? LAB.svg(m.icon, 13) : null, h("span.bl-item-l", m.label));
    };
    var look = (def.options || []).filter(function (o) { return o.card === "order" && R.optShown(o, V, def); });
    var recNow = !!def.orderRec && !V.order;
    return R.pane("order", "layers", now ? rs.length + " region" + (rs.length > 1 ? "s" : "") + (recNow ? " · recommended" : "") : variant.name + "'s own", [
      h("div.bl-order", { "data-bl-order": "" }, rs.map(function (r, ri) {
        return [gap(ri), h("div.bl-region", { "data-bl-region": String(ri) },
          h("span.bl-region-n", now ? "Region " + (ri + 1) : "One list — " + variant.name + "'s own order"), r.map(function (id, k) { return chip(id, ri, k, r); }))];
      }), gap(rs.length), h("div.bl-region.bl-region-new", { "data-bl-region": "new" }, LAB.svg("plus", 12), h("span", "Drop here for a new region"))),
      now ? look.map(function (o) { return R.optRow(def, V, o); }) : null,
      h("div.bl-row",
        def.orderRec && V.order ? h("button.bl-btn", tip({ type: "button", "data-bl-act": "order-rec" }, "Recommended groups", def.orderRecWhy || "The block's recommended regions."), "Recommended groups") : null,
        def.orderSuggest && _.orderNorm(def, def.orderSuggest) !== V.order ? h("button.bl-btn", tip({ type: "button", "data-bl-act": "order-groups" }, "Suggested groups", def.orderSuggestWhy || "A starting arrangement in regions."), "Suggested groups") : null,
        now ? h("button.bl-btn", tip({ type: "button", "data-bl-act": "order-reset" }, "One list", "Each variant's own order, no regions."), "One list") : null)
    ]);
  };

  /* ---------- Look: the icon set, the skin, and the looks of each part ---------- */
  /* the options a part carries (option.part), in rows under its looks while a variant that draws them is drawn */
  R.partOpts = function (def, V, p, variant) {
    var os = (def.options || []).filter(function (o) { return o.part === p.id && (!o.only || o.only.indexOf(variant.id) >= 0) && !_.unlisted(def, "option", o.id, V) && R.optShown(o, V); });
    return os.length ? h("div.bl-opts.bl-popts", { "data-bl-popts": p.id }, os.map(function (o) { return R.optRow(def, V, o); })) : null;
  };
  /* a part's row in the Look tab: its name, its looks and its options, for the variant that draws it there */
  R.partRow = function (def, V, p, variant) {
    var cfg = LAB.config(), ruled = !!LAB.ruling(def.id), focus = V.view === "focus";
    var used = !p.only || p.only.indexOf(variant.id) >= 0, cur = _.styleOf(def, variant, V, p.id), base = _.baseStyle(variant, p), mk = ruled ? LAB.markedLook(def.id, p.id, V.mode) : null;
    /* a part whose every look has its drawing is one line of glyphs; until then its looks keep their words */
    var drawnAll = p.styles.every(function (s) { return !!(s.glyph || s.sketch); });
    /* a part whose field this layout hides (the density, or a pin) changes nothing on the stage: its row says so and offers
       to show the field. The "+ more" row is no field a part reads, so it is never offered */
    var pf = used && p.field && p.field !== MORE ? find(def.fields, p.field) : null;
    var hid = !!pf && (!pf.only || pf.only.indexOf(variant.id) >= 0) && _.fieldState(def, variant, V.density, V, pf.id) === "hide";
    var pNew = R.isLatest(def, p);
    return h("div.bl-part", { "data-bl-row": p.field || null, "data-bl-prow": p.id, class: (used ? "" : "bl-unused") + (drawnAll ? " bl-part-i" : "") + (hid ? " bl-part-hid" : "") + (pNew ? " bl-latest" : "") },
      /* in Focus a part's name goes to it on the stage (drawn there first when this layout leaves it out; Go back undoes that) */
      h("span.bl-part-l", tip(focus ? { "data-bl-jump": p.id, role: "button", tabindex: "0", class: "bl-part-go" } : {}, p.name, (p.what || "") + (used ? "" : "\n" + variant.name + " draws its own; these looks apply to " +
        def.variants.filter(function (x) { return !p.only || p.only.indexOf(x.id) >= 0; }).map(function (x) { return x.name; }).join(", ") + ".") +
        (focus ? "\n" + LAB.str("jumpTip") + (used && !R.fieldGone(def, V, variant, p.field) ? "" : " — " + LAB.str("jumpDrawFirst")) + "." : "") + (pNew ? latestSay(def) : "")), p.name, focus ? LAB.svg("locate", 11) : null),
      hid ? h("button.bl-hid", tip({ type: "button", "data-bl-act": "field-show", "data-f": pf.id, "aria-label": LAB.str(cfg.single ? "showField" : "showFieldIn").replace("{field}", function () { return shortLabel(pf.label); }) }, LAB.str("hiddenTitle"),
        LAB.str("hiddenWhy").replace("{why}", V.fields[pf.id] === "hide" ? LAB.str("hiddenPinned") : LAB.str("hiddenPast")).replace("{in}", function () { return cfg.single ? "" : LAB.str("hiddenIn").replace("{mode}", function () { return (find(cfg.modes, V.mode) || cfg.modes[0]).name; }); })),
        LAB.svg("eye-off", 12), h("span", LAB.str("hiddenShow"))) : null,
      h(drawnAll ? "div.bl-seg.bl-iseg.bl-lseg" : "div.bl-seg.bl-seg-wrap", { role: "group", "aria-label": p.name }, p.styles.map(function (s) {
        var star = ruled ? s.id === mk : !!s.rec, mark = star ? starred(true) : s.id === base ? h("span.bl-base", { "aria-hidden": "true" }, "•") : null, nv = !pNew && R.isLatest(def, s);
        return h("button", tip({ type: "button", class: (s.id === cur ? "on" : "") + (nv ? " bl-latest-v" : ""), "data-bl-part": p.id, "data-v": s.id,
          "aria-label": s.name + (star ? ", " + (ruled ? "ruled" : "recommended") : s.id === base ? ", this variant's own look" : "") },
          s.name + (star ? " ★" : ""), (s.summary || "") + (s.id === base && !star ? "\nThis variant's own look." : "") + (nv || pNew ? latestSay(def) : "")),
          drawnAll ? LAB.glyph({ glyph: s.glyph, sketch: s.sketch, name: s.name }, 18) : s.name, mark);
      })), R.partOpts(def, V, p, variant));
  };
  /* the Look tab in the sections a block declares (def.lookGroups). Every section is listed whatever the screen on show, each
     read on its own screen (group.screen): what it draws for the layout picked, greyed what that layout does not; the one on
     show is marked (group.on lists more screens), and Show puts another's screen on the stage; a sub-section with no screen of
     its own is read on its parent's. A part two sections draw has its looks in the first that draws it, and the others name
     it a click away; one no section draws is greyed in the first that lists it. A section with nothing to list is left out */
  R.lookGroups = function (def, V) {
    var scr = _.screenOf(def, V), home = {}, first = {};
    var read = function (g, up) {
      var gv = { variant: V.variant, screen: g.screen || up || (scr && scr.id) }, variant = _.shown(def, gv);
      return { variant: variant, ps: (g.parts || []).map(function (id) { return find(def.parts, id); }).filter(function (p) { return p && _.partListed(def, gv, p); }) };
    };
    var used = function (p, variant) { return !p.only || p.only.indexOf(variant.id) >= 0; };
    var each = function (gs, trail, up) {
      gs.forEach(function (g) {
        var at = { g: g.id, at: trail.concat(g.name || g.id).join(" › ") }, r = read(g, up);
        r.ps.forEach(function (p) { if (!first[p.id]) first[p.id] = at; if (!home[p.id] && used(p, r.variant)) home[p.id] = at; });
        each(g.kids || [], trail.concat(g.name || g.id), g.screen || up);
      });
    };
    each(def.lookGroups, [], null);
    var named = function (also) {
      var ats = [];
      also.forEach(function (x) { if (ats.indexOf(x.at) < 0) ats.push(x.at); });
      return ats.map(function (a) {
        var say = function (k) { return LAB.str(k).replace("{at}", function () { return a; }); };
        return h("div.bl-lg-also", h("span.bl-lg-ak", say("lookAlso")), also.filter(function (x) { return x.at === a; }).map(function (x) {
          return h("button.bl-lg-ref", tip({ type: "button", "data-bl-goto": x.p.id, "aria-label": x.p.name + ", " + say("lookAlso").replace(/:$/, "") }, x.p.name, (x.p.what ? x.p.what + "\n" : "") + say("lookAlsoTip")), x.p.name);
        }));
      });
    };
    var draw = function (g, trail, sub, up) {
      var r = read(g, up), rows = [], also = [];
      r.ps.forEach(function (p) {
        var at = home[p.id] || first[p.id];
        if (at.g === g.id) rows.push(R.partRow(def, V, p, r.variant));
        else if (used(p, r.variant)) also.push({ p: p, at: at.at });
      });
      var kids = (g.kids || []).map(function (k) { return draw(k, trail.concat(g.name || g.id), true, g.screen || up); }).filter(Boolean);
      if (!rows.length && !also.length && !kids.length) return null;
      var gs = g.screen ? find(def.screens || [], g.screen) : null, on = !!scr && (g.on || [g.screen || up]).indexOf(scr.id) >= 0, name = g.name || g.id;
      var sayScr = function (k) { return LAB.str(k).replace("{screen}", function () { return gs.name; }); };
      return h("div.bl-lg", { class: (sub ? "bl-lg-sub" : "bl-lg-top") + (on ? " bl-lg-on" : ""), "data-bl-lgroup": g.id },
        h("div.bl-lg-h", g.icon ? LAB.svg(g.icon, sub ? 12 : 13) : null,
          h("span.bl-lg-t", tip({}, name, (g.what || "") + (gs ? (g.what ? "\n" : "") + sayScr("drawnOn") : "")), name),
          on ? (sub ? null : h("span.bl-lg-now", tip({}, LAB.str("lookOnShow"), LAB.str("lookOnShowTip")), LAB.svg("eye", 11), h("span", LAB.str("lookOnShow"))))
            : gs ? h("button.bl-lg-show", tip({ type: "button", "data-bl-show": gs.id, "aria-label": LAB.str("lookShowName").replace("{name}", function () { return name; }) }, LAB.str("lookShowName").replace("{name}", function () { return name; }), sayScr("lookShowTip")),
              LAB.svg("eye", 11), h("span", LAB.str("lookShow"))) : null),
        named(also), rows, kids);
    };
    return def.lookGroups.map(function (g) { return draw(g, [], false, null); });
  };
  R.lookCard = function (def, V, variant) {
    var cfg = LAB.config(), sets = LAB.iconSetsFor(def), skin = find(cfg.skins, V.skin) || cfg.skins[0], set = find(sets, V.icons) || sets[0];
    var ruled = !!LAB.ruling(def.id), parts = def.parts || [], scr = _.screenOf(def, V);
    /* a control with one choice does nothing, so it is not drawn: the Look card shows an icon set or a skin only where there is a pick */
    var pickSet = sets.length > 1, pickSkin = cfg.skins.length > 1, opts = R.blockOpts(def, V, false, "look");
    if (!pickSet && !pickSkin && !parts.length && !opts.length) return null;
    return R.pane("look", "palette", [pickSet ? set.name : null, pickSkin ? skin.name : null].filter(Boolean).join(" · "), [
      !pickSet ? null : h("div.bl-kv-row", { "data-bl-rrow": "icons" }, rowIcon("image", "Icons", "The icon set every block draws."),
        h("div.bl-seg.bl-fill", { role: "group", "aria-label": "Icons" }, sets.map(function (s) {
          return h("button", tip({ type: "button", class: s.id === V.icons ? "on" : "", "data-bl-set": "icons", "data-v": s.id, "aria-label": s.name }, s.name, s.about), LAB.glyphIcons(s, 18));
        }))),
      !pickSkin ? null : h("div.bl-kv-row", { "data-bl-rrow": "skin" }, rowIcon("paintbrush", "Skin", "The format every block page draws in."),
        h("div.bl-seg.bl-fill", { role: "group", "aria-label": "Skin" }, cfg.skins.map(function (s) {
          return h("button", tip({ type: "button", class: s.id === V.skin ? "on" : "", "data-bl-set": "skin", "data-v": s.id, "aria-label": s.name + " skin" }, s.name, (s.about ? s.about + ". " : "") + "Every block page takes it."), LAB.glyphSkin(s, 18));
        }))),
      R.optBand(def, V, "opts", opts, say("theBlockLook", "name", def.title.toLowerCase())),
      parts.length ? [
        h("div.bl-sub-row.bl-rule-row", h("span.bl-rule", tip({}, "Components" + (scr && !def.lookGroups ? " · " + scr.name : ""), "The parts the block is built from, each in a few looks. Every variant that draws a part uses the look picked here. ★ is the " + (ruled ? "ruled" : "recommended") +
          " look; a dot marks the one this variant draws by default." + (def.lookGroups ? "\nThey are in the block's sections, every section listed whatever the screen on show: the one on show is marked, and Show puts another's on the stage. A part two sections draw has its looks in one, and the other names it." :
            scr ? "\nThese are the parts of the screen on show (" + scr.name + "); the other screens' parts are listed on theirs, and your lines keep every screen's looks." : ""))),
          V.view === "parts" ? null : h("button.bl-link", tip({ type: "button", "data-bl-set": "view", "data-v": "parts", "aria-label": "Every look side by side" }, "Every look side by side", "Draws each part in all its looks on the stage."), LAB.svg("layout-grid", 14))),
        def.lookGroups ? R.lookGroups(def, V) : parts.filter(function (p) { return _.partListed(def, V, p); }).map(function (p) { return R.partRow(def, V, p, variant); })
      ] : null
    ]);
  };

  /* ---------- Fields: a band per group, a row per field, A S F H to pin it ---------- */
  /* the "+ more" row: Auto or Hide - Show and Fold have nothing to mean for it */
  function moreRow(V, c) {
    var pin = V.fields[MORE], st = pin || (c.fold ? "show" : "hide"), word = "“+ " + LAB.str("more") + "” row";
    return h("div.bl-fgroup.bl-fg-more", h("div.bl-fg-h", h("span", "Folded fields")),
      h("div.bl-field", { "data-bl-row": MORE, "data-bl-state": st, class: st !== "show" ? "bl-off" : null },
        h("span.bl-fl", tip({}, word, "Where a folded field goes: a “+N " + LAB.str("more") + "” row at the foot of the block, that opens to show them." +
          "\nHide it and folded fields are drawn nowhere on the block; only the Fields tab lists them. On the block, Fold then works as Hide." + (c.fold ? "" : "\nNothing folds here right now, so there is no row to draw.")), word),
        h("div.bl-seg.bl-mini", { role: "group", "aria-label": word + ", " + (pin ? "pinned to hide" : "auto") }, ["auto", "show", "fold", "hide"].map(function (s) {
          var can = s === "auto" || s === "hide";
          return h("button", can ? tip({ type: "button", class: (pin || "auto") === s ? "on" : "", "data-bl-field": MORE, "data-v": s, "aria-label": word + ": " + s },
            s === "auto" ? "Auto" : "Hide", s === "auto" ? "Drawn when a field folds." : "Never drawn. Folded fields then show only in the Fields tab.")
            : { type: "button", disabled: "", "aria-hidden": "true", tabindex: "-1" }, s === "auto" ? "A" : SL[s]);
        }))));
  }
  /* ---------- a field's type: its size (a number in a unit) and its face, set here or by a look's option ----------
     The two buttons say what is set; on Auto they show, dimmed, what the stage draws (R.typeFill reads it once the stage is
     drawn). Either opens the field's editor under its row, one at a time: the faces as glyphs, the units, a slider. The unit a
     field is edited in is kept per field for this visit (R.tyUnit); only a size set reaches the line, in its own unit */
  R.tyOpen = R.tyOpen || null;
  R.tyUnit = R.tyUnit || {};
  var fmtN = function (n) { return String(+(+n).toFixed(5)); };
  /* the row's button is narrow: two decimals there (0.6875 reads 0.69), the exact value in its hover and in the editor */
  var fmtS = function (n) { return String(+(+n).toFixed(2)); };
  /* what the buttons and the editor set: a type key (_.typeKey: a field, or a column of a field, "cost.label", 0.8.2), or a list
     ("@<group>", def.lists). A list's members are its fields, or with columns each field's columns; its band sets the members
     ticked in it (R.tyTick, this visit only, never in a line), in the order they were ticked: the first is the default the band
     shows, and a member ticked after it takes the size and face the default has set (it follows the band) */
  R.tyTick = R.tyTick || {};
  var colOf = function (k) { return k.slice(k.lastIndexOf(".") + 1); };
  function members(def, g) {
    var cs = (def.listCols || {})[g] || [];
    return def.fields.filter(function (f) { return f.group === g; }).reduce(function (a, f) { return a.concat(cs.length ? cs.map(function (c) { return f.id + "." + c.id; }) : [f.id]); }, []);
  }
  /* at first a list ticks the first column of every row (its labels, say), or every field when it has no columns */
  function ticks(def, g) {
    var id = def.id + "|" + g, all = members(def, g), cs = (def.listCols || {})[g] || [];
    if (!R.tyTick[id]) R.tyTick[id] = cs.length ? all.filter(function (k) { return colOf(k) === cs[0].id; }) : all.slice();
    return (R.tyTick[id] = R.tyTick[id].filter(function (k) { return all.indexOf(k) >= 0; }));
  }
  R.tyMembers = members; R.tyTicks = ticks;
  R.tySetTicks = function (def, g, list) { R.tyTick[def.id + "|" + g] = list.slice(); };
  function keyLabel(def, key) {
    var tk = _.typeKey(def, key), f = tk.fid ? find(def.fields, tk.fid) : null, c = f && tk.col ? find(_.colsOf(def, tk.fid), tk.col) : null;
    return f ? f.label + (c ? " · " + c.name : "") : String(key);
  }
  R.tyLabel = keyLabel;
  function tyTarget(def, key) {
    key = String(key);
    if (key.charAt(0) === "@") {
      var g = key.slice(1);
      if ((def.lists || []).indexOf(g) < 0) return null;
      var on = ticks(def, g);
      return { key: key, label: g, list: true, group: g, keys: on.slice(0, 1), apply: on, all: members(def, g) };
    }
    return _.typeKey(def, key).why ? null : { key: key, label: keyLabel(def, key), keys: [key], apply: [key] };
  }
  R.tyTarget = tyTarget;
  var edId = function (key) { return "bl-tyed-" + String(key).replace(/[^A-Za-z0-9_-]/g, "_"); };
  var tyOf = function (V, k) { return (V.type || {})[k] || {}; };
  function typeBtns(def, V, tg) {
    var k0 = tg.keys[0], open = R.tyOpen === tg.key, ex = { "aria-expanded": open ? "true" : "false", "aria-controls": edId(tg.key) };
    if (!k0) {
      var no = "Nothing ticked in " + tg.label + ": tick the rows (or a column) the band should set. Click to open it.";
      return h("span.bl-ty",
        h("button.bl-ty-size", tip(Object.assign({ type: "button", class: "bl-ty-auto bl-ty-none", "data-bl-tyopen": tg.key, "data-v": "size", "aria-label": tg.label + ": size, nothing ticked" }, ex), "Size", no), h("b", "·"), h("small", "none")),
        h("button.bl-ty-font", tip(Object.assign({ type: "button", class: "bl-ty-auto bl-ty-none", "data-bl-tyopen": tg.key, "data-v": "font", "aria-label": tg.label + ": face, nothing ticked" }, ex), "Face", no), h("span.bl-ty-aa", "Aa")));
    }
    var t = tyOf(V, k0), z = t.size ? _.sizeOf(t.size) : null, fo = t.font ? find(LAB.config().fonts, t.font) : null;
    /* the ticked that do not carry what the default carries: the band still shows the default, its edge dotted */
    var differ = function (part) { return tg.apply.filter(function (k) { var x = tyOf(V, k)[part] || "", y = t[part] || ""; return k !== k0 && !(x === y || (part === "size" && x && y && _.sameSize(x, y))); }).length; };
    var ds = tg.list ? differ("size") : 0, df = tg.list ? differ("font") : 0;
    var who = tg.list ? tg.label + ": the " + tg.apply.length + " ticked, shown by the first, " + keyLabel(def, k0) : tg.label;
    var cls = function (on, d) { return (on ? "on" : "bl-ty-auto") + (d ? " bl-ty-mixed" : ""); };
    var dsay = function (d) { return d ? " " + d + " of the ticked " + (d === 1 ? "differs" : "differ") + " from it; a change here sets them all." : ""; };
    return h("span.bl-ty",
      h("button.bl-ty-size", tip(Object.assign({ type: "button", class: cls(z, ds), "data-bl-tyopen": tg.key, "data-v": "size", "data-ty": "size", "data-ty-field": k0, "aria-label": tg.label + ": size" + (z ? " " + t.size : ", auto") }, ex),
        "Size", (z ? who + ": " + t.size + ", set in this tab." : who + ": auto, the size the look draws. Click to set one.") + dsay(ds)),
        z ? [h("b", fmtS(z.n)), h("small", z.unit)] : [h("b", "·"), h("small", R.tyUnit[tg.key] || "rem")]),
      h("button.bl-ty-font", tip(Object.assign({ type: "button", class: cls(fo, df), "data-bl-tyopen": tg.key, "data-v": "font", "data-ty": "font", "data-ty-field": k0, "aria-label": tg.label + ": face" + (fo ? " " + fo.name : ", auto") }, ex),
        "Face", (fo ? who + ": " + fo.name + "." : who + ": auto, the face the look draws. Click to set one.") + dsay(df)),
        h("span.bl-ty-aa", fo ? { "data-ty-stack": fo.stack } : {}, "Aa")));
  }
  /* a member's tick in its row: ✓ when the band sets it, the first ticked ringed (the default the band shows) */
  function tickBox(def, g, key, label) {
    var on = ticks(def, g), i = on.indexOf(key), first = i === 0;
    return h("button.bl-tk", tip({ type: "button", class: (i >= 0 ? "on" : "") + (first ? " bl-tk-1" : ""), "data-bl-tytick": "@" + g, "data-v": "key:" + key, "aria-pressed": i >= 0 ? "true" : "false", "aria-label": label + (first ? ": ticked, the default" : i >= 0 ? ": ticked" : ": not ticked") },
      i < 0 ? "Not ticked" : first ? "Ticked · the default" : "Ticked",
      i < 0 ? "Tick to have the " + g + " band set this one too: it takes the size and face the band has set." : first ? "The " + g + " band shows this one, and the others ticked follow it. Untick to leave the band; the next ticked becomes the default." : "The " + g + " band sets this one too. Untick to keep it as it is."), i >= 0 ? "✓" : "");
  }
  /* the band's editor opens on which members it sets: each column across every row, All, None */
  function tickBar(def, V, tg) {
    var cs = (def.listCols || {})[tg.group] || [], on = tg.apply, all = tg.all;
    var state = function (ks) { var n = ks.filter(function (k) { return on.indexOf(k) >= 0; }).length; return n && n === ks.length ? "on" : n ? "bl-tk-some" : ""; };
    return [h("div.bl-tyed-r.bl-ty-ticks", h("span.bl-tyed-k", "Sets"),
      h("div.bl-seg", { role: "group", "aria-label": tg.label + ": what the band sets" },
        cs.map(function (c) {
          var ks = all.filter(function (k) { return colOf(k) === c.id; });
          return h("button", tip({ type: "button", class: state(ks), "data-bl-tytick": tg.key, "data-v": "col:" + c.id, "aria-label": c.name + " of every row" }, c.name, (c.about ? c.about + "\n" : "") + "Tick or untick the " + c.name.toLowerCase() + " of every row of " + tg.label + "."), c.name);
        }),
        h("button", tip({ type: "button", class: state(all), "data-bl-tytick": tg.key, "data-v": "all", "aria-label": "Tick all" }, "All", "Tick every " + (cs.length ? "column of every row" : "row") + "."), "All"),
        h("button", tip({ type: "button", class: on.length ? "" : "on", "data-bl-tytick": tg.key, "data-v": "none", "aria-label": "Untick all" }, "None", "Untick everything: the band then sets nothing."), "None"))),
      h("p.bl-dim.bl-ty-by", on.length ? on.length + " ticked. The band shows the first, " + keyLabel(def, on[0]) + ", and sets them all; one ticked after takes what the band has set." : "Nothing ticked: tick " + (cs.length ? "a column here or " : "") + "rows below.")];
  }
  R.typeEditor = function (def, V, tg) {
    var k0 = tg.keys[0], t = k0 ? tyOf(V, k0) : {}, z = t.size ? _.sizeOf(t.size) : null, unit = z ? z.unit : R.tyUnit[tg.key] || "rem", U = _.UNITS[unit];
    var by = (def.options || []).filter(function (o) { return o.type && tg.apply.some(function (k) { return o.type[k]; }); }).map(function (o) { return o.name; });
    return h("div.bl-tyed", { id: edId(tg.key), "data-bl-tyed": tg.key, class: tg.list ? "bl-tyed-list" : null },
      tg.list ? tickBar(def, V, tg) : null,
      k0 ? [
        h("div.bl-tyed-r", h("span.bl-tyed-k", "Face"),
          h("div.bl-seg.bl-ty-fonts", { role: "group", "aria-label": tg.label + ": face" },
            h("button", tip({ type: "button", class: t.font ? "" : "on", "data-bl-tyfont": tg.key, "data-v": "", "aria-label": "Auto" }, "Auto", "The face the look draws."), "Auto"),
            LAB.config().fonts.map(function (fo) {
              return h("button", tip({ type: "button", class: t.font === fo.id ? "on" : "", "data-bl-tyfont": tg.key, "data-v": fo.id, "aria-label": fo.name }, fo.name, fo.about || ""), h("span.bl-ty-aa", { "data-ty-stack": fo.stack }, "Aa"));
            }))),
        h("div.bl-tyed-r", h("span.bl-tyed-k", "Unit"),
          h("div.bl-seg.bl-ty-units", { role: "group", "aria-label": tg.label + ": unit" }, _.UNIT_IDS.map(function (u) {
            return h("button", tip({ type: "button", class: u === unit ? "on" : "", "data-bl-tyunit": tg.key, "data-v": u, "aria-label": u }, u, _.UNITS[u].about.charAt(0).toUpperCase() + _.UNITS[u].about.slice(1) + "."), u);
          }))),
        h("div.bl-tyed-r.bl-ty-slide", h("span.bl-tyed-k", "Size"),
          h("input", { type: "range", min: String(U.min), max: String(U.max), step: String(U.step), value: z ? String(z.n) : String(U.min), "data-bl-tyrange": tg.key, "data-ty-field": k0, "data-unit": unit, "data-auto": z ? null : "1",
            "aria-label": tg.label + ": size in " + unit, "aria-valuetext": z ? t.size : "auto" }),
          h("output.bl-ty-v", z ? fmtN(z.n) + unit : "auto"),
          h("button.bl-btn.bl-ty-reset", tip({ type: "button", class: z ? "" : "on", "data-bl-tysize": tg.key, "data-v": "", "aria-label": tg.label + ": size auto" }, "Auto", tg.list ? "The ticked back to the size the look draws." : "Back to the size the look draws."), "Auto"))
      ] : null,
      by.length ? h("p.bl-dim.bl-ty-by", "Also set by " + by.join(", ") + " (Look): a value there sets it here, and a size here that matches a value picks it.") : null);
  };
  /* once the stage is drawn: what Auto stands for (the size and face the stage draws), and each glyph in its face. A face given
     as var(--…) is read on the stage, where the skin sets it. A column's node is the field's own tag or the first inside it
     marked data-bl-tc="<column>" */
  var inField = function (n, col) { return !n ? null : !col ? n : n.matches('[data-bl-tc="' + col + '"]') ? n : n.querySelector('[data-bl-tc="' + col + '"]'); };
  function liveNode(key) {
    var s = LAB._st, V = s && s.V, tk = s && s.def ? _.typeKey(s.def, key) : { fid: key }, fid = tk.fid || key, sel = '[data-bl-f="' + String(fid).replace(/"/g, '\\"') + '"]';
    var pick = V ? inField(document.querySelector('#bl-stage [data-bl-cell="' + V.variant + '"][data-d="' + V.density + '"] ' + sel), tk.col) : null;
    if (pick) return pick;
    var all = document.querySelectorAll("#bl-stage " + sel);
    for (var i = 0; i < all.length; i++) if (!all[i].closest(".bl-today-frame")) { var n = inField(all[i], tk.col); if (n) return n; }
    return null;
  }
  /* every node a key draws on the stage but the Today frame's (the slider shows its size on all of them while it moves) */
  R.typeNodes = function (key) {
    var s = LAB._st, tk = s && s.def ? _.typeKey(s.def, key) : { fid: key }, fid = tk.fid || key;
    return Array.prototype.slice.call(document.querySelectorAll('#bl-stage [data-bl-f="' + String(fid).replace(/"/g, '\\"') + '"]'))
      .filter(function (n) { return !n.closest(".bl-today-frame"); }).map(function (n) { return inField(n, tk.col); }).filter(Boolean);
  };
  R.typeLive = liveNode;
  function stackOn(stack) {
    if (!/var\(/.test(stack)) return stack;
    var bv = document.querySelector("#bl-stage .bv");
    if (!bv) return "";
    var p = document.createElement("span");
    p.style.fontFamily = stack; bv.appendChild(p);
    var got = getComputedStyle(p).fontFamily; p.remove();
    return got;
  }
  var f2 = function (n) { return fmtN(n); };
  R.typeFill = function () {
    var r = document.getElementById("bl-rail");
    if (!r || typeof getComputedStyle === "undefined") return;
    r.querySelectorAll("[data-ty-stack]").forEach(function (g) { g.style.fontFamily = stackOn(g.getAttribute("data-ty-stack")); });
    /* a list's button stands for its rows: one number when the look draws them alike, else the smallest to the largest in its hover */
    r.querySelectorAll(".bl-ty-auto[data-ty-field]").forEach(function (b) {
      var ns = b.getAttribute("data-ty-field").split(" ").map(liveNode).filter(Boolean);
      if (!ns.length) { b.classList.add("bl-ty-none"); return; }
      var cs = getComputedStyle(ns[0]), unit = R.tyUnit[b.getAttribute("data-bl-tyopen")] || "rem";
      if (b.getAttribute("data-ty") === "size") {
        var px = ns.map(function (n) { return parseFloat(getComputedStyle(n).fontSize); }), lo = Math.min.apply(null, px), hi = Math.max.apply(null, px);
        var v = _.sizeOf(_.sizeIn(lo, unit)), w = _.sizeOf(_.sizeIn(hi, unit));
        b.querySelector("b").textContent = hi - lo < 0.25 ? fmtS(v.n) : "≈";
        b.setAttribute("data-tip", "Size · auto");
        /* a list's band stands for its default, the first ticked */
        var key = b.getAttribute("data-bl-tyopen") || "", s0 = LAB._st, who = key.charAt(0) === "@" && s0 && s0.def ? key.slice(1) + ": the default, " + keyLabel(s0.def, b.getAttribute("data-ty-field").split(" ")[0]) + ". " : "";
        b.setAttribute("data-tip-b", who + (hi - lo < 0.25 ? "The look draws " + f2(v.n) + v.unit + " (" + cs.fontSize + ") here. Click to set one." : "The look draws these from " + f2(v.n) + " to " + f2(w.n) + w.unit + " here. Click to set one size."));
      }
      else b.querySelector(".bl-ty-aa").style.fontFamily = cs.fontFamily;
    });
    r.querySelectorAll('input[data-bl-tyrange][data-auto]').forEach(function (inp) {
      var n = liveNode((inp.getAttribute("data-ty-field") || inp.getAttribute("data-bl-tyrange")).split(" ")[0]), v = n ? _.sizeOf(_.sizeIn(parseFloat(getComputedStyle(n).fontSize), inp.getAttribute("data-unit"))) : null;
      if (v) { inp.value = String(v.n); var o = inp.parentNode.querySelector(".bl-ty-v"); if (o && o.textContent === "auto") o.textContent = "auto · " + fmtN(v.n) + v.unit; }
    });
  };
  /* an option whose value the Fields tab has set apart: the fields it names now carry a size or face it gives (R.optRow dims it) */
  R.optOver = function (def, V, o) {
    if (!o.type) return [];
    return Object.keys(o.type).filter(function (fid) {
      var t = (V.type || {})[fid], per = o.type[fid];
      if (!t) return false;
      return Object.keys(per).some(function (vid) { var d = _.typeRead(per[vid]).t || {}; return (d.size && t.size) || (d.font && t.font); });
    }).map(function (k) { return keyLabel(def, k); });
  };
  R.fieldsCard = function (def, V, variant) {
    var c = _.counts(def, variant, V.density, V), groups = [], dName = dn(V.density);
    def.fields.forEach(function (f) { if (groups.indexOf(f.group) < 0) groups.push(f.group); });
    /* the fields the variant drawn draws, but those the block leaves out of the rail on this screen (def.unlisted) */
    var drawn = function (f) { return (!f.only || f.only.indexOf(variant.id) >= 0) && !_.unlisted(def, "field", f.id, V); };
    return R.pane("fields", "list-checks", h("span.bl-cnts",
      h("span.bl-cnt.bl-s-show", tip({ "aria-label": c.show + " show" }, c.show + " show", "Drawn in full at " + dName + "."), c.show),
      h("span.bl-cnt.bl-s-fold", tip({ "aria-label": c.fold + " fold" }, c.fold + " fold", V.fields[MORE] === "hide" ? "Folded at " + dName + ". The “+ " + LAB.str("more") + "” row is hidden, so the block draws them nowhere (only this pane lists them)." : "Behind the block's “+ " + LAB.str("more") + "” at " + dName + "."), c.fold),
      h("span.bl-cnt.bl-s-hide", tip({ "aria-label": c.hide + " hide" }, c.hide + " hide", "Not drawn at " + dName + "."), c.hide)), [
      /* Mark fields outlines each field on the stage: it belongs with the rows it helps read */
      h("label.bl-tog.bl-marks-tog", tip({ "data-bl-rrow": "marks" }, LAB.str("markFields"), LAB.str("markFieldsTip")),
        h("input", { type: "checkbox", "data-bl-toggle": "marks", checked: V.marks }), LAB.str("markFieldsRow")),
      groups.map(function (g) {
      var rows = def.fields.filter(function (f) { return f.group === g && drawn(f); });
      if (!rows.length) return null;
      /* a list (def.lists): its band sets the members ticked in it, its editor under the band; a row ticks itself, or with
         columns each of its columns, in a line of its own under it */
      var tg = (def.lists || []).indexOf(g) >= 0 ? tyTarget(def, "@" + g) : null, cs = tg ? (def.listCols || {})[g] || [] : [];
      return h("div.bl-fgroup", { class: tg ? "bl-flist" : null },
        h("div.bl-fg-h", tg ? { "data-bl-lrow": tg.key, class: R.tyOpen === tg.key ? "bl-ty-open" : null } : {},
          h("span", tg ? tip({}, g + " · a list", "Its rows are drawn alike, so the size and face on this band set the ones ticked in it (" + tg.apply.length + " of " + tg.all.length + " now)" +
            (cs.length ? ", by column: " + cs.map(function (c) { return c.name; }).join(", ") : "") + ". The first ticked is the default the band shows; a row can still be set on its own.") : {}, g),
          h("span.bl-fg-n", String(rows.length)), tg ? typeBtns(def, V, tg) : null),
        tg && R.tyOpen === tg.key ? R.typeEditor(def, V, tg) : null, rows.map(function (f) {
        var prio = _.prioOf(def, variant, f.id, V.opts), auto = _.autoState(prio, V.density), pin = V.fields[f.id];
        var now = pin || auto, own = cs.length ? null : tyTarget(def, f.id), opened = own ? R.tyOpen === f.id : cs.some(function (c) { return R.tyOpen === f.id + "." + c.id; });
        var cls = [R.isLatest(def, f) ? "bl-latest" : "", now !== "show" ? "bl-off" : "", opened ? "bl-ty-open" : "", cs.length ? "bl-field-cols" : ""].join(" ").trim();
        return h("div.bl-field", { "data-bl-row": f.id, "data-bl-state": now, class: cls || null },
          h("span.bl-fl", tip(tg && !cs.length ? { class: "bl-fl-tk" } : {}, f.label, (f.about ? f.about + "\n" : "") + "Priority " + prio + ": at " + dName + " it would " + auto + "." + (pin ? " Pinned to " + pin + "." : "") +
            (f.isNew ? "\nNew: the app does not draw this today; it needs code." : "") + (R.isLatest(def, f) ? latestSay(def) : "")), tg && !cs.length ? tickBox(def, g, f.id, f.label) : null, shortLabel(f.label), f.isNew ? h("span.bl-new", "new") : null),
          h("div.bl-seg.bl-mini", { role: "group", "aria-label": f.label + ", " + (pin ? "pinned to " + pin : auto) }, ["auto", "show", "fold", "hide"].map(function (st) {
            return h("button", tip({ type: "button", class: (pin || "auto") === st ? "on" : "", "data-bl-field": f.id, "data-v": st, "aria-label": f.label + ": " + st },
              st === "auto" ? "Auto" : st === "show" ? "Show" : st === "fold" ? "Fold" : "Hide",
              st === "auto" ? "Follow the density: " + auto + " here." : st === "show" ? "Always drawn." : st === "fold" ? "Always behind “+ " + LAB.str("more") + "”." : "Never drawn."),
              st === "auto" ? "A" : SL[st]);
          })), own ? typeBtns(def, V, own) : h("span"), own && R.tyOpen === f.id ? R.typeEditor(def, V, own) : null,
          cs.length ? h("div.bl-tycols", cs.map(function (c) {
            var k = f.id + "." + c.id, mt = tyTarget(def, k);
            return h("span.bl-tycol", tickBox(def, g, k, f.label + " · " + c.name), h("span.bl-tycol-n", tip({}, c.name, (c.about ? c.about + "\n" : "") + "The " + c.name.toLowerCase() + " of " + f.label + ": its own size and face, or the band's when ticked."), c.name), typeBtns(def, V, mt));
          })) : null,
          cs.length ? cs.map(function (c) { var k = f.id + "." + c.id; return R.tyOpen === k ? R.typeEditor(def, V, tyTarget(def, k)) : null; }) : null);
      }));
    }), moreRow(V, c)]);
  };

  /* ---------- Your lines: one line per mode, Copy, Recommended (Ruled), Clear pins, paste + Load ---------- */
  R.linesCard = function (def, V) {
    var cfg = LAB.config(), rl = LAB.ruling(def.id), cur = find(cfg.modes, V.mode) || cfg.modes[0];
    return card("lines", "copy", "Your lines", cfg.single ? "one line" : "one per layout", [
      h("pre.bl-line.bl-lines", { "data-testid": "bl-line" }, cfg.modeIds.map(function (m) {
        return h("span.bl-ln", { class: m === V.mode ? "on" : "", "data-mode": m }, LAB.lineOf(def, LAB.modeView(V, m), m));
      })),
      rl ? h("p.bl-dim.bl-ruling", h("span.bl-ruled", LAB.str("ruled")), " " + (rl.at ? rl.at + (rl.note ? ": " : "") : "") + (rl.note || "")) : null,
      h("div.bl-row", h("button.bl-btn.bl-pri", tip({ type: "button", "data-bl-act": "copy" }, LAB.str("copyLines"), "Every mode's line, to " + LAB.str("pasteTo") + "."), LAB.svg("copy", 13), h("span", LAB.str("copy"))),
        h("button.bl-btn", tip({ type: "button", "data-bl-act": "rec" }, rl ? LAB.str("ruled") : LAB.str("recommended"),
          rl ? "Back to the ruling" + (rl.at ? " of " + rl.at : "") + ": variant, density, pins, options, looks and regions, in every layout." :
            def.start ? "Every layout back to the block's starting configuration: variant, density, pins, options, looks and regions." : "Every layout back to the recommended variant at its own density, icons and looks too."),
          rl ? LAB.str("ruled") : LAB.str("recommended")),
        h("button.bl-btn", tip({ type: "button", "data-bl-act": "clear" }, LAB.str("clearPins"), "Unpin every field" + (cfg.single ? "" : " in " + cur.name) + "."), LAB.str("clearPins"))),
      h("div.bl-row", h("textarea.bl-paste", { rows: 2, placeholder: LAB.str("pastePlaceholder"), "aria-label": LAB.str("pastePlaceholder") }),
        h("button.bl-btn", tip({ type: "button", "data-bl-act": "load" }, LAB.str("load"), "Lines for this block apply here; lines for other blocks are saved to their pages."), LAB.str("load")))
    ]);
  };
})();
