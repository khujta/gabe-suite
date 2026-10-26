/* gabe-lab battery - guards.test.mjs: the guards that name a mistake instead of letting it draw wrong. No browser.
 * Each case FIRES on the planted fault and stays SILENT on the good input.
 *   kit   a block id that is a kit class; a field/option/part drawn but not declared; the linear line split;
 *         capture.attr validation and the config-vs-snapshot mismatch; the three "cell drew nothing" notes
 *   tools check's generated-page guards (stale page, unlinked css, attr mismatch), capture's config refusals (out, attr,
 *         inject), scaffold's attr-mismatch and stale-capture warnings, icons.mjs
 * The kit side that needs a DOM (sanitize, the empty-cell note, chainHtml) is in browser.test.mjs `kit-capture`. */
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { ok, eq, finish, SK, TOOLS, tool, tmp, read, write, demoCopy } from "./lib.mjs";

var KIT = path.join(SK, "kit");
globalThis.window = globalThis;
function quiet(fn) {
  var msgs = [], old = console.error;
  console.error = function (m) { msgs.push(String(m)); };
  try { fn(); } finally { console.error = old; }
  return msgs;
}
for (var f of ["lab-icons.js", "lab-glyphs.js", "lab-core.js", "lab-core-lines.js", "lab-capture.js"]) await import(pathToFileURL(path.join(KIT, f)).href);
var LAB = globalThis.LAB, h = LAB.h, _ = LAB._;

/* a small valid block; over() changes it before it registers */
function mini(id, over) {
  var d = {
    id: id, title: "Mini " + id, what: "a test block", icon: "list",
    states: [{ key: "typical", label: "Typical" }],
    extract: function () { return { t: "x" }; },
    fields: [{ id: "a", label: "A", prio: 1 }, { id: "b", label: "B", prio: 3 }],
    parts: [{ id: "p", name: "P", what: "a part", draw: function (data, ctx) { return h("i", ctx.c("p")); }, styles: [{ id: "s1", name: "S1", rec: true }, { id: "s2", name: "S2" }] }],
    options: [{ id: "o", name: "O", def: "x", values: [["x", "X"], ["y", "Y"]] }],
    variants: [{ id: "v", name: "V", rec: true, summary: "s", render: function (data, ctx) { return h("div", ctx.f("a", h("b", "a")), ctx.f("b", h("b", "b")), ctx.part("p")); } }]
  };
  if (over) over(d);
  return d;
}
function register(d) { LAB.unregister(d.id); return quiet(function () { LAB.block(d); }); }
var viewOf = function (id, d) { var v = LAB.baseDefaults(LAB.def(id)); v.density = d || 2; LAB.stash(v); return v; };

LAB.config({});

/* ================================================================================================================ */
console.log("a block id that is a kit class");
{
  var good = register(mini("nav"));
  ok(good.length === 0, "SILENT: a block id that is not a kit class registers with no console.error", good.join(" | "));
  ["bar", "chip", "title", "banner", "i-line", "skin-today"].forEach(function (id) {
    var e = register(mini(id));
    ok(e.some(function (m) { return /collides with the kit's own class bv-/.test(m) && m.indexOf("bv-" + id) >= 0; }),
      'FIRES: block id "' + id + '" is reported as a kit class', e.join(" | "));
  });
  var e2 = register(mini("bar"));
  ok(e2.some(function (m) { return /such as "bar-block"/.test(m); }), "...and the message proposes a different id");
  var ok2 = register(mini("bar-block"));
  ok(ok2.length === 0, 'SILENT: "bar-block" (the proposed id) is fine', ok2.join(" | "));
  var ev = register(mini("c", function (d) { d.variants[0].id = "ok"; }));
  ok(ev.some(function (m) { return /variant id "ok" makes the root class bv-c-ok/.test(m); }), 'FIRES: a block id + variant id that spell a kit class (bv-c-ok) is reported');
  ok(_.reservedIds.indexOf("bar") >= 0 && _.reservedIds.indexOf("title") >= 0, "LAB._.reservedIds lists the kit classes (bar, title ...)");
  ["nav", "bar", "bar-block", "c", "i-line", "skin-today"].forEach(function (id) { LAB.unregister(id); });
}

/* ================================================================================================================ */
console.log("a field, option or part drawn but not declared");
{
  register(mini("und"));
  var okErrs = quiet(function () { LAB.draw("und", viewOf("und"), { t: "x" }); });
  ok(okErrs.length === 0, "SILENT: a block that draws only what it declares raises nothing", okErrs.join(" | "));
  var bad = mini("und2", function (d) {
    d.variants[0].render = function (data, ctx) { return h("div", ctx.f("a", h("b", "a")), ctx.f("zzz", h("b", "z")), ctx.fi("yyy", h("i", "y")), ctx.o("nope"), ctx.c("nop"), ctx.more()); };
  });
  register(bad);
  var errs = quiet(function () { LAB.draw("und2", viewOf("und2"), { t: "x" }); LAB.draw("und2", viewOf("und2", 3), { t: "x" }); });
  ok(errs.some(function (m) { return /und2: field 'zzz' is drawn but not declared in fields/.test(m); }), "FIRES: ctx.f on an undeclared field is named (block and field)", errs.join(" | "));
  ok(errs.some(function (m) { return /field 'yyy'/.test(m); }), "FIRES: ctx.fi on an undeclared field is named too");
  ok(errs.some(function (m) { return /option 'nope' is read but not declared in options/.test(m); }), "FIRES: ctx.o on an undeclared option is named");
  ok(errs.some(function (m) { return /part 'nop' is read but not declared in parts/.test(m); }), "FIRES: ctx.c on an undeclared part is named");
  ok(errs.filter(function (m) { return /field 'zzz'/.test(m); }).length === 1, "...once per block and field, not once per draw", String(errs.length));
  ok(!errs.some(function (m) { return /field 'more'|'a'/.test(m); }), "SILENT: the declared field a and the more pin are not named", errs.join(" | "));
  LAB.unregister("und"); LAB.unregister("und2");
}

/* ================================================================================================================ */
console.log("the line split is linear");
{
  var t0 = Date.now(), parts = LAB.splitLines(new Array(200001).join(" "));
  var dt = Date.now() - t0;
  ok(dt < 200, "a 200,000-space paste splits in under 200 ms (" + dt + " ms)", dt + " ms");
  ok(parts.length <= 1, "...into at most one piece", String(parts.length));
  t0 = Date.now();
  var run = LAB.splitLines("block:a x=1" + new Array(200001).join(" ") + "block:b y=2");
  dt = Date.now() - t0;
  ok(dt < 200 && run.length === 2 && /^block:b/.test(run[1]), "a long gap between two lines still splits them (" + dt + " ms)", JSON.stringify(run.map(function (x) { return x.slice(0, 12); })));
  var many = new Array(20001).join("block:a x=1 ");
  t0 = Date.now(); var many2 = LAB.splitLines(many); dt = Date.now() - t0;
  ok(dt < 500 && many2.length === 20000, "20,000 run-together lines split in under 500 ms (" + dt + " ms)", String(many2.length));
  eq(LAB.splitLines("block:a x=1 block:b y=2\nblock:c").length, 3, "SILENT: ordinary run-together and newline lines split as before");
  eq(LAB.splitLines("block:a x=1\r\n\r\nblock:b").filter(Boolean).length, 2, "CRLF and blank lines");
  ok(typeof LAB.LINES === "undefined", "the quadratic LAB.LINES regex is gone (use LAB.splitLines)");
}

/* ================================================================================================================ */
console.log("capture.attr: validation, precedence, mismatch");
{
  var cap = function (raw) { var e = quiet(function () { LAB.config(raw); LAB.config(); }); return { e: e, c: LAB.config().capture }; };
  var r1 = cap({ capture: { attr: "data-qa" } });
  ok(r1.e.length === 0 && r1.c.attr === "data-qa" && r1.c.explicit === true, "SILENT: a data- attribute is accepted and marked explicit", r1.e.join(" | "));
  var r0 = cap({});
  ok(r0.e.length === 0 && r0.c.attr === "data-testid" && r0.c.explicit === false, "no capture.attr: data-testid, not explicit (the snapshot's own is followed)");
  ["class", "style", "a b", 'x"y', "data-qa]", "1abc", "a=b"].forEach(function (a) {
    var r = cap({ capture: { attr: a } });
    ok(r.e.some(function (m) { return m.indexOf("capture.attr") >= 0; }) && r.c.attr === "data-testid" && r.c.explicit === false && LAB.config().problems.length >= 1,
      'FIRES: capture.attr "' + a + '" is reported and ignored (falls back to data-testid)', r.e.join(" | "));
  });
  var r2 = cap({ capture: { attr: "data-qa" } });
  eq(LAB.sel("row"), '[data-qa="row"]', "LAB.sel follows the configured attribute");
  /* the snapshot's own attribute is followed when the config names none */
  globalThis.LAB_SNAP = { attr: "data-qa", states: {} };
  cap({});
  eq(LAB.captureAttr(), "data-qa", "no capture.attr in the config: the snapshot's attr is followed");
  eq(LAB.sel("row"), '[data-qa="row"]', "...and LAB.sel uses it");
  globalThis.LAB_SNAP = { attr: "class", states: {} };
  eq(LAB.captureAttr(), "data-testid", "an invalid LAB_SNAP.attr is ignored");
  globalThis.LAB_SNAP = { attr: "data-qa", states: {} };
  var same = quiet(function () { cap({ capture: { attr: "data-qa" } }); LAB.captureAttr(); });
  ok(same.length === 0, "SILENT: the config and the snapshot agree: nothing is reported", same.join(" | "));
  var miss = quiet(function () { cap({ capture: { attr: "data-testid" } }); LAB.captureAttr(); LAB.captureAttr(); LAB.sel("x"); });
  ok(miss.length === 1 && /data-testid/.test(miss[0]) && /data-qa/.test(miss[0]) && /lab\.config\.js/.test(miss[0]) && /snapshot\.js/.test(miss[0]),
    "FIRES: a config attr that differs from the snapshot's is reported once, naming both values and both files", miss.join(" | "));
  eq(LAB.captureAttr(), "data-testid", "...and the kit follows the config (the owner's explicit choice)");
  delete globalThis.LAB_SNAP; LAB.config({});
}

/* ================================================================================================================ */
console.log("the heading font reaches the pieces");
{
  LAB.config({});
  globalThis.LAB_SNAP = { tokens: { font: "Sans", heading: "Serif" } };
  ok(/--app-font:Sans;--app-heading:Serif;/.test(LAB.appStyle()), "LAB_SNAP.tokens.heading becomes --app-heading");
  globalThis.LAB_SNAP = { tokens: { font: "Sans" } };
  ok(/--app-heading:var\(--app-font\);/.test(LAB.appStyle()), "SILENT: a snapshot with no heading token (an older capture) falls back to the body font");
  LAB.config({ tokens: { heading: "Mine" } });
  ok(/--app-heading:Mine;/.test(LAB.appStyle()), "LAB_CONFIG.tokens.heading overrides the capture");
  delete globalThis.LAB_SNAP; LAB.config({});
}

/* ================================================================================================================ */
console.log("a cell that draws nothing says why");
{
  register(mini("none"));
  var v = viewOf("none"), missing = LAB.draw("none", v, null);
  ok(/data-bl-why="missing"/.test(missing) && /Not in this capture: typical/.test(missing), "no data: data-bl-why=missing, 'Not in this capture: <state key>'", missing.slice(0, 200));
  var err = LAB.draw("none", v, { __error: "kaboom" });
  ok(/data-bl-why="error"/.test(err) && /Extract failed: kaboom/.test(err) && !/Not in this capture/.test(err), "an extract that threw: data-bl-why=error, 'Extract failed: <message>' (not 'Not in this capture')", err.slice(0, 200));
  var fine = LAB.draw("none", v, { t: "x" });
  ok(!/data-bl-why/.test(fine), "SILENT: a cell that drew has no data-bl-why");
  LAB.unregister("none");
}

/* ================================================================================================================ */
console.log("check: the generated pages and the attr");
{
  const { checkGenerated } = await import(pathToFileURL(path.join(TOOLS, "check-pages.mjs")).href);
  const rows = (labDir, ids, lab) => { const out = []; checkGenerated({ labDir, rec: (b, name, okk, detail) => out.push({ b, name, ok: !!okk, detail: detail || "" }) }, ids, lab); return out; };
  const row = (rs, re) => rs.find((r) => re.test(r.name));
  const { lab } = demoCopy("guards-pages");
  const all = ["topbar", "list", "card"];
  const clean = rows(lab, all, true);
  ok(clean.length === 6 && clean.every((r) => r.ok), "SILENT: the untouched demo has current pages, linked css (lab-rail.css and lab-side.css too), the lab-go.js and lab-side.js scripts and an agreeing attr", clean.filter((r) => !r.ok).map((r) => r.name + ': ' + r.detail).join(' | '));

  const listHtml = read(path.join(lab, "list.html"));
  write(path.join(lab, "list.html"), listHtml.replace("<title>", "<title>edited "));
  let r = rows(lab, all, true);
  ok(!row(r, /generated pages are current/).ok && /pages are stale — run scaffold --update: list\.html/.test(row(r, /generated pages are current/).detail), "FIRES: a generated page edited since scaffold is stale, named, with the fix", row(r, /generated pages are current/).detail);
  /* a hand-written page (no scaffold marker, so it is not compared) that links lab.css but not lab-rail.css draws bare tabs */
  const RAIL = '<link rel="stylesheet" href="kit/lab-rail.css">';
  ok(listHtml.indexOf(RAIL) > 0, "(setup) the generated list page links kit/lab-rail.css");
  write(path.join(lab, "list.html"), listHtml.replace("Generated by gabe-lab scaffold", "Written by hand").replace(RAIL, ""));
  r = rows(lab, all, true);
  ok(row(r, /lab-rail\.css/) && !row(r, /lab-rail\.css/).ok && /list\.html link kit\/lab\.css without kit\/lab-rail\.css after it/.test(row(r, /lab-rail\.css/).detail) && row(r, /generated pages are current/).ok, "FIRES: a hand-written page that links lab.css without lab-rail.css fails, naming the page and the link to add", JSON.stringify(row(r, /lab-rail\.css/)));
  /* ...and one that links it BEFORE lab.css: lab.css would then win every shared rule, so that is the same failure */
  const LABCSS = '<link rel="stylesheet" href="kit/lab.css">';
  ok(listHtml.indexOf(LABCSS) > 0 && listHtml.indexOf(LABCSS) < listHtml.indexOf(RAIL), "(setup) the generated list page links kit/lab.css first, then kit/lab-rail.css");
  write(path.join(lab, "list.html"), listHtml.replace("Generated by gabe-lab scaffold", "Written by hand").replace(LABCSS, "@@L@@").replace(RAIL, LABCSS).replace("@@L@@", RAIL));
  r = rows(lab, all, true);
  ok(row(r, /lab-rail\.css/) && !row(r, /lab-rail\.css/).ok && /list\.html/.test(row(r, /lab-rail\.css/).detail), "FIRES: a hand-written page that links lab-rail.css before lab.css fails", JSON.stringify(row(r, /lab-rail\.css/)));
  write(path.join(lab, "list.html"), listHtml.replace("Generated by gabe-lab scaffold", "Written by hand"));
  r = rows(lab, all, true);
  ok(row(r, /lab-rail\.css/).ok, "SILENT: a hand-written page that links lab-rail.css after lab.css passes", JSON.stringify(row(r, /lab-rail\.css/)));
  /* the Use case panel (kit 0.6.0): a hand-written page without lab-side.js throws on load (lab-stage.js needs it), and one
     without lab-side.css draws the panel bare over the stage */
  const SIDEJS = '<script src="kit/lab-side.js"></script>', SIDECSS = '<link rel="stylesheet" href="kit/lab-side.css">';
  ok(listHtml.indexOf(SIDEJS) > 0 && listHtml.indexOf(SIDEJS) < listHtml.indexOf('src="kit/lab-stage.js"') && listHtml.indexOf(SIDECSS) > listHtml.indexOf(RAIL), "(setup) the generated list page loads kit/lab-side.js before lab-stage.js and links kit/lab-side.css after lab-rail.css");
  for (const [cut, what] of [[SIDEJS, "the panel script"], [SIDECSS, "the panel styles"]]) {
    write(path.join(lab, "list.html"), listHtml.replace("Generated by gabe-lab scaffold", "Written by hand").replace(cut, ""));
    r = rows(lab, all, true);
    ok(row(r, /lab-side\.js/) && !row(r, /lab-side\.js/).ok && /list\.html miss the Use case panel/.test(row(r, /lab-side\.js/).detail), "FIRES: a hand-written page without " + what + " fails, naming the page and the tags to add", JSON.stringify(row(r, /lab-side\.js/)));
  }
  write(path.join(lab, "list.html"), listHtml.replace("Generated by gabe-lab scaffold", "Written by hand"));
  r = rows(lab, all, true);
  ok(row(r, /lab-side\.js/).ok, "SILENT: a hand-written page with both panel files passes", JSON.stringify(row(r, /lab-side\.js/)));
  write(path.join(lab, "list.html"), listHtml.replace("<title>", "<title>edited "));
  const onlyOne = rows(lab, ["card"], false);
  ok(onlyOne.every((x) => x.ok), "SILENT: --block card does not look at list.html", onlyOne.map((x) => x.detail).join(" | "));

  write(path.join(lab, "list.html"), listHtml);
  fs.rmSync(path.join(lab, "index.html"));
  r = rows(lab, all, true);
  ok(/index\.html \(missing\)/.test(row(r, /generated pages are current/).detail), "FIRES: a missing generated page is stale (missing)", row(r, /generated pages are current/).detail);
  scaffoldBack(lab);

  /* a block css that exists but is not linked from the page (created after the page was generated) */
  write(path.join(lab, "card.css"), read(path.join(lab, "card.css")));
  const cardHtml = read(path.join(lab, "card.html")), noLink = cardHtml.replace(/<link[^>]*card\.css[^>]*>\n?/, "");
  ok(noLink !== cardHtml, "(setup) the demo's card page links card.css");
  write(path.join(lab, "card.html"), noLink.replace("Generated by gabe-lab scaffold", "Hand made"));
  r = rows(lab, all, true);
  ok(!row(r, /linked from its page/).ok && /card\.css exists but is not linked from card\.html — run scaffold --update/.test(row(r, /linked from its page/).detail), "FIRES: a block css that exists but is not linked is named (even on a page that is the owner's)", row(r, /linked from its page/).detail);
  write(path.join(lab, "card.html"), cardHtml);
  write(path.join(lab, "newblock.css"), "/* x */\n");
  ok(rows(lab, all, true).every((x) => x.ok), "SILENT: a css file that belongs to no listed block is not demanded");

  const cfgFile = path.join(lab, "lab.config.js");
  write(cfgFile, read(cfgFile).replace("capture: {}", 'capture: { attr: "data-testid" }'));
  r = rows(lab, all, true);
  ok(!row(r, /capture\.attr agrees/).ok && /data-qa/.test(row(r, /capture\.attr agrees/).detail) && /data-testid/.test(row(r, /capture\.attr agrees/).detail), "FIRES: lab.config.js naming a different capture.attr than the snapshot used fails, naming both", row(r, /capture\.attr agrees/).detail);
  write(cfgFile, read(cfgFile).replace('capture: { attr: "data-testid" }', 'capture: { attr: "data-qa" }'));
  ok(row(rows(lab, all, true), /capture\.attr agrees/).ok, "SILENT: naming the same attr as the snapshot passes");

  function scaffoldBack(l) { const s = tool("scaffold.mjs", [l, "--update"]); if (s.code !== 0) throw new Error("scaffold --update failed: " + s.out); }
}

/* ================================================================================================================ */
console.log("scaffold --update warns about a mismatched attr and a stale capture");
{
  const { lab } = demoCopy("guards-warn");
  let r = tool("scaffold.mjs", [lab, "--update"]);
  ok(r.code === 0 && !/attr mismatch|older than|quirks mode/.test(r.out), "SILENT: the demo gives none of the warnings (its capture predates LAB_SNAP.mode)", r.out);
  const snapFile = path.join(lab, "capture", "snapshot.js"), snap0 = read(snapFile);
  write(snapFile, snap0.replace(' "viewport": {', ' "mode": "CSS1Compat",\n "viewport": {'));
  r = tool("scaffold.mjs", [lab, "--update"]);
  ok(r.code === 0 && !/quirks mode/.test(r.out), "SILENT: a capture of a standards-mode app (LAB_SNAP.mode CSS1Compat) gives no quirks warning", r.out);
  write(snapFile, snap0.replace(' "viewport": {', ' "mode": "BackCompat",\n "viewport": {'));
  r = tool("scaffold.mjs", [lab, "--update"]);
  ok(r.code === 0 && /warning: the app renders in quirks mode \(its page has no <!doctype html>\)/.test(r.out), "FIRES: scaffold --update warns that a quirks-mode app (LAB_SNAP.mode BackCompat) is drawn in standards mode", r.out);
  write(snapFile, snap0);
  const cfgFile = path.join(lab, "lab.config.js");
  write(cfgFile, read(cfgFile).replace("capture: {}", 'capture: { attr: "data-testid" }'));
  r = tool("scaffold.mjs", [lab, "--update"]);
  ok(r.code === 0 && /attr mismatch: the capture used "data-qa".*"data-testid"/.test(r.out), "FIRES: scaffold --update names the capture's attr and the lab config's when they differ", r.out);
  write(cfgFile, read(cfgFile).replace('capture: { attr: "data-testid" }', "capture: {}"));
  write(cfgFile, read(cfgFile).replace('capture: { attr: "data-testid" }', "capture: {}"));
  write(cfgFile, read(cfgFile).replace("capture: {}", 'capture: { base: "snap/" }'));
  r = tool("scaffold.mjs", [lab, "--update"]);
  ok(r.code === 0 && /capture\.base/.test(r.out) && /capture\//.test(r.out), "FIRES: scaffold --update warns when lab.config.js points capture.base anywhere but capture/ (the capture folder is fixed)", r.out);
  write(cfgFile, read(cfgFile).replace('capture: { base: "snap/" }', "capture: {}"));
  const capFile = path.join(lab, "capture.config.json");
  const cfg = JSON.parse(read(capFile)); cfg.viewport = { width: 1000, height: 700 };
  write(capFile, JSON.stringify(cfg, null, 1));
  r = tool("scaffold.mjs", [lab, "--update"]);
  ok(r.code === 0 && /capture is older than capture\.config\.json/.test(r.out), "FIRES: a capture older than capture.config.json is reported (a warning, exit 0)", r.out);
  write(capFile, JSON.stringify(JSON.parse(read(path.join(demoCopy("guards-warn2").lab, "capture.config.json"))), null, 8));
  r = tool("scaffold.mjs", [lab, "--update"]);
  ok(!/older than/.test(r.out), "SILENT: re-indenting capture.config.json (same content) is not a change", r.out);
}

/* ================================================================================================================ */
console.log("capture refuses a bad config before it opens a browser");
{
  const base = tmp("guards-cap");
  const cfgOf = (extra) => JSON.stringify(Object.assign({ app: { url: "missing.html" }, states: [{ key: "a", label: "A", steps: [] }] }, extra));
  const run = (extra) => { const d = path.join(base, "c" + Math.random().toString(36).slice(2)); fs.mkdirSync(d); write(path.join(d, "capture.config.json"), cfgOf(extra)); return tool("capture.mjs", [d]); };
  let r = run({});
  ok(r.code === 2 && /missing\.html does not exist/.test(r.out) && !/attr|"out"/.test(r.out), "SILENT: a valid config gets past validation (it stops at the app file)", r.out);
  r = run({ out: "snap" });
  ok(r.code === 2 && /"out" is not supported any more/.test(r.out) && /<lab>\/capture\//.test(r.out), 'FIRES: the removed "out" key exits 2 and says the folder is always capture/', r.out);
  for (const a of ["class", "style", "a b", 'x"y']) {
    r = run({ attr: a });
    ok(r.code === 2 && /attr/.test(r.out) && /attribute name/.test(r.out), `FIRES: attr "${a}" exits 2 naming the rule`, r.out);
  }
  r = run({ attr: "data-qa" });
  ok(r.code === 2 && /does not exist/.test(r.out), "SILENT: attr data-qa passes validation");
  r = run({ inject: [{ selector: "div", value: "x", attr: "class" }] });
  ok(r.code === 2 && /inject attr/.test(r.out), "FIRES: an inject rule with attr class exits 2", r.out);
  r = run({ inject: [{ selector: "div" }] });
  ok(r.code === 2 && /inject rule needs "selector" and "value"/.test(r.out), "FIRES: an inject rule without a value exits 2", r.out);
  r = run({ inject: [{ selector: "div", value: "x", attr: "data-q" }] });
  ok(r.code === 2 && /does not exist/.test(r.out), "SILENT: a good inject rule passes validation");
  r = run({ css: { exclude: [""] } });
  ok(r.code === 2 && /css\.exclude/.test(r.out), "FIRES: css.exclude with an empty selector exits 2", r.out);
}

/* ================================================================================================================ */
console.log("icons.mjs");
{
  let r = tool("icons.mjs", []);
  ok(r.code === 0 && /kit icons \(\d{3,}\)/.test(r.out) && /\bsearch\b/.test(r.out) && /A missing name: LAB\.icons/.test(r.out), "icons.mjs lists the kit's icon names and says how to add a missing one", r.out.slice(0, 200));
  r = tool("icons.mjs", ["arrow"]);
  ok(r.code === 0 && /matching "arrow"/.test(r.out) && /arrow-up/.test(r.out) && !/\bsearch\b/.test(r.out), "a filter narrows it (case-insensitive substring)", r.out.slice(0, 200));
  r = tool("icons.mjs", ["ZZZ-no-such-icon"]);
  ok(r.code === 0 && /\(0 matching/.test(r.out) && /none/.test(r.out), "SILENT-ish: a filter with no match prints none, exit 0");
  const { lab } = demoCopy("icons");
  r = tool("icons.mjs", ["", lab]);
  ok(r.code === 0 && /capture icons \(harvested from the app\) \(\d+/.test(r.out), "given a lab directory it also lists the capture's harvested icons", r.out.slice(-300));
  ok(tool("icons.mjs", ["--frobnicate"]).code === 2, "FIRES: an unknown option exits 2");
  const h = tool("icons.mjs", ["--help"]);
  ok(h.code === 0 && /icons\.mjs/.test(h.out), "--help prints its header");
}
finish();
