/* gabe-lab battery - browser-latest.test.mjs: the latest round's marks in a real page (kit 0.5.0; per block since 0.7.0), on the
 * demo. list.js tags three choices with round 2026-10-23 (the None row divider, the Dot look of Priority, the Assignee field);
 * card.js tags two with an older round, 2026-10-20 (the Tiles look, the Above actions placement); topbar.js tags none.
 *   - list: the head chip counts 3 and stays in the pinned head bar; the Elements, Look and Fields tabs carry a dot, the others
 *     none; the marks are lime in the dark chrome and olive in the light one; the stage holds no mark
 *   - a click on the chip steps: the first mark's tab opens, the mark is in view and flashes; three clicks come back round
 *   - card: its own round, 2026-10-20, though the list's is newer: the chip counts its 2, on the Shape and Look tabs
 *   - topbar: no tags, no chip and no mark
 * Each fact is read on the good kit, then on a copy whose vendored kit lost one piece, where it must flip.
 * Run: node tests/gabe-lab/browser-latest.test.mjs  (run.sh runs it under heavy with GABE_LAB_BROWSER=1) */
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { ok, finish, tmp, read, write, copyDir, demoCopy, TOOLS } from './lib.mjs';

console.log('each block\'s latest round in a real page: the chip, the tab dots, the step, nothing on the stage');
const { chromium } = await import(pathToFileURL(path.join(TOOLS, '_playwright.mjs')).href);
const { root: base, lab } = demoCopy('latest');
const browser = await chromium.launch();

/* the demo's chrome is theme "auto": the page follows the scheme it is opened in */
const facts = async (dir, scheme = 'dark', page = 'list.html') => {
  const F = { errs: [] };
  const pg = await browser.newPage({ viewport: { width: 1440, height: 900 }, colorScheme: scheme });
  pg.on('pageerror', (e) => F.errs.push(String(e.message || e)));
  try {
    await pg.goto(pathToFileURL(path.join(dir, page)).href + '#view=focus');
    await pg.waitForSelector('#bl-stage > *', { timeout: 10000 }); await pg.waitForTimeout(300);
    await pg.click('#bl-rail [data-bl-rtab="shape"]'); await pg.waitForTimeout(80);
    F.at = await pg.evaluate(() => {
      const r = document.getElementById('bl-rail'), go = r.querySelector('[data-bl-latest]');
      const n = go && go.querySelector('.bl-latest-n');
      return {
        chip: !!go, n: n ? n.textContent : null, inBar: !!(go && go.closest('.bl-head-bar')), disabled: !!(go && go.disabled),
        tabs: Array.prototype.slice.call(r.querySelectorAll('[data-bl-rtab].bl-has-latest')).map((t) => t.getAttribute('data-bl-rtab')).sort().join(),
        marks: r.querySelectorAll('.bl-latest, .bl-latest-v').length,
        stage: document.querySelectorAll('#bl-stage .bl-latest, #bl-stage .bl-latest-v, #bl-stage .bl-has-latest').length,
        lime: go ? getComputedStyle(go).color : '', card: go ? go.getAttribute('data-tip-b') : '', title: go ? go.getAttribute('data-tip') : ''
      };
    });
    /* step: each click opens the mark's tab, brings it into view and flashes it */
    F.steps = [];
    for (let i = 0; i < 4 && F.at.chip; i++) {
      await pg.click('#bl-rail [data-bl-latest]'); await pg.waitForTimeout(700);
      F.steps.push(await pg.evaluate(() => {
        const r = document.getElementById('bl-rail'), el = r.querySelector('.bl-latest-flash');
        if (!el) return null;
        const p = el.closest('[data-bl-rpane]'), b = el.getBoundingClientRect(), rb = r.getBoundingClientRect(), bar = r.querySelector('.bl-rtabs').getBoundingClientRect();
        const go = r.querySelector('[data-bl-latest]').getBoundingClientRect();
        return { pane: p ? p.getAttribute('data-bl-rpane') : 'header', open: !p || !p.hidden, seen: b.top >= bar.bottom - 1 && b.bottom <= rb.bottom + 1, chipSeen: go.top >= rb.top - 1 && go.bottom <= rb.bottom };
      }));
    }
  } finally { await pg.close(); }
  return F;
};
const copy = (name, edits) => {
  const m = tmp('lt-' + name); copyDir(base, m);
  for (const [file, from, to] of edits) {
    const f = path.join(m, 'lab', file), src = read(f);
    if (!src.includes(from)) throw new Error('mutant ' + name + ': the text to break is gone from ' + file + ' - update the case');
    write(f, src.split(from).join(to));
  }
  return path.join(m, 'lab');
};
try {
  const G = await facts(lab), A = G.at;
  ok(G.errs.length === 0, 'SILENT: no page error', G.errs.join(' | '));
  ok(A.chip && A.n === '3' && A.inBar && !A.disabled, 'the head bar\'s chip counts the 3 marks this layout draws', JSON.stringify(A));
  ok(A.tabs === 'elements,fields,look', 'the Elements, Look and Fields tabs carry a dot, Shape none', A.tabs);
  ok(A.marks === 3 && A.stage === 0, 'three marks in the rail, none on the stage', JSON.stringify({ marks: A.marks, stage: A.stage }));
  ok(A.lime === 'rgb(190, 242, 100)', 'the chip is lime in the dark chrome', A.lime);
  const L = await facts(lab, 'light');
  ok(L.at.lime === 'rgb(77, 124, 15)' && L.at.n === '3', 'and olive in the light chrome', JSON.stringify({ lime: L.at.lime, n: L.at.n }));
  ok(/Row dividers › None/.test(A.card) && /Priority › Dot/.test(A.card) && /Assignee/.test(A.card), 'the chip\'s card names the three', A.card);
  const S = G.steps.filter(Boolean);
  ok(S.length === 4 && S.every((s) => s.open && s.seen && s.chipSeen), 'each click opens the mark\'s tab, brings it into view and flashes it, the chip still in reach', JSON.stringify(G.steps));
  ok(S.length === 4 && new Set(S.slice(0, 3).map((s) => s.pane)).size === 3 && S[3].pane === S[0].pane, 'three clicks visit the three tabs, the fourth comes back round', S.map((s) => s.pane).join());

  const C = await facts(lab, 'dark', 'card.html');
  ok(C.errs.length === 0 && C.at.chip && C.at.n === '2' && C.at.title === 'Latest round · 2026-10-20', 'SILENT: the card keeps its own round, 2026-10-20, though the list\'s is newer: its chip counts 2', JSON.stringify({ errs: C.errs, at: C.at }));
  ok(C.at.tabs === 'look,shape' && /Tiles/.test(C.at.card) && /Above/.test(C.at.card), 'its Shape and Look tabs carry the dots, its card names Tiles and Above', JSON.stringify(C.at));
  const N = await facts(lab, 'dark', 'topbar.html');
  ok(N.errs.length === 0 && !N.at.chip && N.at.marks === 0 && N.at.tabs === '', 'SILENT: a block with no tags draws no chip and no mark', JSON.stringify(N.at));
  const NC = await facts(copy('one-round', [['card.js', 'since: "2026-10-20"', 'since: "2026-10-23"']]), 'dark', 'card.html');
  ok(NC.at.n !== '2' || NC.at.title !== 'Latest round · 2026-10-20', 'FIRES: a card whose Tiles look moved to a newer round marks that round alone', JSON.stringify(NC.at));
  const M1 = await facts(copy('no-marks', [['kit/lab-stage.js', '    R.latestMarks(r, def);\n', '']]));
  ok(M1.at.tabs === '', 'FIRES: a redraw that skips latestMarks leaves the tabs without their dot', M1.at.tabs);
  const M2 = await facts(copy('no-tab', [['kit/lab-rail.js', 'if (p && p.hidden) railTab(', 'if (false) railTab(']]));
  ok(!M2.steps.filter(Boolean).every((s) => s.open), 'FIRES: a step that leaves the mark\'s tab closed is caught', JSON.stringify(M2.steps));
  const M3 = await facts(copy('no-css', [['kit/lab.css', '--bl-latest: #bef264;', '--bl-latest: #4a9eff;']]));
  ok(M3.at.lime !== 'rgb(190, 242, 100)', 'FIRES: a dark theme whose latest colour is the pick blue is caught', M3.at.lime);
} finally { await browser.close(); }
finish();
