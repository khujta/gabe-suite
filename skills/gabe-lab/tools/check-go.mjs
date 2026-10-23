/* gabe-lab - check-go.mjs: the "go to it", Go back, Undo and Copy half of the per-block check (kit 0.3.0, lab-go.js).
 *
 * checkGo(e) is called by checkBlock with the block's open page and its helpers. Generic guards any lab gets, derived from
 * the page itself (never a hand table of parts):
 *   - in Focus every Look part row and Elements band has its [data-bl-jump] link, and each lands a ring (.bl-jump) on a stage
 *     box, or shows the "draws nothing" pill - only while none of its fields has a box or sits in a closed pane, details or
 *     fold the jump could open; the pill is a status with Go back and a dismiss; Go back restores what the jump changed (the
 *     whole view, the stage tabs, the opened details, the unfolded sections, the rail's tab, the rail's and the stage's
 *     scroll); outside Focus there are no links
 *   - drawn first: each part a variant leaves out (only) is gone to from such a variant; the ring lands on a box with a size
 *     (a block drawn in islands lays its ghost boxes again as it settles), and Go back puts that variant back
 *   - by keys: Enter on a link jumps and keeps the keyboard on it; Enter on Go back returns the keyboard to the link
 *   - several jumps in a row are undone by ONE Go back, also fired back to back before the first lands; the dismiss keeps
 *     what was done; leaving Focus clears the pill; Go back after another layout is picked puts back what was drawn first in
 *     the layout it was drawn in, and leaves the one picked alone
 *   - Undo (head bar and Ctrl/Cmd+Z): disabled on a fresh load, enabled after a pick, restores the pick; the key does nothing
 *     while text is typed; the stack is capped and is not kept across a reload
 *   - the head bar's Copy is an icon: it shows its check a moment and keeps its icon afterwards
 * A guard that does not apply to a lab (no link in its rail, no Load box) is recorded as passed with "skipped: <why>". */
import { fileUrl, openPage, clip } from './check-lib.mjs';

const CAP = 24;   /* jump links tried per block: the parts first, then the bands spread over what is left */

/* the parts of the page a jump may change and Go back must put back, read as one comparable value */
const STATE_SRC = `(function () {
  var canon = function (o) { return JSON.stringify(o, function (k, v) { return v && typeof v === 'object' && !Array.isArray(v) ? Object.keys(v).sort().reduce(function (a, q) { a[q] = v[q]; return a; }, {}) : v; }); };
  var all = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  return {
    v: canon(LAB.view()),
    tabs: all('#bl-stage [data-bl-tab].on').map(function (t) { var b = t.closest('[data-bl-tabs]'); return (b ? b.getAttribute('data-bl-tabs') : '') + '=' + t.getAttribute('data-bl-tab'); }).join(),
    details: all('#bl-stage details').map(function (d) { return d.open ? 1 : 0; }).join(''),
    folds: all('#bl-stage [data-bl-foldbox]').map(function (b) { return b.classList.contains('bl-folded') ? 1 : 0; }).join(''),
    rtab: (function (t) { return t ? t.getAttribute('data-bl-rtab') : ''; })(document.querySelector('#bl-rail .bl-rtab.on')),
    rail: Math.round((document.getElementById('bl-rail') || {}).scrollTop || 0),
    stage: Math.round((document.getElementById('bl-stage') || {}).scrollTop || 0),
    win: Math.round(window.pageYOffset || 0),
    pill: !!document.getElementById('bl-back')
  };
})()`;
/* the scrolls compare within 2px */
const KEYS = ['v', 'tabs', 'details', 'folds', 'rtab', 'rail', 'stage', 'win'];

/* why a "draws nothing" is wrong: a field the jump looks for has a box, or sits in something the jump could have opened (a
   closed pane, details or fold) - for a field a shadow root draws, its island does */
const NOTHING_SRC = (i) => {
  const live = document.querySelector('#bl-stage .bl-live'), out = [];
  if (!live || !LAB._.go.fieldsOf) return out;
  const hosts = Array.prototype.slice.call(live.querySelectorAll('.bl-island'));
  LAB._.go.fieldsOf(i).forEach((f) => {
    const q = '[data-bl-f="' + CSS.escape(f) + '"]';
    const at = Array.prototype.slice.call(live.querySelectorAll(q)).map((n) => [n, n])
      .concat(...hosts.map((h) => (h.shadowRoot ? Array.prototype.slice.call(h.shadowRoot.querySelectorAll(q)).map((n) => [n, h]) : [])));
    at.forEach(([n, a]) => {
      const r = n.getBoundingClientRect();
      if (r.width >= 1 && r.height >= 1) out.push(f + ' has a box');
      else if (a.closest('details:not([open]), [data-bl-pane]:not(.on), .bl-folded')) out.push(f + ' sits in a closed pane');
    });
  });
  return Array.from(new Set(out));
};

export async function checkGo(e) {
  const { ctx, page, guard, skip, B, id, N, labDir, wait, setView, reset, click, MATRIX_CELL } = e;
  const state = () => page.evaluate(STATE_SRC);
  const same = (a, b) => KEYS.filter((k) => (typeof a[k] === 'number' ? Math.abs(a[k] - b[k]) > 2 : a[k] !== b[k]));
  /* the scrolls land at once, so Go back is compared where it ends, not mid-way */
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const unring = () => page.evaluate(() => { Array.prototype.forEach.call(document.querySelectorAll('.bl-jump'), (x) => x.classList.remove('bl-jump')); });
  /* a jump by its link, in the page (the link may sit in a closed pane): the same click the delegate hears */
  const jump = (jid) => page.evaluate((i) => { const el = Array.prototype.slice.call(document.querySelectorAll('#bl-rail [data-bl-jump]')).filter((x) => x.getAttribute('data-bl-jump') === i)[0]; if (el) el.click(); return !!el; }, jid);
  /* what a jump left: the ring on the stage and the pill over it */
  const landed = async () => {
    await page.waitForFunction(() => document.querySelector('#bl-stage .bl-jump') || document.getElementById('bl-back'), null, { timeout: 2500 }).catch(() => null);
    return page.evaluate(() => {
      const ring = Array.prototype.slice.call(document.querySelectorAll('#bl-stage .bl-jump')), p = document.getElementById('bl-back');
      const frag = LAB.str('drawsNothing').replace('{name}', '').trim();
      return { ring: ring.length, sized: ring.filter((x) => { const r = x.getBoundingClientRect(); return r.width > 0 && r.height > 0; }).length,
        pill: !!p, nothing: !!p && p.textContent.indexOf(frag) >= 0, role: p ? p.getAttribute('role') : null,
        go: !!(p && p.querySelector('button.bl-back-go[data-bl-back]')), x: !!(p && p.querySelector('button.bl-back-x[data-bl-back-x][aria-label]')), text: p ? p.textContent.replace(/\s+/g, ' ').trim() : '' };
    });
  };
  const goBack = async () => { await page.evaluate(() => { const b = document.querySelector('#bl-back [data-bl-back]'); if (b) b.click(); }); await wait(550); };
  const cap = (what) => `the rail draws no ${what}`;

  /* ---------- the links ---------- */
  await setView('matrix');
  const outside = await page.$$eval('#bl-rail [data-bl-jump]', (xs) => xs.length);
  await click(`${MATRIX_CELL}[data-d="${N}"]`);
  const all = [...new Set(await page.$$eval('#bl-rail [data-bl-jump]', (xs) => xs.map((x) => x.getAttribute('data-bl-jump'))))];
  const parts = all.filter((x) => x.indexOf('el:') !== 0), bands = all.filter((x) => x.indexOf('el:') === 0);
  const room = Math.max(0, CAP - parts.length), pick = bands.length <= room ? bands : bands.filter((x, i) => i % Math.ceil(bands.length / room) === 0).slice(0, room);
  const ids = parts.slice(0, CAP).concat(pick);
  /* every Look part row and Elements band the rail draws in Focus, each of which must carry its link */
  const rows = [...new Set(await page.evaluate(() => {
    const a = (s, k) => Array.prototype.map.call(document.querySelectorAll(s), (x) => x.getAttribute(k));
    return a('#bl-rail [data-bl-prow]', 'data-bl-prow').concat(a('#bl-rail [data-bl-rrow^="el:"]', 'data-bl-rrow'));
  }))];
  const unlinked = rows.filter((x) => all.indexOf(x) < 0);
  const pilled = [], drew = [];

  const NAME_GO = 'go to it (Focus): every Look part name and Elements band link lands a ring on a stage box or says it draws nothing; Go back restores what it changed';
  if (!all.length && !rows.length) skip(NAME_GO, cap('Look part or Elements band'));
  else await guard(B, NAME_GO, async () => {
    const bad = [];
    if (outside) bad.push(`${outside} go-to links in the rail outside Focus (jump works in Focus only)`);
    if (unlinked.length) bad.push(`${unlinked.length} of ${rows.length} rows in Focus have no go-to link (${unlinked.slice(0, 4).join(', ')})`);
    for (const jid of ids) {
      const before = await state();
      await unring();
      if (!(await jump(jid))) { bad.push(`${jid}: link gone`); continue; }
      const L = await landed();
      if (!L.ring && !L.nothing) bad.push(`${jid}: no ring on the stage and no "draws nothing" pill`);
      else if (L.ring && !L.sized && !L.nothing) bad.push(`${jid}: the ring sits on a box with no size`);
      if (L.nothing) { const why = await page.evaluate(NOTHING_SRC, jid); if (why.length) bad.push(`${jid}: says it draws nothing, yet ${why.join(', ')}`); }
      if (L.pill) {
        pilled.push(jid);
        if ((await state()).v !== before.v) drew.push([jid, null]);
        if (L.role !== 'status' || !L.go || !L.x) bad.push(`${jid}: the pill is not a status with a Go back button and a dismiss with a name`);
        await goBack();
        const after = await state(), diff = same(before, after);
        if (after.pill) bad.push(`${jid}: the pill is still there after Go back`);
        if (diff.length) bad.push(`${jid}: Go back left ${diff.join(', ')} changed`);
      } else {
        const diff = same(before, await state());
        if (diff.length) bad.push(`${jid}: no pill, yet ${diff.join(', ')} changed (a jump that changes something says so)`);
      }
    }
    await unring();
    return { ok: bad.length === 0, detail: `${ids.length} of ${all.length} links tried (${parts.length} parts, ${bands.length} bands), ${pilled.length} with a pill` + (bad.length ? '; ' + bad.slice(0, 4).join(' | ') : '') };
  });

  /* ---------- drawn first: a part gone to from a variant that leaves it out ---------- */
  const NAME_FIRST = 'go to it, drawn first: a part gone to from a variant that leaves it out is drawn by one that has it, rung on a box with a size, and Go back puts the variant back';
  const lacks = (await page.evaluate(() => {
    /* the layouts: a part a screen's own variant draws is gone to from a layout, and drawn first by going to that screen */
    const def = LAB._st.def, vs = LAB._.layoutsOf(def).map((v) => v.id);
    return (def.parts || []).filter((p) => p.only && p.only.length).map((p) => [p.id, vs.filter((v) => p.only.indexOf(v) < 0)[0]]).filter((x) => x[1]);
  })).filter((x) => all.indexOf(x[0]) >= 0).slice(0, 8);
  if (!lacks.length) skip(NAME_FIRST, 'every variant draws every part (no part sets only)');
  else await guard(B, NAME_FIRST, async () => {
    const bad = [];
    for (const [pid, from] of lacks) {
      await reset(); await click(`${MATRIX_CELL}[data-d="${N}"]`);
      await page.evaluate((v) => LAB.set('variant', v), from); await wait(120);
      const before = await state();
      await unring();
      if (!(await jump(pid))) { bad.push(`${pid}: link gone in ${from}`); continue; }
      const L = await landed(), mid = await state();
      if (L.nothing) { const why = await page.evaluate(NOTHING_SRC, pid); if (why.length) bad.push(`${pid} from ${from}: says it draws nothing, yet ${why.join(', ')}`); continue; }
      if (!L.sized) bad.push(`${pid} from ${from}: drawn first, but no ring landed on a box with a size (${L.ring} rung)`);
      if (mid.v === before.v) bad.push(`${pid} from ${from}: no variant that draws it was picked`);
      else drew.push([pid, from]);
      if (!L.pill) { bad.push(`${pid} from ${from}: drawn first with no pill`); continue; }
      await goBack();
      const diff = same(before, await state());
      if (diff.length) bad.push(`${pid} from ${from}: Go back left ${diff.join(', ')} changed`);
    }
    await reset(); await click(`${MATRIX_CELL}[data-d="${N}"]`);
    await unring();
    return { ok: bad.length === 0, detail: `${lacks.length} parts from a variant without them` + (bad.length ? '; ' + bad.slice(0, 4).join(' | ') : '') };
  });

  /* ---------- by keys ---------- */
  const NAME_KEYS = 'go to it by keys: Enter on a link jumps and keeps the keyboard on it; Enter on Go back returns it to the link';
  const kid = pilled[0] || ids[0];
  if (!kid) skip(NAME_KEYS, cap('go-to link in Focus'));
  else await guard(B, NAME_KEYS, async () => {
    const bad = [];
    /* the link's rail tab is brought up first: a link in a hidden pane cannot take the keyboard */
    const focusLink = () => page.evaluate((i) => {
      const el = Array.prototype.slice.call(document.querySelectorAll('#bl-rail [data-bl-jump]')).filter((x) => x.getAttribute('data-bl-jump') === i)[0];
      if (!el) return false;
      const pane = el.closest('[data-bl-rpane]'), tab = pane && document.querySelector('#bl-rail [data-bl-rtab="' + pane.getAttribute('data-bl-rpane') + '"]');
      if (!el.getClientRects().length && tab) tab.click();
      el.focus();
      return document.activeElement === el;
    }, kid);
    const onLink = () => page.evaluate((i) => { const a = document.activeElement; return !!a && a.getAttribute('data-bl-jump') === i; }, kid);
    await unring();
    if (!(await focusLink())) return { ok: false, detail: `${kid}: its link cannot take the keyboard` };
    const before = await state();
    await page.keyboard.press('Enter');
    const L = await landed();
    if (!L.ring && !L.pill) bad.push(`${kid}: Enter on the link did nothing`);
    if (!(await onLink())) bad.push(`${kid}: the keyboard left the link after the jump`);
    if (L.pill) {
      await page.evaluate(() => { const b = document.querySelector('#bl-back [data-bl-back]'); if (b) b.focus(); });
      await page.keyboard.press('Enter'); await wait(550);
      const after = await state(), diff = same(before, after);
      if (after.pill) bad.push('Enter on Go back left the pill');
      if (diff.length) bad.push(`Go back by keys left ${diff.join(', ')} changed`);
      if (!(await onLink())) bad.push('the keyboard did not return to the link after Go back');
    }
    await page.evaluate(() => { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); });
    await unring();
    return { ok: bad.length === 0, detail: bad.join(' | ') || (L.pill ? 'jumped and went back by keys' : 'jumped by keys; nothing moved, so no Go back') };
  });

  /* ---------- a chain, one Go back ---------- */
  const NAME_CHAIN = 'go to it: several jumps in a row are undone by one Go back, one pill - also fired back to back, before the first lands';
  if (pilled.length < 2) skip(NAME_CHAIN, `fewer than two links moved anything (${pilled.length} did), so there is no chain to undo`);
  else await guard(B, NAME_CHAIN, async () => {
    const bad = [], chain = pilled.slice(0, 4);
    const run = async (quick) => {
      const before = await state();
      if (quick) {
        /* one task, no wait between: a jump that opened something lands 380ms later, after the next one began */
        await page.evaluate((js) => js.forEach((i) => { const el = Array.prototype.slice.call(document.querySelectorAll('#bl-rail [data-bl-jump]')).filter((x) => x.getAttribute('data-bl-jump') === i)[0]; if (el) el.click(); }), chain);
        await wait(700);
      } else for (const jid of chain) { await unring(); await jump(jid); await landed(); await wait(60); }
      const n = await page.$$eval('#bl-back', (xs) => xs.length);
      await goBack();
      const after = await state(), diff = same(before, after), how = quick ? 'back to back' : 'one by one';
      if (n !== 1) bad.push(`${how}: ${n} pills`);
      if (after.pill) bad.push(`${how}: the pill is still there after Go back`);
      if (diff.length) bad.push(`${how}: Go back left ${diff.join(', ')} changed`);
    };
    await run(false);
    await reset(); await click(`${MATRIX_CELL}[data-d="${N}"]`);
    await run(true);
    await unring();
    return { ok: bad.length === 0, detail: `${chain.length} jumps` + (bad.length ? '; ' + bad.join(' | ') : '') };
  });

  /* ---------- another layout picked while the pill is up ---------- */
  const NAME_MODE = 'go to it: Go back after another layout is picked puts back what was drawn first in its own layout, and leaves the one picked alone';
  const modes = await page.$$eval('#bl-top [data-bl-set=mode]', (xs) => xs.filter((b) => b.getClientRects().length).map((b) => b.getAttribute('data-v')));
  if (!drew.length) skip(NAME_MODE, 'no link drew anything first (no part is left out by a variant, none hidden by the layout)');
  else if (modes.length < 2) skip(NAME_MODE, 'the lab has one layout');
  else await guard(B, NAME_MODE, async () => {
    const bad = [], flat = () => page.evaluate(() => { const v = LAB.view(); return JSON.stringify([v.mode, v.variant, v.density, v.fields]); });
    const [did, from] = drew[0];
    await reset(); await click(`${MATRIX_CELL}[data-d="${N}"]`);
    if (from) { await page.evaluate((v) => LAB.set('variant', v), from); await wait(120); }
    const before = await state(), m0 = await page.evaluate(() => LAB.view().mode), m1 = modes.filter((m) => m !== m0)[0];
    await unring(); await jump(did); await landed();
    if ((await state()).v === before.v) return { ok: false, detail: `${did} drew nothing first on a second visit` };
    await click(`#bl-top [data-bl-set=mode][data-v="${m1}"]`); await wait(80);
    const inM1 = await flat();
    if (!(await page.$('#bl-back'))) bad.push('the pill went when another layout was picked');
    else {
      await goBack();
      if ((await flat()) !== inM1) bad.push(`Go back changed ${m1}, the layout picked after the jump`);
    }
    await click(`#bl-top [data-bl-set=mode][data-v="${m0}"]`); await wait(80);
    if ((await state()).v !== before.v) bad.push(`${m0} kept what the jump drew first`);
    await unring();
    return { ok: bad.length === 0, detail: `${did}${from ? ' from ' + from : ''} in ${m0}, then ${m1}` + (bad.length ? '; ' + bad.join(' | ') : '') };
  });

  /* ---------- the dismiss, leaving Focus ---------- */
  const NAME_LEAVE = 'go to it: leaving Focus clears the Go back pill, and the dismiss keeps what the jump did';
  if (!pilled.length) skip(NAME_LEAVE, 'no link moved anything, so no pill was ever shown');
  else await guard(B, NAME_LEAVE, async () => {
    const bad = [];
    await reset(); await click(`${MATRIX_CELL}[data-d="${N}"]`);
    await unring(); await jump(pilled[0]); const L = await landed();
    if (!L.pill) return { ok: false, detail: `${pilled[0]}: no pill on a second visit` };
    await setView('matrix'); await wait(80);
    if (await page.$('#bl-back')) bad.push('the pill is still there after leaving Focus');
    await reset(); await click(`${MATRIX_CELL}[data-d="${N}"]`);
    await unring(); await jump(pilled[0]); await landed();
    const mid = await state();
    await page.evaluate(() => { const b = document.querySelector('#bl-back [data-bl-back-x]'); if (b) b.click(); }); await wait(200);
    const after = await state(), diff = same(mid, after);
    if (after.pill) bad.push('the pill is still there after the dismiss');
    if (diff.length) bad.push('the dismiss changed ' + diff.join(', ') + ' (it keeps what was done)');
    await setView('matrix');
    return { ok: bad.length === 0, detail: bad.join(' | ') };
  });

  /* ---------- Undo and Ctrl+Z, on a fresh page: the stack starts empty ---------- */
  const url = fileUrl(labDir, id + '.html');
  const P = await openPage(ctx, url), pg = P.page;
  try {
    const canon = () => pg.evaluate(STATE_SRC).then((s) => s.v);
    const undoBtn = () => pg.evaluate(() => { const b = document.querySelector('#bl-rail .bl-head-undo'); return b ? { dis: b.disabled, tip: b.getAttribute('data-tip-b') || '', name: b.getAttribute('aria-label') || '' } : null; });
    /* a pick through the top bar: the other view */
    const pickView = async () => {
      const to = await pg.evaluate(() => (LAB.view().view === 'matrix' ? 'focus' : 'matrix'));
      await pg.click(`#bl-top [data-bl-set=view][data-v="${to}"]`, { timeout: 4000 }); await pg.waitForTimeout(80);
      await pg.evaluate(() => { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); });
    };
    const v0 = await canon(), u0 = await undoBtn();
    await guard(B, 'Undo: disabled on a fresh load, enabled after a pick, and a click puts the pick back', async () => {
      if (!u0) return { ok: false, detail: 'no .bl-head-undo in the head bar' };
      const bad = [];
      if (!u0.dis) bad.push('enabled on a fresh load (nothing to undo yet)');
      if (!u0.name) bad.push('no accessible name');
      await pickView();
      const v1 = await canon(), u1 = await undoBtn();
      if (v1 === v0) bad.push('the pick changed nothing');
      if (u1.dis) bad.push('still disabled after a pick');
      if (!/\d/.test(u1.tip)) bad.push('no count in its hover text');
      await pg.click('#bl-rail .bl-head-undo', { timeout: 4000 }).catch(() => null); await pg.waitForTimeout(120);
      const v2 = await canon(), u2 = await undoBtn();
      if (v2 !== v0) bad.push('Undo did not put the view back');
      if (!u2.dis) bad.push('still enabled after the only change was undone');
      return { ok: bad.length === 0, detail: bad.join(' | ') };
    });
    await guard(B, 'Undo: Ctrl+Z outside a text box undoes the last change, and does nothing while text is typed', async () => {
      const bad = [];
      await pickView();
      const v1 = await canon();
      if (v1 === v0) bad.push('the pick changed nothing');
      /* a Load box folded away (its rail card folded) is unfolded first: a box out of sight cannot take the keyboard */
      const loadBox = async () => {
        if (!(await pg.$('#bl-rail .bl-paste'))) return null;
        await pg.evaluate(() => { const b = document.querySelector('#bl-rail .bl-paste'), f = b && b.closest('.bl-card') && b.closest('.bl-card').querySelector('[data-bl-railfold]'); if (b && !b.getClientRects().length && f) f.click(); });
        const b = await pg.$('#bl-rail .bl-paste');
        return b && (await b.isVisible()) ? b : 'hidden';
      };
      const box = await loadBox();
      if (box && box !== 'hidden') {
        await box.focus(); await pg.keyboard.type('x'); await pg.keyboard.press('Control+z'); await pg.waitForTimeout(120);
        if ((await canon()) !== v1) bad.push('Ctrl+Z undid the view while the Load box had focus');
        await pg.evaluate(() => { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); });
      }
      await pg.keyboard.press('Control+z'); await pg.waitForTimeout(120);
      if ((await canon()) !== v0) bad.push('Ctrl+Z did not undo the pick');
      return { ok: bad.length === 0, detail: (bad.join(' | ') || (box === 'hidden' ? 'the Load box stays out of sight, the typing half is skipped' : box ? 'typed text kept its own undo' : 'no Load box here, the typing half is skipped: none in the page')) };
    });
    await guard(B, 'Undo: the stack keeps at most 80 changes, and a reload starts empty', async () => {
      const n = await pg.evaluate(() => { for (let i = 0; i < 90; i++) LAB.set('density', (i % 2) + 1); return LAB._.go.undoCount(); });
      await P.go(url);
      const u = await undoBtn();
      return { ok: n === 80 && !!u && u.dis, detail: `${n} kept after 90 changes (want 80)` + (u && !u.dis ? '; a reload kept the stack' : '') };
    });
  } finally { await P.page.close(); }

  /* ---------- Copy ---------- */
  await guard(B, 'Copy is an icon in the head bar: it shows its check a moment and keeps its icon', async () => {
    const read = () => page.evaluate(() => { const b = document.querySelector('#bl-rail .bl-head-copy'); return b ? { text: b.textContent.trim(), svgs: b.querySelectorAll('svg').length, done: b.classList.contains('bl-done'), name: b.getAttribute('aria-label') || '' } : null; });
    const a = await read();
    if (!a) return { ok: false, detail: 'no .bl-head-copy in the head bar' };
    const bad = [];
    if (a.text) bad.push(`it holds text "${a.text}" (an icon-only button)`);
    if (!a.name) bad.push('no accessible name');
    await page.click('#bl-rail .bl-head-copy', { timeout: 4000 });
    const shown = await page.waitForFunction(() => { const b = document.querySelector('#bl-rail .bl-head-copy'); return b && b.classList.contains('bl-done'); }, null, { timeout: 2000 }).then(() => true, () => false);
    if (!shown) bad.push('no check shown after a copy (.bl-done)');
    await wait(1500);
    const z = await read();
    if (z.done) bad.push('the check stays');
    if (z.svgs !== a.svgs || z.text) bad.push(`the button lost its icon after a copy (${a.svgs} glyphs before, ${z.svgs} after, text "${z.text}")`);
    return { ok: bad.length === 0, detail: bad.join(' | ') };
  });
  /* the page is left as the checks before found it: the top density of the first variant, in the matrix, motion as it was */
  await reset(); await click(`${MATRIX_CELL}[data-d="${N}"]`); await setView('matrix');
  await page.emulateMedia({ reducedMotion: null });
}
