/* gabe-lab battery - side.test.mjs: the three areas of a block page (kit 0.6.0) under node, no browser.
 *   - where each option sits: option.tab "shape" in the Shape tab's "The block" band, the rest in Look's; on in Elements;
 *     noLine in the Use case panel, never in the rail
 *   - the rail holds no Preview and no Screen row; Mark fields is the Fields tab's first row
 *   - the Use case panel: Preview, the capture's stamp, the Screen row (screens only), the block's own row (caseRow, in a
 *     data-bl-rrow="case" row), the noLine options; folded, a fold button, the screens one click each (data-bl-side-set) - with
 *     no screens the captured states, in their groups - and
 *     an icon per row that opens the panel at it - no case icon without caseRow, no shown icon without a noLine option
 *   - a page opens the panel folded on a window under LAB_CONFIG.useCaseFoldUnder (over 900px, where it takes the stage's
 *     width), else open; the config names a width that is not one
 *   - LAB.block names a bad tab, a tab the option's place overrides, and a caseRow that is no function
 *   - every word the panel shows comes from LAB.str (a project re-words it)
 *   - kit-order lists lab-side.js after lab-rail.js; scaffold writes #bl-side on block pages only and links lab-side.css
 *     after lab-rail.css; lab-side.css draws the panel fixed on the right, the folded column, the narrow-screen row
 * Each rule runs on the real kit (it must be SILENT) and on a temp copy with the fault planted (it must FIRE). */
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { ok, finish, SK, tmp, copyDir, read, write } from './lib.mjs';

const KIT = path.join(SK, 'kit');
const DRIVER = path.join(tmp('side-driver'), 'driver.mjs');
write(DRIVER, `import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
globalThis.window = globalThis;
const K = process.argv[2];
for (const f of ['lab-icons.js', 'lab-glyphs.js', 'lab-core.js', 'lab-core-lines.js', 'lab-capture.js', 'lab-rail-cards.js', 'lab-rail.js', 'lab-side.js']) await import(pathToFileURL(join(K, f)).href);
const _ = LAB._, R = _.rail, h = LAB.h;
const html = (n) => n == null || n === false ? '' : Array.isArray(n) ? n.map(html).join('') : n.__html != null ? n.__html : String(n);
LAB.env({ storage: null, hash: null });
LAB.config({ storage: 'sd' });
function mk(extra) {
  const def = {
    id: 'sd', title: 'Side', what: 'a block with every kind of option', icon: 'list', width: 300,
    states: [{ key: 'typical', label: 'Typical' }],
    extract: () => ({ title: 'T' }),
    fields: [{ id: 'title', label: 'Title', group: 'Core', prio: 1 }, { id: 'meta', label: 'Meta', group: 'Core', prio: 2 }],
    variants: [{ id: 'card', name: 'Card', rec: true, render: (d, ctx) => h('div', ctx.f('title', h('b', d.title)), ctx.f('meta', h('i', 'm')), ctx.more()) }],
    options: [
      { id: 'place', name: 'Place', tab: 'shape', def: 'top', values: [['top', 'Top'], ['bottom', 'Bottom']] },
      { id: 'tone', name: 'Tone', def: 'calm', values: [['calm', 'Calm'], ['loud', 'Loud']] },
      { id: 'paint', name: 'Paint', tab: 'look', def: 'a', values: [['a', 'A'], ['b', 'B']] },
      { id: 'node', name: 'Node shown', noLine: true, def: 'one', values: [['one', 'One'], ['two', 'Two']] },
      { id: 'bold', name: 'Bold title', on: ['title'], def: 'no', values: [['no', 'No'], ['yes', 'Yes']] }
    ]
  };
  Object.keys(extra || {}).forEach((k) => { if (extra[k] === undefined) delete def[k]; else def[k] = extra[k]; });
  return def;
}
const errsOf = (extra) => {
  const msgs = [], old = console.error;
  console.error = (m) => msgs.push(String(m));
  try { LAB.unregister('sd'); LAB.block(mk(extra)); } finally { console.error = old; }
  LAB.unregister('sd');
  return msgs;
};
const view = (def) => { const V = LAB.baseDefaults(def); V.variant = 'card'; LAB.stash(V); return V; };
const out = {};
const def = LAB.block(mk()), V = view(def), variant = _.shown(def, V);
LAB._st = { def: def, V: V, render: () => {} };
out.rail = html(LAB.rail());
out.shape = html(R.shapeCard(def, V, variant).body);
out.look = html(R.lookCard(def, V, variant).body);
out.fields = html(R.fieldsCard(def, V, variant).body);
const el = R.elementsCard(def, V);
out.elements = html(el && el.body);
out.side = html(R.sidePanel(def, V));
out.line = LAB.line('sd', V, LAB.config().modes[0].id);
LAB.unregister('sd');
const withCase = LAB.block(mk({ caseRow: (v) => h('div', { class: 'my-case' }, 'Case ' + v.state), caseWhat: 'Which run the stage draws.' }));
out.sideCase = html(R.sidePanel(withCase, view(withCase)));
LAB.unregister('sd');
const plain = LAB.block(mk({ options: [{ id: 'tone', name: 'Tone', def: 'calm', values: [['calm', 'Calm'], ['loud', 'Loud']] }] }));
out.sidePlain = html(R.sidePanel(plain, view(plain)));
LAB.unregister('sd');
const scr = LAB.block(mk({ screens: [{ id: 'a', name: 'Aye', icon: 'list', what: 'The list.' }, { id: 'b', name: 'Bee', what: 'The other.' }] }));
out.sideScreens = html(R.sidePanel(scr, view(scr)));
LAB.unregister('sd');
/* captured states (the node kit parses no capture: LAB.doc stands in), with and without screens */
const realDoc = LAB.doc, SEVERAL = [{ key: 'typical', label: 'Typical', group: 'Role' }, { key: 'empty', label: 'Empty', group: 'Role' }, { key: 'late', label: 'Late', group: 'Case' }];
LAB.doc = () => ({});
const sts = LAB.block(mk({ states: SEVERAL }));
out.sideStates = html(R.sidePanel(sts, view(sts)));
LAB.unregister('sd');
const stScr = LAB.block(mk({ states: SEVERAL, screens: [{ id: 'a', name: 'Aye' }, { id: 'b', name: 'Bee' }] }));
out.sideStatesScreens = html(R.sidePanel(stScr, view(stScr)));
LAB.unregister('sd');
const one = LAB.block(mk());
out.sideOneState = html(R.sidePanel(one, view(one)));
LAB.unregister('sd');
LAB.doc = realDoc;
out.errs = {
  badTab: errsOf({ options: [{ id: 'x', name: 'X', tab: 'middle', def: 'a', values: [['a', 'A'], ['b', 'B']] }] }),
  onTab: errsOf({ options: [{ id: 'x', name: 'X', tab: 'shape', on: ['title'], def: 'a', values: [['a', 'A'], ['b', 'B']] }] }),
  shownTab: errsOf({ options: [{ id: 'x', name: 'X', tab: 'look', noLine: true, def: 'a', values: [['a', 'A'], ['b', 'B']] }] }),
  caseRow: errsOf({ caseRow: 'a row' }),
  good: errsOf({ caseRow: () => null })
};
out.strs = {};
for (const k of ['useCase', 'useCaseOpen', 'useCaseFold', 'useCaseFoldShort', 'useCaseOpenTip', 'useCaseTo', 'useCaseFoldTip', 'preview', 'previewTip', 'caseName', 'shownTip',
  'theBlock', 'theBlockShape', 'theBlockLook', 'goTo', 'goToTip', 'drawnThere', 'markFieldsTip', 'markFieldsRow']) out.strs[k] = LAB.str(k);
LAB.config({ storage: 'sd2', strings: { useCase: 'Caso de uso', preview: 'Vista', useCaseFoldShort: 'Plegar', markFieldsRow: 'Marcar campos' } });
const worded = LAB.block(mk()), wv = view(worded);
out.worded = html(R.sidePanel(worded, wv)) + html(R.fieldsCard(worded, wv, _.shown(worded, wv)).body);
/* the fold a page opens with, by window width: under useCaseFoldUnder where the panel takes the stage's width */
const quiet = (f) => { const msgs = [], old = console.error; console.error = (m) => msgs.push(String(m)); try { f(); } finally { console.error = old; } return msgs; };
out.foldCfg = { word: quiet(() => { LAB.config({ storage: 'sd3', useCaseFoldUnder: 'wide' }); LAB.config(); }), zero: quiet(() => { LAB.config({ storage: 'sd3', useCaseFoldUnder: 0 }); LAB.config(); }),
  good: quiet(() => { LAB.config({ storage: 'sd3', useCaseFoldUnder: 1600 }); LAB.config(); }) };
out.foldAt = [390, 1000, 1440, 1599, 1600, 1920].map((w) => { globalThis.innerWidth = w; return R.sideDefault(); });
LAB.config({ storage: 'sd3' }); globalThis.innerWidth = 1440;
out.foldNone = R.sideDefault();
process.stdout.write(JSON.stringify(out));
`);

function facts(kitDir) {
  const r = spawnSync(process.execPath, [DRIVER, kitDir], { encoding: 'utf8', timeout: 60000 });
  if (r.status !== 0) return { crashed: (r.stderr || '').split('\n').find((l) => /Error/.test(l)) || 'exit ' + r.status };
  return JSON.parse(r.stdout);
}
function mutant(name, file, from, to) {
  const dir = path.join(tmp('side-' + name.replace(/[^a-z0-9]+/gi, '-').slice(0, 30)), 'kit');
  copyDir(KIT, dir);
  const f = path.join(dir, file), src = read(f);
  if (!src.includes(from)) throw new Error('mutant ' + name + ': the text to break is gone from ' + file + ' - update the case');
  write(f, src.split(from).join(to));
  return dir;
}
const GOOD = facts(KIT);
ok(!GOOD.crashed, 'the driver runs on the real kit', GOOD.crashed);
function rule(title, problems, fires) {
  const p = GOOD.crashed ? ['the kit did not load: ' + GOOD.crashed] : problems(GOOD);
  ok(p.length === 0, 'SILENT: ' + title, p.join(' | '));
  fires.forEach(([name, file, from, to]) => {
    const F = facts(mutant(name, file, from, to)), pr = F.crashed ? ['crashed: ' + F.crashed] : problems(F);
    ok(pr.length > 0, 'FIRES: ' + name, 'nothing reported');
  });
}
const opts = (s) => [...(s || '').matchAll(/data-bl-rrow="opt:([a-z0-9]+)"/g)].map((m) => m[1]).join();

console.log('where each option sits');
rule('tab "shape" in the Shape band, the rest in Look\'s, on in Elements, noLine in the Use case panel and never in the rail or the line', (F) => {
  const bad = [];
  if (opts(F.shape) !== 'place' || !/data-bl-rrow="block-opts-shape"/.test(F.shape)) bad.push('Shape: ' + (opts(F.shape) || 'no options') + ' (want place, under "The block")');
  if (opts(F.look) !== 'tone,paint' || !/data-bl-rrow="block-opts"/.test(F.look)) bad.push('Look: ' + (opts(F.look) || 'no options') + ' (want tone,paint, under "The block")');
  if (opts(F.elements) !== 'bold') bad.push('Elements: ' + (opts(F.elements) || 'none') + ' (want bold)');
  if (opts(F.side) !== 'node' || !/data-bl-rrow="shown"/.test(F.side)) bad.push('the panel: ' + (opts(F.side) || 'none') + ' (want node, the noLine one)');
  if (/data-bl-rrow="opt:node"/.test(F.rail)) bad.push('the noLine option is in the rail');
  if (/\bnode=/.test(F.line)) bad.push('the noLine option is in the line: ' + F.line);
  return bad;
}, [
  ['a tab the rail ignores', 'lab-rail-cards.js', '(!tab || (o.tab || "look") === tab)', 'true'],
  ['noLine options in the rail', 'lab-rail-cards.js', '!o.noLine === !shown && ', ''],
  ['Shape without its band', 'lab-rail-cards.js', 'R.optBand(def, V, "opts-shape", R.blockOpts(def, V, false, "shape")', 'R.optBand(def, V, "opts-shape", []']
]);

console.log('the rail and the panel split');
rule('the rail draws no Preview and no Screen row, and Mark fields heads the Fields tab; the panel draws Preview, the stamp, the Screen row (screens only), the case row and the noLine options', (F) => {
  const bad = [];
  if (/data-bl-rrow="state"/.test(F.rail)) bad.push('the rail still draws Preview');
  if (!/data-bl-rrow="state"/.test(F.side) || !/class="bl-side-cap"/.test(F.side)) bad.push('the panel has no Preview or no stamp');
  if (!/^<label class="bl-tog bl-marks-tog"[^>]*data-bl-rrow="marks"[^>]*><input[^>]*data-bl-toggle="marks"/.test(F.fields)) bad.push('Mark fields does not head the Fields tab');
  if (/data-bl-rrow="screen"/.test(F.side) || !/data-bl-rrow="screen"/.test(F.sideScreens)) bad.push('the Screen row is drawn without screens, or missing with them');
  if ((F.sideScreens.match(/data-bl-set="screen"/g) || []).length !== 2) bad.push('the open panel\'s Screen row has not one data-bl-set button per screen');
  if (!/<div class="bl-case" data-bl-rrow="case"><div class="my-case">Case typical<\/div><\/div>/.test(F.sideCase)) bad.push('caseRow is not drawn in its data-bl-rrow="case" row');
  if (/data-bl-rrow="case"/.test(F.side)) bad.push('a case row without caseRow');
  return bad;
}, [
  ['Preview back in the rail', 'lab-rail.js', 'return [R.headBar(def), R.layoutCard(def, V),', 'return [R.headBar(def), R.previewRow(def, V), R.layoutCard(def, V),'],
  ['no Screen row in the panel', 'lab-side.js', 'def.screens ? R.screenRow(def, V) : null,', 'null,'],
  ['a caseRow drawn bare', 'lab-side.js', 'h("div.bl-case", { "data-bl-rrow": "case" }, def.caseRow(V))', 'def.caseRow(V)'],
  ['Mark fields left out of Fields', 'lab-rail-cards.js', '"data-bl-toggle": "marks", checked: V.marks', '"data-bl-toggle": "nomarks", checked: V.marks']
]);

console.log('the folded column');
rule('a fold button each way; the screens one click each, with no screens the captured states in their groups; an icon per row, the case and shown icons only when there is such a row', (F) => {
  const bad = [];
  const fold = (s, w) => new RegExp('<button class="bl-side-fold"[^>]*data-bl-side="' + w + '"[^>]*aria-controls="bl-side-open"').test(s);
  if (!fold(F.side, 'open') || !fold(F.side, 'shut')) bad.push('no fold button both ways (open in the column, shut in the title bar)');
  if (!/<div class="bl-side-open" id="bl-side-open">/.test(F.side)) bad.push('the open half has no id for aria-controls');
  if (!/data-bl-side="open" data-bl-side-to="state"/.test(F.side)) bad.push('no Preview icon');
  if (!/data-bl-side-to="shown"/.test(F.side) || /data-bl-side-to="shown"/.test(F.sidePlain)) bad.push('the shown icon does not follow the noLine options');
  if (/data-bl-side-to="case"/.test(F.side) || !/data-bl-side-to="case"/.test(F.sideCase)) bad.push('the case icon does not follow caseRow');
  if (/data-bl-side-set/.test(F.side) || (F.sideScreens.match(/data-bl-side-set="screen" data-v="(a|b)"/g) || []).length !== 2) bad.push('the column\'s screen buttons do not follow def.screens');
  const sts = (s) => [...(s || '').matchAll(/data-bl-side-set="state" data-v="([a-z]+)"/g)].map((m) => m[1]).join();
  if (sts(F.sideStates) !== 'typical,empty,late' || !/class="bl-side-g" role="group" aria-label="Role"/.test(F.sideStates) || !/class="bl-side-g" role="group" aria-label="Case"/.test(F.sideStates)) bad.push('with no screens the column has not each captured state in its group: ' + (sts(F.sideStates) || 'none'));
  if (sts(F.sideStatesScreens) || sts(F.sideOneState)) bad.push('state buttons in the column of a block with screens, or with one state');
  return bad;
}, [
  ['a column without screens and without its states', 'lab-side.js', ': states.length > 1 ? R.stateGroups(states).map(', ': false ? R.stateGroups(states).map('],
  ['a lone state listed in the column', 'lab-side.js', ': states.length > 1 ? R.stateGroups(states).map(', ': states.length > 0 ? R.stateGroups(states).map('],
  ['a column with no screen buttons', 'lab-side.js', '"data-bl-side-set": "screen"', '"data-bl-side-x": "screen"'],
  ['a shown icon on every block', 'lab-side.js', 'opts.length ? to("shown"', 'true ? to("shown"'],
  ['a fold that names no panel', 'lab-side.js', '"aria-controls": "bl-side-open"', '"aria-controls": "bl-side"']
]);

console.log('the fold a page opens with (useCaseFoldUnder)');
rule('folded as a page opens on a window over 900px and under useCaseFoldUnder, open on a phone and without it; a width that is no number is named', (F) => {
  const bad = [], c = F.foldCfg;
  if (F.foldAt.join() !== 'false,true,true,true,false,false') bad.push('folded at 390/1000/1440/1599/1600/1920 under 1600: ' + F.foldAt.join());
  if (F.foldNone !== false) bad.push('folded with no useCaseFoldUnder');
  if (!c.word.some((m) => /useCaseFoldUnder must be a window width/.test(m)) || !c.zero.some((m) => /useCaseFoldUnder must be/.test(m))) bad.push('a bad width not named: ' + c.word.concat(c.zero).join(' / '));
  if (c.good.length) bad.push('1600 reports: ' + c.good.join(' / '));
  return bad;
}, [
  ['a fold width the kit never reads', 'lab-side.js', 'return !!u && W.innerWidth > 900 && W.innerWidth < u;', 'return false;'],
  ['a phone folded by the width', 'lab-side.js', 'W.innerWidth > 900 && W.innerWidth < u', 'W.innerWidth < u'],
  ['a bad width taken silently', 'lab-core.js', '{ bad("useCaseFoldUnder must be a window width in pixels (1600)"); c.useCaseFoldUnder = 0; }', 'c.useCaseFoldUnder = 0;']
]);

console.log('LAB.block names a bad tab or caseRow');
rule('a tab that is not shape or look, a tab the option\'s place overrides (on, noLine), a caseRow that is no function; a good block is quiet', (F) => {
  const e = F.errs, bad = [];
  if (!e.badTab.some((m) => /option "x" tab "middle" must be "shape" or "look"/.test(m))) bad.push('tab "middle" not named: ' + e.badTab.join(' / '));
  if (!e.onTab.some((m) => /option "x" has a tab, but on puts it in the Elements tab/.test(m))) bad.push('a tab with on not named');
  if (!e.shownTab.some((m) => /option "x" has a tab, but noLine puts it in the Use case panel/.test(m))) bad.push('a tab with noLine not named');
  if (!e.caseRow.some((m) => /caseRow must be a function/.test(m))) bad.push('a caseRow string not named');
  if (e.good.length) bad.push('a good block reports: ' + e.good.join(' / '));
  return bad;
}, [
  ['a kit that takes any tab', 'lab-core-lines.js', 'if (op.tab != null && op.tab !== "shape" && op.tab !== "look") bad(', 'if (false) bad('],
  ['a kit that takes a caseRow string', 'lab-core-lines.js', 'if (def.caseRow != null && typeof def.caseRow !== "function") bad(', 'if (false) bad(']
]);

console.log('the words');
rule('every word the panel and the bands show has a default, and a project re-words them', (F) => {
  const bad = [];
  Object.keys(F.strs).forEach((k) => { if (!F.strs[k] || F.strs[k] === k) bad.push(k + ' has no default'); });
  if (!/class="bl-side-t">Caso de uso</.test(F.worded) || !/aria-label="Vista"|data-tip="Vista"/.test(F.worded) || !/Plegar/.test(F.worded) || !/Marcar campos/.test(F.worded)) bad.push('a re-worded string is not used');
  return bad;
}, [
  ['a hard-coded panel title', 'lab-side.js', 'h("span.bl-side-t", LAB.str("useCase"))', 'h("span.bl-side-t", "Use case")']
]);

console.log('the page: kit order, scaffold, lab-side.css');
{
  const { KIT_SCRIPTS } = await import(pathToFileURL(path.join(SK, 'tools', 'kit-order.mjs')).href);
  const i = KIT_SCRIPTS.indexOf('lab-side.js');
  ok(i > 0 && KIT_SCRIPTS[i - 1] === 'lab-rail.js' && i < KIT_SCRIPTS.indexOf('lab-stage.js'), 'tools/kit-order.mjs lists lab-side.js right after lab-rail.js, before lab-stage.js', KIT_SCRIPTS.join());
  const { pageHtml } = await import(pathToFileURL(path.join(SK, 'tools', 'scaffold-pages.mjs')).href);
  const cfg = { brand: 'B', blocks: [{ id: 'one', title: 'One' }], strings: { useCase: 'Caso' } }, dir = tmp('side-pages');
  const blk = pageHtml(dir, cfg, 'block', cfg.blocks[0], { quiet: true }), idx = pageHtml(dir, cfg, 'index', null, { quiet: true });
  ok(/<aside id="bl-rail"[^>]*><\/aside>\n<aside id="bl-side" aria-label="Caso"><\/aside>\n<main id="bl-stage"/.test(blk) && !/bl-side"/.test(idx), 'scaffold writes #bl-side between the rail and the stage on a block page alone, its name from the strings', blk.slice(blk.indexOf('<body>'), blk.indexOf('<script')));
  ok(blk.indexOf('href="kit/lab-side.css"') > blk.indexOf('href="kit/lab-rail.css"') && idx.indexOf('href="kit/lab-side.css"') > 0, 'every page links kit/lab-side.css after kit/lab-rail.css');
  const css = read(path.join(KIT, 'lab-side.css')), stage = read(path.join(KIT, 'lab.css'));
  const RULES = [
    ['the panel, fixed on the right', /#bl-side\s*\{[^}]*position:\s*fixed;[^}]*right:\s*0;[^}]*width:\s*var\(--bl-side\)/],
    ['its width only on a block page', /body\.bl-sided\s*\{\s*--bl-side:\s*var\(--bl-side-w\)/],
    ['the folded column', /body\.bl-sided\.bl-side-shut\s*\{\s*--bl-side:\s*var\(--bl-side-col\)/],
    ['one half at a time', /body\.bl-side-shut \.bl-side-open, body:not\(\.bl-side-shut\) \.bl-side-strip\s*\{\s*display:\s*none/],
    ['a narrow screen stacks it', /@media \(max-width: 900px\)\s*\{\s*#bl-side\s*\{\s*position:\s*static/],
    ['the hover card\'s arrow on its right', /#bl-tip\.bl-tip-sider::before\s*\{[^}]*right:\s*-6px/],
    ['an away row dimmed', /\.bl-opt-away > \.bl-seg\s*\{\s*opacity:/],
    ['the Go to pill', /\.bl-go\s*\{[^}]*border-radius:\s*999px/]
  ];
  const miss = (s) => RULES.filter(([, re]) => !re.test(s)).map(([n]) => n);
  ok(miss(css).length === 0, 'SILENT: lab-side.css draws the panel, the column, the narrow row, the hover card, the away row and its Go to (' + RULES.length + ' rules)', miss(css).join(', '));
  ok(miss(css.replace(/body\.bl-sided\.bl-side-shut \{[^}]*\}/, '')).indexOf('the folded column') >= 0, 'FIRES: a panel that never folds is caught');
  ok(/#bl-stage \{ position: fixed;[^}]*right: var\(--bl-side, 0px\)/.test(stage), 'lab.css: the stage gives the panel its room (right: var(--bl-side, 0px))');
}
finish();
