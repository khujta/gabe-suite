/* gabe-lab battery - browser-rail.test.mjs: what the tabbed rail does that only a real page shows (kit 0.3.0 review fixes).
 *   - the hover roll: on a short screen a lit control below the rail's fold is scrolled into view once the pointer rests
 *     (the rail is position:fixed, so it has no offsetParent: a guard on offsetParent silently kills the roll and the head fit)
 *   - the head fit: a head bar that wraps keeps the pinned tab bar below it (--bl-head-h follows the bar)
 *   - Focus keeps the light across a gap; the Look pill hands the keyboard's focus to the part's look
 *   - the top bar's view and layout buttons say which one is pressed; at 901px the picker is not cut off
 * Each fact is read on the good kit, then on a copy whose vendored kit lost one piece, where it must flip.
 * Run: node tests/gabe-lab/browser-rail.test.mjs  (run.sh runs it under heavy with GABE_LAB_BROWSER=1) */
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { ok, finish, tmp, read, write, copyDir, demoCopy, TOOLS } from './lib.mjs';

console.log('the rail in a real page: hover roll, head fit, focus, pressed buttons, the picker at 901px');
const { chromium } = await import(pathToFileURL(path.join(TOOLS, '_playwright.mjs')).href);
const { root: base, lab } = demoCopy('rail-fixes');
const browser = await chromium.launch();

const facts = async (dir) => {
  const F = {}, errs = [];
  const pg = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  pg.on('pageerror', (e) => errs.push(String(e.message || e)));
  const go = async (page, hash = '') => { await pg.goto('about:blank'); await pg.goto(pathToFileURL(path.join(dir, page)).href + hash); await pg.waitForSelector('#bl-stage > *', { timeout: 10000 }); await pg.waitForTimeout(300); };
  const tab = async (id) => { await pg.click('#bl-rail [data-bl-rtab="' + id + '"]', { timeout: 5000 }); await pg.waitForTimeout(80); };
  const pt = (f) => pg.evaluate((id) => { const e = document.querySelector('#bl-stage [data-bl-f="' + id + '"]'); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, f);
  const lit = () => pg.evaluate(() => document.querySelectorAll('#bl-rail .bl-dep-here').length);
  try {
    /* the Look pill: Enter on it moves the keyboard's focus to the part's look, the pill itself being gone */
    await go('list.html', '#view=focus');
    await pg.evaluate(() => LAB.set('density', 1)); await pg.waitForTimeout(100);
    await tab('look');
    if (await pg.$('#bl-rail .bl-part-hid .bl-hid[data-bl-act=field-show]')) {
      await pg.focus('#bl-rail .bl-part-hid .bl-hid[data-bl-act=field-show]');
      await pg.keyboard.press('Enter'); await pg.waitForTimeout(120);
      F.pillFocus = await pg.evaluate(() => { const a = document.activeElement; return a && a.getAttribute ? { part: a.getAttribute('data-bl-part'), inPart: !!a.closest('[data-bl-prow]') } : null; });
    }
    /* the top bar's view group and layout picker */
    F.pressed = await pg.evaluate(() => { const bs = Array.prototype.slice.call(document.querySelectorAll('#bl-top [data-bl-set=view], #bl-top [data-bl-set=mode]')); return { n: bs.length, unset: bs.filter((b) => b.getAttribute('aria-pressed') === null).length, on: bs.filter((b) => b.classList.contains('on') && b.getAttribute('aria-pressed') === 'true').length }; });

    /* a short screen: the roll, the gap, the wrapped head */
    await pg.setViewportSize({ width: 1440, height: 460 });
    await go('topbar.html', '#view=focus'); await tab('fields');
    const filt = await pt('filter');
    if (filt) {
      await pg.mouse.move(filt.x - 4, filt.y - 4); await pg.mouse.move(filt.x, filt.y, { steps: 3 }); await pg.waitForTimeout(1000);
      F.roll = await pg.evaluate(() => { const r = document.getElementById('bl-rail'), rb = r.getBoundingClientRect(), bar = r.querySelector('.bl-rtabs').getBoundingClientRect(), l = document.querySelector('#bl-rail .bl-dep-here'), b = l && l.getBoundingClientRect(); return { st: r.scrollTop, seen: !!b && b.top >= bar.bottom - 1 && b.bottom <= rb.bottom + 1 }; });
      const brand = await pt('brand-mark');
      await pg.mouse.move(brand.x, brand.y, { steps: 3 }); await pg.waitForTimeout(250);
      const before = await lit();
      await pg.mouse.move(700, 440, { steps: 6 }); await pg.waitForTimeout(250);
      F.gap = { before, after: await lit() };
    }
    await pg.evaluate(() => { document.querySelector('#bl-rail .bl-head-bar h2').textContent = 'A topbar title long enough to wrap onto several lines of the head bar'; LAB._.rail.fit(); document.getElementById('bl-rail').scrollTop = 5000; });
    await pg.waitForTimeout(100);
    F.headfit = await pg.evaluate(() => { const hb = document.querySelector('#bl-rail .bl-head-bar').getBoundingClientRect(), tb = document.querySelector('#bl-rail .bl-rtabs').getBoundingClientRect(); return { headH: Math.round(hb.height), overlap: Math.round(hb.bottom - tb.top) }; });

    /* the picker (its chips included) is inside the bar just above the drawer breakpoint */
    await pg.setViewportSize({ width: 901, height: 700 });
    await go('topbar.html');
    F.edge = await pg.evaluate(() => { const mp = document.querySelector('#bl-top .bl-modepick'), bar = document.getElementById('bl-top').getBoundingClientRect(); return mp && mp.offsetParent !== null ? { right: Math.round(mp.getBoundingClientRect().right), bar: Math.round(bar.right) } : null; });
  } finally { F.errs = errs; await pg.close(); }
  return F;
};
const mutant = (name, file, from, to) => {
  const m = tmp('rf-' + name); copyDir(base, m);
  const f = path.join(m, 'lab', 'kit', file), src = read(f);
  if (!src.includes(from)) throw new Error('mutant ' + name + ': the text to break is gone from ' + file + ' - update the case');
  write(f, src.split(from).join(to));
  return path.join(m, 'lab');
};
try {
  const G = await facts(lab);
  ok(G.errs.length === 0, 'SILENT: no page error across the whole run', G.errs.join(' | '));
  ok(G.pillFocus && G.pillFocus.part && G.pillFocus.inPart, 'the keyboard\'s focus lands on the part\'s look after the Look pill shows the field (not on the page)', JSON.stringify(G.pillFocus));
  ok(G.pressed.n >= 4 && G.pressed.unset === 0 && G.pressed.on === 2, 'the top bar\'s view and layout buttons all carry aria-pressed, one pressed in each group', JSON.stringify(G.pressed));
  ok(G.roll && G.roll.st > 0 && G.roll.seen, 'on a short screen a lit control below the fold is rolled into view once the pointer rests (the rail is fixed: no offsetParent)', JSON.stringify(G.roll));
  ok(G.gap && G.gap.before > 0 && G.gap.after === G.gap.before, 'in Focus the light stays across a gap (nothing under the pointer), so the pointer can cross to the rail', JSON.stringify(G.gap));
  ok(G.headfit.headH > 45 && G.headfit.overlap <= 1, 'a head bar that wraps pushes the pinned tab bar down with it (--bl-head-h follows the bar)', JSON.stringify(G.headfit));
  ok(G.edge && G.edge.right <= G.edge.bar, 'at 901px the picker is inside the bar, none of it cut off', JSON.stringify(G.edge));

  let M = await facts(mutant('nopillfocus', 'lab-stage.js', 'if (np) np.focus({ preventScroll: true });', ''));
  ok(!M.pillFocus || !M.pillFocus.part, 'FIRES: a pill that drops the keyboard\'s focus is caught', JSON.stringify(M.pillFocus));
  M = await facts(mutant('noroll', 'lab-rail.js', 'if (!r || !r.getClientRects().length) return;', 'if (!r || r.offsetParent === null) return;'));
  ok(M.roll && M.roll.st === 0, 'FIRES: a roll guarded by offsetParent never runs on the fixed rail', JSON.stringify(M.roll));
  M = await facts(mutant('nofit', 'lab-rail.js', 'if (hb && r.getClientRects().length) r.style', 'if (hb && r.offsetParent !== null) r.style'));
  ok(M.headfit.overlap > 1, 'FIRES: a head-bar height never measured leaves the tab bar under a wrapped head', JSON.stringify(M.headfit));
  M = await facts(mutant('nogap', 'lab-rail.js', 'if (!cell && !here && V.view === "focus") return;', ''));
  ok(M.gap && M.gap.after === 0, 'FIRES: a gap that clears the light in Focus is caught', JSON.stringify(M.gap));
  M = await facts(mutant('edge', 'lab-rail.css', '@media (max-width: 1000px) { .bl-modepick .bl-others { display: none; } }', ''));
  ok(M.edge && M.edge.right > M.edge.bar, 'FIRES: without the narrow rule the picker is cut off at 901px', JSON.stringify(M.edge));
  M = await facts(mutant('nopress', 'lab-stage.js', '"aria-pressed": V.view === "matrix" ? "true" : "false", ', ''));
  ok(M.pressed.unset > 0, 'FIRES: a view button with no aria-pressed is caught', JSON.stringify(M.pressed));
} finally { await browser.close(); }
finish();
