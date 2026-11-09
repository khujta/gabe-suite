/* gabe-lab - check-block.mjs: the per-block half of the check tool.
 *
 * checkBlock(c, def) opens <block>.html from disk in a fresh browser context and asserts, from the registry (the node-side
 * def, never a hand table): the page opens clean, the rail and the matrix hold one control / cell per variant x density,
 * Today draws, the lines round-trip, Focus / Components / pins / Recommended-Ruled / Load (also run together) / modes /
 * options / states / skins / both chrome themes / the Order card (drag and keys) / hover deps / the 390px drawer all work;
 * check-go.mjs adds go to it in Focus, Go back, Undo and the icon-only Copy; check-side.mjs the three areas (the top bar, the
 * rail's tab bands, the Use case panel: what it holds, Go to, folded and open, 390px).
 * c = { browser, labDir, outDir, LAB (node-side), config, rec, guard, quick, shots }. Selectors are the kit's own hooks.
 * The rail is tabbed (0.3.0): every pane is in the page, the closed ones hidden, so a control in a pane is clicked after its
 * tab (click() does that for any #bl-rail selector), a lit count is read off the tabs, and the mode picker is the VISIBLE one
 * of two (the top bar at >= 901px, the Layout card in the drawer below). */
import path from 'node:path';
import { fileUrl, openPage, clip, CONTRAST_FN } from './check-lib.mjs';
import { ROUNDTRIP_SRC } from './check-roundtrip.mjs';
import { checkGo } from './check-go.mjs';
import { checkSide, sideOpen } from './check-side.mjs';

const MATRIX_CELL = '#bl-stage .bl-mx-row .bl-cell';

export async function checkBlock(c, def) {
  const { browser, labDir, config, rec, guard, LAB } = c;
  const id = def.id, B = id, N = config.N, modes = config.modeIds, _ = LAB._;
  /* with screens (def.screens) Shape picks among the layouts, and the matrix draws the screen on show: the page opens on the
     first, whose own variant is one row and which otherwise draws every layout */
  const layouts = _.layoutsOf(def), nLay = layouts.length, nVar = def.screens ? _.screenSet(def, def.screens[0]).length : nLay;
  const ruling = LAB.ruling ? LAB.ruling(id) : null;
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  try {
    let P;
    try { P = await openPage(ctx, fileUrl(labDir, id + '.html')); }
    catch (e) { rec(B, 'page opens', false, `${id}.html did not open: ${e.message.split('\n')[0]} (run tools/scaffold.mjs)`); return; }
    const { page, take } = P;
    const wait = (ms) => page.waitForTimeout(ms);
    const toScreen = (sid) => page.evaluate((x) => LAB.set('screen', x), sid);
    /* an option is the rail's, or the Use case panel's when it only picks what is shown (noLine) */
    const OPTS = ':is(#bl-rail, #bl-side)';
    /* a control in a closed pane is clicked after its tab: returns the tab it opened, or null when it was already showing */
    const openFor = async (sel) => {
      const tab = await page.evaluate((x) => { const e = document.querySelector(x), p = e && e.closest('[data-bl-rpane]'); return p && p.hasAttribute('hidden') ? p.getAttribute('data-bl-rpane') : null; }, sel);
      if (tab) { await page.click(`#bl-rail [data-bl-rtab="${tab}"]`, { timeout: 4000 }); await wait(40); }
      return tab;
    };
    const click = async (sel) => { if (sel.indexOf('#bl-rail') === 0 || sel.indexOf(OPTS) === 0) await openFor(sel); await page.click(sel, { timeout: 4000 }); await wait(40); };
    const openTabId = () => page.evaluate(() => { const t = document.querySelector('#bl-rail .bl-rtab.on'); return t ? t.getAttribute('data-bl-rtab') : null; });
    /* the layout picker: one is visible per breakpoint (top bar at >= 901px, the Layout card in the drawer below) */
    const modeBtn = (m) => `[data-bl-set=mode][data-v="${m}"]:visible`;
    const lines = () => page.$$eval('[data-testid=bl-line] .bl-ln', (xs) => xs.map((x) => x.textContent));
    const lineNow = () => page.$eval('[data-testid=bl-line] .bl-ln.on', (x) => x.textContent);
    const view = () => page.evaluate(() => LAB.view());
    const shot = async (name) => { if (!c.shots) return; await page.mouse.move(700, 890); await wait(80); await page.screenshot({ path: path.join(c.outDir, `${id}-${name}.png`) }); };
    const setView = (v) => page.evaluate((x) => LAB.set('view', x), v);
    const stageCount = (sel) => page.$$eval(sel, (xs) => xs.length);
    /* an assertion that does not apply to this block is recorded as passed, with the reason (record.json says "skipped: ...") */
    let iconsDone = false;
    const skip = (name, why) => rec(B, name, true, 'skipped: ' + why);
    const hasFields = (def.fields || []).length > 0, anyRec = def.variants.some((v) => v.rec);
    /* back to a clean, default page: lab mode and skin, matrix, first state, the recommended / ruled lines, nothing saved */
    const reset = async () => {
      await page.evaluate((a) => { LAB.set('skin', a.skin); LAB.set('mode', a.mode); LAB.set('state', a.state); LAB.set('view', 'matrix'); }, { skin: config.skins[0].id, mode: modes[0], state: def.states[0].key });
      await click('#bl-rail [data-bl-act=rec]');
    };

    /* ---------- the page opens ---------- */
    const errs0 = take();
    rec(B, 'page opens with 0 page/console errors', errs0.length === 0, errs0.join(' | '));
    const drew = await stageCount('#bl-stage .bl-mx');
    if (!drew) { rec(B, 'the matrix draws', false, clip(await page.$eval('#bl-stage', (e) => e.textContent).catch(() => 'no #bl-stage'))); return; }
    /* the Use case panel open for the guards that use it (check-side reads how the page opened it) */
    const side0 = await sideOpen(page);
    await guard(B, 'registry: block registered in the page, no registry problems', async () => {
      const r = await page.evaluate((i) => ({ def: !!LAB.def(i), problems: LAB.problems.slice() }), id);
      return { ok: r.def && r.problems.length === 0, detail: r.problems.join(' | ') };
    });
    await guard(B, 'capture stamp shows (in the Use case panel)', async () => {
      const s = await page.$eval('#bl-side .bl-side-cap', (e) => e.textContent);
      return { ok: /^captured \d{4}-\d{2}-\d{2}/.test(s), detail: s };
    });

    await guard(B, 'states: every state key the block names is in the capture', async () => {
      const r = await page.evaluate((keys) => {
        const snap = window.LAB_SNAP || {};
        return { have: Object.keys(snap.states || {}).concat(Object.keys(snap.frags || {})), miss: keys.filter((k) => !LAB.doc(k)) };
      }, def.states.map((s) => s.key));
      return { ok: r.miss.length === 0, detail: `state key ${r.miss.join(', ')} is not in the capture (captured: ${r.have.join(', ') || 'nothing'}); fix the key in ${id}.js or add the state to capture.config.json` };
    });

    /* ---------- rail and matrix are derived from the registry ---------- */
    await guard(B, def.screens ? 'rail: one .bl-var per layout' : 'rail: one .bl-var per variant', async () => {
      const n = await stageCount('#bl-rail .bl-var');
      return { ok: n === nLay, detail: `${n} vs ${nLay}` };
    });
    /* the tabbed rail: panes in the page (closed ones hidden), tabs wired to them, one open, the layout picker in the top bar */
    const declaredOn = (def.options || []).some((o) => o.on && o.on.length);
    await guard(B, 'rail tabs: roles, ids and aria wired tab to pane, one pane open, Shape first', async () => {
      const r = await page.evaluate(() => {
        const bar = document.querySelector('#bl-rail .bl-rtabs'), panes = Array.prototype.slice.call(document.querySelectorAll('#bl-rail [data-bl-rpane]'));
        const tabs = Array.prototype.slice.call(document.querySelectorAll('#bl-rail .bl-rtab')), bad = [];
        const ids = panes.map((p) => p.getAttribute('data-bl-rpane'));
        if (panes.length < 2) { if (bar || tabs.length) bad.push('a single pane draws a tab bar'); return { ids, bad, open: ids[0] || null }; }
        if (!bar || bar.getAttribute('role') !== 'tablist' || !bar.getAttribute('aria-label')) bad.push('no tablist with an aria-label');
        if (bar && bar.getAttribute('data-n') !== String(panes.length)) bad.push('data-n ' + (bar && bar.getAttribute('data-n')) + ' vs ' + panes.length + ' panes');
        if (tabs.map((t) => t.getAttribute('data-bl-rtab')).join() !== ids.join()) bad.push('tabs [' + tabs.map((t) => t.getAttribute('data-bl-rtab')) + '] vs panes [' + ids + ']');
        const open = [];
        ids.forEach((id) => {
          const t = document.getElementById('bl-rtab-' + id), p = document.getElementById('bl-rpane-' + id);
          if (!t || !p) { bad.push(id + ': no #bl-rtab-/#bl-rpane- pair'); return; }
          const sel = t.getAttribute('aria-selected') === 'true';
          if (t.getAttribute('role') !== 'tab' || t.getAttribute('aria-controls') !== 'bl-rpane-' + id || t.getAttribute('data-bl-rtab') !== id) bad.push(id + ': tab role / aria-controls');
          if (p.getAttribute('role') !== 'tabpanel' || p.getAttribute('aria-labelledby') !== 'bl-rtab-' + id) bad.push(id + ': pane role / aria-labelledby');
          if (t.classList.contains('on') !== sel) bad.push(id + ': .on and aria-selected disagree');
          if (t.tabIndex !== (sel ? 0 : -1)) bad.push(id + ': tabindex ' + t.tabIndex + ' (selected ' + sel + ')');
          if (p.hasAttribute('hidden') === sel) bad.push(id + ': pane ' + (sel ? 'hidden while its tab is selected' : 'showing while its tab is not'));
          if (!t.getAttribute('aria-label') || !t.getAttribute('data-tip')) bad.push(id + ': no aria-label / hover card');
          if (sel) open.push(id);
        });
        if (open.length !== 1) bad.push(open.length + ' tabs selected');
        if (ids[0] !== 'shape') bad.push('first pane is ' + ids[0]);
        return { ids, bad, open: open[0] || null };
      });
      const hasEl = r.ids.indexOf('elements') >= 0;
      /* an option that declares on is drawn only while its when/only hold, so the tab follows the rows drawn, not the def */
      const onIds = (def.options || []).filter((o) => o.on && o.on.length && !o.card).map((o) => 'opt:' + o.id);
      const onDrawn = declaredOn && await page.evaluate((ids) => ids.some((k) => !!document.querySelector('#bl-rail [data-bl-rrow="' + k + '"]')), onIds);
      if (onDrawn !== hasEl) r.bad.push(onDrawn ? 'options declaring on are drawn, but there is no Elements tab' : declaredOn ? 'an Elements tab while every option declaring on is hidden (when/only)' : 'an Elements tab with no option declaring on');
      return { ok: r.bad.length === 0, detail: r.bad.join(' | ') || `tabs: ${r.ids.join(', ')}; open ${r.open}` };
    });
    await guard(B, modes.length > 1 ? `layout picker: one visible set of ${modes.length} modes, in the top bar` : 'layout picker: none with a single mode', async () => {
      const r = await page.evaluate(() => {
        const sets = Array.prototype.slice.call(document.querySelectorAll('[data-bl-set=mode]')).filter((b) => b.offsetParent !== null);
        const grp = document.querySelector('#bl-top .bl-topin > .bl-modepick:last-child');
        return { vis: sets.map((b) => b.getAttribute('data-v')), inTop: sets.every((b) => !!b.closest('#bl-top .bl-modepick')), grp: !!grp && grp.getAttribute('role') === 'group', all: document.querySelectorAll('[data-bl-set=mode]').length };
      });
      const bad = [];
      if (modes.length > 1) {
        if (r.vis.join() !== modes.join()) bad.push(`visible modes [${r.vis}] vs [${modes}]`);
        if (!r.inTop) bad.push('the visible picker is not in the top bar');
        if (!r.grp) bad.push('no role=group picker as the last item of the top bar');
      } else if (r.all) bad.push(r.all + ' mode buttons with a single mode');
      return { ok: bad.length === 0, detail: bad.join(' | ') };
    });
    {
      const tabIds = await page.$$eval('#bl-rail .bl-rtab', (xs) => xs.map((x) => x.getAttribute('data-bl-rtab')));
      if (tabIds.length < 2) skip('rail tabs: arrows move and focus without wrapping, Home and End go to the ends, a click opens one pane', 'the rail has fewer than two panes');
      else await guard(B, 'rail tabs: arrows move and focus without wrapping, Home and End go to the ends, a click opens one pane', async () => {
        const st = () => page.evaluate(() => { const a = document.activeElement, o = document.querySelector('#bl-rail .bl-rtab.on'); return { f: a && a.getAttribute('data-bl-rtab'), open: o && o.getAttribute('data-bl-rtab'), panes: document.querySelectorAll('#bl-rail [data-bl-rpane]:not([hidden])').length }; });
        const bad = [], first = tabIds[0], last = tabIds[tabIds.length - 1];
        await click(`#bl-rail [data-bl-rtab="${first}"]`);
        await page.focus(`#bl-rail [data-bl-rtab="${first}"]`);
        await page.keyboard.press('ArrowLeft'); await wait(40);
        let x = await st(); if (x.f !== first || x.open !== first) bad.push(`Left on the first tab went to ${x.f}/${x.open}`);
        await page.keyboard.press('ArrowRight'); await wait(40);
        x = await st(); if (x.f !== tabIds[1] || x.open !== tabIds[1] || x.panes !== 1) bad.push(`Right went to ${x.f}/${x.open} with ${x.panes} panes open`);
        await page.keyboard.press('End'); await wait(40);
        x = await st(); if (x.f !== last || x.open !== last) bad.push(`End went to ${x.f}/${x.open}`);
        await page.keyboard.press('ArrowRight'); await wait(40);
        x = await st(); if (x.f !== last || x.open !== last) bad.push(`Right on the last tab went to ${x.f}/${x.open}`);
        await page.keyboard.press('Home'); await wait(40);
        x = await st(); if (x.f !== first || x.open !== first) bad.push(`Home went to ${x.f}/${x.open}`);
        for (const t of tabIds) { await click(`#bl-rail [data-bl-rtab="${t}"]`); x = await st(); if (x.open !== t || x.panes !== 1) bad.push(`a click on ${t} left ${x.open} with ${x.panes} panes open`); }
        await click(`#bl-rail [data-bl-rtab="${first}"]`);
        return { ok: bad.length === 0, detail: bad.join(' | ') || `${tabIds.length} tabs` };
      });
    }
    await guard(B, 'matrix: variants x densities cells, a .bv in each, none empty', async () => {
      const r = await page.$$eval(MATRIX_CELL, (cs) => ({ n: cs.length, withBv: cs.filter((x) => x.querySelector('.bv')).length,
        none: cs.filter((x) => x.querySelector('.bv-none')).map((x) => {
          const row = x.closest('.bl-mx-row'), n = x.querySelector('.bv-none'), w = n.getAttribute('data-bl-why') || (n.closest('[data-bl-why]') || x.querySelector('[data-bl-why]') || n).getAttribute('data-bl-why');
          return (row ? row.getAttribute('data-variant') : '?') + '@' + x.getAttribute('data-d') + ': ' + n.textContent + (w ? ' [' + w + ']' : '');
        }) }));
      const want = nVar * N;
      const ok = r.n === want && r.withBv === r.n && r.none.length === 0;
      const hint = r.none.length && r.none.every((x) => /\[missing\]$/.test(x)) ? ' (every empty cell is [missing]: the capture has no markup for it; check the state keys and capture.attr against capture.config.json)' : '';
      return { ok, detail: `${r.n}/${want} cells, ${r.withBv} drawn` + (r.none.length ? '; drew nothing: ' + r.none.slice(0, 6).join(', ') : '') + hint };
    });
    await guard(B, 'Today: the frame is visible and holds the captured markup', async () => {
      const r = await page.evaluate(() => {
        const f = document.querySelector('.bl-cell-today .bl-today-frame');
        if (!f) return { frame: false };
        const b = f.getBoundingClientRect(), host = f.querySelector('.bl-island'), sr = host && host.shadowRoot;
        const body = sr && sr.querySelector('.lab-app-body');
        return { frame: true, w: Math.round(b.width), h: Math.round(b.height), shadow: !!sr, kids: body ? body.children.length : 0 };
      });
      return { ok: r.frame && r.w > 0 && r.h > 0 && r.shadow && r.kids > 0, detail: JSON.stringify(r) };
    });
    await guard(B, `lines: one per mode (${modes.length}), each reads back to the same line`, async () => {
      const ls = await lines();
      if (ls.length !== modes.length) return { ok: false, detail: `${ls.length} lines vs ${modes.length} modes` };
      const bad = await page.evaluate((a) => a.ls.map(function (t) {
        var lint = LAB.lintLine(t); if (!lint.ok) return 'lint: ' + lint.problems.join('; ');
        var p = LAB.parseLine(t); if (!p) return 'not parsed';
        var pm = p.mode || p.v.mode, back = LAB.lineOf(LAB.def(a.id), LAB.modeView(p.v, pm), pm);
        return back === t ? null : 'reads back as ' + back;
      }).filter(Boolean), { ls, id });
      return { ok: bad.length === 0, detail: bad.join(' | ') };
    });
    await guard(B, 'lines: every variant x density x mode, part look, option value, icon set, skin, pin and order round-trips', async () => {
      const r = await page.evaluate('(' + ROUNDTRIP_SRC + ')(' + JSON.stringify(id) + ')');
      return { ok: r.bad.length === 0, detail: `${r.n} lines; ` + r.bad.slice(0, 4).join(' | ') };
    });
    if (c.quick) { await finish(); return; }

    /* ---------- the ruling is honoured (or the recommendation is) ---------- */
    await guard(B, ruling ? 'ruling: lines, star, "Ruled" button and note follow rulings.js' : 'no ruling: star and "Recommended" button follow the block', async () => {
      const r = await page.evaluate((a) => {
        var def = LAB.def(a.id), V = LAB.view(), out = { problems: [] };
        var texts = Array.prototype.map.call(document.querySelectorAll('[data-testid=bl-line] .bl-ln'), function (x) { return x.textContent; });
        var strip = function (t) { return t.replace(/\s*\|\s*auto:.*$/, ''); };
        if (a.ruled) {
          var rl = LAB.ruling(a.id);
          rl.lines.forEach(function (l) {
            var p = LAB.parseLine(l); if (!p) { out.problems.push('ruling line not parsed: ' + l); return; }
            var m = p.mode || p.v.mode, canon = LAB.lineOf(def, LAB.modeView(p.v, m), m);
            if (!texts.some(function (t) { return strip(t) === strip(canon); })) out.problems.push('the page does not open on ' + strip(canon));
          });
          if (!document.querySelector('.bl-ruling .bl-ruled')) out.problems.push('no "Ruled" note under the lines');
        }
        var marked = LAB.markedVariant(a.id, V.mode), starred = Array.prototype.filter.call(document.querySelectorAll('#bl-rail .bl-var'), function (b) { return b.querySelector('.bl-rec'); }).map(function (b) { return b.getAttribute('data-v'); });
        /* with no ruling and no variant marked rec, nothing is starred on purpose: the first variant is only the default */
        var starAsked = a.ruled || a.anyRec;
        if (starAsked && (starred.length !== 1 || starred[0] !== marked)) out.problems.push('rail star on [' + starred + '], expected ' + marked);
        var want = a.ruled ? LAB.str('ruled') : LAB.str('recommended'), btn = document.querySelector('#bl-rail [data-bl-act=rec]');
        if (!btn || btn.textContent.trim() !== want) out.problems.push('rec button reads "' + (btn && btn.textContent.trim()) + '", expected "' + want + '"');
        var cell = document.querySelector('#bl-stage .bl-mx-row[data-variant="' + marked + '"] .bl-rec');
        if (starAsked && !cell) out.problems.push('no star on the ' + marked + ' row of the matrix');
        return out;
      }, { id, ruled: !!ruling, anyRec });
      return { ok: r.problems.length === 0, detail: r.problems.join(' | ') };
    });

    /* ---------- Focus: Today beside, the header, hover deps lights the rail ---------- */
    await guard(B, 'a cell click opens Focus: Today beside, header counts, the live piece, Escape returns', async () => {
      await click(`${MATRIX_CELL}[data-d="${N}"]`);
      const v = await view();
      const live = await page.$eval('.bl-live .bv', (e) => { const b = e.getBoundingClientRect(); return b.width > 0 && b.height > 0; }).catch(() => false);
      const caps = await page.$$eval('#bl-stage .bl-fig figcaption', (x) => x.map((e) => e.textContent));
      const okHead = /· \d+ \S+ · shows \d+ · folds \d+ · hides \d+/.test(caps[1] || ''), okToday = /Today/.test(caps[0] || '') && /not your picks/.test(caps[0] || '');
      await shot('focus');
      await page.keyboard.press('Escape'); await wait(60);
      const back = (await view()).view === 'matrix';
      return { ok: v.view === 'focus' && live && okHead && okToday && back, detail: `view=${v.view} live=${live} head="${caps[1]}" today="${caps[0]}" back=${back}` };
    });
    if (!hasFields) skip('hover deps: a marked field in Focus lights at least one rail control', 'the block declares no fields');
    else await guard(B, 'hover deps: a marked field in Focus lights at least one rail control', async () => {
      await click(`${MATRIX_CELL}[data-d="${N}"]`);
      await page.evaluate(() => { document.getElementById('bl-rail').scrollTop = 0; });
      await wait(120);
      const target = await page.evaluate(() => {
        const nodes = Array.prototype.slice.call(document.querySelectorAll('.bl-live [data-bl-f]'));
        const ok = nodes.map((n) => { const r = n.getBoundingClientRect(); return { f: n.getAttribute('data-bl-f'), x: r.left + r.width / 2, y: r.top + r.height / 2, a: r.width * r.height }; })
          .filter((o) => o.a > 4 && o.y > 0 && o.y < innerHeight && o.x < innerWidth).sort((p, q) => p.a - q.a);
        return ok[0] || null;
      });
      if (!target) return { ok: false, detail: 'no field is marked (data-bl-f) in the live piece at the top density: draw fields through ctx.f' };
      const tab0 = await openTabId();
      await page.mouse.move(target.x - 3, target.y - 3); await page.mouse.move(target.x, target.y, { steps: 3 }); await wait(320);
      /* the controls are counted wherever they sit: in the open pane, in a closed one (still in the page) or in the header options */
      const lit = await stageCount('#bl-rail .bl-dep, #bl-rail .bl-dep-here, #bl-rail .bl-dep-look, #bl-rail .bl-dep-all');
      /* a tab says how many of its pane's controls are lit (data-deps, a bare number), a hover opens no tab */
      const badge = await page.evaluate(() => {
        const bad = [];
        Array.prototype.forEach.call(document.querySelectorAll('#bl-rail [data-bl-rpane]'), (p) => {
          const id = p.getAttribute('data-bl-rpane'), k = p.querySelectorAll('.bl-dep, .bl-dep-here').length, t = document.querySelector('#bl-rail [data-bl-rtab="' + id + '"]');
          if (!t) return;
          const d = t.getAttribute('data-deps');
          if (k && d !== String(k)) bad.push(id + ': ' + k + ' lit, tab says ' + d);
          if (!k && d) bad.push(id + ': nothing lit, tab says ' + d);
        });
        return bad;
      });
      const tab1 = await openTabId();
      await page.mouse.move(700, 890); await page.keyboard.press('Escape'); await wait(60);
      const left = await page.evaluate(() => document.querySelectorAll('#bl-rail [data-deps], #bl-rail [data-away]').length);
      return { ok: lit >= 1 && badge.length === 0 && tab0 === tab1 && left === 0, detail: `field ${target.f} lit ${lit} rail controls` + (badge.length ? '; ' + badge.join(', ') : '') + (tab0 !== tab1 ? `; the hover opened tab ${tab1} (was ${tab0})` : '') + (left ? `; ${left} counts left after the pointer went` : '') };
    });
    /* the light a block declares (option.on): every box an option names, drawn in Focus, lights that option; the option
       outlines it back. A box the top density does not draw is listed, not failed (another state or density draws it) */
    const declared = (def.options || []).filter((o) => o.on && o.on.length);
    if (!declared.length) skip('declared light: each box an option names lights it in Focus, and the option outlines it', 'no option declares on');
    else await guard(B, 'declared light: each box an option names lights it in Focus, and the option outlines it', async () => {
      await click(`${MATRIX_CELL}[data-d="${N}"]`);
      const ids = [...new Set(declared.flatMap((o) => o.on))], bad = [], away = [];
      let tried = 0;
      for (const f of ids) {
        const opts = declared.filter((o) => o.on.includes(f)).map((o) => o.id);
        const at = await page.evaluate((a) => {
          const sel = (s) => typeof CSS !== 'undefined' && CSS.escape ? CSS.escape(s) : s;
          const n = [...document.querySelectorAll('.bl-live [data-bl-f="' + sel(a.f) + '"]')].filter((x) => { const r = x.getBoundingClientRect(); return r.width > 2 && r.height > 2; })[0];
          if (!n) return null;
          n.scrollIntoView({ block: 'center' });
          const r = n.getBoundingClientRect(), shown = a.opts.filter((o) => document.querySelector('#bl-rail [data-bl-rrow="opt:' + sel(o) + '"]'));
          return { x: r.left + Math.min(r.width / 2, 6), y: r.top + Math.min(r.height / 2, 6), shown };
        }, { f, opts });
        if (!at) { away.push(f); continue; }
        if (at.shown.length) tried++;
        await page.mouse.move(at.x - 2, at.y - 2); await page.mouse.move(at.x, at.y, { steps: 2 }); await wait(140);
        const dark = await page.evaluate((os) => os.filter((o) => { const e = document.querySelector('#bl-rail [data-bl-rrow="opt:' + o + '"]'); return !e || !/\bbl-dep(-here)?\b/.test(e.className); }), at.shown);
        if (dark.length) bad.push(f + ' does not light ' + dark.join(','));
        if (at.shown[0]) {
          const row = await page.$('#bl-rail [data-bl-rrow="opt:' + at.shown[0] + '"] button');
          if (row) { await openFor('#bl-rail [data-bl-rrow="opt:' + at.shown[0] + '"] button'); await row.hover(); await wait(80); if (!(await stageCount('#bl-stage [data-bl-f="' + f + '"].bl-hl'))) bad.push('option ' + at.shown[0] + ' does not outline ' + f); }
        }
      }
      await page.mouse.move(700, 890); await page.keyboard.press('Escape'); await wait(60);
      /* a box nothing reaches proves nothing: with none of them drawn (or none of their options shown) the guard fails */
      if (!tried) bad.push('no box an option names is drawn with its option shown at density ' + N);
      return { ok: bad.length === 0, detail: (bad.length ? bad.join(' | ') : tried + ' boxes light their options') + (away.length ? ' · not drawn at density ' + N + ': ' + away.join(',') : '') };
    });
    await guard(B, '"Mark fields" toggles the field marks', async () => {
      await openFor('[data-bl-toggle=marks]');
      await page.check('[data-bl-toggle=marks]'); await wait(60);
      const on = await page.evaluate(() => document.body.classList.contains('bl-marks'));
      await page.uncheck('[data-bl-toggle=marks]'); await wait(60);
      return { ok: on && !(await page.evaluate(() => document.body.classList.contains('bl-marks'))), detail: `on=${on}` };
    });
    await setView('matrix');

    /* ---------- go to it, Go back, Undo, Copy (check-go.mjs) ---------- */
    await checkGo({ ctx, page, guard, skip, B, id, N, labDir, wait, setView, reset, click, MATRIX_CELL });
    /* ---------- the three areas: the top bar, the rail's tab bands, the Use case panel (check-side.mjs) ---------- */
    await checkSide({ browser, ctx, page, guard, skip, B, id, def, labDir, side0 });

    /* ---------- Components ---------- */
    if ((def.parts || []).length) {
      await guard(B, 'Components: every look of every part drawn, none empty; hovering a look lights the rail', async () => {
        await click('#bl-top [data-bl-set=view][data-v=parts]');
        /* with screens, the parts the screen on show draws (the others are listed on theirs) */
        const v0 = await view(), listed = def.parts.filter((p) => _.partListed(def, v0, p));
        const want = listed.reduce((a, p) => a + p.styles.length, 0);
        const r = await page.$$eval('#bl-stage .bl-pcell', (xs) => ({ n: xs.length, withBv: xs.filter((x) => x.querySelector('.bv')).length }));
        const empty = await stageCount('#bl-stage .bl-pt-empty');
        const rows = await stageCount('#bl-stage .bl-pt-row');
        await shot('components');
        /* the first look in view: a go-to guard before this one can leave the stage scrolled past it, and a pointer moved to a
           box off the screen hovers nothing */
        await page.evaluate(() => { document.getElementById('bl-rail').scrollTop = 0; const c = document.querySelector('#bl-stage .bl-pcell'); if (c) c.scrollIntoView({ block: 'center' }); });
        await wait(100);
        const box = await (await page.$('#bl-stage .bl-pcell')).boundingBox();
        await page.mouse.move(box.x + 12, box.y + 12); await page.mouse.move(box.x + 16, box.y + 14); await wait(300);
        const lit = await stageCount('#bl-rail .bl-dep, #bl-rail .bl-dep-look, #bl-rail .bl-dep-all, #bl-rail .bl-dep-here');
        await page.mouse.move(700, 890);
        return { ok: r.n === want && r.withBv === want && empty === 0 && rows === listed.length && lit >= 1, detail: `${r.n}/${want} looks, ${r.withBv} drawn, ${empty} empty, ${rows} rows, ${lit} lit` };
      });
      await guard(B, 'Components: clicking a look puts it in the line and lights the cell', async () => {
        const pick = await page.evaluate(() => {
          const cs = Array.prototype.slice.call(document.querySelectorAll('#bl-stage .bl-pcell:not(.on)'));
          return cs.length ? { p: cs[0].getAttribute('data-bl-pcell'), s: cs[0].getAttribute('data-v') } : null;
        });
        if (!pick) return { ok: false, detail: 'every look is already the one drawn' };
        await click(`#bl-stage .bl-pcell[data-bl-pcell="${pick.p}"][data-v="${pick.s}"]`);
        const l = await lineNow();
        const on = await stageCount(`#bl-stage .bl-pcell.on[data-bl-pcell="${pick.p}"][data-v="${pick.s}"]`);
        return { ok: l.indexOf(` ${pick.p}.style=${pick.s}`) > 0 && on === 1, detail: `${pick.p}.style=${pick.s}; ` + clip(l, 120) };
      });
      await setView('matrix'); await reset();
      await guard(B, 'matrix still draws every cell after the look pick', async () => {
        const n = await stageCount(`${MATRIX_CELL} .bv`);
        return { ok: n === nVar * N, detail: `${n}/${nVar * N}` };
      });
    }

    /* ---------- pins, Recommended / Ruled, Load ---------- */
    await reset();   // Focus and the checks above moved the density: the base lines are the recommended ones
    const base = await lines();
    if (!hasFields) skip('a field pin changes the line, appears under "| pinned:" and leaves "| auto:"', 'the block declares no fields');
    else await guard(B, 'a field pin changes the line, appears under "| pinned:" and leaves "| auto:"', async () => {
      const row = await page.evaluate(() => {
        const rows = Array.prototype.slice.call(document.querySelectorAll('#bl-rail .bl-field[data-bl-row]')).filter((r) => r.getAttribute('data-bl-row') !== 'more');
        if (!rows.length) return null;
        return { f: rows[0].getAttribute('data-bl-row'), auto: rows[0].getAttribute('data-bl-state') || 'show' };
      });
      if (!row) return { ok: false, detail: 'the rail has no field rows' };
      const pin = row.auto === 'hide' ? 'show' : 'hide';
      await click(`#bl-rail [data-bl-field="${row.f}"][data-v="${pin}"]`);
      const l = await lineNow(), seg = l.split(' | ');
      const pinSeg = seg.filter((s) => /^pinned:/.test(s))[0] || '', autoSeg = seg.filter((s) => /^auto:/.test(s))[0] || '';
      const ok = new RegExp('(^|\\s)' + row.f.replace(/[.]/g, '\\.') + '=' + pin + '(\\s|$)').test(pinSeg) && autoSeg.indexOf(' ' + row.f + '=') < 0 && l !== base[modes.indexOf((await view()).mode)];
      return { ok, detail: `${row.f}=${pin}: ${clip(l.slice(l.indexOf('|')), 160)}` };
    });
    /* a field's size and face (0.8.0): set in the Fields tab, they reach the line under "| type:" and the stage draws them */
    if (!hasFields) skip('a field\'s size and face reach the line under "| type:" and draw on the stage', 'the block declares no fields');
    else await guard(B, 'a field\'s size and face reach the line under "| type:" and draw on the stage', async () => {
      await click('#bl-rail [data-bl-act=rec]');
      /* the key the row's own buttons set: the field, or with list columns (0.8.2) its first column */
      const fid = await page.evaluate(() => {
        const rows = Array.prototype.slice.call(document.querySelectorAll('#bl-rail .bl-field[data-bl-row]')).filter((r) => r.getAttribute('data-bl-row') !== 'more' && r.querySelector('[data-bl-tyopen]'));
        const on = rows.filter((r) => r.getAttribute('data-bl-state') === 'show')[0] || rows[0];
        return on ? on.querySelector('[data-bl-tyopen]').getAttribute('data-bl-tyopen') : null;
      });
      if (!fid) return { ok: false, detail: 'no Fields row carries the size and face buttons' };
      await click(`#bl-rail [data-bl-tyopen="${fid}"][data-v="font"]`);
      const font = await page.evaluate((f) => { const b = document.querySelector(`#bl-rail [data-bl-tyed="${f}"] [data-bl-tyfont]:not([data-v=""])`); return b ? b.getAttribute('data-v') : null; }, fid);
      if (!font) return { ok: false, detail: `${fid}: its editor drew no face` };
      await click(`#bl-rail [data-bl-tyed="${fid}"] [data-bl-tyfont][data-v="${font}"]`);
      /* the slider's release: a size no option is likely to name, so it stays the field's own */
      await page.evaluate((f) => { const r = document.querySelector(`#bl-rail input[data-bl-tyrange="${f}"]`); if (!r) return; r.value = '1.53125'; r.dispatchEvent(new Event('change', { bubbles: true })); }, fid);
      await wait(40);
      const l = await lineNow(), tSeg = l.split(' | ').filter((x) => /^type:/.test(x))[0] || '';
      const drawn = await page.evaluate((k) => {
        const tk = LAB._.typeKey(LAB._st.def, k), f = tk.fid || k;
        const n = Array.prototype.slice.call(document.querySelectorAll(`#bl-stage [data-bl-f="${f}"]`)).filter((x) => !x.closest('.bl-today-frame'))
          .map((x) => (!tk.col || x.matches(`[data-bl-tc="${tk.col}"]`) ? x : x.querySelector(`[data-bl-tc="${tk.col}"]`))).filter(Boolean)[0];
        if (!n) return null;
        const root = parseFloat(getComputedStyle(document.documentElement).fontSize);
        return Math.abs(parseFloat(getComputedStyle(n).fontSize) - 1.53125 * root) < 0.6;
      }, fid);
      const inLine = new RegExp('(^|\\s)' + fid.replace(/[.]/g, '\\.') + '=1\\.53125rem/' + font + '(\\s|$)').test(tSeg);
      await click('#bl-rail [data-bl-act=rec]');
      const cleared = !/ \| type:/.test(await lineNow());
      return { ok: inLine && drawn !== false && cleared, detail: `${fid}: ${clip(tSeg, 90)}; stage ${drawn === null ? 'draws it nowhere here' : drawn ? 'draws it' : 'does NOT draw it'}; Recommended ${cleared ? 'clears it' : 'keeps it'}` };
    });
    /* a section's batch (0.8.3): every section's band says how many rows are ticked and opens an editor that sets them all.
       Rows start unticked; a tick only selects (nothing changes); the batch opens on the biggest size set among the ticked and
       sets every ticked row; a row left out keeps its own */
    const secs = await page.evaluate(() => Array.prototype.map.call(document.querySelectorAll('#bl-rail .bl-fg-h[data-bl-lrow]'), (hd) => {
      const k = hd.getAttribute('data-bl-lrow');
      return { key: k, keys: Array.prototype.map.call(document.querySelectorAll(`#bl-rail .bl-tk[data-bl-tytick="${k}"]`), (b) => b.getAttribute('data-v').slice(4)) };
    }));
    const sec = secs.filter((x) => x.keys.length >= 3)[0] || secs.filter((x) => x.keys.length >= 2)[0];
    if (!sec) skip('a section\'s batch sets the ticked rows', hasFields ? 'no section has two rows' : 'the block declares no fields');
    else await guard(B, 'a section\'s batch sets the ticked rows', async () => {
      await click('#bl-rail [data-bl-act=rec]');
      const key = sec.key, A = sec.keys.slice(0, Math.max(1, Math.min(2, sec.keys.length - 1))), Bk = sec.keys.slice(A.length, A.length + 1);
      const ticked = async () => page.evaluate((k) => document.querySelectorAll(`#bl-rail .bl-tk.on[data-bl-tytick="${k}"]`).length, key);
      const count = async () => page.evaluate((k) => { const b = document.querySelector(`#bl-rail [data-bl-tyopen="${k}"][data-v="batch"]`); return b ? b.querySelector('b').textContent : null; }, key);
      const xOf = async () => page.evaluate((k) => !!document.querySelector(`#bl-rail .bl-batch-x[data-bl-tytick="${k}"]`), key);
      const startNone = (await ticked()) === 0 && (await count()) === '0' && !(await xOf());
      for (const k of A) await click(`#bl-rail .bl-tk[data-bl-tytick="${key}"][data-v="key:${k}"]`);
      const seg = async () => (await lineNow()).split(' | ').filter((x) => /^type:/.test(x))[0] || '';
      const quiet = !(await seg()) && (await count()) === String(A.length);
      await click(`#bl-rail [data-bl-tyopen="${key}"][data-v="batch"]`);
      await page.evaluate((k) => { const r = document.querySelector(`#bl-rail input[data-bl-tyrange="${k}"]`); if (!r) return; r.value = '1.53125'; r.dispatchEvent(new Event('change', { bubbles: true })); }, key);
      await wait(40);
      const at = (s, k, v) => new RegExp('(^|\\s)' + k.replace(/[.]/g, '\\.') + '=' + v.replace(/[.]/g, '\\.') + '(/|\\s|$)').test(s);
      const has = (s, k) => new RegExp('(^|\\s)' + k.replace(/[.]/g, '\\.') + '=').test(s);
      const s1 = await seg(), aMiss = A.filter((k) => !at(s1, k, '1.53125rem')), bSet = Bk.filter((k) => has(s1, k));
      /* the biggest: one ticked row set bigger on its own, the batch opens on it */
      await page.evaluate((k) => LAB.setType(k, 'size', '2rem'), A[A.length - 1]);
      await wait(40);
      const big = await page.evaluate((k) => { const o = document.querySelector(`#bl-rail [data-bl-tyed="${k}"] .bl-ty-v`); return o ? o.textContent : ''; }, key);
      /* a row ticked after changes nothing until the batch is set again */
      let bQuiet = true;
      if (Bk.length) { await click(`#bl-rail .bl-tk[data-bl-tytick="${key}"][data-v="key:${Bk[0]}"]`); bQuiet = !has(await seg(), Bk[0]); }
      const font = await page.evaluate((k) => { const b = document.querySelector(`#bl-rail [data-bl-tyed="${k}"] [data-bl-tyfont]:not([data-v=""])`); return b ? b.getAttribute('data-v') : null; }, key);
      if (font) await click(`#bl-rail [data-bl-tyed="${key}"] [data-bl-tyfont][data-v="${font}"]`);
      const s2 = await seg(), fMiss = font ? A.concat(Bk).filter((k) => !new RegExp('(^|\\s)' + k.replace(/[.]/g, '\\.') + '=[^\\s]*/' + font + '(\\s|$)').test(s2)) : [];
      const rest = sec.keys.slice(A.length + Bk.length).filter((k) => has(s2, k));
      /* the × after the count (0.8.4) unticks them all and keeps what was set */
      const xShown = await xOf();
      if (xShown) await click(`#bl-rail .bl-batch-x[data-bl-tytick="${key}"]`);
      const xCleared = xShown && (await ticked()) === 0 && (await count()) === '0' && !(await xOf()) && !!(await seg());
      await click('#bl-rail [data-bl-act=rec]');
      const cleared = !/ \| type:/.test(await lineNow()) && (await ticked()) === 0;
      return { ok: startNone && quiet && !aMiss.length && !bSet.length && /^2rem/.test(big) && bQuiet && !fMiss.length && !rest.length && xCleared && cleared,
        detail: `${key.slice(1)}: ${startNone ? 'starts unticked' : 'does NOT start unticked'}; ticks ${quiet ? 'only select' : 'CHANGE the line'}; batch 1.53125rem ${aMiss.length ? 'missing ' + aMiss.join(' ') : 'on ' + A.length + ' ticked'}${bSet.length ? ', ALSO on ' + bSet.join(' ') : ''}; opens on the biggest "${big}"; ` +
          `a row ticked after ${bQuiet ? 'waits' : 'changed'}; face ${font || 'none'} ${fMiss.length ? 'missing ' + fMiss.join(' ') : 'on every ticked'}${rest.length ? '; unticked set: ' + rest.join(' ') : ''}; × ${xCleared ? 'unticks all, keeps what was set' : xShown ? 'does NOT untick all, or drops what was set' : 'MISSING'}; Recommended ${cleared ? 'clears' : 'keeps some'}` };
    });
    await guard(B, ruling ? '"Ruled" restores the exact lines and clears the saved ones' : '"Recommended" restores the exact lines and clears the saved ones', async () => {
      await click('#bl-rail [data-bl-act=rec]');
      const back = await lines();
      const key = config.storage + ':' + id;
      const saved = await page.evaluate((k) => { try { return localStorage.getItem(k); } catch (e) { return 'unreadable'; } }, key);
      return { ok: back.join('\n') === base.join('\n') && saved === null, detail: `same=${back.join('\n') === base.join('\n')} saved=${saved === null ? 'none' : clip(saved, 60)}` };
    });
    await guard(B, 'Load: pasted lines round-trip, also run together on one line; unknown text is refused', async () => {
      if (nLay > 1) await click(`#bl-rail [data-bl-set=variant][data-v="${layouts.filter((v) => v.id !== (base[0].match(/variant=(\S+)/) || [])[1])[0].id}"]`);
      await page.evaluate(() => { var f = document.querySelector('#bl-rail .bl-field[data-bl-row]:not([data-bl-row=more]) [data-bl-field][data-v=hide]'); if (f) f.click(); });
      await wait(40);
      const mine = await lines();
      await click('#bl-rail [data-bl-act=rec]');
      await page.fill('#bl-rail .bl-paste', mine.join('\n')); await click('#bl-rail [data-bl-act=load]');
      const a = (await lines()).join('\n') === mine.join('\n');
      await click('#bl-rail [data-bl-act=rec]');
      await page.fill('#bl-rail .bl-paste', mine.join(' ')); await click('#bl-rail [data-bl-act=load]');
      const b = (await lines()).join('\n') === mine.join('\n');
      await page.fill('#bl-rail .bl-paste', 'this is not a line'); await click('#bl-rail [data-bl-act=load]');
      const bad = await page.$eval('#bl-rail .bl-paste', (e) => e.classList.contains('bl-bad'));
      await page.fill('#bl-rail .bl-paste', '');            /* leave the paste box empty for what follows */
      await click('#bl-rail [data-bl-act=rec]');
      return { ok: a && b && bad && nVar > 0, detail: `newline=${a} run-together=${b} refused=${bad}` };
    });
    if (modes.length > 1) {
      await guard(B, 'a mode switch keeps both lines; each mode keeps its own pick', async () => {
        await reset();
        const l0 = await lines(), other = modes[1];
        await click(modeBtn(other));
        const l1 = await lines();
        const keeps = l1.length === modes.length && l1.join('\n') === l0.join('\n');
        const a = await page.evaluate(() => LAB.view().variant);
        const other2 = layouts.filter((v) => v.id !== a)[0];
        if (other2) await click(`#bl-rail [data-bl-set=variant][data-v="${other2.id}"]`);
        const l2 = await lines();
        await click(modeBtn(modes[0]));
        const l3 = await lines();
        const own = !other2 || (l2[0] === l0[0] && l2[1] !== l0[1] && l3.join('\n') === l2.join('\n'));
        await reset();
        return { ok: keeps && own && /mode=/.test(l2[1] || ''), detail: `kept=${keeps} own=${own}` };
      });
    }

    /* ---------- options, states ---------- */
    for (const o of def.options || []) {
      await guard(B, `option ${o.id}: every value draws (none empty) and non-default values reach the line`, async () => {
        const bad = [];
        /* an option the rail shows only under another option's value (when) or another variant (only) is shown first */
        for (const [k, vs] of Object.entries(o.when || {})) {
          const s = `${OPTS} [data-bl-opt="${k}"][data-v="${vs[0]}"]`;
          if (await page.$(s)) await click(s); else { await page.evaluate((a) => LAB.setOpt(a[0], a[1]), [k, vs[0]]); await wait(30); }
        }
        /* an option only a screen's own variant draws is shown on that screen; one the screen on show leaves out (a part's on
           another screen, def.unlisted) on the first screen that lists it */
        const own = o.only && _.screenAt(def, o.only[0]);
        if (own) await toScreen(own.id);
        else if (o.only && o.only.indexOf((await view()).variant) < 0) await click(`#bl-rail [data-bl-set=variant][data-v="${o.only[0]}"]`);
        if (def.screens && !(await page.$(`${OPTS} [data-bl-opt="${o.id}"]`))) {
          for (const s of def.screens) { await toScreen(s.id); await wait(30); if (await page.$(`${OPTS} [data-bl-opt="${o.id}"]`)) break; }
        }
        for (const val of o.values) {
          const sel = `${OPTS} [data-bl-opt="${o.id}"][data-v="${val[0]}"]`;
          if (!(await page.$(sel))) { bad.push(`${val[0]}: no rail control`); continue; }
          await click(sel);
          const none = await stageCount('#bl-stage .bv-none');
          const l = await lineNow(), v = await view();
          const inLine = o.noLine || (o.only && o.only.indexOf(v.variant) < 0) || val[0] === o.def || l.indexOf(` ${o.id}=${val[0]} `) > 0 || l.indexOf(` ${o.id}=${val[0]}`) === l.length - (` ${o.id}=${val[0]}`).length;
          if (none) bad.push(`${val[0]}: ${none} cells drew nothing`);
          if (!inLine) bad.push(`${val[0]}: not in the line`);
        }
        if (def.screens) await toScreen(def.screens[0].id);
        await click('#bl-rail [data-bl-act=rec]');
        return { ok: bad.length === 0, detail: bad.join(' | ') };
      });
    }
    if (def.states.length > 1) {
      await guard(B, `states: all ${def.states.length} preview states draw every cell`, async () => {
        const bad = [];
        for (const s of def.states) {
          await page.evaluate((k) => LAB.set('state', k), s.key); await wait(30);
          const r = await page.$$eval(MATRIX_CELL, (cs) => ({ n: cs.length, none: cs.filter((x) => x.querySelector('.bv-none')).length }));
          if (r.none || r.n !== nVar * N) bad.push(`${s.key}: ${r.none} of ${r.n} cells drew nothing`);
        }
        await page.evaluate((k) => LAB.set('state', k), def.states[0].key);
        return { ok: bad.length === 0, detail: bad.join(' | ') };
      });
    }

    /* ---------- screens (def.screens): each draws, the Screen row moves the stage, Shape keeps the layouts ---------- */
    if (def.screens) {
      await guard(B, `screens: each of the ${def.screens.length} draws every cell, the Screen row presses it, Shape keeps the ${nLay} layouts, the lines do not move`, async () => {
        const bad = [], l0 = await lines();
        for (const s of def.screens) {
          await click(`#bl-side [data-bl-set=screen][data-v="${s.id}"]`);
          const v = await view(), want = _.screenSet(def, s).length * N;
          const r = await page.$$eval(MATRIX_CELL, (cs) => ({ n: cs.length, none: cs.filter((x) => x.querySelector('.bv-none')).length }));
          const pressed = await page.$$eval('#bl-side [data-bl-set=screen][aria-pressed=true]', (xs) => xs.map((x) => x.getAttribute('data-v')));
          const vars = await stageCount('#bl-rail .bl-var');
          if (v.screen !== s.id) bad.push(`${s.id}: the stage is on ${v.screen}`);
          if (r.n !== want || r.none) bad.push(`${s.id}: ${r.n}/${want} cells, ${r.none} drew nothing`);
          if (pressed.join() !== s.id) bad.push(`${s.id}: the Screen row presses ${pressed.join() || 'nothing'}`);
          if (vars !== nLay) bad.push(`${s.id}: Shape lists ${vars} (want the ${nLay} layouts)`);
          if ((await lines()).join('\n') !== l0.join('\n')) bad.push(`${s.id}: picking the screen changed the lines`);
        }
        await toScreen(def.screens[0].id); await wait(30);
        return { ok: bad.length === 0, detail: bad.slice(0, 5).join(' | ') || def.screens.map((s) => s.id).join(', ') + ' each draw' };
      });
    }
    /* ---------- the Look tab in sections (def.lookGroups): Show, and a part named under another section ---------- */
    if (def.lookGroups) {
      await guard(B, 'Look sections: each Show puts its screen on the stage; a part named under another section goes to its row and lights it', async () => {
        const bad = [];
        await openFor('#bl-rail [data-bl-lgroup]');
        const shows = await page.$$eval('#bl-rail [data-bl-show]', (xs) => [...new Set(xs.map((x) => x.getAttribute('data-bl-show')))]);
        for (const sid of shows) {
          const sel = `#bl-rail [data-bl-show="${sid}"]`;
          if (!(await page.$(sel))) continue;
          await click(sel);
          const v = await view();
          if (v.screen !== sid) bad.push(`Show ${sid}: the stage is on ${v.screen}`);
          if (await page.$(sel)) bad.push(`Show ${sid}: still offered with its screen on show`);
        }
        if (def.screens) { await toScreen(def.screens[0].id); await wait(30); }
        const refs = await page.$$eval('#bl-rail [data-bl-goto]', (xs) => [...new Set(xs.map((x) => x.getAttribute('data-bl-goto')))]);
        for (const pid of refs.slice(0, 4)) {
          await page.evaluate(() => { document.getElementById('bl-rail').scrollTop = 0; });
          await click(`#bl-rail [data-bl-goto="${pid}"]`);
          await wait(700);   /* the row scrolls in smoothly */
          const r = await page.evaluate((p) => {
            const row = document.querySelector('#bl-rail .bl-part[data-bl-prow="' + p + '"]'), rail = document.getElementById('bl-rail');
            if (!row) return null;
            const a = row.getBoundingClientRect(), b = rail.getBoundingClientRect();
            return { lit: row.classList.contains('bl-rgo'), seen: a.bottom > b.top && a.top < b.bottom };
          }, pid);
          if (!r) bad.push(`${pid}: named, but it has no row of its own`);
          else if (!r.lit || !r.seen) bad.push(`${pid}: its row lit=${r.lit}, in view=${r.seen}`);
        }
        return { ok: bad.length === 0 && shows.length + refs.length > 0, detail: bad.slice(0, 5).join(' | ') || `${shows.length} Show, ${refs.length} part(s) named under another section` };
      });
    }

    /* ---------- the Order card: drag, keys ---------- */
    if ((def.order || []).length) {
      await guard(B, 'Order card: a part drags to another region and the arrow keys move it', async () => {
        const shapes = [];
        for (const v of layouts) {
          await page.evaluate((x) => LAB.set('variant', x), v.id);
          const chips = await stageCount('#bl-rail [data-bl-item]');
          if (chips >= 2) { shapes.push(v.id); break; }
        }
        if (!shapes.length) return { ok: true, detail: 'skipped: no variant calls ctx.arrange, so the Order card has nothing to drag (a variant that lays itself out ignores the arrangement; declare order only for parts a variant arranges)' };
        await openFor('#bl-rail [data-bl-item]');
        await page.evaluate(() => { document.getElementById('bl-rail').scrollTop = 0; });
        const plan = await page.evaluate(() => {
          var regs = Array.prototype.slice.call(document.querySelectorAll('#bl-rail [data-bl-region]:not([data-bl-region=new])'));
          var chips = [], i, j; for (i = 0; i < regs.length; i++) { var cs = regs[i].querySelectorAll('[data-bl-item]'); for (j = 0; j < cs.length; j++) chips.push({ id: cs[j].getAttribute('data-bl-item'), r: i }); }
          var src = chips[chips.length - 1], to = regs.length > 1 ? (src.r === 0 ? 1 : 0) : 'new';
          return { src: src.id, to: String(to), regions: regs.length };
        });
        const before = (await view()).order;
        const dragged = page.locator(`#bl-rail [data-bl-item="${plan.src}"]`), target = page.locator(`#bl-rail [data-bl-region="${plan.to}"]`);
        let how = 'native drag';
        await dragged.dragTo(target, { timeout: 5000 }).catch(() => null); await wait(120);
        let after = (await view()).order;
        if (after === before) {
          how = 'synthetic drag events (the native drag moved nothing)';
          await page.evaluate((p) => {
            var el = document.querySelector('#bl-rail [data-bl-item="' + p.src + '"]'), tg = document.querySelector('#bl-rail [data-bl-region="' + p.to + '"]');
            var dt = new DataTransfer(), r = tg.getBoundingClientRect(), o = { bubbles: true, cancelable: true, dataTransfer: dt, clientX: r.left + 10, clientY: r.bottom - 4 };
            el.dispatchEvent(new DragEvent('dragstart', o)); tg.dispatchEvent(new DragEvent('dragover', o)); tg.dispatchEvent(new DragEvent('drop', o)); el.dispatchEvent(new DragEvent('dragend', o));
          }, plan);
          await wait(120); after = (await view()).order;
        }
        const dragOk = after !== before && after !== '' && (await lineNow()).indexOf(' order=') > 0;
        await click('#bl-rail [data-bl-act=rec]');
        /* Recommended may return to a variant that lays itself out (no chips): go back to the one that has them */
        await page.evaluate((x) => LAB.set('variant', x), shapes[0]); await wait(60);
        /* the keys: the first chip down one step */
        const first = await page.$eval('#bl-rail [data-bl-item]', (e) => e.getAttribute('data-bl-item')).catch(() => null);
        if (!first) return { ok: false, detail: `drag ${plan.src} -> ${plan.to}: ${dragOk}; but variant ${shapes[0]} shows no Order chips after Recommended, so the arrow keys could not be tried` };
        const k0 = (await view()).order;
        await openFor(`#bl-rail [data-bl-item="${first}"]`);
        await page.focus(`#bl-rail [data-bl-item="${first}"]`); await page.keyboard.press('ArrowDown'); await wait(80);
        const k1 = (await view()).order, kept = await page.evaluate(() => !!document.activeElement && document.activeElement.hasAttribute('data-bl-item'));
        await click('#bl-rail [data-bl-act=rec]');
        return { ok: dragOk && k1 !== k0 && kept, detail: `drag ${plan.src} -> ${plan.to} via ${how}: ${dragOk}; arrow moves=${k1 !== k0} focus kept=${kept}` };
      });
      await reset();
    }

    /* ---------- skins, themes ---------- */
    for (const s of config.skins) {
      await guard(B, `skin ${s.id}: matrix and Components draw with 0 errors and every piece wears bv-skin-${s.id}`, async () => {
        take();
        await page.evaluate((x) => LAB.set('skin', x), s.id); await wait(60);
        const skin = s.id;
        const wear = await page.$$eval('#bl-stage .bv', (xs, k) => ({ n: xs.length, off: xs.filter((x) => !x.classList.contains('bv-skin-' + k)).length }), skin);
        const none = await stageCount('#bl-stage .bv-none');
        const l = await lineNow();
        let pw = { n: 0, off: 0 };
        if ((def.parts || []).length) { await setView('parts'); pw = await page.$$eval('#bl-stage .bl-pcell .bv', (xs, k) => ({ n: xs.length, off: xs.filter((x) => !x.classList.contains('bv-skin-' + k)).length }), skin); await setView('matrix'); }
        await shot('skin-' + s.id);
        const e = take();
        return { ok: wear.n >= nVar * N && wear.off === 0 && pw.off === 0 && none === 0 && l.indexOf(' skin=' + s.id) > 0 && e.length === 0, detail: `${wear.n} pieces, ${wear.off + pw.off} not wearing it, ${none} empty, line skin ${l.indexOf(' skin=' + s.id) > 0}` + (e.length ? '; ' + e.join(' | ') : '') };
      });
    }
    await page.evaluate((x) => LAB.set('skin', x), config.skins[0].id);
    for (const t of ['dark', 'light']) {
      await guard(B, `chrome theme ${t}: renders with 0 errors, text >= 10px, readable contrast`, async () => {
        take();
        await page.evaluate((x) => document.documentElement.setAttribute('data-theme', x), t); await wait(120);
        const sample = async () => page.evaluate('(' + function (cf, theme) {
          var contrast = eval(cf), out = { small: [], low: [], bg: getComputedStyle(document.body).backgroundColor };
          document.querySelectorAll('#bl-top *, #bl-rail *').forEach(function (el) {
            var own = Array.prototype.some.call(el.childNodes, function (n) { return n.nodeType === 3 && n.textContent.trim(); });
            if (own && parseFloat(getComputedStyle(el).fontSize) < 10) out.small.push((el.className || el.tagName) + ':' + getComputedStyle(el).fontSize);
          });
          var sample = ['#bl-top .bl-brand', '#bl-top .bl-pieces a.on', '#bl-rail h2', '#bl-rail .bl-card-t', '#bl-rail .bl-rtab', '#bl-rail .bl-rpane-h', '#bl-rail .bl-btn', '#bl-rail .bl-fl', '#bl-stage .bl-mx-label b', '#bl-stage .bl-dim'];
          sample.forEach(function (s) {
            Array.prototype.forEach.call(document.querySelectorAll(s), function (el) {
              if (!el.offsetParent) return;
              var c = contrast(el); if (c != null && c < 4.5) out.low.push(s + (el.closest('.bl-card') ? '(' + el.closest('.bl-card').getAttribute('data-card') + ')' : '') + ' ' + c.toFixed(1));
            });
          });
          void theme; return out;
        }.toString() + ')(' + JSON.stringify(CONTRAST_FN) + ',' + JSON.stringify(t) + ')');
        /* each tab in turn: only the open pane is on screen, so the others are read when their tab is open */
        const tabIds = await page.$$eval('#bl-rail .bl-rtab', (xs) => xs.map((x) => x.getAttribute('data-bl-rtab')));
        const was = await openTabId();
        let r = await sample();
        for (const tb of tabIds) {
          await page.click(`#bl-rail [data-bl-rtab="${tb}"]`); await wait(60);
          const q = await sample();
          r = { bg: r.bg, small: r.small.concat(q.small.filter((x) => r.small.indexOf(x) < 0)), low: r.low.concat(q.low.filter((x) => r.low.indexOf(x) < 0)) };
        }
        if (was) { await page.click(`#bl-rail [data-bl-rtab="${was}"]`); await wait(40); }
        c.themeBg = c.themeBg || {}; (c.themeBg[id] = c.themeBg[id] || {})[t] = r.bg;
        await shot('theme-' + t);
        const e = take();
        return { ok: e.length === 0 && r.small.length === 0 && r.low.length === 0, detail: `bg ${r.bg}` + (r.small.length ? '; small: ' + r.small.slice(0, 3).join(',') : '') + (r.low.length ? '; low contrast: ' + r.low.join(', ') : '') + (e.length ? '; ' + e.join(' | ') : '') };
      });
    }
    await guard(B, 'the two chrome themes differ (data-theme takes effect)', async () => {
      const t = (c.themeBg || {})[id] || {};
      return { ok: !!t.dark && !!t.light && t.dark !== t.light, detail: JSON.stringify(t) };
    });
    await page.evaluate((x) => { if (x === 'dark' || x === 'light') document.documentElement.setAttribute('data-theme', x); else document.documentElement.removeAttribute('data-theme'); }, config.theme);

    /* ---------- fit, copy ---------- */
    await guard(B, 'no piece is wider than its cell (matrix and Components)', async () => {
      const wide = async () => page.evaluate(() => {
        var out = [];
        Array.prototype.forEach.call(document.querySelectorAll('#bl-stage .bl-cell'), function (cell) {
          var cb = cell.getBoundingClientRect(), tag = cell.getAttribute('data-bl-cell') || cell.getAttribute('data-bl-pcell') || 'today';
          Array.prototype.forEach.call(cell.querySelectorAll('.bv, .bl-island'), function (b) { var r = b.getBoundingClientRect(); if (r.width && (r.right > cb.right + 1.5 || r.left < cb.left - 1.5)) out.push(tag + '@' + (cell.getAttribute('data-d') || cell.getAttribute('data-v') || '') + ' +' + Math.round(Math.max(r.right - cb.right, cb.left - r.left)) + 'px'); });
        });
        return out;
      });
      /* measured as the page opens: the panel folded where the lab folds it at this width (useCaseFoldUnder) */
      const fold = side0.want && await page.evaluate(() => { const R = LAB._.rail; if (R.sideShut()) return false; R.sideFold(true); return true; });
      if (fold) await wait(150);
      const a = await wide(); let b = [];
      if ((def.parts || []).length) { await setView('parts'); b = await wide(); await setView('matrix'); }
      if (fold) { await page.evaluate(() => LAB._.rail.sideFold(false)); await wait(80); }
      return { ok: a.length + b.length === 0, detail: a.concat(b).slice(0, 6).join(', ') };
    });
    await guard(B, 'Copy says "Copied" in the live region', async () => {
      await click('#bl-rail [data-bl-act=copy]');
      await page.waitForFunction(() => { var l = document.getElementById('bl-live'); return l && /Copied/i.test(l.textContent); }, null, { timeout: 2500 });
      return { ok: true };
    });
    await shot('matrix');

    /* ---------- 390px: no sideways scroll, the rail is a drawer ---------- */
    await guard(B, '390px: no horizontal scroll in any view, the rail is a closed drawer and its toggle opens it', async () => {
      const phone = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
      try {
        const Q = await openPage(phone, fileUrl(labDir, id + '.html'));
        const ov = () => Q.page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth && document.body.scrollWidth <= document.documentElement.clientWidth);
        const bad = [];
        for (const v of (def.parts || []).length ? ['matrix', 'focus', 'parts'] : ['matrix', 'focus']) {
          await Q.page.evaluate((x) => LAB.set('view', x), v); await Q.page.waitForTimeout(80);
          if (!(await ov())) bad.push(v + ' scrolls sideways');
        }
        await Q.page.evaluate(() => LAB.set('view', 'matrix'));
        const closed = await Q.page.evaluate(() => { var r = document.getElementById('bl-rail'); return !r.classList.contains('bl-rail-open') && r.getBoundingClientRect().height < 90; });
        await Q.page.click('#bl-rail .bl-rail-toggle'); await Q.page.waitForTimeout(120);
        const opened = await Q.page.evaluate(() => document.getElementById('bl-rail').classList.contains('bl-rail-open') && document.querySelector('.bl-rail-toggle').getAttribute('aria-expanded') === 'true');
        if (!(await ov())) bad.push('the open rail scrolls sideways');
        /* the drawer: the layout picker is the Layout card above the tabs (the top bar's is hidden), and each tab opens its pane */
        const dr = await Q.page.evaluate(() => {
          const vis = Array.prototype.slice.call(document.querySelectorAll('[data-bl-set=mode]')).filter((b) => b.offsetParent !== null);
          return { vis: vis.length, inDrawer: vis.every((b) => !!b.closest('#bl-rail')), tabs: Array.prototype.map.call(document.querySelectorAll('#bl-rail .bl-rtab'), (t) => t.getAttribute('data-bl-rtab')) };
        });
        if (modes.length > 1 && (dr.vis !== modes.length || !dr.inDrawer)) bad.push(`the drawer shows ${dr.vis} mode buttons (inside the rail: ${dr.inDrawer}), want ${modes.length} in the drawer`);
        if (modes.length < 2 && dr.vis) bad.push('a mode picker with a single mode');
        for (const t of dr.tabs) {
          await Q.page.click(`#bl-rail [data-bl-rtab="${t}"]`); await Q.page.waitForTimeout(50);
          const shown = await Q.page.evaluate((id) => { const p = document.querySelector('#bl-rail [data-bl-rpane="' + id + '"]'); return !!p && !p.hasAttribute('hidden') && p.offsetParent !== null; }, t);
          if (!shown) bad.push(`tab ${t}: its pane is not showing in the drawer`);
          if (!(await ov())) bad.push(`tab ${t}: the drawer scrolls sideways`);
        }
        if (c.shots) { await Q.page.screenshot({ path: path.join(c.outDir, `${id}-390-rail.png`) }); }
        const e = Q.take();
        if (!closed) bad.push('the rail does not start closed'); if (!opened) bad.push('the toggle does not open it'); if (e.length) bad.push(e.join(' | '));
        return { ok: bad.length === 0, detail: bad.join('; ') };
      } finally { await phone.close(); }
    });

    await iconsCheck();   // before the next test leaves this page: the misses are remembered per page

    /* ---------- a pasted line for another block opens that block ---------- */
    const other = config.blocks.map((b) => b.id).filter((x) => x !== id && LAB.def(x))[0];
    if (other) {
      await guard(B, `a pasted line for block "${other}" opens its page`, async () => {
        await reset(); take();
        const od = LAB.def(other), text = LAB.text(other, LAB.defaults(other)).split('\n')[0];
        await page.fill('#bl-rail .bl-paste', text);
        await Promise.all([page.waitForURL(new RegExp(other + '\\.html'), { timeout: 5000 }), page.click('#bl-rail [data-bl-act=load]')]);
        await page.waitForSelector('#bl-stage .bl-mx', { timeout: 5000 });
        const e = take();
        return { ok: e.length === 0 && !!od, detail: page.url().split('/').pop() + (e.length ? ' ' + e.join(' | ') : '') };
      });
    }
    await finish();

    /* the closing assertions of every run */
    async function iconsCheck() {
      if (iconsDone) return;
      iconsDone = true;
      await guard(B, 'no missing icons, no registry problems', async () => {
        const r = await page.evaluate(() => ({ miss: LAB.missingIcons ? LAB.missingIcons() : [], problems: LAB.problems.slice() })).catch(() => ({ miss: [], problems: [] }));
        const how = r.miss.length ? `missing icon${r.miss.length > 1 ? 's' : ''}: ${r.miss.join(', ')} (block ${id}). Add ${r.miss.length > 1 ? 'them' : 'it'} with LAB.icons({ "${r.miss[0]}": "<svg inner markup>" }) in ${id}.js, or into the kit with tools/build-icons.mjs <lucide-react-dir> --add ${r.miss.join(',')}; list the names the kit has with: node tools/icons.mjs [filter] <lab-dir>` : '';
        return { ok: r.miss.length === 0 && r.problems.length === 0, detail: [how, r.problems.join(' | ')].filter(Boolean).join(' ') };
      });
    }
    async function finish() {
      const e = take();
      rec(B, 'no page/console errors across the whole run', e.length === 0, e.join(' | '));
      await iconsCheck();
    }
  } finally { await ctx.close(); }
}
