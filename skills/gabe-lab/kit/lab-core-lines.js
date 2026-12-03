/* gabe-lab kit - lab-core-lines.js (part 2 of 2: the view model, the lines, the registry).
 *
 * Needs lab-core.js loaded first. Pure like it: nothing here touches a document; storage and the hash arrive through
 * LAB.env. This file holds the registry (LAB.block / LAB.defs and the id grammar), the view model (baseDefaults,
 * defaults with rulings > def.start > base, stash / flat / modeView), the hash (readHash / hashOf), the line grammar
 * (lineOf, textOf, parseLine, parseBlock, the line splitter), LAB.lintLine, and the by-id composition API the pages use
 * (LAB.line, LAB.draw, LAB.settingsOf, LAB.saveMode, LAB.defaultsOf, LAB.widthOf, LAB.countsOf ...). ES5. */
(function () {
  "use strict";
  var W = typeof window !== "undefined" ? window : globalThis;
  var LAB = W.LAB, _ = LAB && LAB._;
  if (!_ || !_.makeCtx) throw new Error("lab-core-lines.js needs lab-core.js loaded before it");
  var has = _.has, find = _.find, clone = _.clone, isArr = Array.isArray;
  var SLUG = _.SLUG_RE, ID = _.ID_RE, MORE = _.MORE;
  var DEFS = {}, DERIVED = (_.DERIVED = {});
  /* a type key (0.8.2): a field ("title"), or a column of a field in a list with columns ("cost.label"); a field of such a
     list is set by its columns only. typeKey says which, or why the key is not one */
  _.colsOf = function (def, fid) { var f = find(def.fields || [], fid); return (f && def.listCols && def.listCols[f.group]) || []; };
  _.typeKey = function (def, key) {
    key = String(key);
    if (find(def.fields || [], key)) {
      var cs = _.colsOf(def, key);
      return cs.length ? { why: 'type: field "' + key + '" is set by its columns (' + cs.map(function (c) { return key + "." + c.id; }).join(", ") + ")" } : { fid: key, col: null };
    }
    var m = /^(.+)\.([^.]+)$/.exec(key), c = m ? find(_.colsOf(def, m[1]), m[2]) : null;
    return c ? { fid: m[1], col: m[2] } : { why: 'type: block "' + def.id + '" has no field "' + key + '"' };
  };
  _.typeKeys = function (def) {
    var out = [];
    (def.fields || []).forEach(function (f) { var cs = _.colsOf(def, f.id); if (cs.length) cs.forEach(function (c) { out.push(f.id + "." + c.id); }); else out.push(f.id); });
    return out;
  };
  var RESERVED = ["mode", "variant", "density", "icons", "skin", "order", "more"];
  /* A piece's root carries bv-<block id> and bv-<block id>-<variant id>, and lab.css styles the primitives under bv-* too: a
     block called "bar" would be drawn as a 6px pill. These are the bv-* class names the kit styles or emits, minus the ones
     it builds from the config (bv-i-<icon set>, bv-skin-<skin>, checked in collides) */
  _.reservedIds = ["acc", "accs", "art", "bad", "banner", "bar", "between", "big", "blocks10", "btn", "c-busy", "c-down", "c-failing", "c-idle", "c-ok", "c-open",
    "c-over", "callout", "cause", "cells", "chev", "chip", "chips", "corner", "corner-in", "d1", "d2", "d3", "d4", "d5", "d6", "dot", "ell", "end", "full", "ghost", "grow",
    "ict", "info", "k", "kbd", "kv", "kv-sub", "kvs", "legend", "link", "meter", "more", "more-body", "more-hover", "more-n", "more-names", "mring", "mute", "none",
    "none-hint", "num", "ok", "pane", "part", "pri", "region", "region-h", "regions", "rg-card", "rg-line", "rg-space", "row", "s-bad", "s-info", "s-mute", "s-ok",
    "s-warn", "sec", "sec-h", "sentence", "spark", "stack", "sub", "svg", "tab", "tab-l", "tabbar", "tabs", "tabs-pills", "tabs-underline", "target", "targets",
    "tbl", "tile", "tiles", "title", "tmark", "v", "vart", "verdict", "warn", "word"];
  /* the primitive class bv-<name> a root class name would be, or "" */
  function collides(name, cfg) {
    if (_.reservedIds.indexOf(name) >= 0) return name;
    var m = /^(i|skin)-(.+)$/.exec(name);
    if (m && find(m[1] === "i" ? cfg.iconSets : cfg.skins, m[2])) return name;
    return "";
  }
  var STATES = { show: 1, fold: 1, hide: 1 };
  var VIEWS = { matrix: 1, focus: 1, parts: 1 };

  /* ---------- registry: LAB.block(def) validates, names every violation on console.error, registers ---------- */
  LAB.defs = function () { return DEFS; };
  LAB.def = function (id) { return has(DEFS, id) ? DEFS[id] : null; };
  /* forget a block (tools reload block files; tests start clean) */
  LAB.unregister = function (id) {
    if (!has(DEFS, id)) return false;
    Object.keys(DERIVED).forEach(function (k) { if (DEFS[id].states.some(function (s) { return s.key === k && DERIVED[k] === s; })) delete DERIVED[k]; });
    delete DEFS[id];
    return true;
  };
  LAB.blockList = function () {
    var out = [], seen = {};
    LAB.config().blocks.forEach(function (b) { if (has(DEFS, b.id)) { out.push(DEFS[b.id]); seen[b.id] = 1; } });
    Object.keys(DEFS).forEach(function (k) { if (!seen[k]) out.push(DEFS[k]); });
    return out;
  };
  LAB.block = function (def) {
    var errs = [], id = def && typeof def.id === "string" ? def.id : "";
    var bad = function (m) { errs.push('LAB.block "' + id + '": ' + m); };
    if (!def || typeof def !== "object") { _.report("LAB.block: expects a block definition object"); return null; }
    if (!ID.test(id)) { _.report('LAB.block: id "' + id + '" must match ' + ID + " (lowercase letters, digits, hyphens; it begins with a letter)"); return null; }
    var cfg = LAB.config(), N = cfg.N, o = {}, k;
    for (k in def) if (has(def, k)) o[k] = def[k];
    o.title = def.title || id; o.what = def.what || "";
    var ci = find(cfg.blocks, id);
    o.icon = def.icon || (ci && ci.icon) || null;
    o.width = typeof def.width === "number" || (def.width && typeof def.width === "object") || typeof def.width === "function" ? def.width : 360;
    o.mxCols = def.mxCols >= 1 ? Math.round(def.mxCols) : N;
    var ids = function (list, what, extra) {
      var seen = {};
      list.forEach(function (x) {
        var xid = x && x.id;
        if (typeof xid !== "string" || !SLUG.test(xid)) { bad(what + ' id "' + xid + '" must match ' + SLUG); return; }
        if (seen[xid]) bad(what + ' id "' + xid + '" is used twice');
        seen[xid] = 1;
        if (extra) extra(xid);
      });
      return seen;
    };
    /* states */
    o.states = isArr(def.states) ? def.states.slice() : [];
    if (!o.states.length) { bad("states needs at least one state (the first is the default preview)"); o.states = [{ key: "default", label: "Default" }]; }
    var skeys = {};
    o.states = o.states.map(function (s) {
      s = s && typeof s === "object" ? s : {};
      var key = typeof s.key === "string" ? s.key : "";
      if (!SLUG.test(key)) bad('state key "' + key + '" must match ' + SLUG);
      else if (skeys[key]) bad('state key "' + key + '" is used twice');
      skeys[key] = 1;
      if (s.derive && !s.base) bad('state "' + key + '" has derive but no base');
      if (s.derive && typeof s.derive !== "function") bad('state "' + key + '" derive must be a function');
      var c = {};
      for (var q in s) if (has(s, q)) c[q] = s[q];
      c.label = s.label || key;
      return c;
    });
    o.states.forEach(function (s) { if (s.base && !skeys[s.base] && !(W.LAB_SNAP && W.LAB_SNAP.states && has(W.LAB_SNAP.states, s.base))) bad('state "' + s.key + '" base "' + s.base + '" is not a state of this block or a captured state'); });
    /* fields */
    o.fields = (isArr(def.fields) ? def.fields : []).map(function (f) { return f && typeof f === "object" ? f : {}; });
    var fseen = ids(o.fields, "field", function (fid) {
      if (RESERVED.indexOf(fid) >= 0) bad('field id "' + fid + '" is reserved (' + RESERVED.join(" ") + ")");
      if (/\.style$/.test(fid)) bad('field id "' + fid + '" ends in .style, which a line reads as a part look');
    });
    o.fields = o.fields.map(function (f) {
      var c = {};
      for (var q in f) if (has(f, q)) c[q] = f[q];
      c.label = f.label || f.id; c.group = f.group || "Fields";
      c.prio = f.prio >= 1 ? Math.round(f.prio) : (f.prio == null ? N : (bad('field "' + f.id + '" prio must be a number from 1'), N));
      if (f.today != null && !STATES[f.today]) bad('field "' + f.id + '" today must be show, fold or hide');
      return c;
    });
    /* lists (0.8.1): field groups drawn alike (a row of chips, a column of stats); the Fields tab sets their size and face at once.
       An entry { group, cols: [[id, name], …] } (0.8.2) names the texts each row draws apart (a stat's label, its value), each
       marked data-bl-tc="<id>" inside the field: each column is then a type of its own, and the field is set by its columns */
    o.lists = []; o.listCols = {};
    if (def.lists != null) {
      if (!isArr(def.lists)) bad("lists must be a list of field group labels, or { group, cols }");
      else def.lists.forEach(function (e) {
        var g = typeof e === "string" ? e : e && typeof e === "object" ? e.group : null;
        if (typeof g !== "string" || !o.fields.some(function (f) { return f.group === g; })) { bad('lists names "' + g + '", which no field has as its group'); return; }
        if (o.lists.indexOf(g) >= 0) return;
        o.lists.push(g);
        if (typeof e === "string" || e.cols == null) return;
        if (!isArr(e.cols) || !e.cols.length) { bad('list "' + g + '" cols must be a list of [id, name]'); return; }
        var cs = [];
        e.cols.forEach(function (c) {
          var z = isArr(c) ? { id: c[0], name: c[1], about: c[2] } : c && typeof c === "object" ? { id: c.id, name: c.name, about: c.about } : {};
          if (typeof z.id !== "string" || !ID.test(z.id)) { bad('list "' + g + '" column id "' + z.id + '" must match ' + ID); return; }
          if (cs.some(function (x) { return x.id === z.id; })) { bad('list "' + g + '" names column "' + z.id + '" twice'); return; }
          z.name = z.name || z.id; cs.push(z);
        });
        if (cs.length) o.listCols[g] = cs;
      });
      o.fields.forEach(function (f) {
        var m = /^(.+)\.([^.]+)$/.exec(f.id), b = m ? find(o.fields, m[1]) : null;
        if (b && (o.listCols[b.group] || []).some(function (c) { return c.id === m[2]; })) bad('field id "' + f.id + '" reads as column "' + m[2] + '" of field "' + m[1] + '"');
      });
    }
    /* variants */
    o.variants = isArr(def.variants) ? def.variants.slice() : [];
    if (!o.variants.length) { _.report('LAB.block "' + id + '": needs at least one variant'); return null; }
    var vseen = ids(o.variants, "variant");
    var recs = o.variants.filter(function (v) { return v && v.rec; });
    if (recs.length > 1) bad("more than one variant is marked rec (" + recs.map(function (v) { return v.id; }).join(", ") + ")");
    /* options */
    o.options = (isArr(def.options) ? def.options : []).map(function (x) { return x && typeof x === "object" ? x : {}; });
    var oseen = ids(o.options, "option", function (oid) {
      if (RESERVED.indexOf(oid) >= 0) bad('option id "' + oid + '" is reserved (' + RESERVED.join(" ") + ")");
      if (fseen[oid]) bad('option id "' + oid + '" is also a field id (a line could not tell them apart)');
      if (/\.style$/.test(oid)) bad('option id "' + oid + '" ends in .style, which a line reads as a part look');
    });
    o.options = o.options.map(function (op) {
      var c = {};
      for (var q in op) if (has(op, q)) c[q] = op[q];
      c.name = op.name || op.id;
      c.values = (isArr(op.values) ? op.values : []).map(function (x) { return isArr(x) ? x : [x && x.id, x && (x.label || x.name)]; });
      if (!c.values.length) bad('option "' + op.id + '" needs values: [[id, label], ...]');
      var vv = {};
      c.values = c.values.map(function (x) {
        x = x.slice(); x[0] = String(x[0]); x[1] = x[1] != null ? String(x[1]) : x[0];
        if (!SLUG.test(x[0])) bad('option "' + op.id + '" value id "' + x[0] + '" must match ' + SLUG);
        if (vv[x[0]]) bad('option "' + op.id + '" value id "' + x[0] + '" is used twice');
        vv[x[0]] = 1;
        return x;
      });
      c.def = op.def != null ? String(op.def) : (c.values[0] ? c.values[0][0] : "");
      if (c.values.length && !vv[c.def]) bad('option "' + op.id + '" def "' + c.def + '" is not one of its values');
      /* the round a value joined an older option in (the rail marks it while it is the block's latest round) */
      Object.keys(op.valuesSince && typeof op.valuesSince === "object" ? op.valuesSince : {}).forEach(function (v) { if (!vv[v]) bad('option "' + op.id + '" valuesSince names unknown value "' + v + '"'); });
      (op.only || []).forEach(function (vid) { if (!vseen[vid]) bad('option "' + op.id + '" only names unknown variant "' + vid + '"'); });
      c.on = op.on == null ? null : (isArr(op.on) ? op.on.slice() : [op.on]);
      if (c.on && !c.on.length) { bad('option "' + op.id + '" has an empty on'); c.on = null; }
      /* the rail tab a block option sits in: "shape" (where the block sits, how big, how arranged, what opens) or "look" */
      if (op.tab != null && op.tab !== "shape" && op.tab !== "look") bad('option "' + op.id + '" tab "' + op.tab + '" must be "shape" or "look"');
      else if (op.tab != null && (c.on || op.card || op.part != null || op.noLine)) bad('option "' + op.id + '" has a tab, but ' + (c.on ? "on puts it in the Elements tab" : op.card ? "card puts it in its card" : op.part != null ? "part puts it under its part's looks" : "noLine puts it in the Use case panel"));
      /* a slider in place of the buttons, for values that are steps along one scale (a fill, a width): the buttons stay as its ticks */
      if (op.slide != null && (typeof op.slide !== "object" || isArr(op.slide) || (op.slide.unit != null && typeof op.slide.unit !== "string") || (op.slide.live != null && typeof op.slide.live !== "function"))) { bad('option "' + op.id + '" slide must be { unit: "%", live: function (value) }, both optional'); c.slide = null; }
      else if (op.slide != null && c.values.length < 3) { bad('option "' + op.id + '" has a slide but ' + c.values.length + " values: a slider needs 3 or more steps"); c.slide = null; }
      return c;
    });
    /* elements: the boxes a block marks that are not fields (a card's edge, a row of tabs), so an option can say it changes them */
    o.elements = (isArr(def.elements) ? def.elements : []).map(function (x) { return x && typeof x === "object" ? x : {}; });
    var eseen = ids(o.elements, "element", function (eid) {
      if (fseen[eid] || eid === MORE) bad('element id "' + eid + '" is also a field id (a marked box could not tell them apart)');
      if (oseen[eid]) bad('element id "' + eid + '" is also an option id');
    });
    o.elements = o.elements.map(function (e) { var z = {}; for (var q in e) if (has(e, q)) z[q] = e[q]; z.label = e.label || e.id; return z; });
    o.options.forEach(function (op) {
      (op.on || []).forEach(function (t) { if (!fseen[t] && !eseen[t] && t !== MORE) bad('option "' + op.id + '" on names "' + t + '", which is neither a field nor an element'); });
      /* the size or face each value gives a field, so the Fields tab and this option stay in step: { field: { value: "0.75rem/mono" } } */
      if (op.type != null) {
        if (typeof op.type !== "object" || isArr(op.type)) { bad('option "' + op.id + '" type must be { fieldId: { valueId: "1.25rem/head" } }'); op.type = null; }
        else Object.keys(op.type).forEach(function (fid) {
          var per = op.type[fid];
          var tk = _.typeKey(o, fid);
          if (tk.why) bad('option "' + op.id + '" ' + tk.why);
          if (!per || typeof per !== "object" || isArr(per)) { bad('option "' + op.id + '" type of "' + fid + '" must be { valueId: "1.25rem/head" }'); return; }
          Object.keys(per).forEach(function (vid) {
            if (!op.values.some(function (x) { return x[0] === vid; })) { bad('option "' + op.id + '" type of "' + fid + '" names unknown value "' + vid + '"'); return; }
            var r = _.typeRead(per[vid]);
            if (r.why) bad('option "' + op.id + '" type of "' + fid + '" for "' + vid + '": ' + r.why);
          });
        });
      }
      if (op.when == null) return;
      if (typeof op.when !== "object" || isArr(op.when)) { bad('option "' + op.id + '" when must be { optionId: [value ids] }'); op.when = null; return; }
      var w = {};
      Object.keys(op.when).forEach(function (k) {
        var ow = find(o.options, k), vs = isArr(op.when[k]) ? op.when[k] : [op.when[k]];
        if (!ow || k === op.id) { bad('option "' + op.id + '" when names "' + k + '", which is not another option'); return; }
        if (ow.when != null) { bad('option "' + op.id + '" when names "' + k + '", which has a when of its own (a chain can hide both for good)'); return; }
        if (!vs.length) { bad('option "' + op.id + '" when.' + k + ' lists no value, so the option never shows'); return; }
        vs.forEach(function (v) { if (!ow.values.some(function (x) { return x[0] === String(v); })) bad('option "' + op.id + '" when.' + k + ' names "' + v + '", which is not one of its values'); });
        w[k] = vs.map(String);
      });
      op.when = w;
    });
    /* parts */
    o.parts = (isArr(def.parts) ? def.parts : []).map(function (x) { return x && typeof x === "object" ? x : {}; });
    var pseen = ids(o.parts, "part");
    var styleSeen = {};
    o.parts = o.parts.map(function (p) {
      var c = {};
      for (var q in p) if (has(p, q)) c[q] = p[q];
      c.name = p.name || p.id;
      if (typeof p.draw !== "function") bad('part "' + p.id + '" needs a draw(d, ctx) function');
      if (p.field && !fseen[p.field]) bad('part "' + p.id + '" field "' + p.field + '" is not a field of this block');
      if (p.reads != null && !isArr(p.reads)) { bad('part "' + p.id + '" reads must be a list of field ids'); c.reads = null; }
      (isArr(p.reads) ? p.reads : []).forEach(function (f) { if (!fseen[f]) bad('part "' + p.id + '" reads names unknown field "' + f + '"'); });
      (p.only || []).forEach(function (vid) { if (!vseen[vid]) bad('part "' + p.id + '" only names unknown variant "' + vid + '"'); });
      /* where "go to it" in Focus rings a part: its own box (default), the pane holding it, or the tab strip of its tabs */
      if (p.spot != null && p.spot !== "pane" && p.spot !== "tabbar") { bad('part "' + p.id + '" spot must be "pane" or "tabbar"'); c.spot = null; }
      c.styles = (isArr(p.styles) ? p.styles : []).map(function (s) { return s && typeof s === "object" ? s : {}; });
      if (!c.styles.length) { bad('part "' + p.id + '" needs at least one style'); c.styles = [{ id: "default", name: "Default", rec: true }]; }
      var sseen = ids(c.styles, 'part "' + p.id + '" style');
      styleSeen[p.id] = sseen;
      if (c.styles.filter(function (s) { return s.rec; }).length > 1) bad('part "' + p.id + '" has more than one rec style');
      c.styles = c.styles.map(function (s) { var z = {}; for (var q2 in s) if (has(s, q2)) z[q2] = s[q2]; z.name = s.name || s.id; return z; });
      return c;
    });
    var hit = collides(id, cfg);
    if (hit) bad("id collides with the kit's own class bv-" + hit + " (every piece root carries bv-<id>, so the kit's styling for it would draw on your piece): pick a different id, such as \"" + id + "-block\"");
    o.variants = o.variants.map(function (v) {
      v = v && typeof v === "object" ? v : {};
      var vhit = collides(id + "-" + v.id, cfg);
      if (vhit) bad('variant id "' + v.id + '" makes the root class bv-' + vhit + ", which is the kit's own: pick a different variant id");
      var c = {};
      for (var q in v) if (has(v, q)) c[q] = v[q];
      c.name = v.name || v.id;
      if (typeof v.render !== "function") bad('variant "' + v.id + '" needs a render(d, ctx) function');
      Object.keys(v.prio && typeof v.prio === "object" ? v.prio : {}).forEach(function (fid) { if (!fseen[fid]) bad('variant "' + v.id + '" prio names unknown field "' + fid + '"'); });
      Object.keys(v.parts || {}).forEach(function (pid) {
        if (!pseen[pid]) bad('variant "' + v.id + '" parts names unknown part "' + pid + '"');
        else if (!styleSeen[pid][v.parts[pid]]) bad('variant "' + v.id + '" parts.' + pid + ' names unknown style "' + v.parts[pid] + '"');
      });
      return c;
    });
    /* caseRow: a row of the block's own in the Use case panel, under the screens (V -> LAB.h markup or null) */
    if (def.caseRow != null && typeof def.caseRow !== "function") bad("caseRow must be a function (V) returning the row's markup");
    /* screens: the places the app shows the block (the first is where the stage opens); one may draw a variant of its own */
    o.screens = null;
    if (def.screens != null) {
      if (!isArr(def.screens) || !def.screens.length) bad("screens must be a list of { id, name } (the first is where the stage opens)");
      else {
        o.screens = def.screens.map(function (s) { var z = {}; s = s && typeof s === "object" ? s : {}; for (var q in s) if (has(s, q)) z[q] = s[q]; z.name = s.name || s.id; return z; });
        ids(o.screens, "screen");
        o.screens.forEach(function (s) { if (s.variant != null && !vseen[s.variant]) bad('screen "' + s.id + '" variant "' + s.variant + '" is not a variant of this block'); });
        if (!layoutsOf(o).length) { bad("every variant is a screen's own, so Shape has no layout to pick: leave at least one variant to no screen"); o.screens = null; }
      }
    }
    o.parts.forEach(function (p) { if (p.screen != null && !find(o.screens || [], p.screen)) bad('part "' + p.id + '" screen "' + p.screen + '" is not one of the block\'s screens'); });
    /* an option a part carries is drawn under that part's looks in the Look tab */
    o.options.forEach(function (op) { if (op.part != null && !pseen[op.part]) bad('option "' + op.id + '" part "' + op.part + '" is not a part of this block'); });
    /* the Look tab in sections: every part in one at least, so none drops out of the rail */
    if (def.lookGroups != null) {
      var gseen = {}, inGroup = {};
      var walk = function (list, at) {
        if (!isArr(list)) { bad(at + " must be a list of { id, name, parts }"); return; }
        list.forEach(function (g) {
          g = g && typeof g === "object" ? g : {};
          if (typeof g.id !== "string" || !SLUG.test(g.id)) bad('look group id "' + g.id + '" must match ' + SLUG);
          else if (gseen[g.id]) bad('look group id "' + g.id + '" is used twice');
          gseen[g.id] = 1;
          (isArr(g.parts) ? g.parts : []).forEach(function (pid) { if (!pseen[pid]) bad('look group "' + g.id + '" parts names unknown part "' + pid + '"'); else inGroup[pid] = 1; });
          [g.screen].concat(isArr(g.on) ? g.on : []).forEach(function (sid) { if (sid != null && !find(o.screens || [], sid)) bad('look group "' + g.id + '" names screen "' + sid + '", which is not one of the block\'s screens'); });
          if (g.kids != null) walk(g.kids, 'look group "' + g.id + '" kids');
        });
      };
      walk(def.lookGroups, "lookGroups");
      o.parts.forEach(function (p) { if (!inGroup[p.id]) bad('part "' + p.id + '" is in no look group, so the Look tab would leave it out'); });
    }
    if (def.unlisted != null && typeof def.unlisted !== "function") { bad("unlisted must be a function (kind, id, layout, screen) returning true for what the rail leaves out"); o.unlisted = null; }
    /* order, regions, the block's own icon set, start lines */
    o.order = (isArr(def.order) ? def.order : []).map(function (x) { return typeof x === "string" ? { id: x, label: x } : x && typeof x === "object" ? x : {}; });
    var odseen = ids(o.order, "order entry");
    o.order = o.order.map(function (x) { var z = {}; for (var q in x) if (has(x, q)) z[q] = x[q]; z.label = x.label || x.name || x.id; return z; });
    ["orderRec", "orderSuggest"].forEach(function (key) {
      if (def[key] == null) return;
      String(def[key]).split(/[\/,]/).forEach(function (pid) { if (pid && pid !== "one" && !odseen[pid]) bad(key + ' names "' + pid + '", which is not in order'); });
    });
    /* a round id on a choice (since:, valuesSince) is a string the rail can order: its date, then letters after a space */
    var rounds = [];
    o.options.forEach(function (x) { rounds.push(["option " + x.id, x.since]); Object.keys(x.valuesSince && typeof x.valuesSince === "object" ? x.valuesSince : {}).forEach(function (v) { rounds.push(["option " + x.id + " valuesSince." + v, x.valuesSince[v], 1]); }); });
    o.parts.forEach(function (x) { rounds.push(["part " + x.id, x.since]); (x.styles || []).forEach(function (st) { rounds.push(["look " + x.id + "." + st.id, st.since]); }); });
    o.fields.forEach(function (x) { rounds.push(["field " + x.id, x.since]); });
    o.variants.forEach(function (x) { rounds.push(["variant " + x.id, x.since]); });
    rounds.forEach(function (r) { if ((r[2] || r[1] != null) && !(typeof r[1] === "string" && r[1].trim() === r[1] && r[1])) bad(r[0] + " since must be a round id, a non-empty string (\"2026-10-25\", \"2026-10-25 B\")"); });
    if (def.art) {
      var aid = def.art.id;
      if (typeof aid !== "string" || !SLUG.test(aid)) bad('art id "' + aid + '" must match ' + SLUG);
      else if (find(cfg.iconSets, aid)) bad('art id "' + aid + '" is already a LAB_CONFIG icon set');
    }
    if (def.icons != null && !find(LAB.iconSetsFor(def), def.icons)) bad('icons "' + def.icons + '" is not an icon set');
    if (def.start != null && !(isArr(def.start) && def.start.every(function (l) { return typeof l === "string"; }))) { bad("start must be a list of line strings"); o.start = null; }
    if (typeof def.extract !== "function") bad("extract(doc, v, key) is missing: the block has nothing to draw from");
    if (has(DEFS, id) && DEFS[id].__src !== def) bad("is registered twice (two block files claim this id)");
    errs.forEach(_.report);
    o.__src = def;
    DEFS[id] = o;
    o.states.forEach(function (s) { if (s.base && typeof s.derive === "function") DERIVED[s.key] = s; });
    return o;
  };

  /* ---------- the lab-wide picks: skin and mode live in storage, shared by every page ---------- */
  var modeIds = function () { return LAB.config().modeIds; };
  var skinIds = function () { return LAB.config().skins.map(function (s) { return s.id; }); };
  function rulingOf(id) { var r = W.LAB_RULINGS; r = r && has(r, id) ? r[id] : null; return r && isArr(r.lines) && r.lines.length ? r : null; }
  LAB.ruling = rulingOf;
  function labMode() { var m = LAB.store.getLab("mode"); return m != null && modeIds().indexOf(m) >= 0 ? m : modeIds()[0]; }
  function labSkin(def) {
    var s = LAB.store.getLab("skin"), ids = skinIds(), r = def && rulingOf(def.id), src = r ? r.lines : def && def.start;
    var own = src ? /\bskin=([a-z0-9][a-z0-9.-]*)/.exec(src.join(" ")) : null;
    return s != null && ids.indexOf(s) >= 0 ? s : own && ids.indexOf(own[1]) >= 0 ? own[1] : ids[0];
  }
  LAB.labMode = labMode; LAB.labSkin = labSkin;
  LAB.setLabMode = function (m) { if (modeIds().indexOf(m) >= 0) LAB.store.setLab("mode", m); };
  LAB.setLabSkin = function (s) { if (skinIds().indexOf(s) >= 0) LAB.store.setLab("skin", s); };
  /* the mode whose density is nearest (a line from before the modes names none); ties go to the first listed */
  LAB.nearestMode = function (d) {
    var best = null, gap = 1e9;
    LAB.config().modes.forEach(function (m) { var g = Math.abs(m.density - d); if (g < gap) { gap = g; best = m.id; } });
    return best;
  };

  /* ---------- a block's screens (def.screens) ----------
     A block the app shows in more than one place (a card and the reply box it opens, a wizard's steps) declares its screens.
     The screen on show is what the stage previews, as the Preview state is: picked in the rail's Screen row (or by the
     block, LAB.set("screen", id)), kept out of the lines. A screen that names a variant draws it; one that names none draws
     the layout picked in Shape. A variant a screen draws is no layout to pick: Shape and the matrix leave it out, and every
     line carries its looks and fields. A block without screens draws the variant picked, as before */
  var screenOf = function (def, v) { return def.screens ? find(def.screens, v && v.screen) || def.screens[0] : null; };
  var screenVars = function (def) {
    var out = [];
    (def.screens || []).forEach(function (s) { if (s.variant && out.indexOf(s.variant) < 0) out.push(s.variant); });
    return out;
  };
  var layoutsOf = function (def) { var sv = screenVars(def); return def.variants.filter(function (x) { return sv.indexOf(x.id) < 0; }); };
  /* the layout picked: a line that named a screen's variant falls back to the recommended layout */
  var layoutOf = function (def, v) {
    var ls = layoutsOf(def);
    return find(ls, v && v.variant) || (def.screens && ls.filter(function (x) { return x.rec; })[0]) || ls[0];
  };
  /* the variant the stage draws: the screen's own, else the layout picked */
  var shown = function (def, v) { var s = screenOf(def, v); return (s && s.variant && find(def.variants, s.variant)) || layoutOf(def, v); };
  /* the variants a screen draws: its own, or every layout */
  var screenSet = function (def, s) { return s && s.variant ? [s.variant] : layoutsOf(def).map(function (x) { return x.id; }); };
  /* the deepest screen that draws a variant (a line from before the screens that named it opens there) */
  var screenAt = function (def, vid) { return (def.screens || []).filter(function (s) { return s.variant === vid; }).pop() || null; };
  /* the variant a line reads a part, field or option in (only: [variant ids]): the layout when it draws it, else the first
     screen's own variant that does; null when none does */
  var drawer = function (def, layout, only) { return [layout].concat(screenVars(def).map(function (id) { return find(def.variants, id); })).filter(function (x) { return !only || only.indexOf(x.id) >= 0; })[0] || null; };
  /* a part, field or option the block keeps out of the rail for the layout picked on the screen on show (def.unlisted) */
  var unlisted = function (def, kind, id, v) { var s = screenOf(def, v); return !!(def.unlisted && def.unlisted(kind, id, layoutOf(def, v).id, s ? s.id : null)); };
  /* a part the screen on show draws, in one of its variants, is listed in the rail; another screen's is not */
  var partListed = function (def, v, p) {
    if (unlisted(def, "part", p.id, v)) return false;
    if (!p.only || !def.screens) return true;
    var ids = screenSet(def, screenOf(def, v));
    return p.only.some(function (x) { return ids.indexOf(x) >= 0; });
  };
  /* the screen a part is drawn on: its own (part.screen), else the one on show when it draws the part, else the first that does */
  var screenFor = function (def, p, v) {
    if (!def.screens) return null;
    if (p.screen && find(def.screens, p.screen)) return find(def.screens, p.screen);
    var draws = function (s) { var ids = screenSet(def, s); return !p.only || p.only.some(function (x) { return ids.indexOf(x) >= 0; }); };
    var now = screenOf(def, v);
    return draws(now) ? now : def.screens.filter(draws)[0] || now;
  };
  _.screenOf = screenOf; _.screenVars = screenVars; _.layoutsOf = layoutsOf; _.layoutOf = layoutOf; _.shown = shown; _.screenSet = screenSet;
  _.screenAt = screenAt; _.drawer = drawer; _.unlisted = unlisted; _.partListed = partListed; _.screenFor = screenFor;

  /* ---------- the view model ---------- */
  var recVariant = function (def) { var ls = layoutsOf(def); return ls.filter(function (v) { return v.rec; })[0] || ls[0]; };
  var defIcons = function (def) { return def.icons && find(LAB.iconSetsFor(def), def.icons) ? def.icons : LAB.config().iconSets[0].id; };
  function baseDefaults(def, mode, skin) {
    var cfg = LAB.config(), rec = recVariant(def), opts = {}, modes = {};
    (def.options || []).forEach(function (o) { opts[o.id] = o.def; });
    cfg.modes.forEach(function (m) { modes[m.id] = { variant: rec.id, density: m.density, fields: {} }; });
    mode = mode && has(modes, mode) ? mode : labMode();
    var v = { state: def.states[0].key, mode: mode, modes: modes, variant: rec.id, density: modes[mode].density, icons: defIcons(def), skin: skin || labSkin(def), view: "matrix", today: true, marks: false, opts: opts, fields: modes[mode].fields, parts: {}, order: "", type: {} };
    /* the screen on show, a block with screens only: the first, as the app opens */
    if (def.screens) v.screen = def.screens[0].id;
    return v;
  }
  /* the mode being set lives flat on the view (variant, density, fields), so every drawing reads it plainly; stash keeps it in
     v.modes, flat brings a mode back out */
  function stash(v) { v.modes[v.mode] = { variant: v.variant, density: v.density, fields: v.fields }; return v; }
  function flat(v, m) { var s = v.modes[m]; v.mode = m; v.variant = s.variant; v.density = s.density; v.fields = s.fields; return v; }
  function modeView(v, m) {
    var o = {};
    Object.keys(stash(v)).forEach(function (k) { o[k] = v[k]; });
    o.modes = {};
    modeIds().forEach(function (k) { o.modes[k] = v.modes[k]; });
    return flat(o, m);
  }
  /* the block as its page opens and Recommended brings it back: the ruling's lines, else the block's start lines, else as
     the lab first drew it. The skin stays the lab's when one was picked; the view is flat in the lab's mode */
  function defaults(def) {
    var v = baseDefaults(def), r = rulingOf(def.id), src = r ? r.lines : def.start && def.start.length ? def.start : null;
    var got = src ? parseBlock(src.join("\n"), def.id, v) : null;
    if (!got) return v;
    got.v.skin = labSkin(def);
    return flat(stash(got.v), labMode());
  }
  _.baseDefaults = baseDefaults; _.defaults = defaults; _.stash = stash; _.flat = flat; _.modeView = modeView;
  LAB.baseDefaults = baseDefaults; LAB.stash = stash; LAB.flat = flat; LAB.modeView = modeView;
  LAB.defaults = function (idOrDef) { return defaults(typeof idOrDef === "string" ? need(idOrDef) : idOrDef); };
  function need(id) { if (!has(DEFS, id)) throw new Error('LAB: no block "' + id + '" is registered'); return DEFS[id]; }

  /* ---------- the hash: the view in the URL ---------- */
  var styleExists = function (def, pid, sid) { var p = find(def.parts || [], pid); return !!(p && find(p.styles, sid)); };
  var dens = function (s) { return /^\d+$/.test(String(s)) && +s >= 1 && +s <= LAB.config().N; };
  /* the hash over a starting view (the saved lines, else the defaults): a full hash - one this page wrote - is the whole
     truth for its mode, a partial one (#view=parts) only changes what it names. hash is a string; omitted, the injected one */
  function readHash(def, base, hash) {
    if (typeof def === "string") def = need(def);
    var v = base, p = {};
    String(hash == null ? LAB.hash() : hash).replace(/^#/, "").split("&").forEach(function (kv) {
      var i = kv.indexOf("=");
      if (i > 0) { try { p[kv.slice(0, i)] = decodeURIComponent(kv.slice(i + 1)); } catch (e) { p[kv.slice(0, i)] = kv.slice(i + 1); } }
    });
    if (p.m && modeIds().indexOf(p.m) >= 0 && p.m !== v.mode) flat(stash(v), p.m);
    if (p.v) { v.fields = {}; v.parts = {}; v.order = ""; v.type = {}; }
    if (p.s && def.states.some(function (s) { return s.key === p.s; })) v.state = p.s;
    /* a hash from before the screens that named a screen's variant opens that screen */
    if (p.v && find(def.variants, p.v)) { if (screenAt(def, p.v)) v.screen = screenAt(def, p.v).id; else v.variant = p.v; }
    if (p.sc && def.screens && find(def.screens, p.sc)) v.screen = p.sc;
    if (p.d && dens(p.d)) v.density = +p.d;
    if (p.i && find(LAB.iconSetsFor(def), p.i)) v.icons = p.i;
    if (p.skin && skinIds().indexOf(p.skin) >= 0) v.skin = p.skin;
    if (VIEWS[p.view] && (p.view !== "parts" || (def.parts || []).length)) v.view = p.view;
    if (p.today === "0") v.today = false;
    if (p.marks === "1") v.marks = true;
    (p.o || "").split(",").forEach(function (kv) { var a = kv.split(":"), o = find(def.options || [], a[0]); if (o && a[1] && o.values.some(function (x) { return x[0] === a[1]; })) v.opts[a[0]] = a[1]; });
    (p.f || "").split(",").forEach(function (kv) { var a = kv.split(":"); if ((find(def.fields, a[0]) && has(STATES, a[1])) || _.morePin(a[0], a[1])) v.fields[a[0]] = a[1]; });
    (p.c || "").split(",").forEach(function (kv) { var a = kv.split(":"); if (styleExists(def, a[0], a[1])) v.parts[a[0]] = a[1]; });
    if (p.ord) v.order = _.orderNorm(def, p.ord);
    /* t=name:1.25rem/head,level:0.75rem - a field's type; one that does not read is dropped */
    if (p.t != null) { v.type = v.type || {}; p.t.split(",").forEach(function (kv) { var i = kv.indexOf(":"), fid = kv.slice(0, i), r = i > 0 && !_.typeKey(def, fid).why ? _.typeRead(kv.slice(i + 1)) : null; if (r && r.t) v.type[fid] = r.t; }); }
    return v;
  }
  function hashOf(v) {
    var cfg = LAB.config();
    var o = Object.keys(v.opts || {}).map(function (k) { return k + ":" + v.opts[k]; }).join(",");
    var f = Object.keys(v.fields || {}).map(function (k) { return k + ":" + v.fields[k]; }).join(",");
    var c = Object.keys(v.parts || {}).map(function (k) { return k + ":" + v.parts[k]; }).join(",");
    var t = Object.keys(v.type || {}).filter(function (k) { return _.typeStr(v.type[k]); }).map(function (k) { return k + ":" + _.typeStr(v.type[k]); }).join(",");
    return "s=" + v.state + (v.screen ? "&sc=" + v.screen : "") + (!cfg.single && cfg.modeIds.indexOf(v.mode) >= 0 ? "&m=" + v.mode : "") + "&v=" + v.variant + "&d=" + v.density + "&i=" + v.icons + "&skin=" + v.skin + "&view=" + v.view +
      (v.today ? "" : "&today=0") + (v.marks ? "&marks=1" : "") + (o ? "&o=" + o : "") + (c ? "&c=" + c : "") + (f ? "&f=" + f : "") + (t ? "&t=" + t : "") + (v.order ? "&ord=" + v.order : "");
  }
  LAB.readHash = readHash; LAB.hashOf = hashOf;
  LAB.writeHash = function (v) { LAB.setHash(hashOf(v)); };

  /* ---------- the lines the owner pastes back ---------- */
  /* one mode's line, complete: every look the variant draws (and any pick it does not), the pins, then what the density
     gives every other field - so the line reads the same whatever the lab recommends later. mode= is named only when given
     and the lab has more than one mode. A block with screens names the layout picked, and carries every screen's looks
     and fields, each read in the variant that draws it (the screen on show is not in the line) */
  function lineOf(def, v, mode) {
    var variant = layoutOf(def, v), named = mode && !LAB.config().single, by = function (only) { return drawer(def, variant, only); };
    var head = ["block:" + def.id].concat(named ? ["mode=" + mode] : [], ["variant=" + variant.id, "density=" + v.density, "icons=" + v.icons, "skin=" + (v.skin || skinIds()[0])]);
    (def.options || []).forEach(function (o) { if (!o.noLine && v.opts[o.id] !== o.def && by(o.only)) head.push(o.id + "=" + v.opts[o.id]); });
    if (v.order) head.push("order=" + v.order);
    (def.parts || []).forEach(function (p) {
      var at = by(p.only);
      if (at || (v.parts && v.parts[p.id])) head.push(p.id + ".style=" + _.styleOf(def, at || variant, v, p.id));
    });
    var pins = def.fields.filter(function (f) { return has(v.fields, f.id); }).map(function (f) { return f.id + "=" + v.fields[f.id]; })
      .concat(has(v.fields, MORE) ? [MORE + "=" + v.fields[MORE]] : []);
    var auto = def.fields.filter(function (f) { return by(f.only) && !has(v.fields, f.id); }).map(function (f) { return f.id + "=" + _.autoState(_.prioOf(def, by(f.only), f.id, v.opts), v.density); });
    /* a field's own size or face (the Fields tab), shared by every layout like the options: only those set */
    var types = _.typeKeys(def).filter(function (k) { return v.type && has(v.type, k) && _.typeStr(v.type[k]); }).map(function (k) { return k + "=" + _.typeStr(v.type[k]); });
    return head.join(" ") + (pins.length ? " | pinned: " + pins.join(" ") : "") + (types.length ? " | type: " + types.join(" ") : "") + (auto.length ? " | auto: " + auto.join(" ") : "");
  }
  /* the block's text: one line per mode */
  function textOf(def, v) { return modeIds().map(function (m) { return lineOf(def, modeView(v, m), m); }).join("\n"); }
  /* pasted text, a line per row - or run together, as a chat window wraps them */
  /* One scan, no backtracking: split at newlines, then a row before each "block:" that follows whitespace. (A regex with a
     lookahead per whitespace run goes quadratic on a long run of spaces.) Rows come back trimmed, empties dropped */
  function splitLines(text) {
    var out = [];
    String(text == null ? "" : text).split("\n").forEach(function (row) {
      var from = 0, at = row.indexOf("block:"), c;
      while (at >= 0) {
        c = row.charAt(at + 6);
        if (at > from && /\s/.test(row.charAt(at - 1)) && c >= "a" && c <= "z") { out.push(row.slice(from, at)); from = at; }
        at = row.indexOf("block:", at + 1);
      }
      out.push(row.slice(from));
    });
    return out.map(function (l) { return l.trim(); }).filter(Boolean);
  }
  LAB.splitLines = splitLines;

  /* one token of a line over a view: null when it took, else the reason it was skipped (parseLine ignores the reason,
     lintLine names it). st holds what the line has named so far */
  function takeToken(def, v, looks, st, key, val) {
    var pm = /^([a-z0-9][a-z0-9.-]*)\.style$/.exec(key), cfg = LAB.config();
    if (pm) {
      if (!find(def.parts || [], pm[1])) return 'block "' + def.id + '" has no part "' + pm[1] + '"';
      if (!styleExists(def, pm[1], val)) return 'part "' + pm[1] + '" has no look "' + val + '" (looks: ' + find(def.parts, pm[1]).styles.map(function (s) { return s.id; }).join(", ") + ")";
      looks[pm[1]] = val; return null;
    }
    if (key === "mode") {
      if (cfg.modeIds.indexOf(val) < 0) return 'unknown mode "' + val + '" (modes: ' + cfg.modeIds.join(", ") + ")";
      st.mode = val; return null;
    }
    if (key === "variant") {
      if (!find(def.variants, val)) return 'unknown variant "' + val + '" (variants: ' + def.variants.map(function (x) { return x.id; }).join(", ") + ")";
      /* a line from before the screens that named a screen's own variant opens that screen, on the recommended layout */
      if (screenAt(def, val)) v.screen = screenAt(def, val).id; else v.variant = val;
      st.variant = true; return null;
    }
    if (key === "density") {
      if (!dens(val)) return 'density "' + val + '" is not a whole number from 1 to ' + cfg.N;
      v.density = +val; st.density = true; return null;
    }
    if (key === "icons") {
      if (!find(LAB.iconSetsFor(def), val)) return 'unknown icon set "' + val + '" (sets: ' + LAB.iconSetsFor(def).map(function (x) { return x.id; }).join(", ") + ")";
      v.icons = val; return null;
    }
    if (key === "skin") {
      if (skinIds().indexOf(val) < 0) return 'unknown skin "' + val + '" (skins: ' + skinIds().join(", ") + ")";
      v.skin = val; return null;
    }
    if (key === "order") {
      if (!(def.order || []).length) return 'block "' + def.id + '" has no order to set';
      var ids = def.order.map(function (x) { return x.id; }), bad = String(val).split(/[\/,]/).filter(function (p) { return p && p !== "one" && ids.indexOf(p) < 0; });
      v.order = _.orderNorm(def, val);
      return bad.length ? 'order names unknown part' + (bad.length > 1 ? "s" : "") + " " + bad.map(function (b) { return '"' + b + '"'; }).join(", ") + " (parts: " + ids.join(", ") + ")" : null;
    }
    var op = find(def.options || [], key);
    if (op) {
      if (!op.values.some(function (x) { return x[0] === val; })) return 'option "' + key + '" has no value "' + val + '" (values: ' + op.values.map(function (x) { return x[0]; }).join(", ") + ")";
      v.opts[key] = val; return null;
    }
    if (key === MORE) {
      if (!_.morePin(key, val)) return '"more" takes only hide (more=hide); "' + val + '" is not accepted';
      v.fields[MORE] = val; return null;
    }
    if (find(def.fields, key)) {
      if (!has(STATES, val)) return 'field "' + key + '" state "' + val + '" is not show, fold or hide';
      v.fields[key] = val; return null;
    }
    return 'unknown token "' + key + "=" + val + '" (not a variant, density, icons, skin, mode, order, option, field or part look of block "' + def.id + '")';
  }
  /* one line read over the block's defaults: { id, def, mode, v, looks, problems, skip }. Never throws */
  function readLine(line) {
    var raw = String(line == null ? "" : line).replace(/(^|\s)#.*$/, "").trim(), out = { id: null, def: null, mode: null, v: null, looks: {}, problems: [], skip: false };
    if (!raw) { out.skip = true; return out; }
    var m = /^block:([a-z][a-z0-9-]*)(?:\s+(.*))?$/.exec(raw);
    if (!m) { out.problems.push('not a block line (a line starts "block:<id> ")'); return out; }
    out.id = m[1];
    if (!has(DEFS, m[1])) { out.problems.push('unknown block "' + m[1] + '" (blocks: ' + Object.keys(DEFS).join(", ") + ")"); return out; }
    var def = (out.def = DEFS[m[1]]), v = baseDefaults(def), looks = out.looks, st = { mode: null, variant: false, density: false }, seen = {};
    v.fields = {};
    var why = function (t) { out.problems.push(t); };
    String(m[2] || "").split("|").forEach(function (seg, i) {
      seg = seg.trim();
      if (i > 0 && /^auto:/.test(seg)) {
        seg.replace(/^auto:/, "").trim().split(/\s+/).forEach(function (kv) {
          if (!kv) return;
          var a = kv.split("=");
          if (a.length !== 2 || !find(def.fields, a[0]) || !has(STATES, a[1])) why('auto: "' + kv + '" is not field=show|fold|hide of block "' + def.id + '" (auto: is ignored on load)');
        });
        return;
      }
      if (i > 0 && /^type:/.test(seg)) {
        var tseen = {};
        seg.replace(/^type:/, "").trim().split(/\s+/).forEach(function (kv) {
          if (!kv) return;
          var at = kv.indexOf("="), fid = kv.slice(0, at), val = kv.slice(at + 1);
          if (at <= 0 || !val) { why('type: "' + kv + '" is not field=size/font'); return; }
          var tk = _.typeKey(def, fid);
          if (tk.why) { why(tk.why); return; }
          if (has(tseen, fid)) why('type: "' + fid + '" is repeated (the later one wins)');
          tseen[fid] = 1;
          var r = _.typeRead(val);
          if (r.why) { why('type: ' + fid + " " + r.why); return; }
          v.type[fid] = r.t;
        });
        return;
      }
      if (i > 0 && seg && !/^pinned:/.test(seg)) why('segment "' + seg.split(/\s+/)[0] + '" after | is neither "pinned:", "type:" nor "auto:"');
      seg.replace(/^pinned:/, "").trim().split(/\s+/).forEach(function (kv) {
        if (!kv) return;
        var a = kv.split("=");
        if (a.length !== 2 || !a[0] || !a[1]) { why('malformed token "' + kv + '" (a token is name=value)'); return; }
        if (has(seen, a[0])) why('token "' + a[0] + '" is repeated (the later one wins)');
        seen[a[0]] = 1;
        var r = takeToken(def, v, looks, st, a[0], a[1]);
        if (r) why(r);
      });
    });
    /* a look the variant draws is kept when it is off the variant's own; a look of a part the variant does not draw is
       named only when it was picked, so it is kept as named (a ruled pick under it must not come back). A part another
       screen draws is read in that screen's variant, as the line was written */
    var base = layoutOf(def, v);
    v.parts = {};
    Object.keys(looks).forEach(function (pid) {
      var part = find(def.parts, pid), at = drawer(def, base, part.only);
      if (!at || looks[pid] !== _.baseStyle(at, part)) v.parts[pid] = looks[pid];
    });
    /* what the line did not say follows from what it did: a named mode brings its own density, and a line from before the
       modes sets the mode nearest its density */
    if (st.mode && !st.density) v.density = find(LAB.config().modes, st.mode).density;
    var own = st.mode || LAB.nearestMode(v.density);
    v.mode = own;
    stash(v);
    if (!st.mode) LAB.config().modes.forEach(function (k) { if (k.id !== own) v.modes[k.id] = { variant: v.variant, density: k.density, fields: clone(v.fields) }; });
    out.mode = st.mode; out.v = v;
    return out;
  }
  /* one line: { id, mode, v, looks } or null (not a line of a registered block). v is the block's defaults with the
     line's mode set from it. looks holds every .style= the line names; v.parts keeps those that differ from the
     variant's own look, and every look of a part the variant does not draw. The auto: list reports what the density
     gives, so a load leaves those fields to the dial */
  function parseLine(line) {
    var r = readLine(line);
    return r.def ? { id: r.id, mode: r.mode, v: r.v, looks: r.looks } : null;
  }
  /* the verdict on one line: ok is false when any token would be skipped; problems name each of them */
  LAB.lintLine = function (line) {
    var r = readLine(line);
    return { ok: r.problems.length === 0, id: r.id, mode: r.mode, problems: r.problems, skip: r.skip };
  };
  /* a block's text - its mode lines, or one line from before the modes - over a starting view (the defaults when none),
     each line in turn. A line sets its mode; the icons, options and skin are the block's, so the last line names them. The
     looks are shared by every mode, so a line changes only the looks it shows differently: a look off its variant's own is
     picked, and a look on it drops a different pick but keeps the same one. A line names every look its view picked, so a
     part its variant does not draw and it leaves out had no pick: that pick goes, so one from the defaults does not come
     back under a view that had none. { v, mode: the last line's } or null when no line is this block's */
  function parseBlock(text, id, base) {
    var v = base ? clone(stash(base)) : defaults(need(id)), def0 = has(DEFS, id) ? DEFS[id] : null, parts = def0 ? def0.parts || [] : [], mode = null, unpicked = {};
    splitLines(text).forEach(function (l) {
      var got = parseLine(l);
      if (!got || got.id !== id) return;
      var g = got.v, lay = layoutOf(def0, g);
      parts.forEach(function (p) { if (!drawer(def0, lay, p.only) && !has(got.looks, p.id)) unpicked[p.id] = 1; });
      (got.mode ? [got.mode] : modeIds()).forEach(function (k) { v.modes[k] = g.modes[k]; });
      v.icons = g.icons; v.opts = g.opts; v.skin = g.skin; v.order = g.order || ""; v.type = g.type || {};
      /* a line from before the screens that named a screen's variant opens on that screen */
      if (g.screen && def0.screens && g.screen !== def0.screens[0].id) v.screen = g.screen;
      Object.keys(got.looks).forEach(function (k) {
        if (has(g.parts, k)) v.parts[k] = g.parts[k];
        else if (v.parts[k] !== got.looks[k]) delete v.parts[k];
      });
      mode = g.mode;
    });
    if (!mode) return null;
    Object.keys(unpicked).forEach(function (k) { delete v.parts[k]; });
    return { v: flat(v, v.mode), mode: mode };
  }
  LAB.lineOf = lineOf; LAB.textOf = textOf; LAB.parseLine = parseLine; LAB.parseBlock = parseBlock;
  LAB.line = function (id, v, mode) { return lineOf(need(id), v, mode); };
  LAB.text = function (id, v) { return textOf(need(id), v); };

  /* ---------- the by-id composition API (pages, the index, the screen and the tools draw blocks with these) ---------- */
  /* the block as this browser saved it, in a mode (the lab's when none), in the lab's skin */
  function savedView(id, mode) {
    var def = need(id), got = parseBlock(LAB.store.get(id), id), v = got ? got.v : defaults(def);
    v.skin = labSkin(def);
    return flat(stash(v), mode && modeIds().indexOf(mode) >= 0 ? mode : labMode());
  }
  LAB.savedView = savedView;
  LAB.settingsOf = function (id, mode) { return savedView(id, mode); };
  LAB.isOwn = function (id) { return !!parseBlock(LAB.store.get(id), id); };
  LAB.defaultsOf = function (id, mode) { var d = defaults(need(id)); return mode && modeIds().indexOf(mode) >= 0 ? flat(stash(d), mode) : d; };
  /* save the view's lines (the block's text), or forget them when they equal the defaults */
  LAB.persist = function (id, v) {
    var def = need(id), text = textOf(def, v);
    if (text === textOf(def, defaults(def))) LAB.store.del(id); else LAB.store.set(id, text);
    return text;
  };
  /* one mode of a block set from outside: the other modes stay. The icons are the block's, so they follow v; so do the
     looks, but only those v draws differently from the saved ones */
  LAB.saveMode = function (id, mode, v) {
    var def = need(id), cur = savedView(id, mode), variant = layoutOf(def, v);
    cur.variant = variant.id; cur.density = v.density; cur.icons = v.icons; cur.fields = clone(v.fields || {});
    (def.parts || []).forEach(function (p) {
      var at = drawer(def, variant, p.only) || variant, look = _.styleOf(def, at, v, p.id);
      if (look !== _.styleOf(def, at, cur, p.id)) cur.parts[p.id] = look;
    });
    return LAB.persist(id, cur);
  };
  /* the variant the stage draws for a view: the screen's own, else the layout picked */
  var vrt = function (id, v) { return shown(need(id), v); };
  LAB.fieldState = function (id, v, fid) { var def = need(id); return _.fieldState(def, vrt(id, v), v.density, v, fid); };
  LAB.prioOf = function (id, v, fid) { var def = need(id); return _.prioOf(def, vrt(id, v), fid, v.opts); };
  LAB.autoState = function (id, v, fid) { var def = need(id); return _.autoState(_.prioOf(def, vrt(id, v), fid, v.opts), v.density); };
  LAB.styleOf = function (id, v, pid) { var def = need(id); return _.styleOf(def, vrt(id, v), v, pid); };
  LAB.baseStyle = function (id, v, pid) { var def = need(id); return _.baseStyle(vrt(id, v), find(def.parts || [], pid)); };
  LAB.widthOf = function (id, v) { return _.widthOf(need(id), vrt(id, v), v.density, v.opts || {}); };
  LAB.countsOf = function (id, v) { return _.counts(need(id), vrt(id, v), v.density, v); };
  /* the block drawn from data (an extract's result) as an html string */
  LAB.draw = function (id, v, x, extraClass) { return _.drawPiece(need(id), vrt(id, v), v.density, v, x, extraClass).__html; };

  /* the variant and the looks the lab marks with a star: the block's own rec, or - once the owner has ruled - the ruled ones */
  function ruledView(def) {
    var r = rulingOf(def.id), got = r ? parseBlock(r.lines.join("\n"), def.id, baseDefaults(def)) : null;
    return got ? got.v : null;
  }
  LAB.markedVariant = function (id, mode) {
    var def = need(id), rv = ruledView(def), s = rv && rv.modes[mode || rv.mode];
    return s ? s.variant : recVariant(def).id;
  };
  LAB.markedLook = function (id, pid, mode) {
    var def = need(id), part = find(def.parts || [], pid), rv = ruledView(def);
    if (!part) return null;
    if (!rv) return _.recStyle(part);
    var s = rv.modes[mode || rv.mode], variant = find(def.variants, s ? s.variant : rv.variant) || def.variants[0];
    return (rv.parts && rv.parts[pid]) || _.baseStyle(drawer(def, variant, part.only) || variant, part);
  };
  LAB.screenOf = function (id, v) { return screenOf(need(id), v); };
  LAB.layoutOf = function (id, v) { return layoutOf(need(id), v); };
  LAB.shown = function (id, v) { return vrt(id, v); };
})();
