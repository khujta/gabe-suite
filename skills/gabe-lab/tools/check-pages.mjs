/* gabe-lab - check-pages.mjs: the lab-wide half of the check tool - the node-side registry and rulings checks, the All lines
 * page and the Screen page. Each takes c = { browser, labDir, config, LAB, loaded, rec, guard, shots, outDir }. */
import path from 'node:path';
import fs from 'node:fs';
import { fileUrl, openPage, clip } from './check-lib.mjs';
import { readConfig, attrMismatchNote } from './lines.mjs';
import { MARK, pageHtml } from './scaffold-pages.mjs';

const L = '(lab)';

/* node side: the config, every block file, every ruling - read the way a page reads them, without a browser */
export function checkRegistry(c) {
  const { config, LAB, loaded, rec } = c;
  rec(L, 'lab.config.js: no config problems', !config.problems || config.problems.length === 0, (config.problems || []).join(' | '));
  const owned = (id, e) => e.indexOf(id + '.js') >= 0 || e.indexOf('block ' + id + ')') >= 0 || e.indexOf('LAB.block "' + id + '"') >= 0 || e.indexOf('block ' + id + ' ') >= 0;
  config.blocks.forEach((b) => {
    const mine = loaded.errors.filter((e) => owned(b.id, e));
    rec(b.id, 'block file loads and registers with no problems', mine.length === 0 && !!LAB.def(b.id), mine.length ? mine.join(' | ') : (LAB.def(b.id) ? '' : `block "${b.id}" is not registered by ${b.id}.js`));
  });
  const stray = loaded.errors.filter((e) => !config.blocks.some((b) => owned(b.id, e)));
  rec(L, 'kit and config load with no errors', stray.length === 0, stray.join(' | '));
  const rulings = (loaded.sandbox && loaded.sandbox.LAB_RULINGS) || {};
  Object.keys(rulings).forEach((k) => {
    const r = rulings[k], bad = [];
    if (!LAB.def(k)) bad.push('names a block that is not registered');
    if (!r || !Array.isArray(r.lines) || !r.lines.length) bad.push('has no lines');
    else r.lines.forEach((l) => { const t = LAB.lintLine(l); if (!t.ok || t.skip) bad.push(clip(l, 60) + ' -> ' + (t.problems.join('; ') || 'not a block line')); else if (t.id !== k) bad.push('a line for block ' + t.id); });
    if (r && r.at && !/^\d{4}-\d{2}-\d{2}$/.test(r.at)) bad.push(`at "${r.at}" is not YYYY-MM-DD`);
    rec(k, 'rulings.js: the ruling lints clean (nothing would be skipped)', bad.length === 0, bad.join(' | '));
  });
}

/* the pages on disk against what scaffold would write now, and every <block>.css / listed file against its page.
 * ids: the blocks whose page is checked; lab: also index.html and screen.html and the capture's attr. */
export function checkGenerated(c, ids, lab) {
  const { labDir, rec } = c;
  const B = ids.length === 1 && !lab ? ids[0] : L;
  let raw;
  try { raw = readConfig(labDir); } catch (e) { rec(L, 'generated pages are current', false, 'lab.config.js: ' + e.message); return; }
  const blocks = (Array.isArray(raw.blocks) ? raw.blocks : []).filter((b) => b && ids.indexOf(b.id) >= 0);
  const pages = blocks.map((b) => ({ name: b.id + '.html', kind: 'block', block: b, used: [b] }));
  if (lab) {
    pages.push({ name: 'index.html', kind: 'index', used: Array.isArray(raw.blocks) ? raw.blocks : [] });
    if (raw.screen && typeof raw.screen === 'object') pages.push({ name: 'screen.html', kind: 'screen', used: Array.isArray(raw.blocks) ? raw.blocks : [] });
  }
  const stale = [], unlinked = [], noRail = [], noGo = [], noSide = [];
  for (const p of pages) {
    const file = path.join(labDir, p.name);
    if (!fs.existsSync(file)) { stale.push(p.name + ' (missing)'); continue; }
    const have = fs.readFileSync(file, 'utf8');
    /* a page without the scaffold marker is the owner's: it is not compared, but its links are still checked */
    if (have.indexOf(MARK) >= 0 && have !== pageHtml(labDir, raw, p.kind, p.block, { quiet: true })) stale.push(p.name);
    /* the tab bar, the top-bar picker and the nav fade are styled by kit/lab-rail.css: a page that links lab.css without it draws bare tabs */
    const iCss = have.search(/href="kit\/lab\.css"/), iRail = have.search(/href="kit\/lab-rail\.css"/);
    if (iCss >= 0 && (iRail < 0 || iRail < iCss)) noRail.push(p.name);
    /* go to it, Go back and Undo live in kit/lab-go.js, loaded after lab-stage.js: a page without it has no Undo and no jump, and says nothing */
    const iStage = have.search(/src="kit\/lab-stage\.js"/), iGo = have.search(/src="kit\/lab-go\.js"/);
    if (iStage >= 0 && (iGo < 0 || iGo < iStage)) noGo.push(p.name);
    /* the Use case panel (kit 0.6.0): lab-side.js before lab-stage.js (which needs it), lab-side.css after lab-rail.css */
    const iSide = have.search(/src="kit\/lab-side\.js"/), iSideCss = have.search(/href="kit\/lab-side\.css"/);
    if ((iStage >= 0 && (iSide < 0 || iSide > iStage)) || (iRail >= 0 && (iSideCss < 0 || iSideCss < iRail))) noSide.push(p.name);
    for (const b of p.used) {
      for (const f of [b.id + '.css'].concat(b.files || [])) {
        if (!fs.existsSync(path.join(labDir, f))) continue;
        if (!/\.(css|js)$/.test(f)) continue;
        if (have.indexOf('"' + f + '"') < 0) unlinked.push(`${f} exists but is not linked from ${p.name}`);
      }
    }
  }
  rec(B, 'generated pages are current (nothing changed since scaffold)', stale.length === 0, stale.length ? `pages are stale — run scaffold --update: ${stale.join(', ')}` : '');
  rec(B, 'every <block>.css and listed file that exists is linked from its page', unlinked.length === 0, unlinked.length ? unlinked.join(' | ') + ' — run scaffold --update' : '');
  rec(B, 'every page that links kit/lab.css also links kit/lab-rail.css (after it)', noRail.length === 0, noRail.length ? `${noRail.join(', ')} link kit/lab.css without kit/lab-rail.css after it: add <link rel="stylesheet" href="kit/lab-rail.css"> right after it, before the skin (scaffold --update does)` : '');
  rec(B, 'every page that loads kit/lab-stage.js also loads kit/lab-go.js (after it)', noGo.length === 0, noGo.length ? `${noGo.join(', ')} load kit/lab-stage.js without kit/lab-go.js after it: add <script src="kit/lab-go.js"></script> right after it (scaffold --update does): without it the page has no Undo and no go-to links` : '');
  rec(B, 'every page that loads kit/lab-stage.js loads kit/lab-side.js before it, and links kit/lab-side.css after the rail styles', noSide.length === 0, noSide.length ? `${noSide.join(', ')} miss the Use case panel's files: <script src="kit/lab-side.js"></script> right before kit/lab-stage.js and <link rel="stylesheet" href="kit/lab-side.css"> right after kit/lab-rail.css (scaffold --update does): without the script the page throws` : '');
  const note = attrMismatchNote(labDir, raw);
  rec(B, 'capture.attr agrees with the attribute the capture used', !note, note || '');
}

export async function checkIndex(c) {
  const { browser, labDir, config, LAB, rec, guard } = c;
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  try {
    let P;
    try { P = await openPage(ctx, fileUrl(labDir, 'index.html')); } catch (e) { rec('index', 'index.html opens', false, e.message.split('\n')[0] + ' (run tools/scaffold.mjs)'); return; }
    const { page, take } = P;
    const e0 = take();
    rec('index', 'index.html opens with 0 page/console errors', e0.length === 0, e0.join(' | '));
    const reg = config.blocks.map((b) => b.id).filter((x) => LAB.def(x));
    await guard('index', 'All lines: every registered block lists one line per mode, and a card with a drawing', async () => {
      const r = await page.evaluate(() => ({ all: document.querySelector('[data-testid=bl-all-lines]').textContent.split('\n').filter(Boolean),
        arts: Array.prototype.map.call(document.querySelectorAll('.bl-ix'), (a) => ({ id: a.getAttribute('data-piece'), bv: !!a.querySelector('.bv'), txt: a.textContent })) }));
      const bad = [];
      reg.forEach((id) => {
        const n = r.all.filter((l) => l.indexOf('block:' + id + ' ') === 0).length;
        if (n !== config.modeIds.length) bad.push(`${id}: ${n} lines vs ${config.modeIds.length} modes`);
        const a = r.arts.filter((x) => x.id === id)[0];
        if (!a || !a.bv || /could not be drawn/.test(a.txt)) bad.push(`${id}: card not drawn`);
        const ruled = !!LAB.ruling(id);
        r.all.filter((l) => l.indexOf('block:' + id + ' ') === 0).forEach((l) => {
          if (!/# (recommended|ruled), untouched$/.test(l)) bad.push(`${id}: line not marked untouched`);
          else if (ruled && /# recommended, untouched$/.test(l)) bad.push(`${id}: a ruling exists but the line says recommended`);
          else if (!ruled && /# ruled, untouched$/.test(l)) bad.push(`${id}: no ruling but the line says ruled`);
        });
      });
      if (r.arts.length !== config.blocks.length) bad.push(`${r.arts.length} cards vs ${config.blocks.length} blocks`);
      return { ok: bad.length === 0, detail: bad.join(' | ') + ` (${r.all.length} lines)` };
    });
    await guard('index', 'All lines: the skin and mode segments redraw with 0 errors and the lines follow', async () => {
      take();
      const bad = [];
      /* a segment with one choice is not drawn: nothing to click */
      const skins = config.skins.length > 1 ? config.skins : [];
      for (const s of skins) {
        await page.click(`[data-bl-skin][data-v="${s.id}"]`); await page.waitForTimeout(60);
        const t = await page.$eval('[data-testid=bl-all-lines]', (e) => e.textContent);
        if (reg.length && t.indexOf(' skin=' + s.id + ' ') < 0 && !new RegExp(' skin=' + s.id + '(\\s|$)').test(t)) bad.push(`skin ${s.id} not in the lines`);
      }
      if (config.modeIds.length > 1) for (const m of config.modeIds) { await page.click(`[data-bl-mode][data-v="${m}"]`); await page.waitForTimeout(60); }
      if (skins.length) await page.click(`[data-bl-skin][data-v="${skins[0].id}"]`);
      const e = take();
      if (e.length) bad.push(e.join(' | '));
      return { ok: bad.length === 0, detail: bad.join(' | ') };
    });
    await guard('index', 'index.html: no layout picker in the top bar (it belongs to a block page)', async () => {
      const n = await page.evaluate(() => document.querySelectorAll('.bl-modepick, [data-bl-set=mode]').length);
      return { ok: n === 0, detail: `${n} picker elements` };
    });
    await guard('index', 'index.html: 390px has no horizontal scroll', async () => noSideways(browser, fileUrl(labDir, 'index.html')));
    if (c.shots) { await page.mouse.move(700, 890); await page.screenshot({ path: path.join(c.outDir, 'index.png') }); }
  } finally { await ctx.close(); }
}

export async function checkScreen(c) {
  const { browser, labDir, config, LAB, rec, guard } = c;
  if (!config.screen) { rec('screen', 'no screen configured (LAB_CONFIG.screen): nothing to check', true, ''); return; }
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  try {
    let P;
    try { P = await openPage(ctx, fileUrl(labDir, 'screen.html')); } catch (e) { rec('screen', 'screen.html opens', false, e.message.split('\n')[0] + ' (run tools/scaffold.mjs)'); return; }
    const { page, take } = P;
    const e0 = take();
    rec('screen', 'screen.html opens with 0 page/console errors', e0.length === 0, e0.join(' | '));
    const rows = (config.screen.areas || []).map(String), names = [];
    rows.forEach((r) => r.split(/\s+/).forEach((n) => { if (n && n !== '.' && names.indexOf(n) < 0) names.push(n); }));
    const place = config.screen.place || {};
    await guard('screen', 'every named area exists and every placed block draws in it', async () => {
      const r = await page.$$eval('.bl-screen-area', (xs) => xs.map((x) => ({ n: x.getAttribute('data-area'), bv: !!x.querySelector('.bv'), block: x.getAttribute('data-bl-area') })));
      const bad = [];
      if (r.length !== names.length) bad.push(`${r.length} areas vs ${names.length} named`);
      names.forEach((n) => {
        const a = r.filter((x) => x.n === n)[0], id = place[n];
        if (!a) { bad.push(`area ${n} missing`); return; }
        if (id && LAB.def(id) && !a.bv) bad.push(`area ${n} (${id}) drew nothing`);
      });
      return { ok: bad.length === 0, detail: bad.join(' | ') };
    });
    await guard('screen', 'Today shows the captured screen in an island; the state, skin and mode segments redraw clean', async () => {
      take();
      await page.click('[data-bl-sview][data-v=today]'); await page.waitForTimeout(150);
      const sh = await page.evaluate(() => { const i = document.querySelector('.bl-screen .bl-island'); const b = i && i.shadowRoot && i.shadowRoot.querySelector('.lab-app-body'); return b ? b.children.length : 0; });
      await page.click('[data-bl-sview][data-v=picks]'); await page.waitForTimeout(80);
      const states = await page.$$eval('[data-bl-sstate]', (xs) => xs.map((x) => x.getAttribute('data-v')));
      for (const s of states) { await page.click(`[data-bl-sstate][data-v="${s}"]`); await page.waitForTimeout(60); }
      if (config.skins.length > 1) for (const s of config.skins) { await page.click(`[data-bl-skin][data-v="${s.id}"]`); await page.waitForTimeout(60); }
      if (config.modeIds.length > 1) for (const m of config.modeIds) { await page.click(`[data-bl-mode][data-v="${m}"]`); await page.waitForTimeout(60); }
      const e = take();
      return { ok: sh > 0 && e.length === 0, detail: `island children ${sh}; ${states.length} states` + (e.length ? '; ' + e.join(' | ') : '') };
    });
    /* asked while the page is still screen.html: the next guard follows an area to its block page, which has the picker */
    await guard('screen', 'screen.html: no layout picker in the top bar (it belongs to a block page)', async () => {
      const n = await page.evaluate(() => document.querySelectorAll('.bl-modepick, [data-bl-set=mode]').length);
      return { ok: n === 0, detail: `${n} picker elements` };
    });
    const first = names.map((n) => place[n]).filter((id) => id && LAB.def(id))[0];
    if (first) {
      await guard('screen', `clicking an area opens its block page (${first})`, async () => {
        await Promise.all([page.waitForURL(new RegExp(first + '\\.html'), { timeout: 5000 }), page.click(`[data-bl-area="${first}"]`)]);
        return { ok: true, detail: page.url().split('/').pop() };
      });
    }
    await guard('screen', 'screen.html: 390px has no horizontal scroll', async () => noSideways(browser, fileUrl(labDir, 'screen.html')));
    if (c.shots) { await page.goto(fileUrl(labDir, 'screen.html')); await page.waitForTimeout(300); await page.mouse.move(700, 890); await page.screenshot({ path: path.join(c.outDir, 'screen.png') }); }
  } finally { await ctx.close(); }
}

async function noSideways(browser, url) {
  const phone = await browser.newContext({ viewport: { width: 390, height: 844 } });
  try {
    const Q = await openPage(phone, url);
    const ov = await Q.page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, bw: document.body.scrollWidth }));
    const e = Q.take();
    return { ok: ov.sw <= ov.cw && ov.bw <= ov.cw && e.length === 0, detail: JSON.stringify(ov) + (e.length ? ' ' + e.join(' | ') : '') };
  } finally { await phone.close(); }
}
