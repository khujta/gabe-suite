/* gabe-lab battery - latest.test.mjs: the latest round's marks (kit 0.5.0) under node, no browser.
 *   - LAB_CONFIG.latest names the round; an option, option value (valuesSince), part, look, field or layout whose since: names
 *     it is marked in the rail: a "latest" row (option, part, field), a dotted value, look or layout, and a head chip counting
 *     them. Another round's tags, or no latest, mark nothing; the stage is never marked
 *   - LAB_CONFIG.latest must be a non-empty string; LAB.block names a valuesSince that names no value
 *   - the strings exist; the rail draws the dots and wires the chip; kit/lab.css carries the tokens in every theme and
 *     kit/lab-rail.css draws the marks, in the rail alone
 * Each rule is run on the real kit (it must be SILENT) and on a temp copy with the fault planted (it must FIRE). */
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { ok, finish, SK, tmp, copyDir, read, write } from './lib.mjs';

const KIT = path.join(SK, 'kit');
const DRIVER = path.join(tmp('latest-driver'), 'driver.mjs');
write(DRIVER, `import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
globalThis.window = globalThis;
const K = process.argv[2];
for (const f of ['lab-icons.js', 'lab-glyphs.js', 'lab-core.js', 'lab-core-lines.js', 'lab-capture.js', 'lab-rail-cards.js']) await import(pathToFileURL(join(K, f)).href);
const _ = LAB._, R = _.rail, h = LAB.h;
const html = (n) => n == null || n === false ? '' : Array.isArray(n) ? n.map(html).join('') : n.__html != null ? n.__html : String(n);
const quiet = (fn) => { const msgs = [], old = console.error; console.error = (m) => msgs.push(String(m)); try { fn(); } finally { console.error = old; } return msgs; };
LAB.env({ storage: null, hash: null });
/* round r2 added: the Tone option, the Large size, the Tag part, the Head's Chip look, the Body field and the Wide layout;
   round r1 added the Old option and the Meta field */
function mk(extra) {
  const draw = (pid, fid) => (d, ctx) => ctx.f(fid, h('p', { class: pid + '-' + ctx.c(pid) }, d.title));
  return Object.assign({
    id: 'lt', title: 'Latest', what: 'a block across two rounds', icon: 'list', width: 300,
    states: [{ key: 'typical', label: 'Typical' }],
    extract: () => ({ title: 'T' }),
    fields: [
      { id: 'title', label: 'Title', group: 'Core', prio: 1 },
      { id: 'body', label: 'Body', group: 'Core', prio: 2, since: 'r2' },
      { id: 'meta', label: 'Meta', group: 'Extra', prio: 3, since: 'r1' }
    ],
    parts: [
      { id: 'head', name: 'Heading', field: 'title', draw: draw('head', 'title'), styles: [{ id: 'plain', name: 'Plain', rec: true }, { id: 'chip', name: 'Chip', since: 'r2' }] },
      { id: 'tag', name: 'Tag', field: 'body', since: 'r2', draw: draw('tag', 'body'), styles: [{ id: 'dot', name: 'Dot', rec: true }, { id: 'pill', name: 'Pill' }] }
    ],
    variants: [
      { id: 'card', name: 'Card', rec: true, render: (d, ctx) => h('div', ctx.part('head'), ctx.part('tag'), ctx.f('meta', h('i', 'm')), ctx.more()) },
      { id: 'wide', name: 'Wide', since: 'r2', render: (d, ctx) => h('div', ctx.part('head'), ctx.part('tag'), ctx.more()) }
    ],
    options: [
      { id: 'tone', name: 'Tone', def: 'calm', since: 'r2', values: [['calm', 'Calm'], ['loud', 'Loud']] },
      { id: 'size', name: 'Size', def: 's', values: [['s', 'Small'], ['m', 'Medium'], ['l', 'Large']], valuesSince: { l: 'r2' } },
      { id: 'old', name: 'Old', def: 'a', since: 'r1', values: [['a', 'A'], ['b', 'B']] }
    ]
  }, extra || {});
}
const at = (latest) => {
  LAB.config({ storage: 'lt', latest: latest });
  LAB.unregister('lt');
  const def = LAB.block(mk()), V = LAB.baseDefaults(def);
  V.variant = 'card'; LAB.stash(V);
  const variant = _.shown(def, V);
  return {
    head: html(R.headBar(def)), opts: html(R.blockOpts(def, V, false).map((o) => R.optRow(def, V, o))), shape: html(R.shapeCard(def, V, variant).body),
    look: html(R.lookCard(def, V, variant).body), fields: html(R.fieldsCard(def, V, variant).body),
    of: R.latestOf(def).map((x) => x.name + '|' + x.sel)
  };
};
const out = { r2: at('r2'), r1: at('r1'), none: at(undefined) };
out.cfgErrs = { empty: quiet(() => { LAB.config({ latest: '  ' }); LAB.config(); }), num: quiet(() => { LAB.config({ latest: 5 }); LAB.config(); }), good: quiet(() => { LAB.config({ latest: 'r2' }); LAB.config(); }) };
LAB.config({ storage: 'lt' });
out.blockErrs = quiet(() => { LAB.unregister('lt'); LAB.block(mk({ options: [{ id: 'size', name: 'Size', def: 's', values: [['s', 'Small']], valuesSince: { xl: 'r2' } }] })); });
LAB.unregister('lt');
out.strs = {};
for (const k of ['latestTitle', 'latestGo', 'latestTip', 'latestSay', 'latestMore', 'latestAway']) out.strs[k] = LAB.str(k);
process.stdout.write(JSON.stringify(out));
`);

function facts(kitDir) {
  const r = spawnSync(process.execPath, [DRIVER, kitDir], { encoding: 'utf8', timeout: 60000 });
  if (r.status !== 0) return { crashed: (r.stderr || '').split('\n').find((l) => /Error/.test(l)) || 'exit ' + r.status };
  return JSON.parse(r.stdout);
}
function mutant(name, file, from, to) {
  const dir = path.join(tmp('latest-' + name.replace(/[^a-z0-9]+/gi, '-').slice(0, 30)), 'kit');
  copyDir(KIT, dir);
  const f = path.join(dir, file), src = read(f);
  if (!src.includes(from)) throw new Error('mutant ' + name + ': the text to break is gone from ' + file + ' - update the case');
  write(f, src.split(from).join(to));
  return dir;
}

/* the opening tag of the element carrying an attribute, and whether its class names a mark */
const tag = (html, attr) => { const m = new RegExp('<[a-z]+[^>]*' + attr.replace(/[[\]()*+?.\\^$|]/g, '\\$&') + '[^>]*>').exec(html || ''); return m ? m[0] : ''; };
const cls = (t, c) => new RegExp('class="[^"]*\\b' + c + '\\b').test(t);
const rowOf = (html, id) => tag(html, 'data-bl-rrow="opt:' + id + '"');
const valOf = (html, opt, v) => tag(html, 'data-bl-opt="' + opt + '" data-v="' + v + '"');
const partOf = (html, id) => tag(html, 'data-bl-prow="' + id + '"');
const lookOf = (html, pid, v) => tag(html, 'data-bl-part="' + pid + '" data-v="' + v + '"');
const fieldOf = (html, id) => (new RegExp('<div class="bl-field[^"]*"[^>]*data-bl-row="' + id + '"[^>]*>').exec(html || '') || [''])[0];
const layoutOf = (html, id) => tag(html, 'data-bl-set="variant" data-v="' + id + '"');
const chipN = (head) => { const m = /data-bl-latest[^>]*>[\s\S]*?<b class="bl-latest-n">(\d+)<\/b>/.exec(head || ''); return m ? +m[1] : null; };

/* what round r2 must mark, what r1 must, and what nothing must */
function r2Problems(F) {
  if (F.crashed) return ['the kit did not load: ' + F.crashed];
  const S = F.r2, bad = [];
  if (chipN(S.head) !== 6) bad.push('the head chip counts ' + chipN(S.head) + ', want 6');
  if (!/data-tip="Latest round · r2"/.test(S.head)) bad.push('the chip card does not name the round');
  if (!cls(rowOf(S.opts, 'tone'), 'bl-latest')) bad.push('the Tone row (since r2) is not marked');
  if (cls(rowOf(S.opts, 'size'), 'bl-latest') || cls(rowOf(S.opts, 'old'), 'bl-latest')) bad.push('an older option row is marked');
  if (!cls(valOf(S.opts, 'size', 'l'), 'bl-latest-v')) bad.push('the Large value (valuesSince r2) is not dotted');
  if (cls(valOf(S.opts, 'size', 'm'), 'bl-latest-v')) bad.push('an older value is dotted');
  if (cls(valOf(S.opts, 'tone', 'loud'), 'bl-latest-v')) bad.push('a new row\'s values are dotted twice');
  if (!/Added in the latest round \(r2\)/.test(valOf(S.opts, 'tone', 'calm')) || !/Added in the latest round \(r2\)/.test(valOf(S.opts, 'size', 'l'))) bad.push('a marked value\'s hover card does not say the round');
  if (!cls(partOf(S.look, 'tag'), 'bl-latest')) bad.push('the Tag part (since r2) is not marked');
  if (cls(partOf(S.look, 'head'), 'bl-latest')) bad.push('the older Heading part is marked');
  if (!cls(lookOf(S.look, 'head', 'chip'), 'bl-latest-v')) bad.push('the Chip look (since r2) is not dotted');
  if (cls(lookOf(S.look, 'head', 'plain'), 'bl-latest-v') || cls(lookOf(S.look, 'tag', 'pill'), 'bl-latest-v')) bad.push('an older look, or a new part\'s look, is dotted');
  if (!cls(fieldOf(S.fields, 'body'), 'bl-latest')) bad.push('the Body field (since r2) is not marked');
  if (cls(fieldOf(S.fields, 'meta'), 'bl-latest') || cls(fieldOf(S.fields, 'title'), 'bl-latest')) bad.push('an older field is marked');
  if (!cls(layoutOf(S.shape, 'wide'), 'bl-latest-v')) bad.push('the Wide layout (since r2) is not dotted');
  if (cls(layoutOf(S.shape, 'card'), 'bl-latest-v')) bad.push('the older Card layout is dotted');
  if (S.of.length !== 6 || !S.of.every((x) => /\|\S/.test(x))) bad.push('latestOf lists ' + S.of.length + ' with selectors, want 6');
  return bad;
}
function otherProblems(F) {
  if (F.crashed) return ['the kit did not load: ' + F.crashed];
  const A = F.r1, N = F.none, bad = [];
  if (chipN(A.head) !== 2) bad.push('r1: the head chip counts ' + chipN(A.head) + ', want 2');
  if (!cls(rowOf(A.opts, 'old'), 'bl-latest') || cls(rowOf(A.opts, 'tone'), 'bl-latest')) bad.push('r1: the marks did not move to r1');
  if (cls(valOf(A.opts, 'size', 'l'), 'bl-latest-v') || cls(layoutOf(A.shape, 'wide'), 'bl-latest-v')) bad.push('r1: an r2 choice is still marked');
  if (!cls(fieldOf(A.fields, 'meta'), 'bl-latest')) bad.push('r1: the Meta field is not marked');
  const all = N.head + N.opts + N.shape + N.look + N.fields;
  if (/bl-latest|data-bl-latest|Added in the latest round/.test(all) || N.of.length) bad.push('no latest: something is marked');
  return bad;
}

console.log('round r2 marks what it added');
{
  const good = facts(KIT), p = r2Problems(good);
  ok(p.length === 0, 'SILENT: the latest round\'s options, value, part, look, field and layout are marked, and only they', p.join(' | '));
  const fire = (name, file, from, to, want) => {
    const pr = r2Problems(facts(mutant(name, file, from, to)));
    ok(pr.some((x) => want.test(x)), `FIRES: ${name}`, pr.join(' | ') || 'nothing reported');
  };
  fire('a kit that never reads since', 'lab-rail-cards.js', 'return !!(l && x && x.since === l);', 'return false;', /Tone row|chip/);
  fire('a value added to an older option left unmarked', 'lab-rail-cards.js', 'return !!(l && o.valuesSince && o.valuesSince[v] === l);', 'return false;', /Large value/);
  fire('every value of a new row dotted as well', 'lab-rail-cards.js', 'nv = !fresh && R.latestV(o, x[0])', 'nv = fresh || R.latestV(o, x[0])', /dotted twice/);
  fire('the head chip dropped', 'lab-rail-cards.js', '      R.latestGo(def),\n', '', /chip/);
  fire('a field row without its mark', 'lab-rail-cards.js', 'class: R.isLatest(f) ? "bl-latest" : null', 'class: null', /Body field/);
  fire('a part row without its mark', 'lab-rail-cards.js', '(pNew ? " bl-latest" : "")', '""', /Tag part/);
  fire('a look without its dot', 'lab-rail-cards.js', 'nv = !pNew && R.isLatest(s)', 'nv = false', /Chip look/);
  fire('a layout without its dot', 'lab-rail-cards.js', '(R.isLatest(v) ? " bl-latest-v" : "")', '""', /Wide layout/);
  fire('a marked value whose hover card does not say so', 'lab-rail-cards.js', '(fresh || nv ? latestSay() : "")', '""', /hover card/);
  fire('a config that drops latest', 'lab-core.js', 'c.latest = typeof raw.latest === "string" && raw.latest.trim() ? raw.latest.trim() : null;', 'c.latest = null;', /Tone row|chip/);
}

console.log('the marks move with the round, and nothing is marked without one');
{
  const p = otherProblems(facts(KIT));
  ok(p.length === 0, 'SILENT: latest r1 marks r1\'s choices alone; no latest marks nothing and draws no chip', p.join(' | '));
  const M = otherProblems(facts(mutant('any-round', 'lab-rail-cards.js', 'return !!(l && x && x.since === l);', 'return !!(x && x.since);')));
  ok(M.some((x) => /r1|no latest/.test(x)), 'FIRES: a kit that marks every tagged choice whatever the round is caught', M.join(' | ') || 'nothing reported');
}

console.log('config and block guards');
{
  const F = facts(KIT);
  ok(!F.crashed && F.cfgErrs.empty.some((m) => /latest must be/.test(m)) && F.cfgErrs.num.some((m) => /latest must be/.test(m)) && F.cfgErrs.good.length === 0,
    'SILENT: LAB_CONFIG.latest must be a non-empty string (a blank or a number is named; "r2" is fine)', JSON.stringify(F.cfgErrs || F.crashed));
  ok(!F.crashed && F.blockErrs.some((m) => /valuesSince names unknown value "xl"/.test(m)), 'SILENT: LAB.block names a valuesSince that names no value', (F.blockErrs || []).join(' | '));
  const C = facts(mutant('no-cfg-guard', 'lab-core.js', 'if (raw.latest != null && !c.latest) bad(', 'if (false) bad('));
  ok(!C.crashed && !C.cfgErrs.empty.some((m) => /latest must be/.test(m)), 'FIRES: a kit that takes a blank latest silently is caught');
  const B = facts(mutant('no-block-guard', 'lab-core-lines.js', "if (!vv[v]) bad('option", "if (false) bad('option"));
  ok(!B.crashed && !B.blockErrs.some((m) => /valuesSince/.test(m)), 'FIRES: a kit that takes a valuesSince naming no value is caught');
  const missing = (X) => X.crashed ? [X.crashed] : Object.keys(X.strs).filter((k) => !X.strs[k] || X.strs[k] === k);
  ok(missing(F).length === 0, 'SILENT: every string the marks use has a default', missing(F).join(','));
  ok(missing(facts(mutant('str', 'lab-core.js', 'latestSay: "', 'latestSayX: "'))).indexOf('latestSay') >= 0, 'FIRES: a missing latestSay string is caught');
}

console.log('the rail draws the dots and wires the chip; the stage is never marked');
{
  const wired = (k) => {
    const st = read(path.join(k, 'lab-stage.js')), rl = read(path.join(k, 'lab-rail.js')), bad = [];
    if (!/r\.innerHTML = _\.kids\(LAB\.rail\(\), \[\]\)\.join\(""\);\s*R\.latestMarks\(r, def\);/.test(st)) bad.push('the redraw does not mark the tabs, sections and cards');
    if (!/closest\("#bl-rail \[data-bl-latest\]"\)\) \{ tipHide\(\); return R\.latestNext\(\); \}/.test(rl)) bad.push('a click on the chip does not step');
    if (!/FOCUS_ATTRS = \[[^\]]*"data-bl-latest"/.test(rl)) bad.push('the chip loses the keyboard focus on a redraw');
    if (!/tb\.classList\.add\("bl-has-latest"\)/.test(rl) || !/if \(p && p\.hidden\) railTab\(/.test(rl)) bad.push('the tabs get no dot, or a step does not open the tab');
    const views = read(path.join(k, 'lab-stage-views.js'));
    if (/bl-latest|isLatest|latestV/.test(views)) bad.push('the stage draws a mark');
    return bad;
  };
  const p = wired(KIT);
  ok(p.length === 0, 'SILENT: the redraw marks the tab bar and cards, the chip steps and keeps the focus, the stage draws no mark', p.join(' | '));
  ok(wired(mutant('no-marks', 'lab-stage.js', '    R.latestMarks(r, def);\n', '')).some((x) => /redraw/.test(x)), 'FIRES: a redraw that skips latestMarks is caught');
  ok(wired(mutant('no-step', 'lab-rail.js', '{ tipHide(); return R.latestNext(); }', '{ tipHide(); }')).some((x) => /step/.test(x)), 'FIRES: a chip that does not step is caught');
  ok(wired(mutant('no-tab-open', 'lab-rail.js', 'if (p && p.hidden) railTab(', 'if (false) railTab(')).some((x) => /tab/.test(x)), 'FIRES: a step that leaves its tab closed is caught');
}

console.log('kit/lab.css carries the tokens in every theme; kit/lab-rail.css draws the marks in the rail');
{
  const themes = (css) => {
    const bad = [], blocks = [...css.matchAll(/--bl-rail-bg:[^;]+;[\s\S]*?(?=\n\s*\}|$)/g)].map((m) => m[0]);
    if (blocks.length < 3) bad.push('found ' + blocks.length + ' theme blocks, want 3 (dark, light, auto-light)');
    blocks.forEach((b, i) => ['--bl-latest:', '--bl-on-latest:', '--bl-latest-wash:', '--bl-latest-wash2:'].forEach((t) => { if (b.indexOf(t) < 0) bad.push('theme ' + (i + 1) + ' has no ' + t); }));
    return bad;
  };
  const t = themes(read(path.join(KIT, 'lab.css')));
  ok(t.length === 0, 'SILENT: the dark, light and auto-light themes each set --bl-latest, its on-colour and its two washes', t.join(' | '));
  ok(themes(read(path.join(mutant('no-light', 'lab.css', '--bl-latest: #4d7c0f;', ''), 'lab.css'))).some((x) => /--bl-latest:/.test(x)), 'FIRES: a light theme without --bl-latest is caught');
  const drawn = (css) => {
    const bad = [];
    [['#bl-rail .bl-latest {', 'the row wash'], ['content: "latest"', 'the latest pill'], ['#bl-rail .bl-latest-v::before', 'the value dot'], ['#bl-rail .bl-rtab.bl-has-latest::before', 'the tab dot'],
      ['.bl-has-latest > .bl-lg-h > .bl-lg-t::before', 'the section dot'], ['.bl-latest-go {', 'the head chip'], ['.bl-latest-n {', 'the chip count'], ['prefers-reduced-motion: reduce) { #bl-rail .bl-latest-flash', 'the still flash']]
      .forEach(([s, what]) => { if (css.indexOf(s) < 0) bad.push('no ' + what); });
    if ([...css.matchAll(/[^{}]*\{[^}]*\}/g)].some((r) => /bl-latest|bl-has-latest/.test(r[0].split('{')[0]) && /#bl-stage|\.bl-cell|\.bv-/.test(r[0].split('{')[0]))) bad.push('a mark is styled on the stage');
    return bad;
  };
  const d = drawn(read(path.join(KIT, 'lab-rail.css')));
  ok(d.length === 0, 'SILENT: lab-rail.css draws the wash, the pill, the dots, the chip and its count, in the rail alone', d.join(' | '));
  ok(drawn(read(path.join(mutant('no-dot', 'lab-rail.css', '#bl-rail .bl-latest-v::before', '#bl-rail .bl-latest-x::before'), 'lab-rail.css'))).some((x) => /value dot/.test(x)), 'FIRES: a value with no dot is caught');
  ok(drawn(read(path.join(mutant('stage-mark', 'lab-rail.css', '#bl-rail .bl-latest {', '#bl-rail .bl-latest, #bl-stage .bl-latest {'), 'lab-rail.css'))).some((x) => /stage/.test(x)), 'FIRES: a mark styled on the stage is caught');
}
finish();
