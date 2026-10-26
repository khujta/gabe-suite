/* gabe-lab - check-side.mjs: the three areas of a block page, the Use case panel's half of the per-block check (kit 0.6.0,
 * lab-side.js).
 *
 * checkSide(e) is called by checkBlock with the block's open page; it opens its own pages for what a reload or a phone
 * shows. Generic guards any lab gets, derived from the registry (never a hand table of options):
 *   - the panel (#bl-side) holds the preview, the capture's stamp, the screens (def.screens), the block's own row
 *     (def.caseRow) and the options that only pick what is shown (noLine); the rail holds none of them, and the panel no
 *     option that is in the lines
 *   - the top bar holds the pages, the view, Today beside and the layout being set, last; no Mark fields, no stamp
 *   - each option in the lines sits in its tab's "The block" band (tab "shape", else "look"); Mark fields heads the Fields tab
 *   - an option another screen draws is listed dimmed with its Go to; Go to puts that screen on the stage and lights the
 *     row, and a value picked on such a row does the same and reaches the line
 *   - folded, the panel is a narrow column and the stage takes the room; folded holds on a new page; a screen stays one
 *     click (with no screens, a captured state); a folded icon opens the panel at its row, lit and focused; a fresh page opens it folded where the lab says
 *     (useCaseFoldUnder), and opened there it stays open on a new page
 *   - at 390px the panel sits between the rail's drawer and the stage, inside the page's width; folded, a row
 * The page is left with the panel open and the first screen on the stage (checkBlock's fit guard folds it again where the
 * lab folds it, to measure the page as it opens). */
import { fileUrl, openPage } from './check-lib.mjs';

/* the panel as the page opened it - folded, and whether the lab folds it at this width (read from the config, not from the
   kit's rule it checks: over 900px, where the panel takes the stage's width) - then open for the guards that use it */
export async function sideOpen(page) {
  const s = await page.evaluate(() => { const u = LAB.config().useCaseFoldUnder || 0; return { shut: document.body.classList.contains('bl-side-shut'), want: !!u && innerWidth > 900 && innerWidth < u, under: u, w: innerWidth }; });
  if (s.shut) { await page.click('#bl-side .bl-side-strip [data-bl-side=open]', { timeout: 4000 }).catch(() => {}); await page.waitForTimeout(80); }
  return s;
}

/* an option of the block's own (not the Elements tab's, a card's or a part's) */
const own = (o) => !o.card && !o.on && !o.part;

export async function checkSide(e) {
  const { browser, ctx, page, guard, skip, B, id, def, labDir } = e;
  const boot = e.side0 || await sideOpen(page);
  const wait = (ms) => page.waitForTimeout(ms);
  const view = () => page.evaluate(() => LAB.view());
  const lines = () => page.$$eval('[data-testid=bl-line] .bl-ln', (xs) => xs.map((x) => x.textContent));
  const toScreen = (sid) => page.evaluate((x) => LAB.set('screen', x), sid);
  /* a control in a closed rail pane is clicked after its tab */
  const openFor = async (sel) => {
    const tab = await page.evaluate((x) => { const n = document.querySelector(x), p = n && n.closest('[data-bl-rpane]'); return p && p.hidden ? p.getAttribute('data-bl-rpane') : null; }, sel);
    if (tab) { await page.click(`#bl-rail [data-bl-rtab="${tab}"]`, { timeout: 4000 }); await wait(40); }
  };
  const click = async (sel) => { await openFor(sel); await page.click(sel, { timeout: 4000 }); await wait(60); };
  const shown = (def.options || []).filter((o) => own(o) && o.noLine), inLines = (def.options || []).filter((o) => own(o) && !o.noLine);
  if (def.screens) await toScreen(def.screens[0].id);

  await guard(B, 'Use case panel: the preview, the stamp, the screens, the block\'s own row and the options that only pick what is shown are the panel\'s, none the rail\'s', async () => {
    const r = await page.evaluate(() => {
      const q = (s, root) => Array.prototype.slice.call((root || document).querySelectorAll(s));
      const side = document.getElementById('bl-side'), rail = document.getElementById('bl-rail');
      const ids = (root) => root ? [...new Set(q('[data-bl-opt]', root).map((x) => x.getAttribute('data-bl-opt')))] : [];
      const cap = side && side.querySelector('.bl-side-cap'), cs = side && side.querySelector('[data-bl-rrow=case]');
      return { side: !!side, state: side ? q('.bl-side-open [data-bl-set=state]', side).length : 0, railState: q('[data-bl-set=state]', rail).length,
        cap: cap ? cap.textContent : '', screens: side ? q('.bl-side-open [data-bl-set=screen]', side).length : 0, railScreens: q('[data-bl-set=screen]', rail).length,
        caseRow: cs ? cs.children.length : -1, sideOpts: ids(side), railOpts: ids(rail) };
    });
    const bad = [];
    if (!r.side) return { ok: false, detail: 'the page has no #bl-side (run tools/scaffold.mjs --update)' };
    if (!r.state) bad.push('no preview states in the panel');
    if (r.railState) bad.push(`${r.railState} preview buttons in the rail`);
    if (!/^(captured |no capture)/.test(r.cap)) bad.push(`the panel's stamp reads "${r.cap}"`);
    if (def.screens && r.screens !== def.screens.length) bad.push(`the panel's Screen row has ${r.screens} of ${def.screens.length} screens`);
    if (r.railScreens) bad.push(`${r.railScreens} screen buttons in the rail`);
    if (def.caseRow && r.caseRow < 1) bad.push('def.caseRow draws nothing in the panel');
    for (const o of shown) {
      if (r.railOpts.includes(o.id)) bad.push(`${o.id} (noLine) is in the rail`);
      else if (!r.sideOpts.includes(o.id) && !o.when && !o.only) bad.push(`${o.id} (noLine) is not in the panel`);
    }
    const stray = r.sideOpts.filter((x) => !shown.some((o) => o.id === x));
    if (stray.length) bad.push(`the panel holds ${stray.join(', ')}, which reach the lines`);
    return { ok: bad.length === 0, detail: bad.join(' | ') || `panel: ${r.state} states, ${r.screens} screens, options ${r.sideOpts.join(',') || 'none'}` };
  });

  await guard(B, 'top bar: the pages, the view, Today beside and the layout being set last; no Mark fields, no stamp', async () => {
    const r = await page.evaluate(() => {
      const top = document.querySelector('#bl-top .bl-topin'), mp = top && top.querySelector('.bl-modepick'), cfg = LAB.config();
      return { top: !!top, want: !cfg.single && cfg.modes.length > 1, pick: !!mp, last: !!mp && top.lastElementChild === mp,
        gap: mp ? Math.round(top.getBoundingClientRect().right - parseFloat(getComputedStyle(top).paddingRight) - mp.getBoundingClientRect().right) : 0,
        marks: document.querySelectorAll('#bl-top [data-bl-toggle=marks]').length, cap: document.querySelectorAll('#bl-top .bl-cap').length };
    });
    const bad = [];
    if (!r.top) return { ok: false, detail: 'no #bl-top .bl-topin' };
    if (r.marks) bad.push('Mark fields is in the top bar');
    if (r.cap) bad.push('the capture stamp is in the top bar');
    if (r.want && !(r.pick && r.last && Math.abs(r.gap) <= 2)) bad.push(`the layout picker is ${r.pick ? (r.last ? `${r.gap}px short of the corner` : 'not the last item') : 'missing'}`);
    if (!r.want && r.pick) bad.push('a layout picker with a single layout');
    return { ok: bad.length === 0, detail: bad.join(' | ') };
  });

  await guard(B, 'rail: each option in the lines sits in its tab\'s "The block" band; Mark fields heads the Fields tab', async () => {
    const r = await page.evaluate((os) => {
      const at = os.map((o) => {
        const row = document.querySelector('#bl-rail [data-bl-rrow="opt:' + o + '"]'), pane = row && row.closest('[data-bl-rpane]'), band = row && row.closest('.bl-opts');
        const head = band && band.previousElementSibling;
        return { id: o, pane: pane ? pane.getAttribute('data-bl-rpane') : (row ? 'outside the tabs' : null), band: !!(head && /^block-/.test(head.getAttribute('data-bl-rrow') || '')) };
      });
      const fields = document.querySelector('#bl-rail [data-bl-rpane=fields]'), tog = document.querySelector('[data-bl-toggle=marks]');
      const first = fields ? fields.querySelector('input, select, button:not(.bl-rtab)') : null;
      return { at, fields: !!fields, tog: !!tog, inFields: !!(fields && tog && fields.contains(tog)), first: !!(first && first === tog) };
    }, inLines.map((o) => o.id));
    const bad = [];
    for (const a of r.at) {
      const o = inLines.find((x) => x.id === a.id), want = o.tab || 'look';
      if (a.pane === null) continue;   // waits on another option's value (when), or no screen draws it here
      if (a.pane !== want || !a.band) bad.push(`${a.id}: in ${a.pane}${a.band ? '' : ', outside "The block"'} (want ${want}'s "The block")`);
    }
    if (r.fields && !(r.inFields && r.first)) bad.push(r.tog ? (r.inFields ? 'Mark fields is not the Fields tab\'s first control' : 'Mark fields is outside the Fields tab') : 'no Mark fields');
    return { ok: bad.length === 0, detail: bad.join(' | ') || r.at.filter((a) => a.pane).map((a) => a.id + '@' + a.pane).join(', ') };
  });

  /* ---------- Go to: a row another screen draws ---------- */
  let away = null;
  for (const s of def.screens || []) {
    await toScreen(s.id); await wait(30);
    away = await page.evaluate(() => { const r = document.querySelector('#bl-rail [data-bl-away]'), row = r && r.getAttribute('data-bl-rrow'); return r ? { row, to: r.getAttribute('data-bl-away'), opt: row.replace(/^opt:/, '') } : null; });
    if (away) { away.from = s.id; break; }
  }
  if (!away) skip('Go to: an option another screen draws is listed dimmed, and its Go to puts that screen on the stage', def.screens ? 'every option is drawn on every screen that lists it' : 'no screens');
  else await guard(B, `Go to: ${away.opt}, drawn on ${away.to}, is listed dimmed on ${away.from}; its Go to puts ${away.to} on the stage and lights the row`, async () => {
    const bad = [], row = `#bl-rail [data-bl-rrow="${away.row}"]`, o = (def.options || []).find((x) => x.id === away.opt);
    await openFor(row); await page.mouse.move(700, 890); await wait(160);
    const dim = await page.$eval(row + ' > .bl-seg', (x) => +getComputedStyle(x).opacity).catch(() => 1);
    if (!(dim < 1)) bad.push(`its values are not dimmed (opacity ${dim})`);
    const l0 = await lines();
    await click(row + ' [data-bl-go]');
    const a = await page.evaluate((s) => { const r = document.querySelector(s); return { lit: !!(r && r.classList.contains('bl-rgo')), still: !!(r && r.hasAttribute('data-bl-away')), focus: !!(r && r.contains(document.activeElement)) }; }, row);
    if ((await view()).screen !== away.to) bad.push(`Go to left the stage on ${(await view()).screen}`);
    if (!a.lit) bad.push('the row is not lit'); if (a.still) bad.push('the row is still dimmed'); if (!a.focus) bad.push('the keyboard is not on the row');
    if ((await lines()).join('\n') !== l0.join('\n')) bad.push('Go to changed the lines');
    /* a value picked on the dimmed row: the screen moves too, and the value reaches the line */
    const val = o && o.values.map((v) => v[0]).find((v) => v !== o.def);
    if (val) {
      await toScreen(away.from); await wait(30);
      await click(`${row} [data-bl-opt="${away.opt}"][data-v="${val}"]`);
      const v = await view();
      if (v.screen !== away.to) bad.push(`picking ${val} on the dimmed row left the stage on ${v.screen}`);
      if (String(v.opts[away.opt]) !== val) bad.push(`picking ${val} on the dimmed row set ${v.opts[away.opt]}`);
      await click(`${row} [data-bl-opt="${away.opt}"][data-v="${o.def}"]`);
    }
    await toScreen(def.screens[0].id); await wait(30);
    return { ok: bad.length === 0, detail: bad.join(' | ') };
  });

  /* ---------- folded and open ---------- */
  await guard(B, 'fold: folded, the panel is a narrow column and the stage takes the room; it holds on a new page; a folded icon opens it at its row', async () => {
    const geo = () => page.evaluate(() => {
      const s = document.getElementById('bl-side').getBoundingClientRect(), st = document.getElementById('bl-stage').getBoundingClientRect(), a = document.activeElement;
      return { w: Math.round(s.width), gap: Math.round(s.left - st.right), stage: Math.round(st.width), shut: document.body.classList.contains('bl-side-shut'),
        focus: a ? (a.getAttribute('data-bl-side') || '') + (a.closest('.bl-side-strip') ? '@strip' : a.closest('.bl-side-open') ? '@open' : '') : '' };
    });
    const bad = [], a = await geo();
    if (boot.shut !== boot.want) bad.push(`a fresh page ${boot.w}px wide opens the panel ${boot.shut ? 'folded' : 'open'} (useCaseFoldUnder ${boot.under || 'unset'})`);
    if (a.shut || a.w < 200 || Math.abs(a.gap) > 1) bad.push(`open: ${a.w}px wide, ${a.gap}px from the stage${a.shut ? ', starts folded' : ''}`);
    await click('#bl-side .bl-side-open [data-bl-side=shut]');
    const b = await geo();
    if (!b.shut || b.w > 60 || Math.abs(b.gap) > 1) bad.push(`folded: ${b.w}px wide, ${b.gap}px from the stage`);
    if (Math.abs(b.stage - a.stage - (a.w - b.w)) > 2) bad.push(`the stage grew ${b.stage - a.stage}px, the panel gave ${a.w - b.w}px`);
    if (b.focus !== 'open@strip') bad.push(`after folding the keyboard is on "${b.focus}" (want the button that opens it)`);
    const Q = await openPage(ctx, fileUrl(labDir, id + '.html'));
    try { if (!(await Q.page.evaluate(() => document.body.classList.contains('bl-side-shut')))) bad.push('a new page opens with the panel open'); } finally { await Q.page.close(); }
    if (def.screens && def.screens.length > 1) {
      await click(`#bl-side .bl-side-strip [data-bl-side-set=screen][data-v="${def.screens[1].id}"]`);
      const v = await view(), c = await geo();
      if (v.screen !== def.screens[1].id || !c.shut) bad.push(`a folded screen button left the stage on ${v.screen}${c.shut ? '' : ' and opened the panel'}`);
      await toScreen(def.screens[0].id); await wait(30);
    } else if (!def.screens) {
      const st = await page.evaluate(() => ({ n: LAB._st.def.states.filter((s) => LAB.doc(s.key)).length, strip: Array.prototype.map.call(document.querySelectorAll('#bl-side .bl-side-strip [data-bl-side-set=state]'), (x) => x.getAttribute('data-v')) }));
      if (st.n > 1 && st.strip.length !== st.n) bad.push(`folded, ${st.strip.length} of the ${st.n} captured states are one click (no screens)`);
      const s0 = (await view()).state, to = st.strip.find((x) => x !== s0);
      if (to) {
        await click(`#bl-side .bl-side-strip [data-bl-side-set=state][data-v="${to}"]`);
        const v = await view(), c = await geo();
        if (v.state !== to || !c.shut) bad.push(`a folded state button left the stage on ${v.state}${c.shut ? '' : ' and opened the panel'}`);
        await page.evaluate((x) => LAB.set('state', x), s0); await wait(30);
      }
    }
    await click('#bl-side .bl-side-strip [data-bl-side-to=state]');
    const d = await page.evaluate(() => { const r = document.querySelector('#bl-side [data-bl-rrow=state]'); return { shut: document.body.classList.contains('bl-side-shut'), lit: !!(r && r.classList.contains('bl-rgo')), focus: !!(r && r.contains(document.activeElement)) }; });
    if (d.shut) bad.push('the folded Preview icon left the panel folded'); else if (!d.lit || !d.focus) bad.push(`the folded Preview icon opened the panel ${d.lit ? '' : 'without lighting the row'}${d.focus ? '' : ' with the keyboard elsewhere'}`);
    if (await page.evaluate(() => document.body.classList.contains('bl-side-shut'))) { await page.click('#bl-side .bl-side-strip [data-bl-side=open]'); await wait(60); }
    /* where the lab folds it, opened here it stays open */
    if (boot.want) {
      const Q = await openPage(ctx, fileUrl(labDir, id + '.html'));
      try { if (await Q.page.evaluate(() => document.body.classList.contains('bl-side-shut'))) bad.push('opened by hand, a new page still opens it folded'); } finally { await Q.page.close(); }
    }
    return { ok: bad.length === 0, detail: bad.join(' | ') || `${a.w}px open, ${b.w}px folded${boot.want ? `, folded as it opens under ${boot.under}px` : ''}` };
  });

  await guard(B, '390px: the Use case panel sits between the rail and the stage, inside the page\'s width; folded, a row', async () => {
    const phone = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
    try {
      const Q = await openPage(phone, fileUrl(labDir, id + '.html')), bad = [];
      const at = () => Q.page.evaluate(() => {
        const s = document.getElementById('bl-side'), r = s.getBoundingClientRect(), rail = document.getElementById('bl-rail').getBoundingClientRect(), st = document.getElementById('bl-stage').getBoundingClientRect();
        const strip = s.querySelector('.bl-side-strip'), d = document.documentElement;
        return { pos: getComputedStyle(s).position, under: r.top >= rail.bottom - 1, over: r.bottom <= st.top + 1, fits: s.scrollWidth <= s.clientWidth + 1 && r.right <= innerWidth + 1,
          page: d.scrollWidth <= d.clientWidth, row: strip ? getComputedStyle(strip).flexDirection : '' };
      });
      const o = await at();
      if (o.pos !== 'static' || !o.under || !o.over) bad.push(`the panel is ${o.pos}${o.under ? '' : ', not under the rail'}${o.over ? '' : ', not above the stage'}`);
      if (!o.fits || !o.page) bad.push('it scrolls sideways');
      await Q.page.click('#bl-side .bl-side-open [data-bl-side=shut]'); await Q.page.waitForTimeout(80);
      const f = await at();
      if (f.row !== 'row' || !f.page || !f.over) bad.push(`folded: ${f.row || 'no strip'}${f.page ? '' : ', scrolls sideways'}${f.over ? '' : ', over the stage'}`);
      const errs = Q.take(); if (errs.length) bad.push(errs.join(' | '));
      return { ok: bad.length === 0, detail: bad.join('; ') };
    } finally { await phone.close(); }
  });
}
