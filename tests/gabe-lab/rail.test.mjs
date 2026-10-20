/* gabe-lab battery - rail.test.mjs: the tabbed rail (kit 0.3.0) under node, no browser.
 *   - the tab markup: tablist / tab / tabpanel roles, ids, aria-controls / aria-labelledby, one tab selected, one pane showing,
 *     the hover card on every tab, no tab bar for a single pane
 *   - the open tab is the viewer's: stored lab-wide, and a page without it opens its first pane WITHOUT overwriting the store
 *   - the strings a project re-words (tab names and tips, Settings, Layout, "hidden - show") exist
 *   - kit/lab-rail.css: shipped, within the size budget (static.test.mjs plants the over-long one), hides the Layout card in the rail from 901px up (the top bar's picker
 *     is the desktop one), and every page scaffold writes (and the demo's) links it right after lab.css
 * Each rule is run on the real kit (it must be SILENT) and on a temp copy with the fault planted (it must FIRE). */
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { ok, eq, finish, SK, DEMO_LAB, tmp, copyDir, read, write, tool } from './lib.mjs';

const KIT = path.join(SK, 'kit');
const DRIVER = path.join(tmp('rail-driver'), 'driver.mjs');
write(DRIVER, `import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
globalThis.window = globalThis;
const K = process.argv[2];
for (const f of ['lab-icons.js', 'lab-glyphs.js', 'lab-core.js', 'lab-core-lines.js', 'lab-capture.js', 'lab-rail-cards.js']) await import(pathToFileURL(join(K, f)).href);
const R = LAB._.rail;
const html = (nodes) => (nodes || []).map((n) => (Array.isArray(n) ? n.map((x) => x && x.__html).join('') : n && n.__html) || '').join('');
const out = {};
out.many = html(R.tabs([R.pane('shape', 'shapes', 'a', 'x'), R.pane('look', 'palette', '', 'y'), null, R.pane('fields', 'list-checks', 'z', 'w')]));
out.one = html(R.tabs([R.pane('shape', 'shapes', 'a', 'x')]));
const mem = {};
LAB.env({ storage: { getItem: (k) => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); }, removeItem: (k) => { delete mem[k]; } }, hash: null });
LAB.config({ storage: 'rt' });
LAB.store.setRailTab('order');
out.fallback = R.openTab(['shape', 'look']);
out.storedAfterFallback = mem['rt::railTab'];
out.hasIt = R.openTab(['shape', 'order', 'look']);
out.key = Object.keys(mem).join();
out.default = (delete mem['rt::railTab'], R.openTab(['look', 'fields']));
out.strs = {};
for (const k of ['settings', 'layout', 'view', 'showField', 'showFieldIn', 'inOtherShapes', 'layoutTip', 'orderOwn', 'orderOwnNote', 'hiddenShow', 'hiddenTitle', 'hiddenPinned', 'hiddenPast', 'hiddenWhy'].concat(
  ['Shape', 'Elements', 'Order', 'Look', 'Fields'].reduce((a, n) => a.concat(['tab' + n, 'tab' + n + 'Tip']), []))) out.strs[k] = LAB.str(k);
/* a project that re-words the rail: every visible word and accessible name comes from LAB.str */
LAB.config({ storage: 'rt2', modes: [{ id: 'a', name: 'Alpha', density: 1 }, { id: 'b', name: 'Beta', density: 2 }],
  strings: { settings: 'Ajustes', layout: 'Diseno', tabShape: 'Forma', tabShapeTip: 'Tip de forma', showField: 'Mostrar {field}', showFieldIn: 'Mostrar {field} aqui' } });
const variant = { id: 'v', name: 'V', density: 1 }, def = { id: 'x', title: 'Thing', what: 'w', icon: 'square', variants: [variant], fields: [], parts: [] };
const V = { mode: 'a', variant: 'v', density: 1, fields: {}, opts: {}, parts: {}, modes: { a: { variant: 'v', density: 1, fields: {} }, b: { variant: 'v', density: 2, fields: {} } } };
out.ov = { head: html([R.headBar(def)]), card: html([R.layoutCard(def, V)]), pick: html([R.modePick(def, V)]), tabs: html(R.tabs([R.pane('shape', 'shapes', 'a', 'x'), R.pane('look', 'palette', '', 'y')])) };
process.stdout.write(JSON.stringify(out));
`);

/* run the driver over a kit folder -> its facts */
function facts(kitDir) {
  const r = spawnSync(process.execPath, [DRIVER, kitDir], { encoding: 'utf8', timeout: 60000 });
  if (r.status !== 0) return { crashed: (r.stderr || '').split('\n').find((l) => /Error/.test(l)) || 'exit ' + r.status };
  return JSON.parse(r.stdout);
}
/* a copy of the kit with one piece of text changed (the text must still be there: a refactor must update the case) */
function mutant(name, file, from, to) {
  const dir = path.join(tmp('rail-' + name.replace(/[^a-z0-9]+/gi, '-').slice(0, 30)), 'kit');
  copyDir(KIT, dir);
  const f = path.join(dir, file), src = read(f);
  if (!src.includes(from)) throw new Error('mutant ' + name + ': the text to break is gone from ' + file + ' - update the case');
  write(f, src.split(from).join(to));
  return dir;
}

/* ---------- the tab markup (D2) ---------- */
function markupProblems(F) {
  if (F.crashed) return ['the kit did not load: ' + F.crashed];
  const bad = [], m = F.many;
  const tab = (id) => new RegExp('<button[^>]*\\bid="bl-rtab-' + id + '"[^>]*>').exec(m);
  const pane = (id) => new RegExp('<section[^>]*\\bid="bl-rpane-' + id + '"[^>]*>').exec(m);
  if (!/<div class="bl-rtabs"[^>]*role="tablist"[^>]*aria-label="[^"]+"[^>]*data-n="3"/.test(m)) bad.push('no tablist with an aria-label and data-n=3');
  const order = [...m.matchAll(/data-bl-rtab="([a-z]+)"/g)].map((x) => x[1]).join();
  if (order !== 'shape,look,fields') bad.push('tabs in the order ' + order + ' (a null pane is no tab)');
  ['shape', 'look', 'fields'].forEach((id) => {
    const t = tab(id), p = pane(id);
    if (!t) { bad.push(id + ': no #bl-rtab-' + id); return; }
    if (!p) { bad.push(id + ': no #bl-rpane-' + id); return; }
    const on = id === 'shape';
    if (!/role="tab"/.test(t[0])) bad.push(id + ': tab has no role=tab');
    if (!new RegExp('aria-controls="bl-rpane-' + id + '"').test(t[0])) bad.push(id + ': aria-controls does not name its pane');
    if (!new RegExp('aria-selected="' + on + '"').test(t[0]) || (/class="[^"]*\bon\b/.test(t[0]) !== on)) bad.push(id + ': aria-selected / .on wrong');
    if (!new RegExp('tabindex="' + (on ? '0' : '-1') + '"').test(t[0])) bad.push(id + ': tabindex is not ' + (on ? 0 : -1) + ' (roving)');
    if (!/aria-label="[^"]+"/.test(t[0]) || !/data-tip="[^"]+"/.test(t[0]) || !/data-tip-b="[^"]+"/.test(t[0])) bad.push(id + ': no aria-label / hover card (data-tip, data-tip-b)');
    if (!/data-bl-rtab=/.test(t[0])) bad.push(id + ': no data-bl-rtab');
    if (!/role="tabpanel"/.test(p[0]) || !new RegExp('aria-labelledby="bl-rtab-' + id + '"').test(p[0])) bad.push(id + ': pane has no role=tabpanel / aria-labelledby');
    if (!new RegExp('data-bl-rpane="' + id + '"').test(p[0]) || !new RegExp('data-card="' + id + '"').test(p[0])) bad.push(id + ': pane has no data-bl-rpane / data-card');
    if (/\bhidden\b/.test(p[0]) === on) bad.push(id + ': pane ' + (on ? 'is hidden although its tab is selected' : 'is showing although its tab is not selected'));
  });
  const o = F.one;
  if (/bl-rtabs|role="tab/.test(o) || !/data-bl-rpane="shape"/.test(o) || /\bhidden\b/.test(o)) bad.push('a single pane must draw no tab bar, no roles, and show');
  return bad;
}
console.log('the tab markup');
{
  const good = facts(KIT);
  const p = markupProblems(good);
  ok(p.length === 0, 'SILENT: the real kit draws a tablist, tabs and tabpanels wired by id, aria-controls and aria-labelledby', p.join(' | '));
  ok(good.many.indexOf('<span>Shape</span>') > 0 && good.many.indexOf('<span>Fields</span>') > 0, 'tab labels come from LAB.str (the default names show)');
  const fire = (name, file, from, to, want) => {
    const F = facts(mutant(name, file, from, to)), pr = markupProblems(F);
    ok(pr.some((x) => want.test(x)), `FIRES: ${name}`, pr.join(' | ') || 'nothing reported');
  };
  fire('a tab whose aria-controls names no pane', 'lab-rail-cards.js', '"aria-controls": "bl-rpane-" + p.id', '"aria-controls": "bl-rpane-x"', /aria-controls/);
  fire('a tab with no role=tab', 'lab-rail-cards.js', 'role: "tab", id:', 'id:', /role=tab/);
  fire('every tab in the tab order (no roving tabindex)', 'lab-rail-cards.js', 'tabindex: p.id === on ? "0" : "-1"', 'tabindex: "0"', /roving|tabindex/);
  fire('a pane that is not labelled by its tab', 'lab-rail-cards.js', '"aria-labelledby": many ? "bl-rtab-" + p.id : null', '"aria-labelledby": null', /aria-labelledby/);
  fire('every pane showing', 'lab-rail-cards.js', 'hidden: many && p.id !== on ? "" : null', 'hidden: null', /showing although/);
  fire('a tab with no hover card', 'lab-rail-cards.js', 'label(p), LAB.str("tab" + cap(p.id) + "Tip")', 'label(p), ""', /hover card/);
  fire('a tab bar around a single pane', 'lab-rail-cards.js', 'many = ps.length > 1', 'many = true', /single pane/);
  fire('a closed pane dropped from the page (hidden panes must stay in the DOM)', 'lab-rail-cards.js', 'ps.map(function (p) {\n      return h("section.bl-card.bl-rpane"', 'ps.filter(function (p) { return p.id === on; }).map(function (p) {\n      return h("section.bl-card.bl-rpane"', /#bl-rpane-/);
}

/* ---------- the open tab (D3) ---------- */
console.log('the open tab');
{
  const good = facts(KIT);
  ok(good.key === 'rt::railTab' && good.hasIt === 'order', 'the open tab is stored lab-wide at <storage>::railTab and reopens', `key ${good.key}, opens ${good.hasIt}`);
  ok(good.fallback === 'shape' && good.storedAfterFallback === 'order', 'SILENT: a page without the stored tab opens its first pane and leaves the stored one alone', `opens ${good.fallback}, stored ${good.storedAfterFallback}`);
  eq(good.default, 'look', 'with nothing stored a page opens its first pane (a page without a Shape pane opens its first)');
  const M = facts(mutant('fallback', 'lab-rail-cards.js', 'return ids.indexOf(want) >= 0 ? want : ids[0]; };', 'if (ids.indexOf(want) < 0) R.setTab(ids[0]); return ids.indexOf(want) >= 0 ? want : ids[0]; };'));
  ok(M.storedAfterFallback !== 'order', 'FIRES: a fallback that writes the first pane over the stored tab is caught', `stored ${M.storedAfterFallback}`);
  const M2 = facts(mutant('no-store', 'lab-core.js', 'setRailTab: function (id) { wr(lkey("railTab"), String(id)); }', 'setRailTab: function (id) { }'));
  ok(M2.hasIt !== 'order', 'FIRES: a kit that never stores the tab does not reopen it', `opens ${M2.hasIt}`);
}

/* ---------- the strings (D13) ---------- */
console.log('the strings');
{
  const missing = (F) => F.crashed ? [F.crashed] : Object.keys(F.strs).filter((k) => !F.strs[k] || F.strs[k] === k);
  const good = missing(facts(KIT));
  ok(good.length === 0, 'SILENT: every string the tabs, the picker and the hidden pill use has a default', good.join(','));
  const bad = missing(facts(mutant('str', 'lab-core.js', 'tabLook: "Look"', 'tabLookX: "Look"')));
  ok(bad.indexOf('tabLook') >= 0, 'FIRES: a tab whose name string is gone is caught', bad.join(','));
  const bad2 = missing(facts(mutant('str2', 'lab-core.js', 'hiddenTitle: "Hidden in this layout"', 'hiddenTitleX: "Hidden in this layout"')));
  ok(bad2.indexOf('hiddenTitle') >= 0, 'FIRES: a missing "Hidden in this layout" string is caught', bad2.join(','));
}

console.log('re-worded strings reach the markup');
{
  const F = facts(KIT);
  ok(!F.crashed, 'the override driver runs', F.crashed);
  const o = F.ov || {};
  ok(/aria-label="Ajustes"/.test(o.head || '') && /<span>Ajustes<\/span>/.test(o.head || '') && !/>Settings</.test(o.head || '') && !/aria-label="Settings"/.test(o.head || ''), 'SILENT: the drawer toggle takes the settings string, as its text and its name', o.head);
  ok(/aria-label="Diseno"/.test(o.card || '') && !/Layout mode/.test(o.card || '') && /aria-label="Diseno"/.test(o.pick || ''), 'SILENT: the Layout groups (the drawer card and the bar picker) take the layout string', (o.card || '').slice(0, 300));
  ok(/<span>Forma<\/span>/.test(o.tabs || '') && /Tip de forma/.test(o.tabs || '') && !/<span>Shape<\/span>/.test(o.tabs || ''), 'SILENT: a re-worded tab shows its own label and tip', o.tabs);
  ok(/aria-pressed="true"/.test(o.card || '') && /aria-pressed="false"/.test(o.card || '') && /aria-pressed="true"/.test(o.pick || ''), 'the mode buttons (drawer and bar) say which one is pressed');
  const hardHead = facts(mutant('hard-settings', 'lab-rail-cards.js', '"aria-label": LAB.str("settings") }, h("span", LAB.str("settings"))', '"aria-label": "Settings" }, h("span", "Settings")'));
  ok(/>Settings</.test(hardHead.ov ? hardHead.ov.head : ''), 'FIRES: a hard-coded "Settings" on the drawer toggle ignores the override');
  const noPress = facts(mutant('no-press', 'lab-rail-cards.js', '"aria-pressed": m.id === V.mode ? "true" : "false", ', ''));
  ok(!/aria-pressed/.test(noPress.ov ? noPress.ov.pick : 'aria-pressed'), 'FIRES: a mode button with no aria-pressed is caught');
  /* the pill's accessible name: lookCard needs the full definition, so the code path is pinned by its source */
  const cards = read(path.join(KIT, 'lab-rail-cards.js'));
  ok(/LAB\.str\(cfg\.single \? "showField" : "showFieldIn"\)/.test(cards) && !/"aria-label": "Show "/.test(cards), 'the hidden pill\'s accessible name is built from the showField strings');
  const stage = read(path.join(KIT, 'lab-stage.js'));
  ok(/aria-pressed": V\.view === "matrix"/.test(stage) && /aria-label": LAB\.str\("view"\)/.test(stage), 'the top bar\'s view buttons carry aria-pressed and take the view string');
}

/* ---------- kit/lab-rail.css ---------- */
console.log('kit/lab-rail.css');
const BUDGET = 800;
const lines = (t) => t.split('\n').length - (t.endsWith('\n') ? 1 : 0);
/* the Layout card must leave the rail from 901px up: the top bar's picker is the one there */
const hidesLayoutCard = (css) => /@media\s*\(min-width:\s*901px\)\s*\{[^{}]*#bl-rail\s+\.bl-c-layout\s*\{[^}]*display:\s*none/.test(css);
const hidesBarPicker = (css) => /@media\s*\(max-width:\s*900px\)\s*\{[^}]*\.bl-modepick\s*\{[^}]*display:\s*none/.test(css);
{
  const css = read(path.join(KIT, 'lab-rail.css'));
  ok(lines(css) > 20 && lines(css) <= BUDGET, `kit/lab-rail.css ships and is at most ${BUDGET} lines (${lines(css)})`);
  ok(hidesLayoutCard(css) && hidesBarPicker(css), 'SILENT: the rail hides the Layout card from 901px up and the bar hides its picker at 900px and below (one picker at a time)');
  ok(!hidesLayoutCard(read(path.join(mutant('card', 'lab-rail.css', '@media (min-width: 901px) { #bl-rail .bl-c-layout { display: none; } }', ''), 'lab-rail.css'))), 'FIRES: without the rule the desktop rail would draw the Layout card beside the top bar picker');
  ok(!hidesBarPicker(read(path.join(mutant('bar', 'lab-rail.css', '.bl-modepick { display: none; }', ''), 'lab-rail.css'))), 'FIRES: without the narrow rule both pickers would show in the drawer view');
  /* the top bar draws the picker through R.modePick, and only on a block page */
  const stage = read(path.join(KIT, 'lab-stage.js'));
  ok(/onBlock\s*\?\s*R\.modePick\(def,\s*V\)\s*:\s*null/.test(stage), 'the top bar draws R.modePick on a block page only (not index, not screen)');
}

/* ---------- every page links it ---------- */
console.log('lab-rail.css is linked');
{
  const links = (html) => {
    const hrefs = [...html.matchAll(/<link\b[^>]*rel="stylesheet"[^>]*href="([^"]+)"/g)].map((m) => m[1]);
    const a = hrefs.indexOf('kit/lab.css'), b = hrefs.indexOf('kit/lab-rail.css');
    return a >= 0 && b === a + 1;
  };
  const pages = fs.readdirSync(DEMO_LAB).filter((n) => /\.html$/.test(n));
  const bad = pages.filter((n) => !links(read(path.join(DEMO_LAB, n))));
  ok(pages.length >= 5 && bad.length === 0, `SILENT: all ${pages.length} demo pages link kit/lab-rail.css right after kit/lab.css`, bad.join(','));
  const sample = read(path.join(DEMO_LAB, 'list.html'));
  ok(!links(sample.replace('<link rel="stylesheet" href="kit/lab-rail.css">', '')), 'FIRES: a page without the lab-rail.css link is caught');
  ok(!links(sample.replace('<link rel="stylesheet" href="kit/lab-rail.css">', '').replace('<link rel="stylesheet" href="kit/lab.css">', '<link rel="stylesheet" href="kit/lab.css"><link rel="stylesheet" href="x.css">') .replace('</head>', '<link rel="stylesheet" href="kit/lab-rail.css"></head>')), 'FIRES: a link that comes after another stylesheet instead of right after lab.css is caught');
  /* a lab scaffold writes today links it on every page, and vendors the file */
  const lab = path.join(tmp('rail-scaffold'), 'lab');
  const r = tool('scaffold.mjs', [lab]);
  ok(r.code === 0 && fs.existsSync(path.join(lab, 'kit', 'lab-rail.css')), 'scaffold vendors kit/lab-rail.css', r.out);
  const mk = tool('scaffold.mjs', [lab, '--new-block', 'extra', 'Extra']);
  const gen = fs.readdirSync(lab).filter((n) => /\.html$/.test(n));
  ok(mk.code === 0 && gen.length >= 2 && gen.every((n) => links(read(path.join(lab, n)))), `SILENT: every page scaffold writes (${gen.join(', ')}) links kit/lab-rail.css right after lab.css`, gen.filter((n) => !links(read(path.join(lab, n)))).join(','));
}
finish();
