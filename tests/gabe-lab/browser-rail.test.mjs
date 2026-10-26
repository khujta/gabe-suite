/* gabe-lab battery - browser-rail.test.mjs: what the tabbed rail does that only a real page shows (kit 0.3.0 review fixes).
 *   - the hover roll: on a short screen a lit control below the rail's fold is scrolled into view once the pointer rests
 *     (the rail is position:fixed, so it has no offsetParent: a guard on offsetParent silently kills the roll and the head fit)
 *   - the head fit: a head bar that wraps keeps the pinned tab bar below it (--bl-head-h follows the bar)
 *   - Focus keeps the light across a gap; the Look pill hands the keyboard's focus to the part's look
 *   - the top bar's view and layout buttons say which one is pressed; at 901px the picker is not cut off
 *   - the rail stays put across a pick (0.3.2, from element-lab): a hook that reshapes the rail above a deep control, the
 *     control clicked with the real mouse at about 80% of the rail's height, keeps it within 2px on the screen; a hook a
 *     microtask late is caught up with; a redraw no rail control started, or a scroll since the press, keeps the scroll
 * Each fact is read on the good kit, then on a copy whose vendored kit lost one piece, where it must flip.
 * Run: node tests/gabe-lab/browser-rail.test.mjs  (run.sh runs it under heavy with GABE_LAB_BROWSER=1) */
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { ok, finish, tmp, read, write, copyDir, demoCopy, TOOLS } from './lib.mjs';

console.log('the rail in a real page: hover roll, head fit, focus, pressed buttons, the picker at 901px');
const { chromium } = await import(pathToFileURL(path.join(TOOLS, '_playwright.mjs')).href);
const { root: base, lab } = demoCopy('rail-fixes');
/* a lab with a longer name: since 0.6.0 the stamp is the Use case panel's, so the demo's bar has room to spare at 901px and
   only a fuller one needs the narrow rule */
const conf = path.join(lab, 'lab.config.js');
if (!read(conf).includes('brand: "Tidy block lab",')) throw new Error('the demo\'s brand is gone from lab.config.js - update the case');
write(conf, read(conf).replace('brand: "Tidy block lab",', 'brand: "Tidy block lab · spring round",'));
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
    /* the avatar: its Fields row is below the fold at 460px (the lit row read is the one on screen, not the Look tab's) */
    const deep = await pt('avatar');
    if (deep) {
      await pg.mouse.move(deep.x - 4, deep.y - 4); await pg.mouse.move(deep.x, deep.y, { steps: 3 }); await pg.waitForTimeout(1000);
      F.roll = await pg.evaluate(() => { const r = document.getElementById('bl-rail'), rb = r.getBoundingClientRect(), bar = r.querySelector('.bl-rtabs').getBoundingClientRect(), l = Array.prototype.slice.call(document.querySelectorAll('#bl-rail .bl-dep-here')).filter((x) => x.getClientRects().length)[0], b = l && l.getBoundingClientRect(); return { st: r.scrollTop, seen: !!b && b.top >= bar.bottom - 1 && b.bottom <= rb.bottom + 1 }; });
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
/* the rail keep. A fixture hook on card.html's Fields pane: "shrink" hides the first three field rows (the same every draw),
   "flip" puts a spacer before them whose height changes every draw (the pick itself moves what is above), "later" is flip a
   microtask late. dy: how far the deep control moved on the screen across one real click */
const keepFacts = async (dir) => {
  const F = {}, errs = [];
  const pg = await browser.newPage({ viewport: { width: 1440, height: 560 } });
  pg.on('pageerror', (e) => errs.push(String(e.message || e)));
  try {
    await pg.goto(pathToFileURL(path.join(dir, 'card.html')).href);
    await pg.waitForSelector('#bl-stage > *', { timeout: 10000 });
    await pg.click('#bl-rail [data-bl-rtab="fields"]'); await pg.waitForTimeout(80);
    await pg.evaluate(() => {
      LAB.after.push(function () {
        var m = window.RK_MODE, r = document.getElementById('bl-rail');
        if (!m || !r) return;
        var rows = Array.prototype.slice.call(r.querySelectorAll('.bl-field[data-bl-row]'));
        if (m === 'shrink') { rows.slice(0, 3).forEach(function (x) { x.style.display = 'none'; }); return; }
        var put = function () { var sp = document.createElement('div'); window.RK_N = (window.RK_N || 0) + 1; sp.style.height = (window.RK_N % 2 ? 160 : 8) + 'px'; rows[0].parentNode.insertBefore(sp, rows[0]); };
        if (m === 'later') Promise.resolve().then(put); else put();
      });
    });
    /* the deepest field row's buttons (not the "+ more" row, which has no show); the control clicked is show or hide, whichever is not on */
    const deep = await pg.evaluate(() => { const rs = document.querySelectorAll('#bl-rail .bl-fgroup:not(.bl-fg-more) .bl-field[data-bl-row]'); return rs[rs.length - 1].getAttribute('data-bl-row'); });
    const ctl = (v) => '#bl-rail [data-bl-field="' + deep + '"][data-v="' + v + '"]';
    const yOf = (sel) => pg.evaluate((q) => { const e = document.querySelector(q); return e ? e.getBoundingClientRect().top : null; }, sel);
    const setMode = async (m) => { await pg.evaluate((x) => { window.RK_MODE = x; window.RK_N = 0; LAB.render(); }, m); await pg.waitForTimeout(60); };
    const toDeep = () => pg.evaluate((q) => { const r = document.getElementById('bl-rail'), e = document.querySelector(q); r.scrollTop += e.getBoundingClientRect().top - r.getBoundingClientRect().top - 0.8 * r.clientHeight; }, ctl('auto'));
    const click = async () => {
      const v = await pg.evaluate((q) => document.querySelector(q).classList.contains('on') ? 'show' : 'hide', ctl('hide'));
      const y0 = await yOf(ctl(v)), b = await pg.evaluate((q) => { const r = document.querySelector(q).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, ctl(v));
      await pg.mouse.click(b.x, b.y); await pg.waitForTimeout(150);
      const y1 = await yOf(ctl(v));
      return y1 == null || y0 == null ? 999 : Math.round(Math.abs(y1 - y0));
    };
    F.anchorOff = await pg.evaluate(() => getComputedStyle(document.getElementById('bl-rail')).overflowAnchor === 'none');
    for (const m of ['shrink', 'flip', 'later']) {
      await setMode(m); await toDeep(); await pg.waitForTimeout(80);
      F[m] = Math.max(await click(), await click());
    }
    /* a redraw no rail control started keeps the number */
    await setMode('shrink'); await toDeep(); await pg.waitForTimeout(80);
    F.quiet = await pg.evaluate(() => { const r = document.getElementById('bl-rail'), a = r.scrollTop; LAB.render(); return Math.abs(r.scrollTop - a); });
    /* a scroll of the rail between the press and the pick stands (the hold is let go) */
    await setMode('flip'); await toDeep(); await pg.waitForTimeout(80);
    const mv = await pg.evaluate((q) => document.querySelector(q).classList.contains('on') ? 'show' : 'hide', ctl('hide'));
    await pg.evaluate((q) => { const e = document.querySelector(q); e.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, composed: true })); document.getElementById('bl-rail').scrollTop -= 40; }, ctl(mv));
    await pg.waitForTimeout(100);
    F.manual = await pg.evaluate((q) => { const r = document.getElementById('bl-rail'), a = r.scrollTop; document.querySelector(q).click(); return Math.abs(r.scrollTop - a); }, ctl(mv));
    /* Escape in Focus: a block that takes it (preventDefault on the stage) keeps Focus; else it goes back to the matrix */
    const esc = async (take) => {
      await pg.evaluate((t) => { window.RK_MODE = null; LAB.set('view', 'focus'); const st = document.getElementById('bl-stage'); st.onkeydown = t ? (e) => { if (e.key === 'Escape') e.preventDefault(); } : null; st.tabIndex = -1; st.focus(); }, take);
      await pg.keyboard.press('Escape'); await pg.waitForTimeout(80);
      return pg.evaluate(() => LAB._st.V.view);
    };
    F.esc = { taken: await esc(true), free: await esc(false) };
  } finally { F.errs = errs; await pg.close(); }
  return F;
};
const mutant = (name, file, from, to, more = []) => {
  const m = tmp('rf-' + name); copyDir(base, m);
  const f = path.join(m, 'lab', 'kit', file), src = read(f);
  if (!src.includes(from)) throw new Error('mutant ' + name + ': the text to break is gone from ' + file + ' - update the case');
  write(f, src.split(from).join(to));
  for (const [f2, a, b] of more) {
    const p2 = path.join(m, 'lab', 'kit', f2), s2 = read(p2);
    if (!s2.includes(a)) throw new Error('mutant ' + name + ': the text to break is gone from ' + f2 + ' - update the case');
    write(p2, s2.split(a).join(b));
  }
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
  const K = await keepFacts(lab);
  ok(K.errs.length === 0, 'SILENT: no page error while the rail keeps its place', K.errs.join(' | '));
  ok(K.anchorOff, 'the rail turns the browser\'s scroll anchoring off (headless Chromium does not anchor in this fixture, so it is read as computed)', JSON.stringify(K));
  ok(K.shrink <= 2, 'SILENT: a hook that shortens the rail above a deep control leaves the clicked control where it was (within 2px)', JSON.stringify(K));
  ok(K.flip <= 2, 'SILENT: a pick that moves what sits above the control leaves the control where it was (the used control is pinned)', JSON.stringify(K));
  ok(K.later <= 2, 'SILENT: a hook that reshapes the rail a microtask late is caught up with', JSON.stringify(K));
  ok(K.quiet <= 1, 'SILENT: a redraw no rail control started keeps the rail\'s scroll', JSON.stringify(K));
  ok(K.manual <= 1, 'SILENT: a scroll of the rail between the press and the pick stands', JSON.stringify(K));
  ok(K.esc.taken === 'focus' && K.esc.free === 'matrix', 'Escape leaves Focus, unless a block on the stage took it (preventDefault)', JSON.stringify(K.esc));
  let KM = await keepFacts(mutant('oldkeep', 'lab-stage.js', '    R.railKeep(r, keep);\n', '', [['lab.css', '  overflow-anchor: none;\n', '']]));
  ok(KM.flip > 2 && KM.later > 2 && !KM.anchorOff, 'FIRES: the 0.3.1 rail (the scroll put back before the hooks, anchoring on) moves the clicked control', JSON.stringify(KM));
  KM = await keepFacts(mutant('nohold', 'lab-rail.js', 'if (!hd || !place(r, hd)) r.scrollTop = keep;', 'r.scrollTop = keep; hd = null;'));
  ok(KM.flip > 2, 'FIRES: a rail that only puts the number back loses the control when the pick moves what is above it', JSON.stringify(KM));
  KM = await keepFacts(mutant('nomicro', 'lab-rail.js', 'if (hd && typeof Promise !== "undefined") Promise.resolve().then(function () { if (r.scrollTop === mine) place(r, hd); });', ''));
  ok(KM.later > 2, 'FIRES: without the microtask catch-up a late hook moves the control', JSON.stringify(KM));
  KM = await keepFacts(mutant('nolet', 'lab-rail.js', 'if (r) r.addEventListener("scroll", function () { HOLD = null; }, { passive: true });', ''));
  ok(KM.manual > 1, 'FIRES: a hold that outlives a scroll of the rail undoes the scroll', JSON.stringify(KM));
  KM = await keepFacts(mutant('noesc', 'lab-stage.js', '!typing && !e.defaultPrevented) set("view", "matrix")', '!typing) set("view", "matrix")'));
  ok(KM.esc.taken === 'matrix', 'FIRES: an Escape a block took still leaves Focus', JSON.stringify(KM.esc));
  M = await facts(mutant('nopress', 'lab-stage.js', '"aria-pressed": V.view === "matrix" ? "true" : "false", ', ''));
  ok(M.pressed.unset > 0, 'FIRES: a view button with no aria-pressed is caught', JSON.stringify(M.pressed));
} finally { await browser.close(); }
finish();
