/* The console's middle, as the endpoint lab draws its own (workflow-panel/endpoint-lab.html #tabs, _lab-ep.css .sbwrap .sbgrp .sbhd
 * .plgd, _lab-ep-panels.js the stage blocks). The operator, 2026-10-23: "The middle section is nothing like the one we had in the
 * endpoint lab ... The middle section will be as tall as the portrait section, or a little bit lower. I would like to have options for
 * that in terms of the height ... For the middle section, I need a lot more options."
 * What it draws. The endpoint's head (its method, path and entity, its paths and endings); a tab per kind of the page's bench, its
 * eight in its order and words, each with its count, its glyph and its kind's colour; the lit kind's roles as chips (a chip pressed
 * keeps that role only: a click, not a decision); that kind's elements as the page's own cards (xBlock); a legend. The cards are laid
 * one of five ways: in bands by the stage of the request that reaches them (endpoint-stages.md: EDGE · GATE · INPUT · HANDLER ·
 * EFFECTS · ANSWER, an empty stage an open band, never fewer rows), by the level of the function walk, by role, wrapped, or one under
 * another. A function's card pressed opens its portrait, as before, the picked one ringed.
 * Where an element sits is read from the data, never typed: an ending by its stage (sg); a guard by the ending it refuses with, else by
 * where it reads (gl); a test by the endings it pins; a schema by its side; a function by the walk, a dependency at GATE and the rest
 * at its caller's stage; a table by the functions that touch it, a write also at EFFECTS; an in-flight value by who reads it; a client
 * hook on the client's screen. What the data does not place goes to "no stage".
 * Its height. An island drops every height its chain gives (the kit's ISLAND_CSS), so after each render the middle's and the
 * command's heights are set in pixels from the portrait beside them: the middle a share of it (a slider), the command all of it.
 * The page draws none of this for a function: "Needs code". Browser file: ES5. */
(function () {
  var STG = ["EDGE", "GATE", "INPUT", "HANDLER", "EFFECTS", "ANSWER", "UNCAUGHT", "CLIENT", "NONE"], SPINE = 6;
  var TOPIC = { table: "data", schema: "schemas", fn: "functions", test: "tests", gate: "security", hook: "widening" };
  /* the endpoint lab's line for each stage of each part (_lab-ep-panels.js STAGE_EXPECT, EDGE to ANSWER): a band's hover, an open band's line */
  var EXPECT = {
    data: ["no table — the app band checks the request before any data is touched", "the rows the login check reads or creates to know who is calling", "no table — the body is read and checked against its shape, not against the database", "the reads and writes the endpoint's own code makes — every table it touches, in the order it touches them", "the fate of each write, committed, still open or rolled back — decided by the ending", "no table — the reply is built from what was already read; nothing is touched here"],
    schemas: ["no shape — the app band reads headers and the address, never the body", "the credential the login check expects — the header it rides on and the scheme it follows", "the request shape — every field the body must carry, and the rules that refuse it", "the shapes the endpoint's own code builds on the way — the values it hands to the functions it calls", "the table shapes behind each write — the model a saved row has to fit", "the response shape of each ending — the body a success returns, the detail a refusal returns"],
    functions: ["the app-wide steps — the middleware every request runs through, in the order it runs", "the functions that give context — who is calling, the database session, the settings", "the framework's own reader — it parses the body and checks it against the shape", "the handler and the functions it calls — the ones that decide an ending, the ones that touch the data", "the functions that settle a write — the commit, the rollback, the savepoint", "the function that builds the reply — it turns what was read into the response shape"],
    tests: ["a test for each app-wide refusal — the rate limit answering before the endpoint is reached", "a test for each way the login check says no — no credential, an invalid credential", "a test for each rule on the body — a missing field, a value out of range", "a test for each guard and each fork — one per ending the endpoint's own code can choose", "a test that reads the database back — the row saved on success, the row absent after a refusal", "a test of the reply itself — the status, the fields of the body, the headers"],
    widening: ["the address the client calls — the method, the path, and the wrapper that sends it", "the credential the client attaches — and the screen's move when the login check refuses it", "the form the screen fills — the fields it collects before it calls", "no client piece — the endpoint's own work is invisible to the screen", "the cached answers the screen drops or refills once the writes are done", "the branch of the screen each ending reaches — the message, the redirect, the retry"],
    security: ["the app-wide checks — the rate limit and the origin rules; a repeat key where the app reads one", "the login scheme and the function that checks it — with the rows it may create on the way in", "the rules a body has to pass — sizes, ranges, allowed values", "the guards the endpoint's own code adds — whose row this is, whether this caller may do this", "the writes a refusal leaves behind — what is undone when the endpoint says no, what is kept", "the detail each refusal gives the caller, and the headers the reply sends"]
  };
  var OUTER = { CLIENT: "the client's screen: the hooks that call this endpoint and read its answer", NONE: "what the data places at no stage of the request" };
  var GL = { app: "EDGE", login: "GATE", dep: "GATE", own: "HANDLER", call: "HANDLER" };
  var READ = { middleware: "EDGE", dependency: "GATE", handler: "HANDLER" };
  var WRITE = { add: 1, update: 1, "delete": 1, insert: 1 };
  var PCT = [0.48, 0.64, 0.8, 1], GAP = 8, PAD = 56, REF = 560;   /* the card at each density (data-w) · the bands' padding, borders, scrollbar · no portrait */
  var ROLE = {}, SHEET = null, M = ".fnx-mid", T = M + " .fnxm-tabs", B = T + " .fnxm-tab";
  var CSS = [
    M + "{display:flex;flex-direction:column;gap:0;min-width:0;padding:0;box-sizing:border-box;overflow:hidden;background:var(--panel);color:var(--ink);border:1px solid var(--line);border-radius:12px}",
    M + " .fnxm-hd{flex:none;display:flex;align-items:center;gap:6px;padding:7px 10px;min-height:34px;box-sizing:border-box;border-bottom:1px solid var(--line)}",
    M + " .hel{display:inline-flex;align-items:center;min-width:0;padding:3px 7px;font:600 12px/1.2 var(--font-mono);color:var(--ink);background:var(--chip-bg);border:1px solid var(--line);border-radius:7px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
    M + " .hel.hm{flex:none;color:var(--accent);font-weight:800;letter-spacing:.04em}",
    M + " .hel.he{flex:none;color:var(--muted)}",
    M + " .fnxm-n{margin-left:auto;flex:none;font:600 12px/1.2 var(--font-mono);color:var(--muted);white-space:nowrap}",
    /* the tabs: _lab-ep.css #tabs, its shapes, fills, intensities, glyphs and counts */
    T + "{flex:none;display:grid;grid-template-columns:repeat(auto-fill,minmax(var(--tw,128px),1fr));gap:5px;padding:7px 10px;border-bottom:1px solid var(--line)}",
    B + "{position:relative;height:46px;display:flex;align-items:center;gap:8px;margin:0;padding:0 38px 0 10px;box-sizing:border-box;min-width:0;cursor:pointer;color:var(--muted);font:700 12px/1 var(--font-ui);overflow:hidden;border:1px solid color-mix(in srgb,var(--tc) 34%,var(--line));border-radius:7px;--i:.13;--ir:.34;background:var(--panel);transition:border-color .12s,color .12s}",
    T + ".sh-square .fnxm-tab{border-radius:0}" + T + ".sh-round .fnxm-tab{border-radius:12px}" + T + ".sh-pill .fnxm-tab{border-radius:999px;padding-left:14px}",
    T + ".sh-cut .fnxm-tab{border-radius:0;clip-path:polygon(0 0,calc(100% - 12px) 0,100% 12px,100% 100%,0 100%)}",
    T + ".int-dim .fnxm-tab{--i:.06;--ir:.18}" + T + ".int-bold .fnxm-tab{--i:.26;--ir:.62}",
    T + ".pat-valley .fnxm-tab{background:radial-gradient(78% 165% at 50% 50%,transparent 18%,color-mix(in srgb,var(--tc) calc(var(--i) * 100%),transparent) 62%,color-mix(in srgb,var(--tc) calc(var(--ir) * 100%),transparent) 100%),linear-gradient(180deg,rgba(255,255,255,.05),transparent 52%),var(--panel);box-shadow:inset 0 0 13px -3px color-mix(in srgb,var(--tc) 45%,transparent),inset 0 1px 0 rgba(255,255,255,.05)}",
    T + ".pat-flat .fnxm-tab{background:color-mix(in srgb,var(--tc) calc(var(--i) * 100%),var(--panel))}",
    T + ".pat-glow .fnxm-tab{background:linear-gradient(180deg,color-mix(in srgb,var(--tc) calc(var(--ir) * 100%),transparent),transparent 70%),var(--panel)}",
    T + ".pat-hatch .fnxm-tab{background:repeating-linear-gradient(45deg,color-mix(in srgb,var(--tc) calc(var(--i) * 100%),transparent) 0 6px,transparent 6px 12px),var(--panel)}",
    B + ":hover{color:var(--ink);border-color:color-mix(in srgb,var(--tc) 62%,var(--line))}",
    B + ".on{color:var(--ink);border-color:var(--tc)}",
    T + ".pat-valley .fnxm-tab.on{background:radial-gradient(78% 165% at 50% 50%,transparent 12%,color-mix(in srgb,var(--tc) calc(var(--i) * 190%),transparent) 58%,color-mix(in srgb,var(--tc) calc(var(--ir) * 170%),transparent) 100%),linear-gradient(180deg,rgba(255,255,255,.07),transparent 52%),var(--panel);box-shadow:inset 0 0 17px -3px color-mix(in srgb,var(--tc) 72%,transparent),inset 0 1px 0 rgba(255,255,255,.09)}",
    T + ".pat-flat .fnxm-tab.on{background:color-mix(in srgb,var(--tc) calc(var(--i) * 210%),var(--panel))}",
    B + " .tabi{display:inline-flex;flex:none;color:color-mix(in srgb,var(--tc) 72%,var(--muted))}",
    B + " .tabi svg{display:block}",
    T + ".ic-ghost .fnxm-tab .tabi{position:absolute;right:4px;top:50%;transform:translateY(-50%);color:var(--tc);opacity:.17;pointer-events:none}",
    T + ".ic-glyph{--tw:58px}" + T + ".ic-glyph .fnxm-tab{justify-content:center;padding:0}",
    B + ".on .tabi{color:var(--tc);opacity:1}" + T + ".ic-ghost .fnxm-tab.on .tabi{opacity:.3}",
    B + " .tabw{position:relative;z-index:1;font:700 13px/1 var(--font-ui);letter-spacing:.03em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
    B + " .tabn{position:absolute;top:50%;right:8px;transform:translateY(-50%);z-index:1;background:var(--chip-bg);border:1px solid color-mix(in srgb,var(--tc) 40%,var(--line));border-radius:999px;padding:1px 6px;font:700 12px/1.35 var(--font-mono);color:var(--muted)}",
    T + ".ic-glyph .fnxm-tab .tabn{top:3px;right:3px;transform:none;padding:0 4px}",
    T + ".nsh-rect .fnxm-tab .tabn{border-radius:5px}" + T + ".nsh-bare .fnxm-tab .tabn{background:none;border-color:transparent;padding:0}",
    T + ".nsh-circle .fnxm-tab .tabn{border-radius:50%;min-width:24px;height:24px;display:inline-flex;align-items:center;justify-content:center;padding:0}",
    B + ".on .tabn{color:var(--ink);border-color:var(--tc)}",
    B + ".zero{border-style:dashed;background:var(--panel)!important;box-shadow:none!important}" + B + ".zero .tabi{opacity:.1}",
    /* the roles */
    M + " .fnxm-chips{flex:none;display:flex;flex-wrap:wrap;gap:5px;padding:6px 10px;border-bottom:1px solid var(--line)}",
    M + " .fnxm-chip{display:inline-flex;align-items:center;gap:5px;margin:0;padding:3px 8px;cursor:pointer;font:600 12px/1.2 var(--font-mono);color:var(--muted);background:var(--chip-bg);border:1px solid color-mix(in srgb,var(--rc) 40%,var(--line));border-radius:999px}",
    M + " .fnxm-chip i{width:8px;height:8px;border-radius:50%;flex:none;background:var(--rc)}",
    M + " .fnxm-chip b{color:var(--ink);font-weight:700}",
    M + " .fnxm-chip.on{color:var(--ink);border-color:var(--rc);background:color-mix(in srgb,var(--rc) 18%,var(--chip-bg))}",
    /* the bands: _lab-ep.css .sbwrap .sbgrp, as tall as the cards they hold; the wrap scrolls, never a band */
    M + " .sbwrap{flex:1 1 auto;min-height:0;display:flex;gap:8px;padding:8px 10px}",
    M + ' .sbwrap[data-axis="rows"]{flex-direction:column;overflow-y:auto;overflow-x:hidden}',
    M + ' .sbwrap[data-axis="cols"]{flex-direction:row;align-items:stretch;overflow-x:auto;overflow-y:hidden}',
    M + " .sbgrp{display:flex;flex-direction:column;min-width:0;border-radius:9px;border:1px solid color-mix(in srgb,var(--line) 85%,transparent);background:color-mix(in srgb,var(--line) 12%,transparent)}",
    M + ' .sbwrap[data-axis="rows"] .sbgrp{flex:none}',
    M + ' .sbwrap[data-axis="cols"] .sbgrp{flex:0 0 var(--bw,246px);overflow-y:auto}',
    M + " .sbgrp.open{background:none;border-style:dashed}",
    M + " .sbhd{flex:none;display:flex;align-items:center;gap:7px;padding:5px 9px;cursor:help;border-bottom:1px solid color-mix(in srgb,var(--line) 70%,transparent)}",
    M + " .sbgrp.open .sbhd{border-bottom:none}",
    M + " .sbhd .sbord{font:800 12px/1 var(--font-mono);color:var(--muted);font-style:normal;opacity:.6}",
    M + " .sbhd b{font:800 12px/1 var(--font-mono);letter-spacing:.09em;text-transform:uppercase;color:var(--muted)}",
    M + " .sbhd:hover b{color:var(--ink)}",
    M + " .sbhd .sw, " + M + " .lg .sw{width:10px;height:10px;border-radius:2px;flex:none;display:inline-block;background:var(--rc)}",
    M + " .sbhd .sbn{margin-left:auto;font:700 12px/1 var(--font-mono);color:var(--muted)}",
    M + " .sbbody{display:flex;flex-wrap:wrap;gap:" + GAP + "px;align-items:flex-start;padding:7px 8px 8px;min-height:0}",
    M + " .sbnone{margin:0;padding:3px 9px 8px;font:600 12px/1.45 var(--font-ui);color:var(--muted)}",
    M + " .fnxm-item{display:flex;flex-direction:column;gap:3px;min-width:0}",
    M + " .sbtick{display:inline-flex;align-items:center;gap:2px;cursor:help}",
    M + " .sbtick i{font:800 12px/1 var(--font-mono);font-style:normal;color:var(--muted);opacity:.7;border:1px solid color-mix(in srgb,var(--line) 80%,transparent);border-radius:3px;padding:1px 3px}",
    M + " .fnxm-flat{flex:1 1 auto;min-height:0;overflow:auto;display:flex;flex-wrap:wrap;gap:" + GAP + "px;align-content:flex-start;align-items:flex-start;padding:8px 10px}",
    M + ' .fnxm-flat[data-lay="list"]{flex-direction:column;flex-wrap:nowrap}',
    /* the legend: _lab-ep.css .plgd */
    M + " .fnxm-lg{flex:none;display:flex;flex-wrap:wrap;align-items:center;gap:9px;padding:6px 10px;border-top:1px solid var(--line)}",
    M + " .lg{display:inline-flex;align-items:center;gap:5px;font:600 12px/1.2 var(--font-ui);color:var(--muted);cursor:help}",
    M + " .lg .sw.none{background:none;border:1px dashed var(--muted)}"].join("\n");

  function IN() { return window.FNX_IN; }
  function tint(c, t) { t = +t; return isNaN(t) || t >= 100 ? c : "color-mix(in srgb, " + c + " " + t + "%, var(--muted))"; }
  function inner(svg) { return String(svg || "").replace(/^\s*<svg[^>]*>/, "").replace(/<\/svg>\s*$/, ""); }
  function kcol(k) { return xKindCol(k, { kd: "success" }); }
  function kname(k) { return (XW.kinds[k] || {}).name || k; }
  function glyph(k, z) { var s = xSvg(xColIco(k), z, "currentColor"); return s && s.nodeType === 1 ? s : null; }
  function set(id, v) { var V = LAB.view(); if (V && V.opts[id] === v) LAB.render(); else LAB.setOpt(id, v); }
  function tip(n, say) { n.setAttribute("data-tip", "fnxmid"); n.setAttribute("aria-label", say); return n; }   /* lib/fn-hover.js says the label */
  function across(o) { return Math.max(1, Math.min(4, +(o || {})["mid-across"] || 2)); }
  function width(o) { var w = IN() && IN().wCard(), n = across(o); return w ? n * w + (n - 1) * GAP + PAD : null; }

  /* ---------- where an element sits: the stages it is reached at, earliest first ---------- */
  function placer(r) {
    var ep = r.id, by = {}, memo = {};
    (r.ex.fn || []).forEach(function (e) { var n = e[0].split("::").pop(); if (!by[n]) by[n] = e; });
    function sg(x) { var c = x && EX.cat[ep + "|" + x]; return c && c.sg; }
    function fnAt(e, seen) {
      var o = e[2] || {}, p;
      if (memo[e[0]]) return memo[e[0]];
      if (o.lv == null) return "NONE";
      if (o.h || o.lv === 0) return (memo[e[0]] = "HANDLER");
      if (o.rel === "depends") return (memo[e[0]] = "GATE");                  /* the context a dependency gives: who calls, the session */
      p = o.via && by[o.via]; seen = seen || {};
      if (!p || seen[e[0]]) return (memo[e[0]] = "HANDLER");
      seen[e[0]] = 1;
      return (memo[e[0]] = fnAt(p, seen));                                    /* the rest at its caller's stage */
    }
    return function (k, e) {
      var o = e[2] || {}, out = [], add = function (s) { if (s && s !== "NONE" && out.indexOf(s) < 0) out.push(s); };
      if (k === "end") add((EX.cat[e[0]] || {}).sg);
      else if (k === "gate") add(sg(o.eff) || GL[o.gl]);
      else if (k === "test") { (o.ends || []).forEach(function (x) { add(sg(x[0])); }); (o.paths || []).forEach(function (p) { add(sg(((r.ex.paths || {})[p] || {}).x)); }); }
      else if (k === "schema") add(/^in/.test(e[1]) ? "INPUT" : /^out/.test(e[1]) ? "ANSWER" : null);
      else if (k === "fn") add(fnAt(e));
      else if (k === "table") (o.ops || []).forEach(function (q) { if (by[q[2]]) add(fnAt(by[q[2]])); if (WRITE[q[0]]) add("EFFECTS"); });
      else if (k === "inf") (o.reads || []).forEach(function (q) { add(READ[q[2]]); });
      else if (k === "hook") add("CLIENT");
      out.sort(function (a, b) { return STG.indexOf(a) - STG.indexOf(b); });
      return out.length ? out : ["NONE"];
    };
  }
  function stageSay(k, s) {
    var i = STG.indexOf(s), t = TOPIC[k];
    if (i < SPINE && t) return EXPECT[t][i];
    return ((AE_DATA.words || {}).stages || {})[s] || OUTER[s] || s;
  }

  /* ---------- the groups a layout makes: [{ key, ord, name, say, rc, items: [[e, also]] }] ---------- */
  function groupsOf(lay, k, list, at, place) {
    var G = {}, keys = [];
    function put(q, x) { if (!G[q]) { G[q] = []; keys.push(q); } G[q].push(x); }
    if (lay === "stages") {
      list.forEach(function (e) { var s = at(k, e); if (place === "every") s.forEach(function (q) { put(q, [e, []]); }); else put(s[0], [e, s.slice(1)]); });
      return STG.filter(function (s, i) { return i < SPINE || G[s] || (s === "UNCAUGHT" && k === "end") || (s === "CLIENT" && k === "hook"); }).map(function (s) {
        var i = STG.indexOf(s);
        return { key: s, ord: i < SPINE ? String(i + 1) : "·", name: s === "NONE" ? "no stage" : s, say: stageSay(k, s), items: G[s] || [] };
      });
    }
    if (lay === "levels" && k === "fn") {
      list.forEach(function (e) { var q = e[2] && e[2].lv != null ? e[2].lv : null; put(q, [e, []]); });
      keys.sort(function (a, b) { return a == null ? 1 : b == null ? -1 : a - b; });
      return keys.map(function (q) {
        var Y = PF.fn, nm = q == null ? Y.nolv : String(Y.lvl).replace("{n}", q), say = q == null ? Y.nolv : q === 0 ? Y.lvl0W : String(Y.lvlW[q === 1 ? "one" : "many"]).replace("{n}", q);
        return { key: String(q), ord: "", name: nm, say: say, items: G[q] };
      });
    }
    list.forEach(function (e) { put(e[1], [e, []]); });                         /* by role: levels too, for a kind with no walk */
    return keys.map(function (q) {
      var e = G[q][0][0];
      return { key: q, ord: "", name: xRoleName(k, q), say: xRolePlain(k, q) || xRoleName(k, q), rc: xChanCol(k, EX.cat[e[0]] || {}, { k: k, id: e[0], role: q, o: e[2] }), items: G[q] };
    });
  }

  /* ---------- the cards: the page's own, a function's as the console draws it ---------- */
  function lookK(k) { var L = JSON.parse(JSON.stringify(EX.look[k])); L.mode = L.mode || {}; return xFix(k, L); }
  function cardOf(d, ctx, k, e, L, cw, sel) {
    var it = { k: k, id: e[0], role: e[1], ep: d.ep, o: e[2] }, X = IN(), b, w;
    if (k === "fn") {
      b = e[0] === d.id ? X.cardFor(d, ctx, it, false) : X.blockOf(it, L, false);
      if (e[0] !== d.id) X.unmark(b, ctx.state("marks"));
      b.blk.setAttribute("data-fnx-pick", e[0]);
      if (e[0] === sel) b.blk.classList.add("sel");                            /* the page's own mark of the card picked */
    } else {
      XS.col[k].look = L; XS.col[k].open = false;
      w = xLookOn(el("div", "exw form-block"), L); w.appendChild(xBlock(k, it, L));
      b = { w: w, blk: w.lastChild }; b.blk.setAttribute("data-fnxm-card", k);
    }
    b.w.style.width = cw + "px"; b.w.style.boxSizing = "border-box";
    return b.w;
  }
  function item(card, also) {
    if (!also.length) return card;
    var n = el("div", "fnxm-item"), t = tip(el("span", "sbtick"), "Also reached at " + also.join(", ") + ".");
    also.forEach(function (s) { t.appendChild(el("i", null, s.slice(0, 2))); });
    n.appendChild(card); n.appendChild(t);
    return n;
  }

  /* ---------- the pieces of the panel ---------- */
  function head(r) {
    var hd = el("div", "fnxm-hd"), sp = r.id.indexOf(" "), n = Object.keys(r.ex.paths || {}).length, m = (r.ex.end || []).length;
    hd.appendChild(el("span", "hel hm", r.id.slice(0, sp)));
    hd.appendChild(el("span", "hel hp", r.id.slice(sp + 1)));
    if (r.ent) hd.appendChild(el("span", "hel he", r.ent));
    hd.appendChild(el("span", "fnxm-n", n + (n === 1 ? " path · " : " paths · ") + m + " " + kname("end") + (m === 1 ? "" : "s")));
    return hd;
  }
  function tabs(r, k0, o, key) {
    var nav = el("div", "fnxm-tabs int-" + o.int + " pat-" + o.pat + " ic-" + o.ic + " sh-" + o.sh + " nsh-" + o.nsh), room = (width(o) || 690) - 22, cols = 8;
    nav.setAttribute("role", "tablist");
    while (cols > 1 && cols * (o.ic === "glyph" ? 58 : 140) + (cols - 1) * 5 > room) cols /= 2;   /* 8, 4, 2 or 1 a row: the eight tabs in even rows, a word whole at 140px */
    nav.style.gridTemplateColumns = "repeat(" + cols + ", minmax(0, 1fr))";
    EX.kinds.forEach(function (k) {
      var n = (r.ex[k] || []).length, on = k === k0, b = el("button", "fnxm-tab" + (on ? " on" : "") + (n ? "" : " zero")), g = glyph(k, o.ic === "ghost" ? 52 : 18);
      var c = o.pal === "mono" ? (on ? "var(--accent)" : "var(--muted)") : o.pal === "focus" && !on ? "var(--muted)" : o.pal === "accent" ? "var(--accent)" : kcol(k);
      b.type = "button"; b.setAttribute("role", "tab"); b.setAttribute("data-fnxm-k", k); b.setAttribute("aria-selected", on ? "true" : "false");
      b.style.setProperty("--tc", tint(c, o.tint));
      if (o.nsh !== "off") b.appendChild(el("span", "tabn", String(n)));
      if (g) { var i = el("span", "tabi"); i.appendChild(g); b.appendChild(i); }
      if (o.ic !== "glyph") b.appendChild(el("span", "tabw", kname(k)));
      tip(b, kname(k) + ": " + n + " on this endpoint. " + ((XW.kinds[k] || {}).plain || ""));
      b.addEventListener("click", function (ev) { ev.stopPropagation(); ev.preventDefault(); ROLE[key + "|" + k] = null; set("mid-part", k); });
      nav.appendChild(b);
    });
    return nav;
  }
  function chips(k, all, key, cur, t) {
    var row = el("div", "fnxm-chips"), n = {}, first = {}, order = [];
    all.forEach(function (e) { if (!(e[1] in n)) { n[e[1]] = 0; first[e[1]] = e; order.push(e[1]); } n[e[1]]++; });
    order.forEach(function (q) {
      var e = first[q], b = el("button", "fnxm-chip" + (cur === q ? " on" : ""));
      b.type = "button"; b.setAttribute("aria-pressed", cur === q ? "true" : "false");
      b.style.setProperty("--rc", tint(xChanCol(k, EX.cat[e[0]] || {}, { k: k, id: e[0], role: q, o: e[2] }), t));
      b.appendChild(el("i")); b.appendChild(el("span", null, xRoleName(k, q))); b.appendChild(el("b", null, String(n[q])));
      tip(b, xRoleName(k, q) + ": " + n[q] + " of " + all.length + ". " + (cur === q ? "Pressed again, every role shows." : "Pressed, only this role shows; a click, kept out of the line."));
      b.addEventListener("click", function (ev) { ev.stopPropagation(); ev.preventDefault(); ROLE[key + "|" + k] = cur === q ? null : q; LAB.render(); });
      row.appendChild(b);
    });
    return order.length ? row : null;
  }
  function bands(G, o, k, draw1) {
    var wrap = el("div", "sbwrap");
    wrap.setAttribute("data-axis", o.axis);
    if (o.axis === "cols") wrap.style.setProperty("--bw", Math.round(IN().wCard() * PCT[o.d - 1]) + 20 + "px");
    G.forEach(function (g) {
      var box = el("div", "sbgrp" + (g.items.length ? "" : " open")), hd = tip(el("div", "sbhd"), g.name + ": " + g.say + ".");
      box.setAttribute("data-stage", g.key);
      if (g.ord) hd.appendChild(el("i", "sbord", g.ord));
      if (g.rc) { var sw = el("i", "sw"); sw.style.setProperty("--rc", tint(g.rc, o.tint)); hd.appendChild(sw); }
      hd.appendChild(el("b", null, g.name)); hd.appendChild(el("span", "sbn", String(g.items.length)));
      box.appendChild(hd);
      if (!g.items.length) box.appendChild(el("p", "sbnone", g.say));
      else { var bd = el("div", "sbbody"); g.items.forEach(function (x) { bd.appendChild(item(draw1(x[0]), x[1])); }); box.appendChild(bd); }
      wrap.appendChild(box);
    });
    return wrap;
  }
  function legend(G, lay, k, t) {
    var lg = el("div", "fnxm-lg");
    G.forEach(function (g) {
      if (lay === "stages" && STG.indexOf(g.key) >= SPINE && !g.items.length) return;
      var x = tip(el("span", "lg"), g.name + ": " + g.say + "."), sw = el("i", "sw" + (g.items.length ? "" : " none"));
      sw.style.setProperty("--rc", g.rc ? tint(g.rc, t) : "color-mix(in srgb, " + tint(kcol(k), t) + " 45%, transparent)");
      x.appendChild(sw); x.appendChild(document.createTextNode(lay === "stages" ? g.name.toLowerCase() : g.name + " " + g.items.length));
      lg.appendChild(x);
    });
    return lg;
  }
  function opts(ctx) {
    var o = ctx.o;
    return { lay: o("mid-lay"), axis: o("mid-axis"), place: o("mid-place"), h: +o("mid-h") || 100, head: o("mid-head") !== "hidden", chips: o("mid-chips") !== "hidden",
      legend: o("mid-legend") !== "hidden", ic: o("mid-tabs"), nsh: o("mid-tabn"), sh: o("mid-tabsh"), pat: o("mid-tabf"), int: o("mid-tabint"), pal: o("mid-tabc"),
      tint: +o("mid-tint"), d: ctx.d, "mid-across": o("mid-across") };
  }

  window.FNX_MID = {
    width: width,
    /* the console's middle for function d, sel the card picked */
    draw: function (d, ctx, sel) {
      var r = BYID[d.ep], X = IN(), o = opts(ctx), key = d.ep + "|" + d.id, k = ctx.o("mid-part");
      if (!r || !X) return null;
      if (!r.ex[k]) k = "fn";
      var all = r.ex[k] || [], cur = ROLE[key + "|" + k] || null, list = cur ? all.filter(function (e) { return e[1] === cur; }) : all;
      if (cur && !list.length) { cur = ROLE[key + "|" + k] = null; list = all; }
      var A = k === "fn" ? X.arranged(ctx) : null, L = A ? X.lookOf(ctx, A.rows, A.off) : lookK(k), cw = Math.round(X.wCard() * PCT[ctx.d - 1]);
      var draw1 = function (e) { return cardOf(d, ctx, k, e, L, cw, sel); }, box = el("div", "excol fnx-mid"), G, flat;
      box.setAttribute("data-k", k); box.setAttribute("data-fnx-of", key); box.setAttribute("data-fnxm-h", o.h); box.setAttribute("data-fnxm-lay", o.lay);
      if (o.head) box.appendChild(head(r));
      box.appendChild(tabs(r, k, o, key));
      if (o.chips) { var ch = chips(k, all, key, cur, o.tint); if (ch) box.appendChild(ch); }
      if (EX.absent[k]) box.appendChild(el("p", "sbnone", W.absent + " · " + fill(W.absentWhy, { why: EX.absent[k] })));   /* the arm is off: said, never a partial list */
      else if (o.lay === "grid" || o.lay === "list") {
        flat = el("div", "fnxm-flat"); flat.setAttribute("data-lay", o.lay);
        if (!list.length) flat.appendChild(el("p", "sbnone", XW.ctl.none));
        list.forEach(function (e) { flat.appendChild(draw1(e)); });
        box.appendChild(flat);
        G = groupsOf("roles", k, list);
      } else { G = groupsOf(o.lay, k, list, placer(r), o.place); box.appendChild(bands(G, o, k, draw1)); }
      if (o.legend && G && G.length) box.appendChild(legend(G, o.lay, k, o.tint));
      /* a card of another kind opens nothing: the page's click on a card (its list) is the function's, and the portrait draws functions only */
      box.addEventListener("click", function (ev) { if (ev.target.closest && ev.target.closest("[data-fnxm-card]")) ev.stopPropagation(); });
      return X.island(box, d.cardChain.slice(0, -1), width(o), 0, null,
        "the middle: " + list.length + " " + kname(k) + (list.length === 1 ? "" : "s") + " of " + d.ep);
    },
    /* every island but Today's: the middle's sheet, and its light or dark on the page's own palette (the cards inside follow it) */
    island: function (root, app, today, V) {
      if (today || !root.querySelector(M)) return;
      if (((V && V.opts) || {})["mid-light"] === "light") app.removeAttribute("data-theme"); else app.setAttribute("data-theme", "dark");
      if (!root.adoptedStyleSheets || typeof CSSStyleSheet === "undefined") return;
      if (!SHEET) { SHEET = new CSSStyleSheet(); SHEET.replaceSync(CSS); }
      if (root.adoptedStyleSheets.indexOf(SHEET) < 0) root.adoptedStyleSheets = root.adoptedStyleSheets.concat([SHEET]);
    },
    /* after each render (LAB.after): the middle a share of the portrait's height, the command all of it; no portrait, the endpoint
       lab's (560px). Read before written, and again whenever the portrait changes size */
    fit: function fit() {
      var jobs = [];
      [].forEach.call(document.querySelectorAll("#bl-stage .fnx-console"), function (con) {
        var port = null, mids = [], cmds = [];
        [].forEach.call(con.children, function (c) {
          var host = c.querySelector ? c.querySelector(":scope > .bl-island") : null, root = host && host.shadowRoot, q;
          if (root && (q = root.querySelector(M))) mids.push(q);
          else if (root && (q = root.querySelector(".fnx-cmd"))) cmds.push(q);
          else if (c.getAttribute && c.getAttribute("data-bl-f") === "portrait") port = c;
        });
        if (mids.length || cmds.length) jobs.push([port ? port.offsetHeight : REF, mids, cmds]);
        if (port && !port.__fnxFit && typeof ResizeObserver !== "undefined") { port.__fnxFit = 1; new ResizeObserver(function () { requestAnimationFrame(fit); }).observe(port); }
      });
      jobs.forEach(function (j) {
        j[1].forEach(function (m) { m.style.height = Math.round(j[0] * (+m.getAttribute("data-fnxm-h") || 100) / 100) + "px"; });
        j[2].forEach(function (m) { m.style.height = j[0] + "px"; });
      });
    },
    /* the shapes that draw one piece alone: the middle, the command (FNX_IN: function.js's own pieces) */
    variants: function () {
      var X = IN(), con = function (n) { return LAB.h("div.fnx-console", [n]); };
      return [{ id: "middle", name: "Middle", width: function (d, o) { return width(o); }, sketch: { dir: "col", rows: [[1, 1, 1, 1], [2, 2], [2, 2], [2, 2]] },
          summary: "The middle alone: the endpoint's head, a tab per kind, the lit kind's cards in bands by stage, its legend.",
          about: "The console's middle without the other pieces, as tall as the endpoint lab's console (560px) times its height slider: tune its layout, its tabs and its colours on their own. A function's card pressed is picked, as in the console. The page draws none today.",
          render: function (d, ctx) { return X.draw(d, ctx, false, false, function (d, ctx, it) { return con(FNX_MID.draw(d, ctx, X.picked(d, it).id)); }); } },
        { id: "command", name: "Command", width: function (d, o) { return window.FNX_CMD ? FNX_CMD.width(+(o || {})["cmd-size"] || 64) : null; }, sketch: { dir: "col", rows: [[1, 1, 1, 1, 1], [1, 1, 1, 1, 1], [1, 1, 1, 1, 1]] },
          summary: "The command alone: the six views and the eight parts, coloured by what they open, the corner bottom-right.",
          about: "The console's command without the other pieces, as tall as the endpoint lab's console (560px). A view pressed is still picked; with no portrait drawn, a view's sections are hatched. The page draws none today.",
          render: function (d, ctx) { return X.draw(d, ctx, false, false, function (d, ctx, it) { return window.FNX_CMD ? con(FNX_CMD.draw(d, ctx, X.picked(d, it), null, X.cmdIsl(d))) : null; }); } }];
    },
    options: function (vals, steps) {
      var on = ["middle"], only = ["console", "middle"], grouped = { "mid-lay": ["stages", "levels", "roles"] };
      var R = '<rect x="3" y="4" width="18" height="16" rx="2"/>', TB = function (inside) { return '<rect x="2.5" y="7" width="19" height="10" rx="2.5"/>' + inside; };
      var N = function (shape) { return '<rect x="2.5" y="7" width="13" height="10" rx="2.5" opacity=".45"/>' + shape; };
      LAB.icons({ fnxmband: '<rect x="3" y="3" width="18" height="5" rx="1.5"/><rect x="3" y="10" width="18" height="5" rx="1.5" stroke-dasharray="2 2"/><rect x="3" y="17" width="18" height="4" rx="1.5"/>' });
      return [
        { id: "mid-part", name: "the middle's part", icon: "layers", on: on, def: "fn", noLine: true, only: only,
          about: "Which kind of the endpoint's elements the middle draws, as its tabs (and the command's part cells) pick: the page's eight kinds. Kept out of the lines: a click, not a decision.",
          values: vals(EX.kinds.map(function (k) { return [k, kname(k), (XW.kinds[k] || {}).plain || "", inner(AE_DATA.icons[xColIco(k)])]; })) },
        { id: "mid-lay", name: "how the middle lays its cards", icon: "fnxmband", on: on, def: "stages", only: only,
          about: "The cards in bands by the stage of the request that reaches them (EDGE to ANSWER, an empty stage an open band: the standard of endpoint-stages.md), in rows by the walk's level (a function), in rows by role, wrapped, or one under another.",
          values: vals([["stages", "by stage", "A band per stage of the request, EDGE, GATE, INPUT, HANDLER, EFFECTS, ANSWER, in order; an empty one open and dashed, its line saying what would be there.", "@fnxmband"],
            ["levels", "by level", "A row per level of the function walk: L0 the handler, L1 what it calls. Another kind has no walk: its roles.", '<path d="M4 6h4M4 12h4M4 18h4"/><rect x="11" y="4" width="9" height="4" rx="1"/><rect x="11" y="10" width="9" height="4" rx="1"/><rect x="11" y="16" width="9" height="4" rx="1"/>'],
            ["roles", "by role", "A row per role, its colour the role's, as the chips name them.", '<circle cx="5" cy="6" r="2" fill="currentColor"/><circle cx="5" cy="12" r="2"/><circle cx="5" cy="18" r="2" fill="currentColor" fill-opacity=".4"/><path d="M10 6h10M10 12h10M10 18h10"/>'],
            ["grid", "wrapped", "The cards wrapped, no bands.", "@layout-grid"], ["list", "one under another", "The cards in one column, no bands.", "@layout-list"]]) },
        { id: "mid-axis", name: "the middle's bands", icon: "rows-3", on: on, def: "rows", only: only, when: grouped,
          about: "The bands one under another (the middle scrolls down), or side by side (it scrolls across), as the endpoint lab's two axes.",
          values: vals([["rows", "rows", "One band under another.", "@rows-3"], ["cols", "columns", "The bands side by side, a card wide each.", "@columns-3"]]) },
        { id: "mid-place", name: "a card in several stages", icon: "copy", on: on, def: "first", only: only, when: { "mid-lay": ["stages"] },
          about: "A table read at GATE and written at HANDLER, a test that pins two endings: drawn once at its first stage with the others as initials (the endpoint lab's first touch), or in every stage it reaches.",
          values: vals([["first", "first stage", "Once, at the first stage that reaches it; the others as initials under it.", '<rect x="3" y="4" width="12" height="8" rx="2"/><path d="M5 17h3M10 17h3" stroke-width="2.5"/>'],
            ["every", "every stage", "In each stage that reaches it: the same card more than once.", '<rect x="3" y="3" width="12" height="7" rx="2"/><rect x="9" y="14" width="12" height="7" rx="2"/>']]) },
        { id: "mid-across", name: "the middle's width", icon: "ruler", on: on, def: "2", only: only, slide: { unit: " across" }, values: steps(1, 4, 1, " across"),
          about: "How many cards wide the middle is at the widest density (100%): narrower densities fit more to a row in the same width." },
        { id: "mid-h", name: "the middle's height", icon: "arrow-up-down", on: on, def: "100", only: only, slide: { unit: "%" }, values: steps(50, 100, 5, "%"),
          about: "The middle's height as a share of the portrait's beside it: 100 as tall, lower to sit a little short of it. Its bands scroll inside. With no portrait drawn, a share of the endpoint lab's 560px." },
        { id: "mid-head", name: "the middle's head", icon: "panel-top", on: on, def: "shown", only: only,
          about: "The line at the top: the method, the path, the entity, how many paths and endings the endpoint has.",
          values: vals([["shown", "shown", "The endpoint's line at the top.", "@eye"], ["hidden", "hidden", "No line: the tabs at the top.", "@eye-off"]]) },
        { id: "mid-tabs", name: "the tabs' glyph", icon: "sparkles", on: on, def: "ghost", only: only,
          about: "The kind's glyph on its tab: a large faint watermark behind the word (the endpoint lab's), small before the word, or the glyph alone, the word on the hover.",
          values: vals([["ghost", "watermark", "The glyph large and faint at the tab's right, behind the word: the endpoint lab's.", TB('<path d="M15 9l4 3-4 3" opacity=".45" stroke-width="2.5"/><path d="M5 12h6"/>')],
            ["inline", "before the word", "A small glyph, then the word.", TB('<circle cx="6.5" cy="12" r="1.8" fill="currentColor"/><path d="M10 12h8"/>')],
            ["glyph", "glyph alone", "Only the glyph, the tabs narrow; the word on the hover.", TB('<circle cx="12" cy="12" r="2.2" fill="currentColor"/>')]]) },
        { id: "mid-tabn", name: "the tabs' count", icon: "hash", on: on, def: "pill", only: only,
          about: "How many of that kind the endpoint has, at the tab's right: in a pill, a box, a circle, bare, or not at all.",
          values: vals([["pill", "pill", "In a pill: the endpoint lab's.", N('<rect x="15" y="9" width="7" height="6" rx="3"/>')], ["rect", "box", "In a small box.", N('<rect x="15" y="9" width="7" height="6" rx="1"/>')],
            ["circle", "circle", "In a circle.", N('<circle cx="18.5" cy="12" r="3.5"/>')], ["bare", "bare", "The number alone.", N('<path d="M17.5 10.2l1.5-1.2v6"/>')], ["off", "none", "No count.", N("")]]) },
        { id: "mid-tabsh", name: "the tabs' shape", icon: "square", on: on, def: "rect", only: only,
          about: "The tab's own shape, as the endpoint lab's shape switch.",
          values: vals([["rect", "rounded", "Corners rounded a little: the endpoint lab's.", '<rect x="3" y="7" width="18" height="10" rx="2.5"/>'], ["round", "round", "Corners rounded more.", '<rect x="3" y="7" width="18" height="10" rx="4.5"/>'],
            ["pill", "pill", "Ends fully round.", '<rect x="3" y="7" width="18" height="10" rx="5"/>'], ["square", "square", "Square corners.", '<rect x="3" y="7" width="18" height="10"/>'],
            ["cut", "cut corner", "The top-right corner cut, as a console key.", '<path d="M3 7h14l4 4v6H3z"/>']]) },
        { id: "mid-tabf", name: "the tabs' fill", icon: "paintbrush", on: on, def: "valley", only: only,
          about: "How a tab is filled with its colour, as the endpoint lab's pattern switch: the SC2 valley, a flat tint, a glow from the top, a hatch, or none.",
          values: vals([["valley", "valley", "A glow from the edges in, the lit tab stronger: the endpoint lab's.", R + '<rect x="8" y="9" width="8" height="6" rx="2" opacity=".4"/>'], ["flat", "flat", "One flat tint, the lit tab twice as strong.", '<rect x="3" y="4" width="18" height="16" rx="2" fill="currentColor" fill-opacity=".35"/>'],
            ["glow", "glow", "A tint from the top, fading down.", R + '<path d="M5 8h14" stroke-width="3" opacity=".5"/>'], ["hatch", "hatch", "Diagonal stripes of the colour.", R + '<path d="M7 20L17 4M3 14l7-10M14 20l7-11" opacity=".5"/>'],
            ["none", "none", "The panel's ground; only the border carries the colour.", R]]) },
        { id: "mid-tabint", name: "the tabs' strength", icon: "sun", on: on, def: "dim", only: only, when: { "mid-tabf": ["valley", "flat", "glow", "hatch"] },
          about: "How much colour the fill takes, as the endpoint lab's intensity: dim (its pick), normal, bold.",
          values: vals([["dim", "dim", "A faint fill: the endpoint lab's.", '<circle cx="12" cy="12" r="7" fill="currentColor" fill-opacity=".15"/>'], ["normal", "normal", "A middle fill.", '<circle cx="12" cy="12" r="7" fill="currentColor" fill-opacity=".45"/>'],
            ["bold", "bold", "A strong fill.", '<circle cx="12" cy="12" r="7" fill="currentColor" fill-opacity=".85"/>']]) },
        { id: "mid-tabc", name: "the tabs' colours", icon: "palette", on: on, def: "kind", only: only,
          about: "Which colour each tab wears: its kind's (the page's colour for that kind), only the open one's (the endpoint lab's focus), the accent on every tab, or none but the accent on the open one.",
          values: vals([["kind", "each its kind's", "Every tab in its kind's colour: function indigo, table teal, test green, gate amber.", '<rect x="2" y="8" width="6" height="8" rx="1.5" fill="#6366f1" stroke="none"/><rect x="9" y="8" width="6" height="8" rx="1.5" fill="#14b8a6" stroke="none"/><rect x="16" y="8" width="6" height="8" rx="1.5" fill="#eab308" stroke="none"/>'],
            ["focus", "the open one", "Only the open tab in its kind's colour, the rest grey: the endpoint lab's focus.", '<rect x="2" y="8" width="6" height="8" rx="1.5" opacity=".35"/><rect x="9" y="8" width="6" height="8" rx="1.5" fill="#6366f1" stroke="none"/><rect x="16" y="8" width="6" height="8" rx="1.5" opacity=".35"/>'],
            ["accent", "the accent", "Every tab in the accent.", '<rect x="2" y="8" width="6" height="8" rx="1.5" fill="currentColor" fill-opacity=".6" stroke="none"/><rect x="9" y="8" width="6" height="8" rx="1.5" fill="currentColor" fill-opacity=".6" stroke="none"/><rect x="16" y="8" width="6" height="8" rx="1.5" fill="currentColor" fill-opacity=".6" stroke="none"/>'],
            ["mono", "grey", "Grey tabs, the open one in the accent.", '<rect x="2" y="8" width="6" height="8" rx="1.5" opacity=".35"/><rect x="9" y="8" width="6" height="8" rx="1.5" fill="currentColor" stroke="none"/><rect x="16" y="8" width="6" height="8" rx="1.5" opacity=".35"/>']]) },
        { id: "mid-tint", name: "the middle's colour", icon: "palette", on: on, def: "100", only: only, slide: { unit: "%" }, values: steps(0, 100, 10, "%"),
          about: "How much of each colour the middle keeps, on its tabs, chips, band swatches and legend: 100 the page's colours, 0 all grey. The cards keep the page's own." },
        { id: "mid-chips", name: "the middle's roles", icon: "tags", on: on, def: "shown", only: only,
          about: "The lit kind's roles under the tabs, each with its colour and count; a chip pressed keeps that role only.",
          values: vals([["shown", "shown", "A chip per role under the tabs.", "@eye"], ["hidden", "hidden", "No chips.", "@eye-off"]]) },
        { id: "mid-legend", name: "the middle's legend", icon: "list", on: on, def: "shown", only: only,
          about: "The line at the bottom: each stage's swatch, solid where it holds something and dashed where it is open (by role: each role's colour and count).",
          values: vals([["shown", "shown", "The legend at the bottom.", "@eye"], ["hidden", "hidden", "No legend.", "@eye-off"]]) },
        { id: "mid-light", name: "the middle: light or dark", icon: "moon", on: on, def: "dark", only: only,
          about: "The middle's palette and its cards': the page's own dark (the endpoint lab's console is dark) or its light, as captured.",
          values: vals([["dark", "dark", "The page's dark palette, the cards dark with it.", "@moon"], ["light", "light", "The page's light palette, as captured.", "@sun"]]) }];
    }
  };
})();
