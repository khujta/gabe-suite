/* gabe-lab battery - latest.test.mjs: the latest round's marks (kit 0.5.0; per block since 0.7.0) under node, no browser.
 *   - each block's latest round is the newest since: / valuesSince among its own choices; an option, option value
 *     (valuesSince), part, look, field or layout tagged with it is marked in the rail: a "latest" row (option, part, field), a
 *     dotted value, look or layout, and a head chip counting them. An older round's tags mark nothing, a block with no tags
 *     marks nothing, and a newer round in another block leaves this block's marks where they are; the stage is never marked
 *   - round ids order by their date, then the letters after a space ("2026-10-25 AA" after "2026-10-25 Z")
 *   - LAB_CONFIG.latest is retired (named); LAB.block names a round id that is not a trimmed non-empty string and a
 *     valuesSince that names no value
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
/* round R2 added: the Tone option, the Large size, the Tag part, the Head's Chip look, the Body field and the Wide layout;
   round R1 added the Old option and the Meta field. A round left undefined tags nothing */
const R2 = '2026-10-25', R1 = '2026-10-20';
function mk(r2, r1, extra) {
  const draw = (pid, fid) => (d, ctx) => ctx.f(fid, h('p', { class: pid + '-' + ctx.c(pid) }, d.title));
  return Object.assign({
    id: 'lt', title: 'Latest', what: 'a block across two rounds', icon: 'list', width: 300,
    states: [{ key: 'typical', label: 'Typical' }],
    extract: () => ({ title: 'T' }),
    fields: [
      { id: 'title', label: 'Title', group: 'Core', prio: 1 },
      { id: 'body', label: 'Body', group: 'Core', prio: 2, since: r2 },
      { id: 'meta', label: 'Meta', group: 'Extra', prio: 3, since: r1 }
    ],
    parts: [
      { id: 'head', name: 'Heading', field: 'title', draw: draw('head', 'title'), styles: [{ id: 'plain', name: 'Plain', rec: true }, { id: 'chip', name: 'Chip', since: r2 }] },
      { id: 'tag', name: 'Tag', field: 'body', since: r2, draw: draw('tag', 'body'), styles: [{ id: 'dot', name: 'Dot', rec: true }, { id: 'pill', name: 'Pill' }] }
    ],
    variants: [
      { id: 'card', name: 'Card', rec: true, render: (d, ctx) => h('div', ctx.part('head'), ctx.part('tag'), ctx.f('meta', h('i', 'm')), ctx.more()) },
      { id: 'wide', name: 'Wide', since: r2, render: (d, ctx) => h('div', ctx.part('head'), ctx.part('tag'), ctx.more()) }
    ],
    options: [
      { id: 'tone', name: 'Tone', def: 'calm', since: r2, values: [['calm', 'Calm'], ['loud', 'Loud']] },
      { id: 'size', name: 'Size', def: 's', values: [['s', 'Small'], ['m', 'Medium'], ['l', 'Large']], valuesSince: r2 != null ? { l: r2 } : undefined },
      { id: 'old', name: 'Old', def: 'a', since: r1, values: [['a', 'A'], ['b', 'B']] }
    ]
  }, extra || {});
}
const at = (r2, r1) => {
  LAB.config({ storage: 'lt' });
  LAB.unregister('lt');
  const def = LAB.block(mk(r2, r1)), V = LAB.baseDefaults(def);
  V.variant = 'card'; LAB.stash(V);
  const variant = _.shown(def, V);
  return {
    round: R.roundOf(def), head: html(R.headBar(def)), opts: html(R.blockOpts(def, V, false).map((o) => R.optRow(def, V, o))), shape: html(R.shapeCard(def, V, variant).body),
    look: html(R.lookCard(def, V, variant).body), fields: html(R.fieldsCard(def, V, variant).body),
    of: R.latestOf(def).map((x) => x.name + '|' + x.sel)
  };
};
const out = { r2: at(R2, R1), r1: at(undefined, R1), none: at(undefined, undefined), sfx: at('2026-10-25 AA', '2026-10-25 Z') };
/* two blocks at once: the one whose newest round is older keeps its own marks */
LAB.unregister('lt'); LAB.unregister('lu');
{
  const A = LAB.block(mk(R2, R1)), B = LAB.block(mk(undefined, R1, { id: 'lu', title: 'Older' }));
  out.two = { a: R.roundOf(A), b: R.roundOf(B), a2: R.roundOf(A), na: R.latestOf(A).length, nb: R.latestOf(B).length, headB: html(R.headBar(B)) };
}
LAB.unregister('lt'); LAB.unregister('lu');
out.vs = R.roundOf(LAB.block(mk(undefined, R1, { options: [{ id: 'size', name: 'Size', def: 's', values: [['s', 'Small'], ['l', 'Large']], valuesSince: { l: R2 } }] })));
LAB.unregister('lt');
out.order = [['2026-10-25', '2026-10-24'], ['2026-10-25 B', '2026-10-25'], ['2026-10-25 AA', '2026-10-25 Z'], ['2026-10-25 Z', '2026-10-25 AA'], ['2026-10-24 Z', '2026-10-25'], ['2026-10-25', '2026-10-25']].map(([a, b]) => R.laterRound(a, b));
out.cfgErrs = { retired: quiet(() => { LAB.config({ latest: R2 }); LAB.config(); }), good: quiet(() => { LAB.config({ storage: 'lt' }); LAB.config(); }) };
LAB.config({ storage: 'lt' });
const reg = (b) => quiet(() => { LAB.unregister('lt'); LAB.block(b); });
out.blockErrs = reg(mk(R2, R1, { options: [{ id: 'size', name: 'Size', def: 's', values: [['s', 'Small']], valuesSince: { xl: R2 } }] }));
out.idErrs = { blank: reg(mk('', R1)), num: reg(mk(5, R1)), pad: reg(mk(' 2026-10-25', R1)), good: reg(mk('2026-10-25 B', R1)) };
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

/* what round R2 must mark, what R1 must, and what nothing must */
function r2Problems(F, key = 'r2', round = '2026-10-25') {
  if (F.crashed) return ['the kit did not load: ' + F.crashed];
  const S = F[key], bad = [], said = new RegExp("Added in this block(?:'|&#39;|&#x27;)s latest round \\(" + round + '\\)');
  if (S.round !== round) bad.push('the block\'s round is "' + S.round + '", want ' + round);
  if (chipN(S.head) !== 6) bad.push('the head chip counts ' + chipN(S.head) + ', want 6');
  if (S.head.indexOf('data-tip="Latest round · ' + round + '"') < 0) bad.push('the chip card does not name the round');
  if (!cls(rowOf(S.opts, 'tone'), 'bl-latest')) bad.push('the Tone row (the newest round) is not marked');
  if (cls(rowOf(S.opts, 'size'), 'bl-latest') || cls(rowOf(S.opts, 'old'), 'bl-latest')) bad.push('an older option row is marked');
  if (!cls(valOf(S.opts, 'size', 'l'), 'bl-latest-v')) bad.push('the Large value (valuesSince, the newest round) is not dotted');
  if (cls(valOf(S.opts, 'size', 'm'), 'bl-latest-v')) bad.push('an older value is dotted');
  if (cls(valOf(S.opts, 'tone', 'loud'), 'bl-latest-v')) bad.push('a new row\'s values are dotted twice');
  if (!said.test(valOf(S.opts, 'tone', 'calm')) || !said.test(valOf(S.opts, 'size', 'l'))) bad.push('a marked value\'s hover card does not say the round');
  if (!cls(partOf(S.look, 'tag'), 'bl-latest')) bad.push('the Tag part (the newest round) is not marked');
  if (cls(partOf(S.look, 'head'), 'bl-latest')) bad.push('the older Heading part is marked');
  if (!cls(lookOf(S.look, 'head', 'chip'), 'bl-latest-v')) bad.push('the Chip look (the newest round) is not dotted');
  if (cls(lookOf(S.look, 'head', 'plain'), 'bl-latest-v') || cls(lookOf(S.look, 'tag', 'pill'), 'bl-latest-v')) bad.push('an older look, or a new part\'s look, is dotted');
  if (!cls(fieldOf(S.fields, 'body'), 'bl-latest')) bad.push('the Body field (the newest round) is not marked');
  if (cls(fieldOf(S.fields, 'meta'), 'bl-latest') || cls(fieldOf(S.fields, 'title'), 'bl-latest')) bad.push('an older field is marked');
  if (!cls(layoutOf(S.shape, 'wide'), 'bl-latest-v')) bad.push('the Wide layout (the newest round) is not dotted');
  if (cls(layoutOf(S.shape, 'card'), 'bl-latest-v')) bad.push('the older Card layout is dotted');
  if (S.of.length !== 6 || !S.of.every((x) => /\|\S/.test(x))) bad.push('latestOf lists ' + S.of.length + ' with selectors, want 6');
  return bad;
}
function otherProblems(F) {
  if (F.crashed) return ['the kit did not load: ' + F.crashed];
  const A = F.r1, N = F.none, T = F.two, bad = [];
  if (A.round !== '2026-10-20' || chipN(A.head) !== 2) bad.push('only R1 tags: the round is ' + A.round + ' and the chip counts ' + chipN(A.head) + ', want 2026-10-20 and 2');
  if (!cls(rowOf(A.opts, 'old'), 'bl-latest') || cls(rowOf(A.opts, 'tone'), 'bl-latest')) bad.push('only R1 tags: the Old row is not marked');
  if (!cls(fieldOf(A.fields, 'meta'), 'bl-latest')) bad.push('only R1 tags: the Meta field is not marked');
  const all = N.head + N.opts + N.shape + N.look + N.fields;
  if (N.round || /bl-latest|data-bl-latest|latest round/.test(all) || N.of.length) bad.push('no tags: something is marked');
  if (T.a !== '2026-10-25' || T.a2 !== '2026-10-25' || T.na !== 6) bad.push('two blocks: the newer block\'s round is ' + T.a + '/' + T.a2 + ' with ' + T.na + ' marks, want 2026-10-25 and 6');
  if (F.vs !== '2026-10-25') bad.push('a block whose newest round only added a value: its round is "' + F.vs + '", want 2026-10-25');
  if (T.b !== '2026-10-20' || T.nb !== 2 || chipN(T.headB) !== 2) bad.push('two blocks: the older block\'s round is ' + T.b + ' with ' + T.nb + ' marks, want its own 2026-10-20 and 2');
  return bad;
}

console.log('a block\'s newest round marks what it added');
{
  const good = facts(KIT), p = r2Problems(good);
  ok(p.length === 0, 'SILENT: the newest round\'s options, value, part, look, field and layout are marked, and only they', p.join(' | '));
  const sx = r2Problems(good, 'sfx', '2026-10-25 AA');
  ok(sx.length === 0, 'SILENT: "2026-10-25 AA" is newer than "2026-10-25 Z": its six are marked', sx.join(' | '));
  const fire = (name, file, from, to, want, key, round) => {
    const pr = r2Problems(facts(mutant(name, file, from, to)), key, round);
    ok(pr.some((x) => want.test(x)), `FIRES: ${name}`, pr.join(' | ') || 'nothing reported');
  };
  fire('a kit that never reads since', 'lab-rail-cards.js', 'return !!(l && x && x.since === l);', 'return false;', /Tone row|chip/);
  fire('a value added to an older option left unmarked', 'lab-rail-cards.js', 'return !!(l && o.valuesSince && o.valuesSince[v] === l);', 'return false;', /Large value/);
  fire('every value of a new row dotted as well', 'lab-rail-cards.js', 'nv = !fresh && R.latestV(def, o, x[0])', 'nv = fresh || R.latestV(def, o, x[0])', /dotted twice/);
  fire('the head chip dropped', 'lab-rail-cards.js', '      R.latestGo(def),\n', '', /chip/);
  fire('a field row without its mark', 'lab-rail-cards.js', 'class: R.isLatest(def, f) ? "bl-latest" : null', 'class: null', /Body field/);
  fire('a part row without its mark', 'lab-rail-cards.js', '(pNew ? " bl-latest" : "")', '""', /Tag part/);
  fire('a look without its dot', 'lab-rail-cards.js', 'nv = !pNew && R.isLatest(def, s)', 'nv = false', /Chip look/);
  fire('a layout without its dot', 'lab-rail-cards.js', '(R.isLatest(def, v) ? " bl-latest-v" : "")', '""', /Wide layout/);
  fire('a marked value whose hover card does not say so', 'lab-rail-cards.js', '(fresh || nv ? latestSay(def) : "")', '""', /hover card/);
  fire('a kit that takes the oldest round', 'lab-rail-cards.js', '(!m || R.laterRound(r, m))', '(!m || R.laterRound(m, r))', /round is|Tone row/);
  fire('round letters ordered as text ("Z" after "AA")', 'lab-rail-cards.js', 'p.length !== q.length ? p.length > q.length : p > q', 'p > q', /round is|Tone row/, 'sfx', '2026-10-25 AA');
}

console.log('each block keeps its own round; an older round or no tags mark nothing more');
{
  const F = facts(KIT), p = otherProblems(F);
  ok(p.length === 0, 'SILENT: a block tagged only R1 marks R1\'s two; no tags marks nothing; a round that only added a value counts; a newer round in another block leaves this block\'s marks', p.join(' | '));
  ok(!F.crashed && F.order.join() === 'true,true,true,false,false,false', 'SILENT: round ids order by date, then the letters after a space (B after none, AA after Z)', JSON.stringify(F.order));
  const M = otherProblems(facts(mutant('any-round', 'lab-rail-cards.js', 'return !!(l && x && x.since === l);', 'return !!(x && x.since);')));
  ok(M.some((x) => /R1|no tags|two blocks/.test(x)), 'FIRES: a kit that marks every tagged choice whatever the round is caught', M.join(' | ') || 'nothing reported');
  const VS = otherProblems(facts(mutant('no-values-round', 'lab-rail-cards.js', 'Object.keys(o.valuesSince || {}).forEach(function (v) { tag(o.valuesSince[v]); });', '')));
  ok(VS.some((x) => /only added a value/.test(x)), 'FIRES: a kit that reads a round from since: alone, not valuesSince, is caught', VS.join(' | ') || 'nothing reported');
  const W = otherProblems(facts(mutant('one-round', 'lab-rail-cards.js', 'if (ROUND.def === def) return ROUND.id;', 'if (ROUND.def) return ROUND.id;')));
  ok(W.some((x) => /two blocks|R1|no tags/.test(x)), 'FIRES: a kit whose first block\'s round marks every block is caught', W.join(' | ') || 'nothing reported');
}

console.log('config and block guards');
{
  const F = facts(KIT);
  ok(!F.crashed && F.cfgErrs.retired.some((m) => /latest is retired/.test(m)) && F.cfgErrs.good.length === 0,
    'SILENT: LAB_CONFIG.latest is named as retired (each block marks its own round); a config without it is fine', JSON.stringify(F.cfgErrs || F.crashed));
  ok(!F.crashed && F.blockErrs.some((m) => /valuesSince names unknown value "xl"/.test(m)), 'SILENT: LAB.block names a valuesSince that names no value', (F.blockErrs || []).join(' | '));
  const I = F.idErrs || {}, idBad = (ms) => (ms || []).some((m) => /since must be a round id/.test(m));
  ok(!F.crashed && idBad(I.blank) && idBad(I.num) && idBad(I.pad) && !idBad(I.good), 'SILENT: a blank, a number or a padded round id is named; "2026-10-25 B" is fine', JSON.stringify(I));
  ok(!F.crashed && (I.pad || []).some((m) => /valuesSince\.l since must be/.test(m)), 'SILENT: a padded valuesSince round id is named with its value', (I.pad || []).join(' | '));
  const C = facts(mutant('no-cfg-guard', 'lab-core.js', 'if (raw.latest != null) bad(', 'if (false) bad('));
  ok(!C.crashed && !C.cfgErrs.retired.some((m) => /latest is retired/.test(m)), 'FIRES: a kit that takes a retired latest silently is caught');
  const D = facts(mutant('no-id-guard', 'lab-core-lines.js', 'r[1].trim() === r[1] && r[1])) bad(', 'true)) bad('));
  ok(!D.crashed && !idBad(D.idErrs.pad) && !idBad(D.idErrs.blank), 'FIRES: a kit that takes any round id is caught');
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
