/* gabe-lab battery - browser-slide.test.mjs: an option drawn as a slider in a real page (kit 0.7.0), on the demo's list block,
 * whose Zebra tint (0 to 100 by 2: 51 stops, shown while the row dividers are Zebra) carries slide: { unit: "%", live }.
 *   - each tick sits on its thumb stop, and a click a stop off either side of it, in its own row, still lands on it
 *     (51 ticks in one row are 1.3px wide and a click lands on a neighbour)
 *   - the thumb moving (input) shows its value at the row's end and on the stage through live, and picks nothing; the release
 *     (change) picks: the tick lights, the stage draws it, the slider keeps the focus; arrow keys step on across redraws
 *   - a click on a tick picks it; the slider stays where it sat in the rail
 * Each fact is read on the good kit, then on a copy whose vendored kit lost one piece, where it must flip.
 * Run: node tests/gabe-lab/browser-slide.test.mjs  (run.sh runs it under heavy with GABE_LAB_BROWSER=1) */
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { ok, finish, tmp, read, write, copyDir, demoCopy, TOOLS } from './lib.mjs';

console.log('a slider in a real page: ticks on their stops, live while moving, a pick on release, the focus kept');
const { chromium } = await import(pathToFileURL(path.join(TOOLS, '_playwright.mjs')).href);
const { root: base, lab } = demoCopy('slide');
const browser = await chromium.launch();
const SL = '#bl-rail [data-bl-slide="zebra-tint"]';
const SAMPLE = [0, 1, 2, 3, 4, 10, 25, 26, 49, 50];

const facts = async (dir) => {
  const F = { errs: [] };
  const pg = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  pg.on('pageerror', (e) => F.errs.push(String(e.message || e)));
  try {
    await pg.goto(pathToFileURL(path.join(dir, 'list.html')).href + '#view=focus');
    await pg.waitForSelector('#bl-stage > *', { timeout: 10000 }); await pg.waitForTimeout(300);
    await pg.click('#bl-rail [data-bl-rtab="elements"]'); await pg.waitForTimeout(80);
    await pg.click('#bl-rail [data-bl-opt="separators"][data-v="zebra"]'); await pg.waitForTimeout(300);
    F.drawn = await pg.$(SL) !== null;
    if (!F.drawn) return F;
    /* each sampled tick: on its stop, and a click a stop either side of it in its own row lands on it (its own row's ticks are
       3 stops wide; hit testing snaps to whole pixels, so nearer its edge is not asked) */
    F.aim = await pg.evaluate(({ sel, sample }) => {
      const i = document.querySelector(sel), seg = i.closest('.bl-slide').querySelector('.bl-stops'), r = i.getBoundingClientRect(), s = seg.getBoundingClientRect();
      const n = +i.max + 1, sp = (r.width - 16) / (n - 1), stop = (k) => r.left + 8 + k * sp, K = +getComputedStyle(seg).getPropertyValue('--k') || 1;
      return sample.map((k) => {
        const b = seg.querySelectorAll('button')[k], bb = b.getBoundingClientRect(), y = K > 1 ? s.top + (k % K) * 3 + 1.5 : bb.top + bb.height / 2;
        const hit = (x) => { const el = document.elementFromPoint(x, y), t = el && el.closest('button'); return t && t.parentNode === seg ? +t.getAttribute('data-v') : null; };
        return { k, off: Math.abs(bb.left + bb.width / 2 - stop(k)), here: hit(stop(k)), left: hit(stop(k) - sp), right: hit(stop(k) + sp), want: k * 2 };
      });
    }, { sel: SL, sample: SAMPLE });
    /* the thumb moving: input alone */
    F.live = await pg.evaluate((sel) => {
      const i = document.querySelector(sel);
      i.value = '5'; i.dispatchEvent(new Event('input', { bubbles: true }));
      const rows = document.querySelector('#bl-stage .ls-rows');
      return { out: i.closest('.bl-slide').querySelector('.bl-slide-v').textContent, text: i.getAttribute('aria-valuetext'), stage: rows ? rows.style.getPropertyValue('--ls-zebra') : null, picked: LAB._st.V.opts['zebra-tint'] };
    }, SL);
    /* the release: change picks */
    const top0 = await pg.evaluate((sel) => document.querySelector(sel).getBoundingClientRect().top, SL);
    await pg.focus(SL);
    await pg.evaluate((sel) => { document.querySelector(sel).dispatchEvent(new Event('change', { bubbles: true })); }, SL);
    await pg.waitForTimeout(250);
    F.pick = await pg.evaluate(({ sel, top0 }) => {
      const i = document.querySelector(sel), on = i ? i.closest('.bl-slide').querySelector('.bl-stops button.on') : null, rows = document.querySelector('#bl-stage .ls-rows');
      return { picked: LAB._st.V.opts['zebra-tint'], on: on ? on.getAttribute('data-v') : null, stage: rows ? rows.getAttribute('style') : '', focus: document.activeElement === i, moved: i ? Math.abs(i.getBoundingClientRect().top - top0) : null };
    }, { sel: SL, top0 });
    /* arrow keys step on across the redraws */
    for (let k = 0; k < 3; k++) { await pg.keyboard.press('ArrowRight'); await pg.waitForTimeout(200); }
    F.keys = await pg.evaluate((sel) => ({ picked: LAB._st.V.opts['zebra-tint'], focus: document.activeElement === document.querySelector(sel) }), SL);
    /* a click on a tick picks it */
    const box = await pg.evaluate((sel) => { const b = document.querySelector(sel).closest('.bl-slide').querySelector('.bl-stops button[data-v="60"]').getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; }, SL);
    await pg.mouse.click(box.x, box.y); await pg.waitForTimeout(250);
    F.click = await pg.evaluate(() => LAB._st.V.opts['zebra-tint']);
  } finally { await pg.close(); }
  return F;
};
const copy = (name, edits) => {
  const m = tmp('sl-' + name); copyDir(base, m);
  for (const [file, from, to] of edits) {
    const f = path.join(m, 'lab', file), src = read(f);
    if (!src.includes(from)) throw new Error('mutant ' + name + ': the text to break is gone from ' + file + ' - update the case');
    write(f, src.split(from).join(to));
  }
  return path.join(m, 'lab');
};
const aimBad = (A) => (A || []).filter((a) => a.off > 1 || a.here !== a.want || a.left !== a.want || a.right !== a.want);
try {
  const G = await facts(lab);
  ok(G.errs.length === 0 && G.drawn, 'SILENT: no page error; Zebra shows the Zebra tint slider', JSON.stringify({ errs: G.errs, drawn: G.drawn }));
  ok(G.aim && aimBad(G.aim).length === 0, 'each tick sits on its stop and a click a stop off either side lands on it (51 stops, 3 rows)', JSON.stringify(aimBad(G.aim)));
  ok(G.live && G.live.out === '10%' && G.live.text === '10%' && G.live.stage === '10%' && G.live.picked === '100', 'the thumb moving shows 10% at the row\'s end and on the stage, and picks nothing', JSON.stringify(G.live));
  ok(G.pick && G.pick.picked === '10' && G.pick.on === '10' && /--ls-zebra:10%/.test(G.pick.stage), 'the release picks: the tick lights and the stage draws it', JSON.stringify(G.pick));
  ok(G.pick && G.pick.focus && G.pick.moved <= 1, 'the slider keeps the focus and its place in the rail', JSON.stringify(G.pick));
  ok(G.keys && G.keys.picked === '16' && G.keys.focus, 'three arrow keys step on to 16%, the focus kept across each redraw', JSON.stringify(G.keys));
  ok(G.click === '60', 'a click on a tick picks it', String(G.click));

  const M1 = await facts(copy('one-row', [['kit/lab-rail-cards.js', 'K = n > 40 ? 3 : n > SLIDE_MANY ? 2 : 1', 'K = 1']]));
  ok(aimBad(M1.aim).length > 0, 'FIRES: 51 ticks in one row lose a click a stop off', JSON.stringify((M1.aim || []).slice(0, 2)));
  const M2 = await facts(copy('no-width', [['kit/lab-rail.css', 'width: calc((100% - 2 * var(--r)) * var(--n) / (var(--n) - 1));', '']]));
  ok(aimBad(M2.aim).some((a) => a.off > 1), 'FIRES: ticks not spread to the thumb\'s stops sit off them', JSON.stringify(aimBad(M2.aim).slice(0, 2)));
  const M3 = await facts(copy('no-live', [['kit/lab-stage.js', 'sl.o.slide.live(', 'void(']]));
  ok(M3.live && M3.live.stage !== '10%', 'FIRES: a thumb that does not call live leaves the stage as it was', JSON.stringify(M3.live));
  const M4 = await facts(copy('no-focus', [['kit/lab-rail.js', '"data-bl-side", "data-bl-slide"];', '"data-bl-side"];']]));
  ok(M4.pick && !M4.pick.focus, 'FIRES: a slider left out of the focus keys loses the focus on the release', JSON.stringify(M4.pick));
  const M5 = await facts(copy('no-pick', [['kit/lab-stage.js', 'if (tk) tk.click();', '']]));
  ok(M5.pick && M5.pick.picked !== '10', 'FIRES: a release that does not click its tick picks nothing', JSON.stringify(M5.pick));
} finally { await browser.close(); }
finish();
