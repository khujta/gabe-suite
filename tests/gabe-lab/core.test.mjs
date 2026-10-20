/* gabe-lab battery - core.test.mjs: the kit's pure core under node, no browser (ported from the kit-core smoke test).
 *   the hyperscript, config defaults and validation, block registry, the line grammar (every variant x density x mode
 *   line round-trips and lints clean), lint, hash, storage, rulings, drawing and gating, icons, glyphs, capture helpers.
 * The capture-access part needs a DOM: it runs over jsdom when jsdom resolves (npm i jsdom somewhere, or JSDOM_DIR=<the
 * directory that holds node_modules/jsdom>) and is skipped with a note otherwise; the browser tier covers it anyway. */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";
import { ok, eq, note, finish, SK } from "./lib.mjs";

var KIT = join(SK, "kit");
globalThis.window = globalThis;
function quiet(fn) {
  var msgs = [], old = console.error;
  console.error = function (m) { msgs.push(String(m)); };
  try { fn(); } finally { console.error = old; }
  return msgs;
}

for (var f of ["lab-icons.js", "lab-glyphs.js", "lab-core.js", "lab-core-lines.js", "lab-capture.js"]) await import(pathToFileURL(join(KIT, f)).href);
var LAB = globalThis.LAB, _ = LAB._, h = LAB.h;
var realBlock = LAB.block;
LAB.block = function (d) { if (d && d.id) LAB.unregister(d.id); return realBlock(d); };
var KIT_VERSION = readFileSync(join(KIT, "VERSION"), "utf8").trim();
ok(/^\d+\.\d+\.\d+$/.test(KIT_VERSION), "kit/VERSION is x.y.z (" + KIT_VERSION + ")");
ok(typeof LAB === "object" && LAB.version === KIT_VERSION, "kit loads in node, and LAB.version equals kit/VERSION (" + KIT_VERSION + ")", "LAB.version is " + LAB.version);

/* ---------- hyperscript ---------- */
eq(h("p.a", { title: 'x"<y' }, "<b>&'").__html, '<p class="a" title="x&quot;&lt;y">&lt;b&gt;&amp;&#39;</p>', "LAB.h escapes text and attributes");
eq(h("div", LAB.raw("<i>ok</i>"), null, false, "", [h("b", "n")]).__html, "<div><i>ok</i><b>n</b></div>", "LAB.h keeps Raw, skips empties, flattens arrays");
eq(h("img", { src: "a.png", alt: "" }).__html, '<img src="a.png" alt="">', "LAB.h void tag img");
eq(h("source", { src: "a" }).__html, '<source src="a">', "LAB.h void tag source");
eq(h("input", { disabled: true, hidden: false }).__html, "<input disabled>", "LAB.h boolean attrs");
eq(h("div", { class: "x y" }, "t").__html, '<div class="x y">t</div>', "LAB.h class attr merges");

/* ---------- config ---------- */
var errs = quiet(function () { LAB.config({}); LAB.config(); });
var c = LAB.config();
ok(errs.length === 0 && c.N === 4 && c.modes.length === 1 && c.single && c.iconSets.length === 3 && c.skins.length === 2 && c.storage === "gabe-lab", "empty config -> defaults (4 densities, one mode, 3 icon sets, 2 skins)");
errs = quiet(function () { LAB.config({ densities: ["a"], modes: [{ id: "Bad Id", density: 1 }], storage: "a:b", skins: [{ id: "x" }, { id: "x" }] }); });
ok(errs.length >= 3, "bad config is named on console.error", errs.join(" | "));
LAB.config({});

/* ---------- a rich test block ---------- */
function mkDef(id) {
  var partDraw = function (pid) {
    return function (d, ctx) {
      var l = ctx.c(pid);
      if (pid === "head") return ctx.f("title", h("h3", { class: "t-" + l }, d.title));
      return ctx.f("tags", h("p", { class: "m-" + l }, d.tags.join(" "))) || ctx.f("meta", h("span", d.meta));
    };
  };
  return {
    id: id, title: "Test " + id, what: "a test block", icon: "list", width: { 1: 200, 3: 320 },
    states: [{ key: "typical", label: "Typical" }, { key: "empty", label: "Empty" }, { key: "busy.state", label: "Busy", base: "typical", derive: function () {} }],
    extract: function () { return null; },
    fields: [
      { id: "title", label: "Title", group: "Core", prio: 1 },
      { id: "sub", label: "Subtitle", group: "Core", prio: 2 },
      { id: "note", label: "Note", group: "Core", prio: 3 },
      { id: "badge", label: "Badge", group: "New", prio: 3, isNew: true },
      { id: "meta", label: "Meta", group: "Extra", prio: 2, only: ["cards", "rows"] },
      { id: "tags", label: "Tags", group: "Extra", prio: 4 },
      { id: "extra", label: "Extra", short: "xtra", group: "Extra", prio: 4, today: "hide" }
    ],
    parts: [
      { id: "head", name: "Heading", field: "title", what: "the title", draw: partDraw("head"), styles: [{ id: "plain", name: "Plain", rec: true, summary: "x" }, { id: "bold", name: "Bold", summary: "y" }, { id: "chip", name: "Chip", summary: "z" }] },
      { id: "meta", name: "Meta line", what: "the meta", draw: partDraw("meta"), only: ["cards"], styles: [{ id: "list", name: "List", rec: true }, { id: "inline", name: "Inline" }, { id: "dots", name: "Dots" }] }
    ],
    variants: [
      { id: "cards", name: "Cards", rec: true, summary: "s", sketch: [[1, 3, 0, 1], [5]], render: function (d, ctx) {
        return h("div.cards", ctx.arrange([["head", ctx.part("head")], ["meta", ctx.part("meta"), h("small", "corner")]]),
          ctx.f("sub", h("p", d.sub)), ctx.f("note", h("p", d.note)), ctx.f("badge", LAB.raw("  <my-badge>New</my-badge>")), ctx.fi("extra", h("i", "x")), ctx.more(), ctx.more());
      } },
      { id: "rows", name: "Rows", summary: "r", prio: { note: 1 }, sketch: { dir: "col", rows: [[1], [4]] }, render: function (d, ctx) {
        return h("div.rows", ctx.f("title", h("b", d.title)), ctx.f("note", h("p", d.note)), ctx.f("tags", h("p", d.tags.join(","))), ctx.ic("search"), ctx.ic("zzz-missing"));
      } },
      { id: "tile", name: "Tile", summary: "t", parts: { head: "bold" }, glyph: "@star", width: 120, render: function (d, ctx) {
        return h("div.tile", ctx.part("head"), ctx.f("sub", h("p", d.sub)), ctx.more());
      } }
    ],
    options: [
      { id: "mood", name: "Mood", def: "calm", values: [["calm", "Calm"], ["loud", "Loud"], ["x.y", "Dotted"]] },
      { id: "dense", name: "Dense", def: "off", values: [["off", "Off"], ["on", "On"]], only: ["rows"] },
      { id: "nl", name: "No line", def: "a", values: [["a", "A"], ["b", "B"]], noLine: true }
    ],
    order: [{ id: "head", label: "Head" }, { id: "meta", label: "Meta" }], orderRec: "head/meta", heads: { "2": "More" }
  };
}
var DATA = { title: "Hello <T>", sub: "Sub", note: "Note", tags: ["a", "b"], meta: "m" };
errs = quiet(function () { LAB.block(mkDef("tb")); });
eq(errs.length, 0, "a valid block registers with no console.error", errs.join(" | "));
ok(LAB.defs().tb && LAB.def("tb").variants.length === 3 && LAB.blockList().length === 1, "LAB.defs / LAB.def / LAB.blockList");

/* ---------- registry id grammar ---------- */
errs = quiet(function () { LAB.block({ id: "Bad_Id" }); });
ok(errs.length === 1 && /Bad_Id/.test(errs[0]) && !LAB.defs().Bad_Id, "an illegal block id triggers console.error and is not registered", errs.join("|"));
var bd = mkDef("tb2"); bd.fields[1].id = "more"; bd.options[0].id = "Mood"; bd.states[1].key = "Up";
bd.parts[0].styles.push({ id: "plain" }); bd.variants[1].parts = { head: "nope" }; bd.fields.push({ id: "mode", label: "m", prio: 1 });
errs = quiet(function () { LAB.block(bd); });
ok(errs.some(function (e) { return /field id "more" is reserved/.test(e); }), "reserved field id named");
ok(errs.some(function (e) { return /option id "Mood" must match/.test(e); }), "bad option id named");
ok(errs.some(function (e) { return /state key "Up" must match/.test(e); }), "bad state key named");
ok(errs.some(function (e) { return /style id "plain" is used twice/.test(e); }), "duplicate style id named");
ok(errs.some(function (e) { return /unknown style "nope"/.test(e); }), "variant parts naming an unknown style is named");
ok(errs.some(function (e) { return /field id "mode" is reserved/.test(e); }), "reserved field id 'mode' named");
errs = quiet(function () { realBlock({ id: "nov", states: [{ key: "a" }], variants: [] }); });
ok(errs.length >= 1, "a block with no variants is refused loudly");
delete LAB.defs().tb2;

/* ---------- elements, option.on / when, part.reads: what the rail's light is declared from ---------- */
var el = mkDef("tb3");
el.elements = [{ id: "edge", label: "Edge", icon: "panel-left", what: "the side rule" }];
el.options.push({ id: "side", name: "Side", icon: "panel-left", on: ["edge", "title"], def: "l", values: [["l", "Left", "", "@arrow-left"], ["r", "Right", "", "@arrow-right"]] });
el.options.push({ id: "width", name: "Width", on: "edge", when: { side: "r" }, values: [["1", "Thin"], ["2", "Thick"]] });
el.parts[0].reads = ["title", "sub"];
errs = quiet(function () { LAB.block(el); });
var ed = LAB.def("tb3");
ok(errs.length === 0 && ed.elements[0].label === "Edge" && ed.options[3].on.join() === "edge,title" && ed.options[4].on.join() === "edge" && ed.options[4].when.side.join() === "r",
  "SILENT: elements, on (a list or one id), when and reads register with no error; on and when are normalised to lists", errs.join(" | "));
ok(ed.options[0].on === null, "...and an option with no on keeps on null (the recorded light applies)");
var eb = function (fn) { var d = mkDef("tb4"); d.elements = [{ id: "edge", label: "Edge" }]; fn(d); return quiet(function () { LAB.block(d); }); };
errs = eb(function (d) { d.options.push({ id: "o1", on: ["nowhere"], values: [["a", "A"]] }); });
ok(errs.length === 1 && /option "o1" on names "nowhere", which is neither a field nor an element/.test(errs[0]), "FIRES: an on naming no field or element is named", errs.join(" | "));
errs = eb(function (d) { d.elements.push({ id: "title" }); });
ok(errs.length === 1 && /element id "title" is also a field id/.test(errs[0]), "FIRES: an element id equal to a field id is named", errs.join(" | "));
errs = eb(function (d) { d.elements.push({ id: "mood" }); });
ok(errs.length === 1 && /element id "mood" is also an option id/.test(errs[0]), "FIRES: an element id equal to an option id is named", errs.join(" | "));
errs = eb(function (d) { d.options.push({ id: "o2", on: [], values: [["a", "A"]] }); });
ok(errs.length === 1 && /option "o2" has an empty on/.test(errs[0]), "FIRES: an empty on is named", errs.join(" | "));
errs = eb(function (d) { d.options.push({ id: "o3", when: { mood: ["zzz"] }, values: [["a", "A"]] }); d.options.push({ id: "o4", when: { nope: "a" }, values: [["a", "A"]] }); });
ok(errs.length === 2 && /when\.mood names "zzz"/.test(errs[0]) && /when names "nope", which is not another option/.test(errs[1]), "FIRES: a when on an unknown option or value is named", errs.join(" | "));
errs = eb(function (d) { d.options.push({ id: "o5", when: { mood: [] }, values: [["a", "A"]] }); });
ok(errs.length === 1 && /option "o5" when\.mood lists no value, so the option never shows/.test(errs[0]), "FIRES: a when that lists no value (the option could never show) is named", errs.join(" | "));
errs = eb(function (d) { d.options.push({ id: "o6", when: { mood: ["loud"] }, values: [["a", "A"]] }); d.options.push({ id: "o7", when: { o6: ["a"] }, values: [["b", "B"]] }); });
ok(errs.length === 1 && /option "o7" when names "o6", which has a when of its own/.test(errs[0]), "FIRES: a when naming an option that has a when of its own (a chain, so a cycle, can hide both) is named", errs.join(" | "));
errs = eb(function (d) { d.parts[0].reads = ["title", "ghost"]; });
ok(errs.length === 1 && /part "head" reads names unknown field "ghost"/.test(errs[0]), "FIRES: a part reads naming an unknown field is named", errs.join(" | "));
delete LAB.defs().tb3; delete LAB.defs().tb4;

/* ---------- the round trip over scenarios: N densities, one or two modes ---------- */
var SCEN = [
  { name: "N4 two modes", cfg: { densities: ["G", "C", "B", "F"], modes: [{ id: "compact", density: 2 }, { id: "balanced", density: 3 }] } },
  { name: "N3 two modes", cfg: { densities: ["Lean", "Standard", "Rich"], modes: [{ id: "compact", density: 1 }, { id: "comfortable", density: 3 }], skins: [{ id: "today" }, { id: "apple" }] } },
  { name: "N2 one mode", cfg: { densities: ["Less", "More"] } },
  { name: "N6 one mode", cfg: { densities: ["a", "b", "c", "d", "e", "f"], modes: [{ id: "only", density: 4 }] } },
  { name: "N5 three modes", cfg: { densities: ["a", "b", "c", "d", "e"], modes: [{ id: "m1", density: 1 }, { id: "m2", density: 3 }, { id: "m3", density: 5 }] } }
];
SCEN.forEach(function (sc) {
  LAB.config(sc.cfg); LAB.env({ storage: null, hash: null });
  var def = LAB.block(mkDef("tb")), N = LAB.config().N, modes = LAB.config().modeIds, total = 0, bad = [];
  def.variants.forEach(function (variant) {
    for (var d = 1; d <= N; d++) modes.forEach(function (mode) {
      var v = LAB.baseDefaults(def); LAB.flat(LAB.stash(v), mode);
      v.variant = variant.id; v.density = d; v.skin = LAB.config().skins[LAB.config().skins.length - 1].id;
      v.opts.mood = d % 2 ? "loud" : "x.y"; if (variant.id === "rows") v.opts.dense = "on";
      v.parts = { head: d % 2 ? "chip" : "plain" }; if (variant.id === "cards") v.parts.meta = "dots";
      v.fields = d % 3 === 0 ? { sub: "hide", note: "show", more: "hide" } : d % 3 === 1 ? { tags: "fold" } : {};
      v.order = d % 2 ? "meta,head" : "";
      LAB.stash(v);
      var line = LAB.line("tb", v, mode), got = LAB.parseLine(line), back = got && LAB.line("tb", LAB.modeView(got.v, mode), mode);
      total++;
      if (back !== line) bad.push(line + "\n   -> " + back);
      var l2 = LAB.lintLine(line);
      if (!l2.ok) bad.push("lint: " + line + " " + l2.problems.join(";"));
      var chk = LAB.parseBlock(LAB.text("tb", v), "tb");
      if (!chk) bad.push("parseBlock null for " + line);
    });
  });
  ok(bad.length === 0, sc.name + ": " + total + " variant x density x mode lines round-trip and lint clean", bad.slice(0, 2).join("\n"));
});

/* ---------- pins, looks, options, order in detail (N4 two modes) ---------- */
LAB.config(SCEN[0].cfg); LAB.env({ storage: null, hash: null });
var def = LAB.def("tb") && LAB.block(mkDef("tb"));
var v0 = LAB.baseDefaults(def);
var line0 = LAB.line("tb", LAB.modeView(v0, "compact"), "compact");
ok(/^block:tb mode=compact variant=cards density=2 icons=line skin=today /.test(line0) && / \| auto: /.test(line0) && line0.indexOf("pinned") < 0, "base line head + auto, no pins", line0);
ok(/head\.style=plain/.test(line0) && /meta\.style=list/.test(line0), "line names every look the variant draws");
var pl = "block:tb mode=balanced variant=rows density=3 icons=tint skin=apple mood=loud dense=on order=meta,head head.style=bold | pinned: sub=hide tags=show more=hide | auto: title=show";
var pr = LAB.parseLine(pl);
ok(pr && pr.id === "tb" && pr.mode === "balanced" && pr.v.mode === "balanced" && pr.v.variant === "rows" && pr.v.density === 3 && pr.v.icons === "tint" && pr.v.skin === "apple", "parseLine reads head tokens");
ok(pr.v.opts.mood === "loud" && pr.v.opts.dense === "on" && pr.v.order === "meta,head" && pr.v.parts.head === "bold", "parseLine reads options, order, looks");
ok(pr.v.fields.sub === "hide" && pr.v.fields.tags === "show" && pr.v.fields.more === "hide" && !("title" in pr.v.fields), "pins read, auto: ignored on load");
var rt = LAB.line("tb", LAB.modeView(pr.v, "balanced"), "balanced");
ok(rt.indexOf("| pinned: sub=hide tags=show more=hide") > 0 && /head\.style=bold/.test(rt), "pins and looks round-trip", rt);
var tb = LAB.parseBlock(line0 + "  " + pl.replace("mode=balanced", "mode=balanced"), "tb");
ok(tb && tb.v.modes.compact.variant === "cards" && tb.v.modes.balanced.variant === "rows", "run-together paste (two lines, one row) splits and loads both modes");
eq(LAB.splitLines("block:a x=1 block:b y=2\nblock:c").length, 3, "splitLines: run-together + newline = 3 lines");
eq(LAB.splitLines("block:a x=1\r\nblock:b").length, 2, "splitLines: CRLF");
var legacy = LAB.parseLine("block:tb variant=tile density=3 icons=line skin=today | pinned: tags=hide");
ok(legacy.mode === null && legacy.v.mode === "balanced" && legacy.v.modes.compact.variant === "tile" && legacy.v.modes.compact.density === 2 && legacy.v.modes.compact.fields.tags === "hide", "legacy line without mode= maps to the nearest mode and seeds the other");
var withComment = LAB.parseLine("block:tb mode=compact variant=cards density=2 icons=line skin=today   # recommended, untouched");
ok(withComment && withComment.v.variant === "cards", "a trailing '# …' comment is ignored");

/* ---------- lint ---------- */
var lint = LAB.lintLine("block:tb mode=compact variant=cards frobnicate=1 density=9 head.style=wild nope.style=a mode=zz sub=maybe more=show mood=purple order=head,zzz | pinned: tags=show | bogus: x");
ok(!lint.ok && lint.id === "tb", "lintLine fails a line with bad tokens");
["frobnicate=1", "density \"9\"", "head\" has no look \"wild", "no part \"nope\"", "unknown mode \"zz\"", "field \"sub\" state \"maybe\"", "\"more\" takes only hide", "no value \"purple\"", "unknown part", "bogus:"].forEach(function (needle) {
  ok(lint.problems.some(function (p) { return p.indexOf(needle) >= 0; }), "lintLine names: " + needle, lint.problems.join(" || "));
});
ok(LAB.lintLine("block:zzz variant=a").problems[0].indexOf('unknown block "zzz"') >= 0, "lintLine names an unknown block");
ok(LAB.lintLine("hello world").problems.length === 1 && LAB.lintLine("").ok && LAB.lintLine("# note").skip, "lintLine: non-block line flagged, blank / comment skipped");
ok(LAB.lintLine("block:tb variant=cards variant=rows").problems.some(function (p) { return /repeated/.test(p); }), "lintLine names a repeated token");
ok(LAB.lintLine(line0).ok && LAB.lintLine(line0).mode === "compact", "lintLine passes a generated line (auto: included)");
ok(LAB.parseLine("block:tb variant=cards frob=1 density=2 head.style=zzz").v.variant === "cards", "parseLine skips unknown tokens and keeps the rest");

/* ---------- single-mode config ---------- */
LAB.config({ densities: ["Less", "More"] }); LAB.env({ storage: null, hash: null }); LAB.block(mkDef("tb"));
var sv = LAB.baseDefaults(LAB.def("tb"));
var sl = LAB.line("tb", sv, "default");
ok(sl.indexOf("mode=") < 0 && sl.indexOf("block:tb variant=") === 0, "a single-mode config omits mode= from the line", sl);
eq(LAB.text("tb", sv).split("\n").length, 1, "single-mode text is one line");
ok(LAB.hashOf(sv).indexOf("&m=") < 0, "single-mode hash omits m=");
ok(LAB.parseLine(sl).v.mode === "default", "a line without mode= loads into the only mode");

/* ---------- hash ---------- */
LAB.config(SCEN[0].cfg); LAB.block(mkDef("tb")); var D4 = LAB.def("tb");
var hv = LAB.parseLine(pl).v; hv.state = "empty"; hv.view = "focus"; hv.today = false; hv.marks = true;
var hs = LAB.hashOf(hv);
ok(/^s=empty&m=balanced&v=rows&d=3&i=tint&skin=apple&view=focus&today=0&marks=1&o=mood:loud,dense:on,nl:a&c=head:bold&f=sub:hide,tags:show,more:hide&ord=meta,head$/.test(hs), "hashOf grammar", hs);
var hr = LAB.readHash("tb", LAB.baseDefaults(D4), hs);
ok(hr.state === "empty" && hr.mode === "balanced" && hr.variant === "rows" && hr.density === 3 && hr.icons === "tint" && hr.skin === "apple" && hr.view === "focus" && hr.today === false && hr.marks === true, "readHash restores the view");
ok(LAB.line("tb", LAB.modeView(hr, "balanced"), "balanced") === LAB.line("tb", LAB.modeView(hv, "balanced"), "balanced"), "hash round-trips to the same line");
var hp = LAB.readHash("tb", LAB.baseDefaults(D4), "#view=parts&d=zz&v=nope&i=pixel&skin=nope&o=mood:nope&f=sub:loud,zzz:show&c=head:wild&m=nope");
ok(hp.view === "parts" && hp.density === 2 && hp.variant === "cards" && hp.icons === "line" && hp.opts.mood === "calm" && Object.keys(hp.fields).length === 0 && Object.keys(hp.parts).length === 0 && hp.mode === "compact", "readHash ignores every invalid token");
ok(LAB.readHash("tb", LAB.baseDefaults(D4), "#%E0%A4%A&s=typical").state === "typical", "readHash survives a bad %-escape");
LAB.env({ hash: { get: function () { return "#d=4&v=tile"; }, set: function (s) { this.v = s; } } });
var hh = LAB.readHash("tb", LAB.baseDefaults(D4));
ok(hh.variant === "tile" && hh.density === 4, "readHash reads the injected hash");
LAB.writeHash(hh); ok(LAB.env().hash.v.indexOf("#s=typical") === 0, "writeHash goes through the injected hash");
LAB.env({ hash: null });

/* ---------- storage, rulings, start ---------- */
var mem = {}, store = { getItem: function (k) { return k in mem ? mem[k] : null; }, setItem: function (k, v) { mem[k] = String(v); }, removeItem: function (k) { delete mem[k]; } };
LAB.config(Object.assign({ storage: "tidy-lab" }, SCEN[0].cfg)); LAB.env({ storage: store, hash: null }); LAB.block(mkDef("tb")); D4 = LAB.def("tb");
LAB.setLabSkin("apple"); LAB.setLabMode("balanced");
ok(mem["tidy-lab::skin"] === "apple" && mem["tidy-lab::mode"] === "balanced", "lab-wide keys are <storage>::<key>", Object.keys(mem).join(","));
var sv2 = LAB.settingsOf("tb"); ok(sv2.mode === "balanced" && sv2.skin === "apple", "settingsOf opens in the lab mode and skin");
sv2.variant = "rows"; sv2.density = 4; LAB.stash(sv2); LAB.persist("tb", sv2);
ok(typeof mem["tidy-lab:tb"] === "string" && mem["tidy-lab:tb"].split("\n").length === 2, "block lines are <storage>:<blockId>, one per mode", Object.keys(mem).join(","));
ok(LAB.settingsOf("tb", "balanced").variant === "rows" && LAB.settingsOf("tb", "compact").variant === "cards" && LAB.isOwn("tb"), "saved lines reload per mode");
LAB.persist("tb", LAB.defaultsOf("tb")); ok(!("tidy-lab:tb" in mem), "persisting the defaults forgets the stored lines");
LAB.saveMode("tb", "compact", Object.assign(LAB.settingsOf("tb"), { variant: "tile", density: 1 }));
ok(LAB.settingsOf("tb", "compact").variant === "tile" && LAB.settingsOf("tb", "balanced").variant === "cards", "saveMode sets one mode and leaves the other");
LAB.store.del("tb");
var d1 = mkDef("tb"); d1.start = ["block:tb mode=compact variant=rows density=1 icons=line skin=today", "block:tb mode=balanced variant=rows density=4 icons=line skin=today"];
LAB.block(d1);
eq(LAB.defaultsOf("tb", "compact").variant, "rows", "def.start beats the base defaults");
globalThis.LAB_RULINGS = { tb: { at: "2026-01-01", lines: ["block:tb mode=compact variant=tile density=2 icons=none skin=today head.style=chip", "block:tb mode=balanced variant=cards density=3 icons=none skin=today"] } };
var rd = LAB.defaultsOf("tb", "compact");
ok(rd.variant === "tile" && rd.icons === "none" && LAB.defaultsOf("tb", "balanced").variant === "cards" && rd.parts.head === "chip", "LAB_RULINGS beats def.start");
ok(LAB.markedVariant("tb", "compact") === "tile" && LAB.markedVariant("tb", "balanced") === "cards" && LAB.markedLook("tb", "head", "compact") === "chip", "stars follow the ruled variant (per mode) and ruled looks");
delete globalThis.LAB_RULINGS;
ok(LAB.markedVariant("tb", "compact") === "cards" && LAB.markedLook("tb", "head") === "plain", "without a ruling the stars are the block's own rec");
LAB.block(mkDef("tb")); LAB.env({ storage: null, hash: null });
ok(LAB.store.get("tb") === null && LAB.labMode() === "compact", "no storage -> reads null, defaults hold");

/* ---------- drawing: ctx gating, markers, folds ---------- */
LAB.config(SCEN[0].cfg); LAB.block(mkDef("tb")); D4 = LAB.def("tb");
function view(variant, d, extra) { var v = LAB.baseDefaults(D4); v.variant = variant; v.density = d; v.fields = {}; Object.keys(extra || {}).forEach(function (k) { v[k] = extra[k]; }); LAB.stash(v); return v; }
var html = LAB.draw("tb", view("cards", 2), DATA);
ok(/class="bv bv-tb bv-tb-cards bv-d2 bv-i-line bv-skin-today"/.test(html), "piece root classes", html.slice(0, 120));
ok(html.indexOf("Hello &lt;T&gt;") > 0 && html.indexOf("data-bl-f=\"title\"") > 0, "field text escaped, fields marked data-bl-f");
ok((html.match(/class="bv-more"/g) || []).length === 1 && /<details class="bv-more" data-bl-f="more">/.test(html), "ctx.more draws one disclosure even when called twice (idempotent)");
ok(/<my-badge data-bl-f="badge">/.test(LAB.draw("tb", view("cards", 3), DATA)) || /my-badge data-bl-f="badge"/.test(LAB.draw("tb", view("cards", 3), DATA)), "mark() handles a hyphenated custom tag with leading whitespace");
ok(LAB.draw("tb", view("cards", 1), DATA).indexOf("Note</p>") < 0 && LAB.draw("tb", view("cards", 4), DATA).indexOf("Note</p>") > 0, "density gates a field: hidden at 1, shown at 4");
eq(LAB.fieldState("tb", view("cards", 2), "note"), "fold", "fieldState: prio 3 at density 2 folds");
eq(LAB.fieldState("tb", view("cards", 2, { fields: { note: "show" } }), "note"), "show", "an owner pin beats the dial");
eq(LAB.autoState("tb", view("rows", 1), "note"), "show", "variant prio overrides the field prio");
var pinHide = LAB.draw("tb", view("cards", 2, { fields: { more: "hide" } }), DATA);
ok(pinHide.indexOf("bv-more") < 0, "more=hide drops the disclosure");
eq(JSON.stringify(LAB.countsOf("tb", view("cards", 2))), '{"show":3,"fold":2,"hide":2}', "countsOf (title sub meta show; note badge fold; tags extra hide)");
eq(LAB.widthOf("tb", view("cards", 1)), 200, "widthOf: block width per density");
eq(LAB.widthOf("tb", view("cards", 4)), 320, "widthOf: block width falls back to the nearest lower density");
eq(LAB.widthOf("tb", view("tile", 2)), 120, "widthOf: variant width wins");
eq(LAB.styleOf("tb", view("tile", 2), "head"), "bold", "styleOf: the variant's own look");
eq(LAB.styleOf("tb", view("tile", 2, { parts: { head: "chip" } }), "head"), "chip", "styleOf: the owner's pick wins");
eq(LAB.baseStyle("tb", view("cards", 2), "head"), "plain", "baseStyle");
ok(/class="t-bold"/.test(LAB.draw("tb", view("tile", 2), DATA)), "ctx.part draws a part in its chosen look");
ok(/data-bv-has="meta head"/.test(LAB.draw("tb", view("cards", 4, { order: "meta,head" }), DATA)), "arrange with an order draws the owner's regions");
var arr = LAB.draw("tb", view("cards", 4, { order: "head/meta" }), DATA);
ok((arr.match(/class="bv-region"/g) || []).length === 2 && /data-bv-has="head"/.test(arr) && /bv-corner/.test(arr), "ctx.arrange: two regions, corner row for a part's corner");
var rec = LAB.draw("tb", view("cards", 4), DATA);
ok((rec.match(/class="bv-region"/g) || []).length === 2, "orderRec drives the regions when the view has no order");
var one = LAB.draw("tb", view("cards", 4, { order: "one" }), DATA);
ok(one.indexOf("bv-region") < 0, "order 'one' draws the variant's own order");
ok(LAB.draw("tb", view("rows", 2), DATA).indexOf("bv-svg") > 0 && LAB.missingIcons().indexOf("zzz-missing") >= 0, "ctx.ic draws a kit icon; a miss is remembered");
ok(LAB.draw("tb", view("rows", 2, { icons: "none" }), DATA).indexOf("bv-svg") < 0, "icons=none draws no icon");
ok(LAB.draw("tb", view("rows", 2, { icons: "tint" }), DATA).indexOf("bv-ict") > 0, "icons=tint wraps in a tint square");
var bad = mkDef("tb"); bad.variants[0].render = function () { throw new Error("boom"); };
errs = quiet(function () { LAB.block(bad); var s = LAB.draw("tb", view("cards", 2), DATA); ok(/Draw failed/.test(s), "a throwing render draws a notice, not a crash"); });
ok(errs.length === 1 && /boom/.test(errs[0]), "a throwing render is logged once", errs.join("|"));
LAB.block(mkDef("tb"));
ok(/Not in this capture/.test(LAB.draw("tb", view("cards", 2), null)), "no data -> 'Not in this capture'");
var ctxProbe = null, d2 = mkDef("tb"); d2.variants[0].render = function (d, ctx) { ctxProbe = ctx; ctx.f("note", h("p", "n")); ctx.o("mood"); ctx.c("head"); void ctx.d; void ctx.icons; return h("div"); };
LAB.block(d2); LAB.draw("tb", view("cards", 2, { state: "empty" }), DATA);
ok(ctxProbe.deps.f.note && ctxProbe.deps.o.mood && ctxProbe.deps.c.head && ctxProbe.deps.d && ctxProbe.deps.ic, "ctx records field, option, part, density and icons dependencies");
ok(String(ctxProbe.state) === "empty" && ctxProbe.stateKey === "empty" && ctxProbe.state("note") === "fold" && ctxProbe.v.state === "empty", "ctx.state(fid) is a function; String(ctx.state) is the preview key; ctx.v is a copy");
LAB.block(mkDef("tb"));
var dp = _.drawPart(D4, D4.variants[0], D4.parts[0], "bold", DATA, 4, view("cards", 4));
ok(dp && /t-bold/.test(dp.__html) && dp.deps.f.title && /bv-pt-head/.test(dp.__html), "drawPart draws one part in one look with deps");
var depx = _.depsOf(D4, D4.variants[0], D4.parts[0], "bold", dp.deps, {}, view("cards", 4));
ok(depx.part === "head" && depx.f.indexOf("title") >= 0 && depx.x.indexOf("density") >= 0, "depsOf summarises what moves a part", JSON.stringify(depx));

/* ---------- U primitives ---------- */
var U = LAB.ui;
ok(U.chip("x", "ok").__html === '<span class="bv-chip bv-ok"><span>x</span></span>' && U.chip("") === null, "ui.chip");
ok(/width:50.0%/.test(U.bar(50).__html) && /bv-tile/.test(U.tile("a", "b").__html) && U.kv("a", null) === null, "ui.bar / tile / kv");
ok(/bv-tabs/.test(U.tabs([{ id: "a", label: "A", body: "x" }, { id: "b", label: "B", body: "y" }]).__html) && U.tabs([]) === null, "ui.tabs");
ok(/<svg class="bv-spark/.test(U.spark([1, 2, 3]).__html) && /bv-mring/.test(U.ring(0.5).__html) && /bv-blocks10/.test(U.blocks10(0.3).__html), "ui.spark / ring / blocks10");

/* ---------- icons ---------- */
ok(LAB.svg("search") && /viewBox="0 0 24 24"/.test(LAB.svg("search").__html) && LAB.svg("home") && LAB.svg("alert-triangle"), "LAB.svg finds kit icons and renamed aliases");
LAB.icons({ mine: "<path d=\"M1 1\"/>", wide: { vb: "0 0 20 20", d: "<circle r=\"3\"/>" } });
ok(/viewBox="0 0 20 20"/.test(LAB.svg("wide").__html) && LAB.svg("mine"), "LAB.icons registers block icons (and non-24 viewBox)");
globalThis.LAB_SNAP = { icons: { cap: "<path d=\"M2 2\"/>" }, tokens: { font: "Fraunces, serif", accent: "#e11" } };
ok(LAB.svg("cap") && LAB.iconNames().indexOf("cap") >= 0, "LAB.svg falls through to LAB_SNAP.icons");
ok(/--app-font:Fraunces, serif;/.test(LAB.appStyle()) && /--app-accent:#e11;/.test(LAB.appStyle()), "app tokens become --app-* properties");
delete globalThis.LAB_SNAP;
ok(LAB.svg("no-such-icon") === null, "an unknown icon is null");

/* ---------- glyphs ---------- */
var allGlyph = [];
for (var N = 2; N <= 6; N++) for (var n = 1; n <= N; n++) allGlyph.push(LAB.glyph({ kind: "density", n: n, N: N }));
ok(allGlyph.every(function (g) { return /<path/.test(g.__html) && g.__html.indexOf("bl-glyph-mono") < 0; }), "density glyphs exist for every n of N=2..6");
ok(LAB_GLYPHS.density[6][3].match(/stroke-opacity/g).length === 3, "density glyph lights n of N rows");
var shapes = {}; for (var dd = 1; dd <= 5; dd++) shapes[LAB_GLYPHS.mode(dd, 5)] = 1;
ok(Object.keys(shapes).length >= 4, "mode glyphs derive from the mode's density (distinct per density)");
ok(LAB.glyph({ kind: "icons", id: "line" }) && LAB.glyph({ kind: "icons", id: "tint" }).__html.indexOf("fill-opacity") > 0 && LAB.glyph({ kind: "skin", id: "apple" }) && LAB.glyph({ kind: "view", id: "matrix" }), "icon-set, skin and view glyphs");
ok(LAB.glyph({ kind: "skin", id: "sepia", name: "Sepia" }).__html.indexOf("bl-glyph-mono") > 0 && /Se/.test(LAB.glyph({ kind: "skin", id: "sepia", name: "Sepia" }).__html), "unknown skin -> monogram");
ok(/bl-glyph-mono/.test(LAB.glyph({ name: "Top bar" }).__html) && />TB</.test(LAB.glyph({ name: "Top bar" }).__html), "monogram: first letters of the name in a rounded square");
ok(/bl-glyph-mono/.test(LAB.glyph(null).__html) && /bl-glyph-mono/.test(LAB.glyph({}).__html) && /bl-glyph-mono/.test(LAB.glyph("").__html), "never blank: null / {} / '' draw a monogram");
ok(/<script|<b>/.test(LAB.glyph({ name: "<b>x" }).__html) === false, "monogram escapes the name");
ok(LAB.glyph("@star").__html.indexOf("bv-svg") > 0 && /bl-glyph-mono/.test(LAB.glyph("@no-such-icon-x").__html), "'@name' draws the lucide icon, or a monogram when it is missing");
ok(LAB.glyph("<circle r=\"3\"/>").__html.indexOf("<circle") > 0, "svg inner markup is wrapped");
ok(LAB.glyph({ glyph: "<path d=\"M0 0\"/>", sketch: [[1]] }).__html.indexOf("M0 0") > 0, "glyph beats sketch");
var sk = LAB.sketch([[1, 3, 0, 1], [5]]), sk2 = LAB.sketch({ dir: "col", rows: [[1], [4]] }), sk3 = LAB.sketch({ rows: [[2], [5]], frame: false });
ok(sk.indexOf('fill="currentColor"') > 0 && (sk.match(/<rect/g) || []).length === 1 + 4, "sketch rows: frame + one bar per non-zero width", String((sk.match(/<rect/g) || []).length));
ok(sk2 !== sk && (sk2.match(/<rect/g) || []).length === 1 + 2 && sk3.indexOf("rx=\"2.5\"") < 0, "sketch col and frame:false");
ok(LAB.glyph({ sketch: [[1, 2]] }).__html.indexOf("<rect") > 0 && /bl-glyph-mono/.test(LAB.glyph({ sketch: [], name: "Zed" }).__html), "a sketch glyph; an empty sketch falls to the monogram");
ok(LAB.sketch([]) === "" && LAB.sketch(null) === "" && LAB.sketch([[0]]) === "", "degenerate sketches draw nothing (glyph falls back)");

/* ---------- capture helpers (no DOM needed) ---------- */
eq(LAB.num("5,092ms"), 5092, "num: 5,092ms"); eq(LAB.num("<1%"), 1, "num: <1%"); eq(LAB.num("2.4k"), 2400, "num: 2.4k");
eq(LAB.num("1.5M"), 1500000, "num: 1.5M"); eq(LAB.num("3 Months"), 3, "num: '3 Months' is 3, not 3 million"); eq(LAB.num("none"), null, "num: no number"); eq(LAB.num(null), null, "num: null");
eq(LAB.sel("row"), '[data-testid="row"]', "sel: default attribute"); eq(LAB.sel("row-*"), '[data-testid^="row-"]', "sel: trailing * is a prefix match");
eq(LAB.sel('a"b'), '[data-testid="a\\"b"]', "sel: quotes escaped");
LAB.config({ capture: { attr: "data-qa", base: "cap" } });
eq(LAB.sel("x"), '[data-qa="x"]', "sel: attribute from capture.attr"); eq(LAB.config().capture.base, "cap/", "capture.base gets a trailing slash");
eq(LAB.relink('<img src="assets/a-1.png" srcset="assets/a-1.png 1x, assets/b-2.png 2x"><i style="background:url(assets/c.svg)"></i><a href="assets/f.woff2">'),
  '<img src="cap/assets/a-1.png" srcset="cap/assets/a-1.png 1x, cap/assets/b-2.png 2x"><i style="background:url(cap/assets/c.svg)"></i><a href="cap/assets/f.woff2">', "relink: src, srcset, style url(), href");
eq(LAB.doc("whatever"), null, "doc: null with no DOM / no capture");
eq(LAB.extract("tb", {}, "typical"), null, "extract: null without a captured doc");
ok(/data-bl-island="\d+"/.test(LAB.island("<p>x</p>").__html) && Object.keys(LAB._islands).length === 1, "island: placeholder + content map");
LAB.clearIslands(); eq(Object.keys(LAB._islands).length, 0, "clearIslands empties the map");
ok(LAB.hydrate({ querySelectorAll: function () { return []; } }) === 0, "hydrate with no islands is a no-op");
LAB.config({});

/* ---------- capture access over a DOM (jsdom from the origin repo's node_modules, read only; skipped when absent) ---------- */
async function findJsdom() {
  try { return (await import("jsdom")).JSDOM; } catch (e) { /* not next to the battery */ }
  var bases = [];
  if (process.env.JSDOM_DIR) bases.push(process.env.JSDOM_DIR);
  try { bases.push(execFileSync("npm", ["root", "-g"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim()); } catch (e) { /* no npm */ }
  for (var b = 0; b < bases.length; b++) {
    var tries = [join(bases[b], "node_modules", "jsdom"), join(bases[b], "jsdom"), bases[b]];
    for (var t = 0; t < tries.length; t++) {
      try { return createRequire(join(tries[t], "x.js"))("jsdom").JSDOM; } catch (e) { /* next */ }
    }
  }
  return null;
}
var JSDOM = await findJsdom();
if (!JSDOM) note("jsdom not found (set JSDOM_DIR): LAB.doc / island / hydrate over a DOM are skipped here and covered by the browser tier");
else {
  var dom = new JSDOM("<!doctype html><html><body></body></html>");
  globalThis.DOMParser = dom.window.DOMParser;
  LAB.config({ capture: { attr: "data-qa", base: "capture/" } }); LAB.block(mkDef("tb")); LAB.docReset();
  globalThis.LAB_SNAP = { app: "Tidy", captured_at: "2026-01-02T03:04:05Z", sha: "abc1234", html: { cls: "light", style: "--x:1" }, body: { cls: "app", style: "" },
    states: { typical: { label: "Typical", tags: {}, html: '<div class="shell" id="s1" data-x="1"><header data-qa="bar"><b data-qa="title">  Hello   world </b><img src="assets/a-12345678.png" srcset="assets/a-12345678.png 2x"><ul><li data-qa="row-1">Task <i>one</i></li><li data-qa="row-2">Two</li></ul></header></div>' } },
    frags: { menu: { label: "Menu", state: "typical", kind: "overlay", html: '<div data-qa="menu">Open</div>' }, side: { label: "Side", state: "typical", kind: "swap", region: "bar", html: '<header data-qa="bar">Swapped</header>' } } };
  var doc = LAB.doc("typical");
  ok(doc && LAB.q(doc, "bar") && LAB.qa(doc, "row-*").length === 2 && LAB.qa(doc, "row-1").length === 1 && LAB.q(doc, "nope") === null, "LAB.doc parses a state; q / qa read by the configured attribute and * prefix");
  eq(LAB.tq(doc, "title"), "Hello world", "tq: text collapsed and trimmed"); eq(LAB.leaves(LAB.q(doc, "row-1")).join("|"), "Task|one", "leaves: one entry per element holding its own text");
  ok(doc.querySelector("img").getAttribute("src") === "capture/assets/a-12345678.png" && /capture\/assets\/a-12345678.png 2x/.test(doc.querySelector("img").getAttribute("srcset")), "LAB.doc relinks img src and srcset");
  ok(LAB.doc("typical") === doc && LAB.doc("menu") && LAB.doc("nope") === null, "doc cache; a fragment key parses; unknown key is null");
  var dblock = mkDef("tb"); dblock.states.push({ key: "derived", base: "typical", derive: function (d) { d.body.setAttribute("data-derived", "1"); } }); dblock.states.push({ key: "bad.derive", base: "typical", derive: function () { throw new Error("nope"); } });
  dblock.extract = function (d, v, key) { return { title: LAB.tq(d, "title"), key: key, mood: v.opts.mood }; }; dblock.today = null;
  errs = quiet(function () { LAB.block(dblock); });
  ok(LAB.doc("derived").body.getAttribute("data-derived") === "1" && !LAB.doc("typical").body.hasAttribute("data-derived"), "a derived state is the base parsed afresh, then changed");
  errs = quiet(function () { ok(LAB.doc("bad.derive") !== null, "a throwing derive still yields the base doc"); });
  ok(errs.length === 1, "a throwing derive is logged once");
  var vv = LAB.baseDefaults(LAB.def("tb")), ex = LAB.extract("tb", vv, "typical");
  ok(ex && ex.title === "Hello world" && ex.mood === "calm", "LAB.extract runs the block's extract");
  var rec2 = {}, exw = LAB.extractWith("tb", vv, "typical", rec2);
  ok(exw && rec2.mood === 1, "extractWith records the options the extract read");
  var d3 = mkDef("tb"); d3.extract = function () { throw new Error("kaboom"); }; LAB.block(d3);
  errs = quiet(function () { LAB.extract("tb", vv, "typical"); LAB.extract("tb", vv, "typical"); LAB.extractWith("tb", vv, "typical"); });
  ok(errs.length === 1 && /kaboom/.test(errs[0]) && LAB.extract("tb", vv, "typical") === null && LAB.extractWith("tb", vv, "typical").__error === "kaboom", "a throwing extract is logged once and yields null / { __error }");
  ok(LAB.today("tb", vv).getAttribute("class") === "shell", "LAB.today defaults to the first element of the state");
  var d4 = mkDef("tb"); d4.today = function (d) { return LAB.q(d, "bar"); }; LAB.block(d4);
  eq(LAB.today("tb", vv).tagName, "HEADER", "LAB.today uses the block's today(doc, v)");
  var wo = LAB.docWith("typical", "menu"), ws = LAB.docWith("typical", "side");
  ok(LAB.q(wo, "menu") && LAB.q(wo, "bar") && LAB.tq(ws, "bar") === "Swapped" && LAB.q(ws, "title") === null, "docWith: an overlay is added, a swap replaces its region");
  var cap = LAB.captured(); ok(cap.app === "Tidy" && cap.sha === "abc1234" && LAB.hasState("menu") && !LAB.hasState("zzz") && LAB.stateKeys().join() === "typical" && LAB.fragKeys().length === 2, "captured() / hasState / stateKeys / fragKeys");
  var chainEl = LAB.q(doc, "row-1"), ch = LAB.chainHtml(chainEl);
  ok(/^<div class="shell" id="s1" data-x="1" data-lab-chain><header data-qa="bar" data-lab-chain><ul data-lab-chain><li data-qa="row-1" data-lab-root="">/.test(ch) && ch.indexOf("Hello") < 0 && /<\/li><\/ul><\/header><\/div>$/.test(ch), "chainHtml: shallow ancestor clones (data-lab-chain) up to body, no siblings, the element marked data-lab-root", ch);
  LAB.clearIslands();
  var isl = LAB.island(chainEl), isl2 = LAB.island("<p>raw</p>", { cls: "x", w: 100 }), isl3 = LAB.island(chainEl, { chain: false });
  ok(/class="bl-island"/.test(isl.__html) && /class="x bl-island"|class="bl-island x"/.test(isl2.__html) && /width:100px/.test(isl2.__html), "island placeholders");
  var noChain = LAB._islands[Object.keys(LAB._islands)[2]].html;
  ok(/^<li [^>]*data-lab-root=""/.test(noChain) && noChain.indexOf("data-lab-chain") < 0 && noChain.replace(' data-lab-root=""', "") === chainEl.outerHTML, "island chain:false keeps just the element (marked data-lab-root, no ancestors)");
  dom.window.document.body.innerHTML = isl.__html + isl2.__html;
  eq(LAB.hydrate(dom.window.document.body), 2, "hydrate fills every placeholder");
  var host = dom.window.document.querySelector(".bl-island"), sr = host.shadowRoot;
  ok(sr && sr.querySelector("link").getAttribute("href") === "capture/snapshot.css" && sr.querySelector(".lab-app-root.light") && sr.querySelector(".lab-app-root").getAttribute("style") === "--x:1" && sr.querySelector(".lab-app-root > .lab-app-body.app li[data-qa=row-1]"), "hydrate: shadow root with snapshot.css link, .lab-app-root + .lab-app-body wrappers, ancestor chain");
  eq(LAB.hydrate(dom.window.document.body), 0, "hydrate is idempotent");
  delete globalThis.LAB_SNAP; delete globalThis.DOMParser; LAB.docReset(); LAB.config({});
}
finish();
