/* gabe-lab battery - browser-side.test.mjs: the three areas of a block page in a real page (kit 0.6.0, kit/lab-side.js),
 * read by check-side.mjs - the guards check.mjs runs per block - on the demo's three blocks:
 *   - topbar (a noLine option, Filter popover, in the panel), list (no screens: Go to skipped), card (two screens; Actions
 *     placement is tab "shape" and listed dimmed on the Reply screen, where the block leaves it out)
 *   - every guard passes on the good kit, with no page error; also on a lab that folds the panel under 1600px
 *     (useCaseFoldUnder), whose fresh page at 1440px opens it folded and, opened there, keeps it open
 * Then each guard must fail by name on a copy whose vendored kit lost one piece: the panel never drawn, a noLine option back
 * in the rail, the stamp back in the top bar, option.tab ignored, Go to that leaves the screen, a dimmed row drawn at full
 * strength, a stage that keeps its width when the panel folds, a fold a new page forgets, a folded icon that opens the panel
 * unlit, a panel fixed over the stage at 390px, a folded column that drops the states of a block with no screens; on the folding lab, a width the kit never reads, an open a new page forgets.
 * Run: node tests/gabe-lab/browser-side.test.mjs  (run.sh runs it under heavy with GABE_LAB_BROWSER=1) */
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { ok, finish, tmp, read, write, copyDir, demoCopy, TOOLS } from './lib.mjs';

console.log('the three areas in a real page: the Use case panel, the top bar, the rail\'s tab bands, Go to, folded and open');
const imp = (f) => import(pathToFileURL(path.join(TOOLS, f)).href);
const { chromium } = await imp('_playwright.mjs');
const { loadLab } = await imp('lines.mjs');
const { makeRecorder, openPage, fileUrl } = await imp('check-lib.mjs');
const { checkSide } = await imp('check-side.mjs');
const { root: base, lab } = demoCopy('side');
/* the folding lab: the demo with useCaseFoldUnder: 1600 */
const foldBase = tmp('side-fold'); copyDir(base, foldBase);
{
  const f = path.join(foldBase, 'lab', 'lab.config.js'), src = read(f);
  if (!/window\.LAB_CONFIG\s*=\s*\{/.test(src)) throw new Error('lab.config.js has no window.LAB_CONFIG = { - update the case');
  write(f, src.replace(/window\.LAB_CONFIG\s*=\s*\{/, 'window.LAB_CONFIG = {\n  useCaseFoldUnder: 1600,'));
}
const foldLab = path.join(foldBase, 'lab');
const browser = await chromium.launch();

/* check-side's guards on one block of a lab: { name: { ok, detail } }, plus the page's errors */
const guards = async (labDir, block) => {
  const loaded = loadLab(labDir, { snapshot: true }), def = loaded.LAB && loaded.LAB.def(block);
  if (!def) throw new Error(`${block} did not load from ${labDir}: ${loaded.errors.join('; ')}`);
  const { rows, rec, guard } = makeRecorder();
  const skip = (name, why) => rec(block, name, true, 'skipped: ' + why);
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  let errs = [];
  try {
    const P = await openPage(ctx, fileUrl(labDir, block + '.html'));
    await P.page.emulateMedia({ reducedMotion: 'reduce' });
    await checkSide({ browser, ctx, page: P.page, guard, skip, B: block, id: block, def, labDir });
    errs = P.take();
  } finally { await ctx.close(); }
  const out = { errs };
  for (const r of rows) out[r.name] = r;
  return out;
};
const failed = (G, re) => Object.keys(G).filter((k) => k !== 'errs' && re.test(k) && !G[k].ok);
const copy = (name, file, from, to, from0 = base) => {
  const m = tmp('sd-' + name); copyDir(from0, m);
  const f = path.join(m, 'lab', file), src = read(f);
  if (!src.includes(from)) throw new Error('mutant ' + name + ': the text to break is gone from ' + file + ' - update the case');
  write(f, src.split(from).join(to));
  return path.join(m, 'lab');
};

try {
  /* ---------- the good kit ---------- */
  const want = { topbar: 6, list: 6, card: 6 };
  for (const b of Object.keys(want)) {
    const G = await guards(lab, b), names = Object.keys(G).filter((k) => k !== 'errs'), bad = names.filter((k) => !G[k].ok);
    ok(names.length === want[b] && bad.length === 0 && G.errs.length === 0, `${b}: check-side's ${want[b]} guards pass on the good kit, no page error`,
      JSON.stringify({ n: names.length, bad: bad.map((k) => k + ': ' + G[k].detail), errs: G.errs }));
    if (b === 'card') ok(names.some((k) => /^Go to: actions-at, drawn on card, is listed dimmed on reply/.test(k) && !/skipped/.test(G[k].detail)), 'card: Go to is tried on Actions placement, dimmed on the Reply screen', names.join(' | '));
    if (b === 'list') ok(names.some((k) => /^Go to/.test(k) && /skipped: no screens/.test(G[k].detail)), 'list: Go to is skipped, naming why (no screens)');
    if (b === 'topbar') ok(/popover/.test(G[names[0]].detail), 'topbar: the panel holds Filter popover (noLine)', G[names[0]].detail);
  }
  for (const b of ['list', 'card']) {
    const G = await guards(foldLab, b), names = Object.keys(G).filter((k) => k !== 'errs'), bad = names.filter((k) => !G[k].ok), fold = names.find((k) => /^fold:/.test(k));
    ok(names.length === 6 && bad.length === 0 && G.errs.length === 0 && /folded as it opens under 1600px/.test(G[fold].detail),
      `${b} on a lab that folds the panel under 1600px: the 6 guards pass, the page opened it folded at 1440px`, JSON.stringify({ bad: bad.map((k) => k + ': ' + G[k].detail), fold: fold && G[fold].detail, errs: G.errs }));
  }

  /* ---------- each guard fails by name on a copy that lost one piece ---------- */
  const MUT = [
    ['panel-gone', 'topbar', 'kit/lab-stage.js', 'R.drawSide(def, V);', '', /^Use case panel/, 'the panel never drawn'],
    ['noline-in-rail', 'topbar', 'kit/lab-rail-cards.js', '!o.noLine === !shown && ', '', /^Use case panel/, 'a noLine option back in the rail'],
    ['stamp-in-bar', 'list', 'kit/lab-stage.js', 'onBlock ? null : h("span.bl-cap"', 'h("span.bl-cap"', /^top bar/, 'the stamp back in the top bar'],
    ['tab-ignored', 'card', 'kit/lab-rail-cards.js', '(o.tab || "look") === tab', '"look" === tab', /^rail: each option/, 'option.tab ignored (Actions placement in Look)'],
    ['go-stays', 'card', 'kit/lab-stage.js', 'if (go) { R.tipHide(); set("screen", go.getAttribute("data-bl-go"));', 'if (go) { R.tipHide();', /^Go to:/, 'a Go to that leaves the screen as it was'],
    ['away-bright', 'card', 'kit/lab-side.css', '.bl-opt-away > .bl-seg { opacity: 0.5; }', '', /^Go to:/, 'a dimmed row drawn at full strength'],
    ['stage-keeps', 'list', 'kit/lab.css', 'right: var(--bl-side, 0px); bottom: 0; overflow: auto;', 'right: 0; bottom: 0; overflow: auto;', /^fold:/, 'a stage that keeps its width under the panel'],
    ['fold-forgot', 'list', 'kit/lab-side.js', 'LAB.store.setLab("side", SHUT ? "shut" : "open");', '', /^fold:/, 'a fold a new page forgets'],
    ['states-unlisted', 'list', 'kit/lab-side.js', ': states.length > 1 ? R.stateGroups(states).map(', ': false ? R.stateGroups(states).map(', /^fold:/, 'a folded column without the captured states of a block with no screens'],
    ['to-unlit', 'list', 'kit/lab-side.js', 'row.classList.remove("bl-rgo"); void row.offsetWidth; row.classList.add("bl-rgo");', '', /^fold:/, 'a folded icon that opens the panel unlit'],
    ['phone-fixed', 'list', 'kit/lab-side.css', '#bl-side { position: static; width: auto;', '#bl-side { position: fixed; width: 300px;', /^390px:/, 'a panel fixed over the stage at 390px']
  ];
  MUT.push(['width-unread', 'list', 'kit/lab-side.js', 'return !!u && W.innerWidth > 900 && W.innerWidth < u;', 'return false;', /^fold:/, 'a width the kit never reads (the folding lab opens open)', foldBase],
    ['open-forgot', 'card', 'kit/lab-side.js', 'LAB.store.setLab("side", SHUT ? "shut" : "open");', 'if (SHUT) LAB.store.setLab("side", "shut"); else LAB.store.delLab("side");', /^fold:/, 'an open a new page forgets (the folding lab folds it again)', foldBase]);
  for (const [name, block, file, from, to, re, what, from0] of MUT) {
    const G = await guards(copy(name, file, from, to, from0), block), hit = failed(G, re);
    ok(hit.length === 1, `FIRES: ${what} fails "${hit[0] ? hit[0].slice(0, 40) : re.source}…" on ${block}`, JSON.stringify(Object.keys(G).filter((k) => k !== 'errs').map((k) => [k.slice(0, 30), G[k].ok, G[k].detail])));
  }
} finally { await browser.close(); }
finish();
