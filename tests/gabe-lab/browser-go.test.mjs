/* gabe-lab battery - browser-go.test.mjs: go to it in Focus, Go back and Undo in a real page (kit 0.3.0, kit/lab-go.js).
 *   - each way in (J2): a Look part's name, a look picked in the rail, the "hidden - show" pill, an Elements band (mouse and keys)
 *   - both draw-first kinds (J3: a variant that draws the part is picked; a hidden field is pinned to show), and "draws nothing"
 *   - the box found and rung (J4: part.spot "pane" and "tabbar"), and what is opened to reach it (J5: a closed details, a stage
 *     tab - which a redraw must keep -, a folded section)
 *   - one pill for a chain of jumps, one Go back for all of them (variant, pins, tabs, rail tab, scrolls), the dismiss keeps
 *     everything, leaving Focus clears it, outside Focus a jump does nothing, the narrow drawer closes and reopens (J6)
 *   - Undo: disabled on a fresh load, a count, Ctrl+Z (never while typing), at most 80, never kept across a reload (J7)
 *   - the head bar's Copy is an icon and keeps it; every word of the above comes from LAB.str
 * Each fact is read on the good kit, then on a copy whose vendored kit lost one piece, where it must flip; and check.mjs must
 * fail by name on a few of those copies. Run: node tests/gabe-lab/browser-go.test.mjs (run.sh runs it under heavy with GABE_LAB_BROWSER=1) */
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { ok, finish, tmp, read, write, copyDir, demoCopy, tool, TOOLS } from './lib.mjs';

console.log('go to it, Go back, Undo and Copy in a real page');
const { chromium } = await import(pathToFileURL(path.join(TOOLS, '_playwright.mjs')).href);
const { root: base, lab } = demoCopy('go-fixes');
const browser = await chromium.launch();

/* the strings a project re-words */
const WORDS = { goBack: 'Volver', stay: 'Quedarse', backUndoesOne: 'Volver lo deshace', backUndoesMany: 'Volver los deshace', backWhere: 'a donde estabas', drawsNothing: '{name} no dibuja nada',
  picked: '{name} elegido', shown: '{name} mostrado', undo: 'Deshacer', undoTip: 'Deshace lo ultimo', undoNone: 'Nada que deshacer', undoKept: '{n} guardados', jumpTip: 'Clic para ir alli',
  jumpDrawFirst: 'se dibuja antes', jumpTo: 'Ir a {name}', copyLines: 'Copiar lineas' };
const wordedRoot = (() => {
  const dir = tmp('go-words'); copyDir(base, dir);
  const f = path.join(dir, 'lab', 'lab.config.js'), src = read(f);
  if (!/window\.LAB_CONFIG\s*=\s*\{/.test(src)) throw new Error('lab.config.js has no window.LAB_CONFIG = { - update the case');
  write(f, src.replace(/window\.LAB_CONFIG\s*=\s*\{/, 'window.LAB_CONFIG = {\n  strings: ' + JSON.stringify(WORDS) + ','));
  return dir;
})();
const worded = path.join(wordedRoot, 'lab');

/* a block drawn in shadow roots with ghost boxes (LAB.ghosts), as a lab over a captured app draws: the opening variant (Plain)
   leaves the badge and the memo out; Full draws the badge in view and the memo in an island inside its closed second tab */
const ISLE_SRC = 'var IS = function (id) { return { id: id, name: id === "a" ? "A" : "B", rec: id === "a", today: id === "a" }; };\n' +
  'var ISW = function (html) { return LAB.h("div.is-wrap", LAB.island(html)); };\n' +
  'LAB.block({ id: "isle", title: "Isle", what: "A drawing in shadow roots.", icon: "list",\n' +
  '  states: [{ key: "typical", label: "Typical" }], extract: function () { return { t: "x" }; },\n' +
  '  fields: [{ id: "word", label: "Word", prio: 1 }, { id: "tag", label: "Tag", prio: 1 }, { id: "note", label: "Note", prio: 1 }],\n' +
  '  parts: [{ id: "badge", name: "Badge", field: "tag", only: ["full"], styles: [IS("a"), IS("b")], draw: function () { return LAB.h("span", { "data-bl-f": "tag" }, "tag"); } },\n' +
  '    { id: "memo", name: "Memo", field: "note", only: ["full"], styles: [IS("a"), IS("b")], draw: function () { return LAB.h("span", { "data-bl-f": "note" }, "note"); } }],\n' +
  '  variants: [{ id: "plain", name: "Plain", rec: true, summary: "No badge.", render: function () { return LAB.h("div.is-col", ISW(\'<div data-bl-f="word" style="width:220px;height:60px">word</div>\')); } },\n' +
  '    { id: "full", name: "Full", summary: "The badge, and a memo in a second tab.", render: function () { return LAB.h("div.is-col",\n' +
  '      ISW(\'<div style="height:80px"><div data-bl-f="word">word</div><span data-bl-f="tag" style="display:inline-block;width:60px;height:24px;background:#36c">tag</span></div>\'),\n' +
  '      LAB.ui.tabs([{ id: "one", label: "One", body: LAB.h("p", "first") }, { id: "two", label: "Two", body: ISW(\'<span data-bl-f="note" style="display:inline-block;width:80px;height:24px;background:#3a6">note</span>\') }], null, { key: "isle-tabs" })); } }]\n' +
  '});\n' +
  'LAB.after.push(function () { [].forEach.call(document.querySelectorAll("#bl-stage .is-wrap > .bl-island[data-bl-hyd]"), function (host) { LAB.ghosts(host.parentNode, host.shadowRoot); }); });\n';
const isleRoot = (() => {
  const { root, lab: l } = demoCopy('go-isle');
  if (tool('scaffold.mjs', [l, '--new-block', 'isle', 'Isle']).code !== 0) throw new Error('(setup) scaffold --new-block isle failed');
  write(path.join(l, 'isle.js'), ISLE_SRC);
  if (tool('scaffold.mjs', [l, '--update']).code !== 0) throw new Error('(setup) scaffold --update failed');
  return root;
})();
const isle = path.join(isleRoot, 'lab');

/* ---------- the page and its helpers ---------- */
const SNAP = `(function () {
  var V = LAB._st.V, st = document.getElementById('bl-stage'), r = document.getElementById('bl-rail'), pill = document.getElementById('bl-back');
  var un = document.querySelector('.bl-head-undo'), q = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  return {
    view: V.view, variant: V.variant, density: V.density, fields: JSON.stringify(V.fields || {}), parts: JSON.stringify(V.parts || {}),
    railTab: (document.querySelector('#bl-rail .bl-rtab.on') || { dataset: {} }).dataset.blRtab || null,
    railScroll: r.scrollTop, stageScroll: st.scrollTop, winScroll: Math.round(window.pageYOffset),
    pill: pill ? pill.textContent.replace(/\\s+/g, ' ').trim() : null, pills: q('#bl-back').length,
    pillBox: pill ? (function () { var b = pill.getBoundingClientRect(); return { y: Math.round(b.y), h: Math.round(b.height), vis: getComputedStyle(pill).display !== 'none' && b.bottom <= window.innerHeight + 1 && b.top >= 0 }; })() : null,
    pillX: pill && pill.querySelector('.bl-back-x') ? pill.querySelector('.bl-back-x').getAttribute('aria-label') : null,
    ring: q('#bl-stage .bl-jump').map(function (e) { return e.tagName.toLowerCase() + (e.getAttribute('data-bl-f') ? '[f=' + e.getAttribute('data-bl-f') + ']' : '') + (e.hasAttribute('data-bl-pane') ? '[pane=' + e.getAttribute('data-bl-pane') + ']' : '') + (e.getAttribute('role') ? '[role=' + e.getAttribute('role') + ']' : ''); }),
    tabsOn: q('#bl-stage [data-bl-tabs] .bv-tab.on').map(function (b) { return b.dataset.blTab; }),
    folded: q('#bl-stage [data-bl-foldbox]').map(function (b) { return b.getAttribute('data-bl-foldbox') + ':' + (b.classList.contains('bl-folded') ? 'folded' : 'open'); }),
    detailsOpen: q('#bl-stage details.bv-more').map(function (d) { return d.open; }),
    undo: un ? { dis: un.disabled, tip: un.getAttribute('data-tip-b') || '', tipA: un.getAttribute('data-tip') || '', text: un.textContent.trim() } : null,
    copy: (function () { var c = document.querySelector('.bl-head-copy'); return c ? { text: c.textContent.trim(), svgs: c.querySelectorAll('svg').length, done: c.classList.contains('bl-done'), name: c.getAttribute('aria-label') } : null; })(),
    jumpLinks: q('#bl-rail [data-bl-jump]').length, drawer: r.classList.contains('bl-rail-open')
  };
})()`;

async function run(dir, names, o = {}) {
  const F = { errs: [] };
  const ctx = await browser.newContext({ viewport: { width: o.w || 1440, height: o.h || 1000 }, reducedMotion: o.reduced ? 'reduce' : 'no-preference' });
  const pg = await ctx.newPage();
  pg.setDefaultTimeout(6000);
  pg.on('pageerror', (e) => F.errs.push(String(e.message || e)));
  pg.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) F.errs.push(m.text()); });
  const sleep = (ms) => pg.waitForTimeout(ms);
  const narrow = (o.w || 1440) <= 900;
  const T = {
    pg, sleep, S: () => pg.evaluate(SNAP),
    async open(file) {
      const url = pathToFileURL(path.join(dir, file)).href;
      await pg.goto('about:blank'); await pg.goto(url); await pg.waitForSelector('#bl-stage > *', { timeout: 10000 });
      await pg.evaluate(() => { try { localStorage.clear(); } catch (e) { /* none */ } });
      await pg.goto('about:blank'); await pg.goto(url); await pg.waitForSelector('#bl-stage > *', { timeout: 10000 }); await sleep(450);
    },
    async drawer(on) { const open = await pg.evaluate(() => document.getElementById('bl-rail').classList.contains('bl-rail-open')); if (open !== on) { await pg.click('.bl-rail-toggle'); await sleep(250); } },
    async view(v) { if (narrow) await T.drawer(false); await pg.click(`#bl-top [data-bl-set="view"][data-v="${v}"]`); await sleep(350); },
    async tab(t) { if (narrow) await T.drawer(true); await pg.click(`#bl-rail [data-bl-rtab="${t}"]`); await sleep(150); },
    async setv(kind, v) { if (narrow) await T.drawer(true); await T.tab('shape'); await pg.click(`[data-bl-set="${kind}"][data-v="${v}"]`); await sleep(250); await T.tab('look'); },
    async jump(id, raw) {
      if (narrow) await T.drawer(true);
      /* Look clicked only when another tab is open: a click on the open tab brings its top under the tab bar, which would move
         the rail scroll a chain starts from (since 0.6.0 the rail's head is short: the preview is the Use case panel's) */
      if (!(await pg.$('#bl-rail [data-bl-rtab="look"].on'))) await T.tab('look');
      if (raw) await pg.evaluate((i) => document.querySelector('#bl-rail [data-bl-jump="' + i + '"]').click(), id); else await pg.click(`#bl-rail [data-bl-jump="${id}"]`);
      await sleep(1000);
    },
    /* a pill that is not there, or is covered, is a finding for the section to report, not a crash */
    async back() {
      if (!(await pg.$('[data-bl-back]'))) return;
      try { await pg.click('[data-bl-back]', { timeout: 2500 }); } catch (e) { await pg.evaluate(() => document.querySelector('[data-bl-back]').click()); }
      await sleep(900);
    },
    async dismiss() { if (await pg.$('[data-bl-back-x]')) await pg.click('[data-bl-back-x]', { timeout: 2500 }); await sleep(300); },
    async card(variant, density) { await T.open('card.html'); await T.view('focus'); if (variant) await T.setv('variant', variant); if (density) await T.setv('density', String(density)); await T.tab('look'); },
    async list() { await T.open('list.html'); await T.view('focus'); }
  };
  const SEC = {
    /* J2a + J3 (variant): a part this variant leaves out is drawn first */
    async next() { await T.card('panel'); const a = await T.S(); await T.jump('next'); const b = await T.S(); await T.back(); return { a, b, c: await T.S() }; },
    /* J3 (pin): a field the density hides is pinned to show */
    async reply() { await T.card('panel'); await T.jump('reply'); const b = await T.S(); await T.back(); return { b, c: await T.S() }; },
    /* J5: a closed details */
    async details() { await T.card('panel', 2); const a = await T.S(); await T.jump('reply'); const b = await T.S(); await T.back(); return { a, b, c: await T.S() }; },
    /* J4 + J5: the pane and the tab bar of a tabbed variant; a tab, opened by a jump or by the viewer, survives a redraw */
    async tabs() {
      await T.card('tabbed', 3); const a = await T.S();
      await T.jump('subtasks'); const b = await T.S();
      await pg.evaluate(() => LAB.render()); await sleep(300); const redrawn = await T.S();
      await T.back(); const c = await T.S();
      await T.jump('sections'); const bar = await T.S();
      await pg.click('#bl-stage [data-bl-tab="talk"]'); await sleep(200); await pg.evaluate(() => LAB.render()); await sleep(300);
      return { a, b, redrawn, c, bar, picked: await T.S() };
    },
    /* J5: a folded section */
    async fold() {
      await T.card('brief', 3); await pg.click('#bl-stage [data-bl-fold="card-activity"]'); await sleep(250); const a = await T.S();
      await T.jump('reply'); const b = await T.S(); await T.back(); return { a, b, c: await T.S() };
    },
    /* J6: four jumps in a row, one Go back; the dismiss; leaving Focus; outside Focus */
    async chain() {
      await T.card('panel', 1);
      await pg.evaluate(() => { var r = document.getElementById('bl-rail'); r.scrollTop = 30; }); await sleep(200);
      const s0 = await T.S();
      for (const id of ['next', 'reply', 'sections', 'subtasks']) await T.jump(id, true);
      const b = await T.S();
      await T.tab('shape');
      await pg.focus('[data-bl-back]'); await pg.keyboard.press('Enter'); await sleep(1100);
      const c = await T.S();
      await T.jump('next', true); const d = await T.S();
      await T.dismiss(); const e = await T.S();
      await T.setv('variant', 'panel'); await T.jump('reply', true); const f = await T.S();
      await T.view('matrix'); const g = await T.S();
      return { s0, b, c, d, e, f, g };
    },
    /* J1: a jump outside Focus is nothing */
    async nofocus() {
      await T.card('panel'); await T.view('matrix');
      const before = await T.S();
      await pg.evaluate(() => LAB._.go.jump('next')); await sleep(900);
      return { before, after: await T.S() };
    },
    /* J2d + J3 (band): an Elements band, by mouse and by keys; a band on a hideable field pins it to show */
    async band() {
      await T.list(); await T.tab('elements');
      await pg.click('#bl-rail [data-bl-jump="el:rows"]'); await sleep(1000); const mouse = await T.S();
      await pg.evaluate(() => { var s = document.getElementById('bl-stage'); s.scrollTop = 0; Array.prototype.forEach.call(document.querySelectorAll('.bl-jump'), (e) => e.classList.remove('bl-jump')); }); await sleep(100);
      await pg.focus('#bl-rail [data-bl-jump="el:rows"]'); await pg.keyboard.press('Enter'); await sleep(1000); const keys = await T.S();
      await T.list();
      await pg.evaluate(() => { var s = LAB._st; s.def.options.push({ id: 'pg', name: 'Done as', icon: 'list', about: 'probe', on: ['progress'], def: 'a', values: [['a', 'A', 'a'], ['b', 'B', 'b']] }); s.V.opts.pg = 'a'; LAB.render(); });
      await sleep(300); await T.tab('elements');
      const a = await T.S(); await T.jump('el:progress', true); const b = await T.S(); await T.back();
      return { mouse, keys, a, b, c: await T.S() };
    },
    /* J3: nothing to draw in this preview */
    async nothing() { await T.list(); await T.setv('state', 'empty'); await T.jump('priority'); const b = await T.S(); return { b }; },
    /* J2c: the hidden - show pill goes to the part it showed */
    async hidden() { await T.card('panel'); await pg.click('#bl-rail button.bl-hid[data-f="draft"]'); await sleep(1000); return { b: await T.S() }; },
    /* J2b: a look picked in the rail, in Focus, is shown where its part is drawn */
    async lookpick() { await T.card('panel'); await pg.click('#bl-rail [data-bl-part="meta"][data-v="tiles"]'); await sleep(1000); return { b: await T.S() }; },
    /* J7: Undo and Ctrl+Z */
    async undo() {
      await T.open('card.html'); const fresh = await T.S();
      await T.view('focus'); await T.setv('variant', 'panel');
      await T.jump('next'); const b = await T.S();
      await pg.click('.bl-head-undo'); await sleep(500); const c = await T.S();
      await T.jump('reply'); const d = await T.S();
      await pg.evaluate(() => { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); });
      await pg.keyboard.press('Control+z'); await sleep(500); const e = await T.S();
      await T.jump('reply'); const f = await T.S();
      await T.tab('look');
      await pg.focus('.bl-paste'); await pg.keyboard.press('Control+z'); await sleep(400); const typing = await T.S();
      await pg.evaluate(() => { document.activeElement.blur(); }); await pg.keyboard.press('Control+z'); await sleep(400); const after = await T.S();
      const kept = await pg.evaluate(() => { for (var i = 0; i < 90; i++) LAB.set('density', (i % 2) + 1); return LAB._.go.undoCount(); });
      await pg.reload(); await pg.waitForSelector('#bl-stage > *'); await sleep(400); const reloaded = await T.S();
      await T.open('index.html'); const index = await pg.evaluate(() => document.querySelectorAll('.bl-head-undo, .bl-head-copy').length);
      return { fresh, b, c, d, e, f, typing, after, kept, reloaded, index };
    },
    /* the head bar's Copy is an icon: a tick a moment, then its icon again */
    async copy() {
      await T.open('card.html'); const a = await T.S();
      await pg.click('.bl-head-copy'); await sleep(250); const b = await T.S(); await sleep(1500);
      return { a, b, c: await T.S() };
    },
    /* the narrow-screen drawer closes so the jump can be seen, and Go back opens it again */
    async narrow() {
      await T.open('card.html'); await T.view('focus'); await T.setv('variant', 'panel'); await T.drawer(true);
      const a = await T.S(); await T.jump('next'); const b = await T.S(); await T.back();
      return { a, b, c: await T.S() };
    },
    /* a short screen: the stage scrolls to a part below the fold, and Go back scrolls it back */
    async short() {
      await T.card('panel', 3);
      await pg.evaluate(() => { document.getElementById('bl-rail').scrollTop = 40; }); await sleep(150);
      const a = await T.S();
      await pg.evaluate(() => document.querySelector('#bl-rail [data-bl-jump="actions"]').click()); await sleep(1000);
      const b = await T.S();
      await pg.evaluate(() => { document.getElementById('bl-rail').scrollTop = 0; }); await sleep(100);
      await T.back();
      return { a, b, c: await T.S() };
    },
    /* islands: the badge drawn first from Plain, its ghost box laid again in the same task as the jump (an island that settles
       does that before the jump's next step), then laid again under the ring; the memo in an island inside the closed tab */
    async isle() {
      await T.open('isle.html'); await T.view('focus');
      const relay = () => pg.evaluate(() => { [].forEach.call(document.querySelectorAll('#bl-stage .is-wrap > .bl-island[data-bl-hyd]'), function (h) { LAB.ghosts(h.parentNode, h.shadowRoot); }); });
      const sized = () => pg.evaluate(() => [].filter.call(document.querySelectorAll('#bl-stage .bl-jump'), function (x) { var r = x.getBoundingClientRect(); return r.width > 0 && r.height > 0; }).length);
      const a = await T.S();
      await pg.evaluate(() => { document.querySelector('#bl-rail [data-bl-jump="badge"]').click(); [].forEach.call(document.querySelectorAll('#bl-stage .is-wrap > .bl-island[data-bl-hyd]'), function (h) { LAB.ghosts(h.parentNode, h.shadowRoot); }); });
      await sleep(400);
      const b = await T.S(), bs = await sized();
      await relay(); await sleep(60);
      const k = await T.S();
      await T.back();
      const c = await T.S();
      await pg.evaluate(() => document.querySelector('#bl-rail [data-bl-jump="memo"]').click()); await sleep(900);
      const m = await T.S(), ms = await sized();
      await T.back();
      return { a, b, bs, k, c, m, ms, n: await T.S() };
    },
    /* every word from LAB.str (run on the re-worded lab) */
    async words() {
      await T.card('panel');
      const tip = await pg.evaluate(() => { var e = document.querySelector('#bl-rail [data-bl-jump="next"]'); return e ? e.getAttribute('data-tip-b') : null; });
      await T.jump('next'); const b = await T.S(); const x = b.pillX;
      await T.back();
      await T.list(); await T.tab('elements');
      const band = await pg.evaluate(() => { var e = document.querySelector('#bl-rail [data-bl-jump="el:rows"]'); return e ? e.getAttribute('aria-label') : null; });
      await T.setv('state', 'empty'); await T.jump('priority'); const n = await T.S();
      await T.card('panel'); await pg.click('#bl-rail button.bl-hid[data-f="draft"]'); await sleep(1000); const s = await T.S();
      const un = await T.S();
      return { tip, b, x, band, n, s, un };
    }
  };
  try {
    for (const n of names) { try { F[n] = await SEC[n](); } catch (e) { F[n] = { crashed: String(e.message || e).split('\n')[0] + ' @' + (String(e.stack || '').match(/browser-go\.test\.mjs:(\d+)/) || [0, '?'])[1] }; } }
  } finally { await ctx.close(); }
  return F;
}

const mutant = (name, file, from, to, from_root = base) => {
  const m = tmp('gf-' + name); copyDir(from_root, m);
  const f = path.join(m, 'lab', 'kit', file), src = read(f);
  if (!src.includes(from)) throw new Error('mutant ' + name + ': the text to break is gone from ' + file + ' - update the case');
  write(f, src.split(from).join(to));
  return path.join(m, 'lab');
};
const has = (xs, re) => xs.some((x) => re.test(x));
const crashed = (F, n) => (F[n] && F[n].crashed ? ['crashed: ' + F[n].crashed] : null);
const rung = (S, f) => S.ring.some((x) => x.indexOf('[f=' + f + ']') >= 0);

/* ---------- the problems each section reads out (empty on the good kit) ---------- */
const P = {
  isle(F) {
    const c0 = crashed(F, 'isle'); if (c0) return c0;
    const { a, b, bs, k, c, m, ms, n } = F.isle, p = [];
    if (a.variant !== 'plain' || a.pill) p.push('setup: not on Plain with a clean page');
    if (b.variant !== 'full') p.push('going to the badge did not pick Full');
    if (!bs || !rung(b, 'tag')) p.push('no ring on the badge after its ghost box was laid again: ' + JSON.stringify(b.ring));
    else if (!rung(k, 'tag')) p.push('the ring was lost when the ghost boxes were laid again under it');
    if (!b.pill || !/Full/.test(b.pill)) p.push('the pill does not say Full was picked: ' + b.pill);
    if (c.variant !== 'plain' || c.pill) p.push('Go back from the badge did not put Plain back');
    if (!ms || !rung(m, 'note')) p.push('the memo in the closed tab was not opened to and rung: ' + JSON.stringify(m.ring) + ' ' + m.pill);
    if (n.variant !== 'plain' || n.pill) p.push('Go back from the memo did not put Plain back');
    return p;
  },
  next(F) {
    const c = crashed(F, 'next'); if (c) return c;
    const { a, b, c: z } = F.next, p = [];
    if (a.variant !== 'panel' || a.pill) p.push('setup: not on Panel with a clean page');
    if (b.variant !== 'summary' && b.variant !== 'brief') p.push('draw first: the variant was not switched to one that draws it (' + b.variant + ')');
    if (!rung(b, 'next-step')) p.push('ring: the box is not rung (' + b.ring + ')');
    if (!(b.pill && /Next step/.test(b.pill) && /picked/.test(b.pill) && /Go back undoes it/.test(b.pill))) p.push('pill: ' + b.pill);
    if (!(b.undo && b.undo.dis === false)) p.push('undo: still disabled after a draw-first');
    if (z.variant !== 'panel') p.push('Go back: the variant was not restored (' + z.variant + ')');
    if (z.pill !== null) p.push('Go back: the pill is still there');
    return p;
  },
  reply(F) {
    const c = crashed(F, 'reply'); if (c) return c;
    const { b, c: z } = F.reply, p = [];
    if (!/"draft":"show"/.test(b.fields)) p.push('pin: the field was not pinned to show (' + b.fields + ')');
    if (!rung(b, 'draft')) p.push('ring: the box is not rung');
    if (!(b.pill && /shown/.test(b.pill))) p.push('pill: ' + b.pill);
    if (/draft/.test(z.fields)) p.push('Go back: the pin stays (' + z.fields + ')');
    if (z.pill !== null) p.push('Go back: the pill is still there');
    return p;
  },
  details(F) {
    const c = crashed(F, 'details'); if (c) return c;
    const { a, b, c: z } = F.details, p = [];
    if (!(a.detailsOpen.length === 1 && a.detailsOpen[0] === false)) p.push('setup: the reply is not behind a closed details');
    if (b.detailsOpen[0] !== true) p.push('reveal: the closed details was not opened');
    if (!rung(b, 'draft') || !b.pill) p.push('ring or pill missing after opening the details');
    if (z.detailsOpen[0] !== false) p.push('Go back: the details stays open');
    return p;
  },
  tabs(F) {
    const c = crashed(F, 'tabs'); if (c) return c;
    const { a, b, redrawn, c: z, bar, picked } = F.tabs, p = [];
    if (a.tabsOn.join() !== 'about') p.push('setup: tab about is not open');
    if (b.tabsOn.join() !== 'work') p.push('reveal: the tab holding the part was not picked (' + b.tabsOn + ')');
    if (!b.ring.some((x) => x.indexOf('[pane=work]') >= 0)) p.push('spot pane: the pane is not rung (' + b.ring + ')');
    if (!b.pill) p.push('pill: none after a tab opened');
    if (redrawn.tabsOn.join() !== 'work') p.push('tab memory: a tab opened by a jump did not survive a redraw (' + redrawn.tabsOn + ')');
    if (z.tabsOn.join() !== 'about' || z.pill !== null) p.push('Go back: the previous tab was not picked again (' + z.tabsOn + ')');
    if (!bar.ring.some((x) => x.indexOf('[role=tablist]') >= 0)) p.push('spot tabbar: the tab strip is not rung (' + bar.ring + ')');
    if (picked.tabsOn.join() !== 'talk') p.push('tab memory: a tab the viewer picked did not survive a redraw (' + picked.tabsOn + ')');
    return p;
  },
  fold(F) {
    const c = crashed(F, 'fold'); if (c) return c;
    const { a, b, c: z } = F.fold, p = [];
    if (a.folded.join() !== 'card-activity:folded') p.push('setup: Activity is not folded');
    if (b.folded.join() !== 'card-activity:open') p.push('reveal: the folded section was not unfolded (' + b.folded + ')');
    if (!rung(b, 'draft') || !b.pill) p.push('ring or pill missing after unfolding');
    if (z.folded.join() !== 'card-activity:folded') p.push('Go back: the section is not folded again (' + z.folded + ')');
    return p;
  },
  chain(F) {
    const c = crashed(F, 'chain'); if (c) return c;
    const { s0, b, c: z, d, e, f, g } = F.chain, p = [];
    if (b.variant !== 'tabbed' || !/draft/.test(b.fields) || !b.pill) p.push('setup: four jumps left variant ' + b.variant + ' pins ' + b.fields);
    if (b.pills !== 1) p.push('pill: ' + b.pills + ' pills for a chain');
    if (z.variant !== s0.variant || z.fields !== s0.fields) p.push('chain Go back: variant or pins not back to where it began (' + z.variant + ' ' + z.fields + ')');
    if (z.pill !== null) p.push('chain Go back: the pill is still there');
    if (z.railTab !== s0.railTab) p.push('chain Go back: the rail tab is ' + z.railTab);
    if (Math.abs(z.railScroll - s0.railScroll) > 2) p.push('chain Go back: the rail scroll is ' + z.railScroll + ' (was ' + s0.railScroll + ')');
    if (!d.pill) p.push('setup: no pill to dismiss');
    if (e.pill !== null || e.variant !== d.variant || e.fields !== d.fields) p.push('dismiss: it did not keep what the jump did (variant ' + e.variant + ' vs ' + d.variant + ', pill ' + e.pill + ')');
    if (!f.pill) p.push('setup: no pill before leaving Focus');
    if (g.pill !== null || g.view !== 'matrix') p.push('leaving Focus does not clear the pill (' + g.pill + ')');
    if (g.jumpLinks !== 0) p.push('outside Focus the rail still draws ' + g.jumpLinks + ' go-to links');
    return p;
  },
  nofocus(F) {
    const c = crashed(F, 'nofocus'); if (c) return c;
    const { before, after } = F.nofocus, p = [];
    if (before.view !== 'matrix') p.push('setup: not in the matrix');
    if (after.variant !== before.variant || after.fields !== before.fields || after.pill !== null) p.push('outside Focus a jump changed the page (variant ' + after.variant + ', pill ' + after.pill + ')');
    return p;
  },
  band(F) {
    const c = crashed(F, 'band'); if (c) return c;
    const { mouse, keys, a, b, c: z } = F.band, p = [];
    if (!rung(mouse, 'rows')) p.push('band: the Rows band does not ring its box by mouse (' + mouse.ring + ')');
    if (!rung(keys, 'rows')) p.push('Enter: a focused band link does not jump (' + keys.ring + ')');
    if (/progress/.test(a.fields)) p.push('setup: progress is already pinned');
    if (!/"progress":"show"/.test(b.fields)) p.push('pin: a band on a hidden field was not pinned to show (' + b.fields + ')');
    if (!rung(b, 'progress')) p.push('ring: the progress box is not rung');
    if (!(b.pill && /shown/.test(b.pill))) p.push('pill: ' + b.pill);
    if (/progress/.test(z.fields) || z.pill !== null) p.push('Go back: the band\'s pin stays');
    return p;
  },
  nothing(F) {
    const c = crashed(F, 'nothing'); if (c) return c;
    const { b } = F.nothing, p = [];
    if (!(b.pill && /draws nothing/.test(b.pill))) p.push('pill: it does not say the part draws nothing (' + b.pill + ')');
    if (b.ring.length < 1) p.push('ring: the live block is not rung in its place');
    return p;
  },
  hidden(F) {
    const c = crashed(F, 'hidden'); if (c) return c;
    const { b } = F.hidden, p = [];
    if (!/"draft":"show"/.test(b.fields)) p.push('the pill did not show the field');
    if (!rung(b, 'draft')) p.push('hidden-show: the part it showed is not gone to (' + b.ring + ')');
    return p;
  },
  lookpick(F) {
    const c = crashed(F, 'lookpick'); if (c) return c;
    const { b } = F.lookpick, p = [];
    if (!/"meta":"tiles"/.test(b.parts)) p.push('the look was not picked');
    if (b.ring.length < 1) p.push('a look picked in the rail in Focus does not go to its part');
    return p;
  },
  undo(F) {
    const c = crashed(F, 'undo'); if (c) return c;
    const { fresh, b, c: z, d, e, f, typing, after, kept, reloaded, index } = F.undo, p = [];
    if (!(fresh.undo && fresh.undo.dis && /Nothing to undo/.test(fresh.undo.tip))) p.push('fresh load: Undo is not disabled with its nothing-to-undo text (' + JSON.stringify(fresh.undo) + ')');
    if (!(b.undo && b.undo.dis === false && /\d+ kept this visit/.test(b.undo.tip))) p.push('count: Undo is not enabled with a count after a draw-first (' + JSON.stringify(b.undo) + ')');
    if (z.variant !== 'panel' || z.pill !== null) p.push('Undo: a click did not put the draw-first back (' + z.variant + ')');
    if (!/draft/.test(d.fields)) p.push('setup: reply was not drawn first');
    if (/draft/.test(e.fields)) p.push('Ctrl+Z did not undo (' + e.fields + ')');
    if (!/draft/.test(f.fields)) p.push('setup: reply was not drawn first again');
    if (!/draft/.test(typing.fields)) p.push('Ctrl+Z undid the view while the Load box had focus');
    if (/draft/.test(after.fields)) p.push('Ctrl+Z after the Load box lost focus did not undo');
    if (kept !== 80) p.push('cap: ' + kept + ' changes kept after 90 (want 80)');
    if (!(reloaded.undo && reloaded.undo.dis)) p.push('a reload kept the undo stack');
    if (index !== 0) p.push('index.html has ' + index + ' head bar buttons (it has no head bar)');
    return p;
  },
  copy(F) {
    const c = crashed(F, 'copy'); if (c) return c;
    const { a, b, c: z } = F.copy, p = [];
    if (!a.copy || a.copy.text !== '' || a.copy.svgs !== 2 || !a.copy.name) p.push('Copy is not an icon-only button with two glyphs and a name (' + JSON.stringify(a.copy) + ')');
    if (!b.copy || !b.copy.done) p.push('Copy shows no tick after a copy');
    if (!z.copy || z.copy.done || z.copy.svgs !== 2 || z.copy.text !== '') p.push('Copy did not return to its icon (' + JSON.stringify(z.copy) + ')');
    return p;
  },
  narrow(F) {
    const c = crashed(F, 'narrow'); if (c) return c;
    const { a, b, c: z } = F.narrow, p = [];
    if (!a.drawer) p.push('setup: the drawer is not open');
    if (b.drawer) p.push('the drawer stays open over the stage after a jump');
    if (!(b.pillBox && b.pillBox.vis)) p.push('the pill is not visible after a jump (' + JSON.stringify(b.pillBox) + ')');
    if (!z.drawer) p.push('Go back did not open the drawer again');
    return p;
  },
  short(F) {
    const c = crashed(F, 'short'); if (c) return c;
    const { a, b, c: z } = F.short, p = [];
    if (a.railScroll < 20) p.push('setup: the rail did not scroll (' + a.railScroll + ')');
    if (!(b.stageScroll > 0 || b.winScroll > 0)) p.push('the stage was not scrolled to a part below the fold');
    if (!b.pill || b.ring.length < 1) p.push('ring or pill missing');
    if (z.stageScroll > 2 || z.winScroll > a.winScroll + 2) p.push('Go back: the stage scroll is ' + z.stageScroll + ' / window ' + z.winScroll);
    if (Math.abs(z.railScroll - a.railScroll) > 2) p.push('Go back: the rail scroll is ' + z.railScroll + ' (was ' + a.railScroll + ')');
    return p;
  },
  words(F) {
    const c = crashed(F, 'words'); if (c) return c;
    const { tip, b, x, band, n, s, un } = F.words, p = [];
    if (!(tip && /Clic para ir alli/.test(tip) && /se dibuja antes/.test(tip))) p.push('the part name\'s hover text is not the project\'s (' + tip + ')');
    if (!(b.pill && /^Volver/.test(b.pill) && /elegido/.test(b.pill) && /Volver lo deshace/.test(b.pill))) p.push('pill: ' + b.pill);
    if (b.pill && /Go back|picked|Stay/.test(b.pill)) p.push('pill: English words left in "' + b.pill + '"');
    if (x !== 'Quedarse') p.push('the dismiss is named "' + x + '"');
    if (!(band && /^Ir a /.test(band))) p.push('the band link is named "' + band + '"');
    if (!(n.pill && /no dibuja nada/.test(n.pill))) p.push('the draws-nothing pill reads "' + n.pill + '"');
    if (!(s.undo && s.undo.text === 'Deshacer')) p.push('Undo reads "' + (s.undo && s.undo.text) + '"');
    if (!(un.copy && un.copy.name === 'Copiar lineas')) p.push('Copy is named "' + (un.copy && un.copy.name) + '"');
    return p;
  }
};

try {
  /* ---------- the good kit ---------- */
  const NAMES = ['next', 'reply', 'details', 'tabs', 'fold', 'chain', 'nofocus', 'band', 'nothing', 'hidden', 'lookpick', 'undo', 'copy'];
  const G = await run(lab, NAMES);
  ok(G.errs.length === 0, 'SILENT: no page or console error across the whole run', G.errs.join(' | '));
  const claims = {
    next: 'J2a + J3: a part name goes to a part this variant leaves out - a variant that draws it is picked, the box rung, the pill says so, Go back and Undo undo it',
    reply: 'J3: a field the density hides is pinned to show, the box rung, the pill says "shown"; Go back removes the pin',
    details: 'J5: a closed details holding the box is opened, rung, and Go back closes it',
    tabs: 'J4 + J5: a part in another stage tab picks the tab; spot "pane" rings the pane, spot "tabbar" the tab strip; the tab survives a redraw (jump or viewer); Go back picks the old tab',
    fold: 'J5: a folded section holding the box is unfolded (kit fold box), rung; Go back folds it again',
    chain: 'J6: four jumps leave one pill; one Go back restores variant, pins and rail tab; the dismiss keeps all; leaving Focus clears the pill; no links outside Focus',
    nofocus: 'J1: a jump outside Focus does nothing (no variant switched, no pill)',
    band: 'J2d + J3: an Elements band goes to its box by mouse and by Enter; a band on a hidden field pins it to show and Go back removes the pin',
    nothing: 'J3: a part the preview cannot draw says "draws nothing in this preview" and rings the live block',
    hidden: 'J2c: the "hidden - show" pill shows the field and goes to the part',
    lookpick: 'J2b: a look picked in the rail in Focus goes to its part',
    undo: 'J7: Undo - disabled on a fresh load, a count, a click undoes, Ctrl+Z undoes but never while typing, at most 80, nothing after a reload, no Undo on the index page',
    copy: 'the head bar\'s Copy is an icon: a tick a moment, then the icon again'
  };
  for (const n of NAMES) { const pr = P[n](G); ok(pr.length === 0, 'SILENT: ' + claims[n], pr.join(' | ')); }
  const N1 = await run(lab, ['narrow'], { w: 390, h: 844 });
  ok(N1.errs.length === 0 && P.narrow(N1).length === 0, 'J6 narrow: at 390px a jump closes the drawer so the stage and the pill show, and Go back opens it again', P.narrow(N1).join(' | ') + N1.errs.join(' | '));
  const SH = await run(lab, ['short'], { w: 1440, h: 520 });
  ok(SH.errs.length === 0 && P.short(SH).length === 0, 'J5/J6 short screen: the stage scrolls to a part below the fold, rings it, and Go back scrolls back (stage and rail)', P.short(SH).join(' | ') + SH.errs.join(' | '));
  const W = await run(worded, ['words']);
  ok(W.errs.length === 0 && P.words(W).length === 0, 'J10 SILENT: a project that re-words the strings sees its words in the pill, the dismiss, the band link, the hover text, Undo and Copy', P.words(W).join(' | ') + W.errs.join(' | '));
  const IS = await run(isle, ['isle']);
  ok(IS.errs.length === 0 && P.isle(IS).length === 0, 'J4 islands: a part drawn first in a block drawn in shadow roots is rung on its ghost box, though the box is laid again before the ring and under it; one in a closed tab is opened to by its island', P.isle(IS).join(' | ') + IS.errs.join(' | '));
  const RM = await run(lab, ['next'], { reduced: true });
  ok(RM.errs.length === 0 && P.next(RM).length === 0, 'with reduced motion the jump and Go back still land (no smooth scroll to wait for)', P.next(RM).join(' | '));

  if (process.env.GO_GOOD_ONLY) { await browser.close(); finish(); process.exit(0); }

  /* ---------- the same facts on a kit with one piece broken ---------- */
  const fire = async (name, file, from, to, sections, section, re, why, extra = {}) => {
    const dir = mutant(name, file, from, to, sections[0] === 'words' ? wordedRoot : sections[0] === 'isle' ? isleRoot : base);
    const F = await run(dir, sections, extra);
    const pr = P[section](F);
    ok(pr.length > 0 && has(pr, re), 'FIRES: ' + why, pr.join(' | ') || 'nothing reported');
  };
  await fire('nodrawfirst', 'lab-go.js', 'if (!box && drawFirst(t, back)) {', 'if (false && !box && drawFirst(t, back)) {', ['next'], 'next', /variant was not switched/, 'a jump that never draws the part first leaves the variant (and the pill says it draws nothing)');
  await fire('noring', 'lab-go.js', 'els.forEach(function (x) { x.classList.add("bl-jump"); });', '', ['next'], 'next', /ring/, 'a jump that rings nothing is caught');
  await fire('nopill', 'lab-go.js', 'if (!BACK) BACK = back; if (BACK === back) pill(t.name, !box); }', '}', ['next'], 'next', /pill/, 'a jump that shows no pill is caught');
  await fire('backvariant', 'lab-go.js', 'o.variant = x[1];', '', ['next'], 'next', /variant was not restored/, 'a Go back that leaves the variant it switched is caught');
  await fire('nopush', 'lab-go.js', 'UNDO.push(LAST); if', 'if', ['next'], 'next', /undo: still disabled/, 'an Undo that records nothing stays disabled and is caught');
  await fire('nopin', 'lab-go.js', 'V.fields[fid] = "show"; changed = true;', 'changed = true;', ['reply'], 'reply', /pinned/, 'a draw-first that does not pin the field is caught');
  await fire('backpin', 'lab-go.js', 'if (x[2] == null) delete o.fields[x[1]]; else o.fields[x[1]] = x[2];', '', ['reply'], 'reply', /pin stays/, 'a Go back that leaves the pin it added is caught');
  await fire('noopen', 'lab-go.js', 'n.open = true; back.shut.push(n); moved = true;', 'back.shut.push(n); moved = true;', ['details'], 'details', /not opened/, 'a reveal that leaves the details closed is caught');
  await fire('noshut', 'lab-go.js', 'b.shut.forEach(function (d) { if (d.isConnected) d.open = false; });', '', ['details'], 'details', /stays open/, 'a Go back that leaves the details open is caught');
  await fire('notabmem', 'lab-stage.js', 'if (box.getAttribute("data-bl-tabs")) _.tabmem[box.getAttribute("data-bl-tabs")] = { def: box.getAttribute("data-bl-tabs-def"), id: id };', '', ['tabs'], 'tabs', /did not survive a redraw/, 'a stage-tab click that is not remembered loses the tab on the next redraw');
  await fire('notabpick', 'lab-go.js', '      go.click();\n      moved = true;', '      moved = true;', ['tabs'], 'tabs', /tab holding the part was not picked/, 'a reveal that never picks the tab is caught');
  await fire('nospotpane', 'lab-go.js', 'if (p.spot === "pane" && pane && live.contains(pane)) return pane;', '', ['tabs'], 'tabs', /pane is not rung/, 'a part.spot "pane" that rings the box instead of the pane is caught');
  await fire('nospotbar', 'lab-go.js', 'if (p.spot === "tabbar" && box && live.contains(box)) {', 'if (false) {', ['tabs'], 'tabs', /tab strip is not rung/, 'a part.spot "tabbar" that rings the box instead of the tab strip is caught');
  await fire('notabback', 'lab-go.js', 'if (go) go.click();', '', ['tabs'], 'tabs', /previous tab/, 'a Go back that leaves the tab a jump picked is caught');
  await fire('nounfold', 'lab-go.js', 'if (head) { LAB.toggleFold(head); back.folds.push(fk); moved = true; }', 'if (head) { back.folds.push(fk); moved = true; }', ['fold'], 'fold', /not unfolded/, 'a reveal that leaves the folded section shut is caught');
  await fire('nofoldback', 'lab-go.js', 'if (head) LAB.toggleFold(head);', '', ['fold'], 'fold', /not folded again/, 'a Go back that leaves the section unfolded is caught');
  await fire('nochain', 'lab-go.js', 'var back = BACK || {', 'var back = {', ['chain'], 'chain', /chain Go back: variant or pins/, 'a chain whose pill keeps only the last jump (not where it began) is caught');
  await fire('dismissundoes', 'lab-stage.js', 'if (t.closest("[data-bl-back-x]")) return G.backClear();', 'if (t.closest("[data-bl-back-x]")) return G.back();', ['chain'], 'chain', /dismiss/, 'a dismiss that undoes the jump instead of keeping it is caught');
  await fire('staypill', 'lab-go.js', 'if (V.view !== "focus") backClear();', '', ['chain'], 'chain', /leaving Focus/, 'a pill that outlives Focus is caught');
  await fire('nobackrail', 'lab-go.js', 'if (b.tab && b.tab !== railTabId()) R.railTab(b.tab);', '', ['chain'], 'chain', /rail tab/, 'a Go back that leaves the rail on another tab is caught', {});
  await fire('anywhere', 'lab-go.js', 'if (!s || !s.def || s.V.view !== "focus" ||', 'if (!s || !s.def ||', ['nofocus'], 'nofocus', /outside Focus/, 'a jump that also works outside Focus is caught');
  await fire('noband', 'lab-go.js', 'if (id.indexOf("el:") === 0) {', 'if (false) {', ['band'], 'band', /Rows band does not ring/, 'an Elements band that goes nowhere is caught');
  await fire('nobandpin', 'lab-go.js', '(p ? (p.field ? [p.field] : []) : t.ids).forEach(', '(p ? (p.field ? [p.field] : []) : []).forEach(', ['band'], 'band', /not pinned to show/, 'a band on a hidden field that is not drawn first is caught');
  await fire('nobandkey', 'lab-stage.js', 'e.target.matches("[data-bl-cell],[data-bl-pcell],[data-bl-jump]")', 'e.target.matches("[data-bl-cell],[data-bl-pcell]")', ['band'], 'band', /Enter/, 'a go-to link that Enter does not activate is caught');
  await fire('silent', 'lab-go.js', 'fill("drawsNothing", name) : name', 'name', ['nothing'], 'nothing', /does not say the part draws nothing/, 'a jump to a part that cannot be drawn that does not say so is caught');
  await fire('noliveel', 'lab-go.js', 'var target = box ? box.el : liveEl();', 'var target = box ? box.el : null;', ['nothing'], 'nothing', /pill|ring/, 'a jump with no box that does nothing at all (no pill, no ring) is caught');
  await fire('nohidden', 'lab-stage.js', 'G.jump(prid);', ';', ['hidden'], 'hidden', /not gone to/, 'a "hidden - show" pill that shows the field but does not go to it is caught');
  await fire('nolookjump', 'lab-stage.js', 'if (fromRail && V.view === "focus" && G) G.jump(pid);', '', ['lookpick'], 'lookpick', /does not go to its part/, 'a look picked in the rail that does not go to its part is caught');
  await fire('ctrlz', 'lab-stage.js', 'if (_.go && (e.ctrlKey || e.metaKey)', 'if (false && (e.ctrlKey || e.metaKey)', ['undo'], 'undo', /Ctrl\+Z did not undo/, 'a Ctrl+Z that does nothing is caught');
  await fire('typing', 'lab-stage.js', '(e.key === "z" || e.key === "Z") && !typing) {', '(e.key === "z" || e.key === "Z")) {', ['undo'], 'undo', /while the Load box had focus/, 'a Ctrl+Z that also fires inside the Load box is caught');
  await fire('nocap', 'lab-go.js', 'UNDO.length > 80', 'UNDO.length > 8000', ['undo'], 'undo', /cap/, 'an Undo stack with no cap is caught');
  await fire('undopop', 'lab-go.js', 'var was = JSON.parse(UNDO.pop());', 'var was = JSON.parse(LAST);', ['undo'], 'undo', /did not put the draw-first back/, 'an Undo that puts nothing back is caught');
  await fire('copytext', 'lab-stage.js', 'if (!btn.textContent.trim()) { btn.classList.add("bl-done");', 'if (false) { btn.classList.add("bl-done");', ['copy'], 'copy', /did not return to its icon/, 'a Copy that replaces its icon with the word "Copied" is caught');
  await fire('nodrawer', 'lab-go.js', 'r.classList.remove("bl-rail-open");', '', ['narrow'], 'narrow', /stays open/, 'a jump that leaves the drawer over the stage is caught', { w: 390, h: 844 });
  await fire('nodraweropen', 'lab-go.js', 'r.classList.add("bl-rail-open");', '', ['narrow'], 'narrow', /Go back did not open the drawer/, 'a Go back that does not reopen the drawer is caught', { w: 390, h: 844 });
  await fire('nostagescroll', 'lab-go.js', 'stage.scrollTo({ top: b.stage, behavior: how });', '', ['short'], 'short', /stage scroll is/, 'a Go back that leaves the stage scrolled is caught', { w: 1440, h: 520 });
  await fire('norailscroll', 'lab-go.js', 'r.scrollTop = b.rail;', '', ['short'], 'short', /rail scroll is/, 'a Go back that does not put the rail scroll back is caught', { w: 1440, h: 520 });
  await fire('isleghost', 'lab-go.js', '      if (box && !box.el.isConnected) box = boxOf(t) || box;\n', '', ['isle'], 'isle', /no ring on the badge/, 'a jump whose ghost box was laid again before its ring lands no ring and is caught');
  await fire('islekeep', 'lab-capture.js', 'var GHOSTKEEP = ["bl-hl", "bl-flash", "bl-jump"];', 'var GHOSTKEEP = ["bl-hl", "bl-flash"];', ['isle'], 'isle', /ring was lost/, 'ghost boxes laid again that drop the ring are caught');
  await fire('isleinside', 'lab-go.js', 'var host = fs.length ? islandOf(fs, live) : null;', 'var host = null;', ['isle'], 'isle', /memo in the closed tab/, 'a part in an island inside a closed tab that is never opened to is caught');
  /* the words: each hard-coded word shows up as English in a lab that re-worded it */
  await fire('hardgoback', 'lab-go.js', 'h("span", LAB.str("goBack"))', 'h("span", "Go back")', ['words'], 'words', /pill/, 'a hard-coded "Go back" ignores the project\'s word');
  await fire('hardstay', 'lab-go.js', '"aria-label": LAB.str("stay")', '"aria-label": "Stay here"', ['words'], 'words', /dismiss is named/, 'a hard-coded dismiss name ignores the project\'s word');
  await fire('hardpicked', 'lab-go.js', 'fill("picked", to.name)', 'to.name + " picked"', ['words'], 'words', /pill/, 'a hard-coded "picked" ignores the project\'s word');
  await fire('hardnothing', 'lab-go.js', 'fill("drawsNothing", name) : name', 'name + " draws nothing" : name', ['words'], 'words', /draws-nothing pill/, 'a hard-coded "draws nothing" ignores the project\'s word');
  await fire('hardbandname', 'lab-rail-cards.js', 'LAB.str("jumpTo").replace("{name}", function () { return b.e.label; })', '"Go to " + b.e.label', ['words'], 'words', /band link is named/, 'a hard-coded band link name ignores the project\'s word');
  await fire('hardjumptip', 'lab-rail-cards.js', '"\\n" + LAB.str("jumpTip") + (used', '"\\nClick to go to it" + (used', ['words'], 'words', /hover text/, 'a hard-coded part hover text ignores the project\'s word');
  await fire('hardundo', 'lab-rail-cards.js', 'h("span", LAB.str("undo"))', 'h("span", "Undo")', ['words'], 'words', /Undo reads/, 'a hard-coded Undo label ignores the project\'s word');
  await fire('hardcopy', 'lab-rail-cards.js', '"aria-label": LAB.str("copyLines") }', '"aria-label": "Copy lines" }', ['words'], 'words', /Copy is named/, 'a hard-coded Copy name ignores the project\'s word');
}
finally { await browser.close(); }

/* ---------- check.mjs fails by name (after the page's browser is closed: one chromium at a time) ---------- */
const goFault = (name, file, from, to, want, why) => {
  const { lab: l } = demoCopy('cgo-' + name);
  const f = path.join(l, 'kit', file), src = read(f);
  if (!src.includes(from)) throw new Error('fault ' + name + ': the text to break is gone from ' + file + ' - update the case');
  write(f, src.split(from).join(to));
  const o = tool('check.mjs', [l, '--block', 'card', '--out', tmp('cgo-' + name)], { timeout: 580000 });
  ok(o.code === 1 && want.test(o.out), 'FIRES: ' + why, o.out.split('\n').filter((x) => /^FAIL/.test(x)).map((x) => x.slice(0, 200)).join(' | ') || o.out.slice(-300));
};
if (!process.env.GO_GOOD_ONLY) {
  goFault('cgo-unlinked', 'lab-rail-cards.js', 'focus ? { "data-bl-jump": p.id, role: "button", tabindex: "0", class: "bl-part-go" } : {}', '{}', /FAIL \[card\] go to it \(Focus\).*no go-to link/, 'Look part rows with no go-to link fail the go-to guard (not a skip)');
  goFault('cgo-nothing', 'lab-go.js', 'if (!bs.length) continue;', 'if (true) continue;', /FAIL \[card\] go to it \(Focus\).*says it draws nothing, yet/, 'a jump that says "draws nothing" while its field has a box fails the go-to guard');
  goFault('cgo-keys', 'lab-go.js', 'function refocus(b) {', 'function refocus(b) { return;', /FAIL \[card\] go to it by keys.*did not return to the link/, 'a Go back that drops the keyboard on the page fails the keys guard');
  goFault('cgo-quick', 'lab-go.js', '    if (opened || back.did.length || !box) BACK = back;\n', '', /FAIL \[card\] go to it: several jumps in a row.*back to back/, 'a Go back kept only when the scroll lands loses a chain fired back to back');
  goFault('cgo-nolight', 'lab-rail.js', '      try { dp = JSON.parse(cell.getAttribute("data-bl-deps") || "null"); } catch (e) { dp = null; }\n      if (!dp) return;', '      return;', /FAIL \[card\] Components: every look .*0 lit/, 'a Components cell that lights nothing on the rail fails the Components guard');
  /* the guard brings the first look into view: a block that leaves the stage scrolled past it (a go-to before the guard did
     that to two consumer labs) must not fail it */
  {
    const { lab: l } = demoCopy('cgo-scrolled'), f = path.join(l, 'card.js');
    write(f, read(f) + '\n/* the node loader has no LAB.after (it loads the core only) */\nif (LAB.after) LAB.after.push(function () { var s = document.getElementById("bl-stage"), v = LAB.view(); if (!s || !v || v.view !== "parts") return; var x = document.createElement("div"); x.style.height = "3000px"; s.appendChild(x); s.scrollTop = s.scrollHeight; });\n');
    const o = tool('check.mjs', [l, '--block', 'card', '--out', tmp('cgo-scrolled')], { timeout: 580000 });
    ok(!/FAIL \[card\] Components: every look/.test(o.out), 'SILENT: a stage left scrolled past the first look still passes the Components guard (it brings the look into view)', o.out.split('\n').filter((x) => /^FAIL/.test(x)).map((x) => x.slice(0, 200)).join(' | '));
  }
  goFault('cgo-mode', 'lab-go.js', 'var lay = function (m) { return m === V.mode ? V : V.modes && V.modes[m]; };', 'var lay = function (m) { return V; };', /FAIL \[card\] go to it: Go back after another layout/, 'a Go back that writes into the layout picked now, not the one the jump drew in, fails the layout guard');
}
finish();
