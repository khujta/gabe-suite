/* gabe-lab battery - go.test.mjs: go to it in Focus, Go back and Undo (kit 0.3.0, kit/lab-go.js) under node, no browser.
 *   - part.spot: "pane" and "tabbar" register, anything else is an error that names the part and drops the key
 *   - kit/lab-go.js is a kit script (kit-order.mjs, right after lab-stage.js), on every page scaffold writes and on the demo's,
 *     is vendored; check refuses a lab without it and a hand-written page that skips it
 *   - the stage-tab click writes the tab to _.tabmem (a tab opened by a jump or by the viewer survives the next redraw)
 *   - the new LAB.str keys have a default and reach the head bar through an override
 * Each rule runs on the real kit (it must be SILENT) and on a temp copy with the fault planted (it must FIRE).
 * The browser half (every entry point, both draw-first kinds, a chain and one Go back, Undo, Ctrl+Z, the copy tick) is browser-go.test.mjs. */
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { ok, finish, SK, TOOLS, DEMO_LAB, tmp, copyDir, read, write, tool, demoCopy } from './lib.mjs';

const KIT = path.join(SK, 'kit');
const DRIVER = path.join(tmp('go-driver'), 'driver.mjs');
write(DRIVER, `import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
globalThis.window = globalThis;
const K = process.argv[2];
for (const f of ['lab-icons.js', 'lab-glyphs.js', 'lab-core.js', 'lab-core-lines.js', 'lab-capture.js', 'lab-rail-cards.js']) await import(pathToFileURL(join(K, f)).href);
const R = LAB._.rail, out = {};
const html = (nodes) => (nodes || []).map((n) => (Array.isArray(n) ? n.map((x) => x && x.__html).join('') : n && n.__html) || '').join('');
/* part.spot: every kind of value on a part of a small block; the problems it raises and what the registry keeps */
const quiet = (fn) => { const m = [], old = console.error; console.error = (x) => m.push(String(x)); try { fn(); } finally { console.error = old; } return m; };
out.spot = {};
[['none', undefined], ['pane', 'pane'], ['tabbar', 'tabbar'], ['bad', 'sideways'], ['num', 3], ['empty', '']].forEach(([k, v]) => {
  const id = 'sp' + k, part = { id: 'p', name: 'P', field: 'a', draw: () => null, styles: [{ id: 's', name: 'S', rec: true }] };
  if (v !== undefined) part.spot = v;
  const def = { id, title: 'T', what: 'w', icon: 'list', states: [{ key: 'typical', label: 'Typical' }], extract: () => ({}), fields: [{ id: 'a', label: 'A', prio: 1 }],
    parts: [part], variants: [{ id: 'v', name: 'V', summary: 's', render: () => LAB.h('p', 'x') }] };
  const msgs = quiet(() => LAB.block(def));
  out.spot[k] = { msgs, kept: LAB.def(id) && LAB.def(id).parts[0].spot };
});
/* the strings of go-to / Go back / Undo */
out.strs = {};
for (const k of ['jumpTip', 'jumpDrawFirst', 'jumpTo', 'goBack', 'stay', 'backUndoesOne', 'backUndoesMany', 'backWhere', 'drawsNothing', 'picked', 'shown', 'undo', 'undoTip', 'undoNone', 'undoKept', 'copyLines']) out.strs[k] = LAB.str(k);
/* a project that re-words them: the head bar takes every word from LAB.str (Undo's count comes from lab-go.js, stubbed here) */
const def = { id: 'x', title: 'Thing', what: 'w', icon: 'square', variants: [], fields: [], parts: [] };
LAB.config({ strings: { copyLines: 'Copiar lineas', undo: 'Deshacer', undoTip: 'Deshace lo ultimo', undoKept: '{n} guardados', undoNone: 'Nada que deshacer' } });
LAB._.go = { undoCount: () => 3 };
out.bar3 = html([R.headBar(def)]);
LAB._.go = { undoCount: () => 0 };
out.bar0 = html([R.headBar(def)]);
process.stdout.write(JSON.stringify(out));
`);
const facts = (kitDir) => {
  const r = spawnSync(process.execPath, [DRIVER, kitDir], { encoding: 'utf8', timeout: 60000 });
  if (r.status !== 0) return { crashed: (r.stderr || '').split('\n').find((l) => /Error/.test(l)) || 'exit ' + r.status };
  return JSON.parse(r.stdout);
};
const mutant = (name, file, from, to) => {
  const dir = path.join(tmp('go-' + name.replace(/[^a-z0-9]+/gi, '-').slice(0, 30)), 'kit');
  copyDir(KIT, dir);
  const f = path.join(dir, file), src = read(f);
  if (!src.includes(from)) throw new Error('mutant ' + name + ': the text to break is gone from ' + file + ' - update the case');
  write(f, src.split(from).join(to));
  return dir;
};

/* ---------- part.spot (J4) ---------- */
console.log('part.spot');
{
  const spotProblems = (F) => {
    if (F.crashed) return ['the kit did not load: ' + F.crashed];
    const bad = [], S = F.spot, named = (k) => S[k].msgs.some((m) => /part "p" spot must be "pane" or "tabbar"/.test(m));
    ['none', 'pane', 'tabbar'].forEach((k) => { if (S[k].msgs.length) bad.push(k + ' raised ' + S[k].msgs.join(' / ')); });
    if (S.pane.kept !== 'pane' || S.tabbar.kept !== 'tabbar') bad.push('a valid spot was not kept (' + S.pane.kept + ', ' + S.tabbar.kept + ')');
    ['bad', 'num', 'empty'].forEach((k) => {
      if (!named(k)) bad.push('spot ' + k + ' was accepted without a word');
      if (S[k].kept) bad.push('spot ' + k + ' was kept as ' + JSON.stringify(S[k].kept));
    });
    return bad;
  };
  const good = spotProblems(facts(KIT));
  ok(good.length === 0, 'SILENT: spot "pane", "tabbar" and none register with no error; "sideways", 3 and "" are named (part "p" spot must be "pane" or "tabbar") and dropped', good.join(' | '));
  const m1 = spotProblems(facts(mutant('spot-any', 'lab-core-lines.js', 'p.spot !== "pane" && p.spot !== "tabbar"', 'false')));
  ok(m1.some((x) => /accepted without a word/.test(x)), 'FIRES: a validator that lets any spot through is caught', m1.join(' | ') || 'nothing reported');
  const m2 = spotProblems(facts(mutant('spot-kept', 'lab-core-lines.js', 'c.spot = null; }', ' }')));
  ok(m2.some((x) => /was kept as/.test(x)), 'FIRES: a bad spot that stays on the part (the jump would use it) is caught', m2.join(' | ') || 'nothing reported');
  const m3 = spotProblems(facts(mutant('spot-pane', 'lab-core-lines.js', 'p.spot !== "pane" &&', 'true &&')));
  ok(m3.some((x) => /raised|was not kept/.test(x)), 'FIRES: a validator that refuses "pane" is caught', m3.join(' | ') || 'nothing reported');
}

/* ---------- lab-go.js is a kit script, on every page ---------- */
console.log('lab-go.js in the kit and on the pages');
{
  const { KIT_SCRIPTS } = await import(pathToFileURL(path.join(TOOLS, 'kit-order.mjs')).href);
  const i = KIT_SCRIPTS.indexOf('lab-go.js');
  ok(i > 0 && KIT_SCRIPTS[i - 1] === 'lab-stage.js' && KIT_SCRIPTS[i + 1] === 'lab-index.js', 'tools/kit-order.mjs lists lab-go.js right after lab-stage.js (it needs the stage) and before lab-index.js', KIT_SCRIPTS.join());
  ok(fs.existsSync(path.join(KIT, 'lab-go.js')) && fs.existsSync(path.join(DEMO_LAB, 'kit', 'lab-go.js')), 'kit/lab-go.js ships and the demo vendors it');
  const tags = (html) => [...html.matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]);
  const placed = (html) => { const t = tags(html), s = t.indexOf('kit/lab-stage.js'), g = t.indexOf('kit/lab-go.js'); return s >= 0 && g === s + 1; };
  const pages = fs.readdirSync(DEMO_LAB).filter((n) => /\.html$/.test(n));
  const bad = pages.filter((n) => !placed(read(path.join(DEMO_LAB, n))));
  ok(pages.length >= 5 && bad.length === 0, `SILENT: all ${pages.length} demo pages load kit/lab-go.js right after kit/lab-stage.js`, bad.join(','));
  const sample = read(path.join(DEMO_LAB, 'list.html'));
  ok(!placed(sample.replace(/<script src="kit\/lab-go\.js"><\/script>\s*/, '')), 'FIRES: a page without the lab-go.js script is caught');
  /* a lab scaffold writes today, and a new block added to it */
  const lab = path.join(tmp('go-scaffold'), 'lab');
  const r = tool('scaffold.mjs', [lab]), mk = tool('scaffold.mjs', [lab, '--new-block', 'extra', 'Extra']);
  const gen = fs.readdirSync(lab).filter((n) => /\.html$/.test(n));
  ok(r.code === 0 && mk.code === 0 && gen.length >= 2 && fs.existsSync(path.join(lab, 'kit', 'lab-go.js')) && gen.every((n) => placed(read(path.join(lab, n)))), `SILENT: scaffold vendors kit/lab-go.js and every page it writes (${gen.join(', ')}) loads it right after lab-stage.js`, gen.filter((n) => !placed(read(path.join(lab, n)))).join(',') + ' ' + r.out);
  /* a scaffold whose kit order forgot the file writes pages with no Undo and no jump */
  const copy = path.join(tmp('go-order'), 'skill');
  copyDir(SK, copy);
  const ko = path.join(copy, 'tools', 'kit-order.mjs');
  write(ko, read(ko).replace("  'lab-go.js',\n", ''));
  const lab2 = path.join(tmp('go-order-lab'), 'lab');
  const r2 = spawnSync(process.execPath, [path.join(copy, 'tools', 'scaffold.mjs'), lab2], { encoding: 'utf8', timeout: 60000 });
  const pg = fs.existsSync(path.join(lab2, 'index.html')) ? read(path.join(lab2, 'index.html')) : '';
  ok(r2.status === 0 && pg && !placed(pg), 'FIRES: a kit order without lab-go.js writes pages that do not load it (the check below would catch them)', (r2.stderr || '').slice(0, 200));
}

/* ---------- check: a lab without it, a page that skips it ---------- */
console.log('check refuses a lab or a page without lab-go.js');
{
  const { lab } = demoCopy('go-nokit');
  fs.rmSync(path.join(lab, 'kit', 'lab-go.js'));
  const o = tool('check.mjs', [lab]);
  ok(o.code === 2 && /missing kit\/lab-go\.js/.test(o.out) && /scaffold\.mjs --update/.test(o.out), 'FIRES: check exits 2 on a lab whose kit lacks lab-go.js, naming the file and the fix', o.out);
  const { checkGenerated } = await import(pathToFileURL(path.join(TOOLS, 'check-pages.mjs')).href);
  const rows = (labDir) => { const out = []; checkGenerated({ labDir, rec: (b, name, okk, detail) => out.push({ name, ok: !!okk, detail: detail || '' }) }, ['topbar', 'list', 'card'], true); return out; };
  const row = (rs) => rs.find((x) => /lab-go\.js/.test(x.name));
  const { lab: L } = demoCopy('go-pages');
  ok(row(rows(L)).ok, 'SILENT: the untouched demo pages all load lab-go.js after lab-stage.js', JSON.stringify(row(rows(L))));
  const page = read(path.join(L, 'list.html')), TAG = '<script src="kit/lab-go.js"></script>';
  ok(page.indexOf(TAG) > 0, '(setup) the generated list page loads kit/lab-go.js');
  /* a hand-written page (no scaffold marker, so it is not compared) is still checked for the script */
  write(path.join(L, 'list.html'), page.replace('Generated by gabe-lab scaffold', 'Written by hand').replace(TAG, ''));
  let x = row(rows(L));
  ok(!x.ok && /list\.html load kit\/lab-stage\.js without kit\/lab-go\.js after it/.test(x.detail), 'FIRES: a hand-written page that loads lab-stage.js but not lab-go.js fails, naming the page and the tag to add', JSON.stringify(x));
  const STAGE = '<script src="kit/lab-stage.js"></script>';
  write(path.join(L, 'list.html'), page.replace('Generated by gabe-lab scaffold', 'Written by hand').replace(TAG, '').replace(STAGE, TAG + STAGE));
  x = row(rows(L));
  ok(page.indexOf(STAGE) > 0 && !x.ok, 'FIRES: a hand-written page that loads lab-go.js BEFORE lab-stage.js fails (it throws on load)', JSON.stringify(x));
  write(path.join(L, 'list.html'), page.replace('Generated by gabe-lab scaffold', 'Written by hand'));
  ok(row(rows(L)).ok, 'SILENT: a hand-written page that loads it after lab-stage.js passes');
}

/* ---------- the stage-tab click keeps the tab (J5 prerequisite) ---------- */
console.log('a stage tab is remembered');
{
  const re = /_\.tabmem\[box\.getAttribute\("data-bl-tabs"\)\]\s*=\s*\{\s*def:\s*box\.getAttribute\("data-bl-tabs-def"\),\s*id:\s*id\s*\}/;
  const stage = read(path.join(KIT, 'lab-stage.js'));
  ok(re.test(stage), 'SILENT: the click on a stage tab writes _.tabmem[<tabs key>] = { def, id } (a tab a jump or the viewer opened survives the next redraw)');
  const line = stage.split('\n').filter((l) => re.test(l))[0] || '';
  const broken = stage.replace(line, '');
  ok(line && !re.test(broken), 'FIRES: with the tabmem write removed the case above no longer holds');
  /* ...and the write sits before the early return of the click handler, inside the tab branch */
  const tabBranch = stage.slice(stage.indexOf('var tab = t.closest("[data-bl-tab]")'), stage.indexOf('var fold = t.closest'));
  ok(re.test(tabBranch), 'the write is inside the tab-click branch, not after its return');
}

/* ---------- the strings ---------- */
console.log('go-to, Go back and Undo strings');
{
  const missing = (F) => F.crashed ? [F.crashed] : Object.keys(F.strs).filter((k) => !F.strs[k] || F.strs[k] === k);
  const goodF = facts(KIT);
  ok(missing(goodF).length === 0, 'SILENT: every string of go-to, Go back and Undo has a default', missing(goodF).join(','));
  ok(/\{name\}/.test(goodF.strs.jumpTo) && /\{name\}/.test(goodF.strs.drawsNothing) && /\{name\}/.test(goodF.strs.picked) && /\{name\}/.test(goodF.strs.shown) && /\{n\}/.test(goodF.strs.undoKept), 'the strings that carry a name or a count keep their {name} / {n} slot');
  const bad = missing(facts(mutant('str-goback', 'lab-core.js', 'goBack: "Go back"', 'goBackX: "Go back"')));
  ok(bad.indexOf('goBack') >= 0, 'FIRES: a Go back string that is gone is caught', bad.join(','));
  const bad2 = missing(facts(mutant('str-undo', 'lab-core.js', 'undoNone:', 'undoNoneX:')));
  ok(bad2.indexOf('undoNone') >= 0, 'FIRES: an Undo string that is gone is caught', bad2.join(','));
  const strip = (s) => s.replace(/&#39;/g, "'");
  const b3 = strip(goodF.bar3 || ''), b0 = strip(goodF.bar0 || '');
  ok(!goodF.crashed && /aria-label="Copiar lineas"/.test(b3) && /<span>Deshacer<\/span>/.test(b3) && /data-tip="Deshace lo ultimo"/.test(b3) && /data-tip-b="3 guardados"/.test(b3) && !/>Undo</.test(b3), 'SILENT: a re-worded head bar shows the project\'s Copy name, Undo label, hover title and count', b3.slice(0, 600));
  ok(/disabled/.test(b0) && /data-tip-b="Nada que deshacer"/.test(b0), 'SILENT: ...and its "nothing to undo" text, with the button disabled');
  const hard = facts(mutant('hard-undo', 'lab-rail-cards.js', 'h("span", LAB.str("undo"))', 'h("span", "Undo")'));
  ok(/>Undo</.test(hard.bar3 || ''), 'FIRES: a hard-coded "Undo" ignores the override');
  const hard2 = facts(mutant('hard-copy', 'lab-rail-cards.js', '"aria-label": LAB.str("copyLines") }', '"aria-label": "Copy lines" }'));
  ok(/aria-label="Copy lines"/.test(hard2.bar3 || ''), 'FIRES: a hard-coded Copy name ignores the override');
  const nocount = facts(mutant('nocount', 'lab-rail-cards.js', 'LAB.str("undoKept").replace("{n}", String(undone))', 'LAB.str("undoKept")'));
  ok(!/data-tip-b="3 guardados"/.test(strip(nocount.bar3 || '')), 'FIRES: an Undo hover text without its count is caught');
}
finish();
