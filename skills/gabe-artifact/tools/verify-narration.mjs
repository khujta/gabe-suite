/* gabe-artifact · recorded-narration gate (H7, engine "recorded")
 *
 * Proves a narrated page works before it is published: the dock is ONE sticky bar in the flow — sections menu, Play all
 * and Next as named icons, the player, the cog riding at its right — and nothing on the page is fixed
 * (operator 2026-10-05); the menu lists every section with its icon, hides until asked, moves focus in, walks on the
 * arrows, and closes on Escape (focus back), an outside click and the cog; every clip has a duration and one timing per spoken word;
 * the spoken text carries no digit, id or symbol (a number pair, script v4, is read by its spoken side — data-say — and the
 * page's shown number must carry spoken words); (script v2) every section shows its whole script with
 * at least one figure between the paragraphs, and the figure tied to the paragraph under the voice goes live; the player plays the section in view, seeks from the dock and from a
 * section's own bar, restarts, steps next and back, stops, starts over, chains on Play all, changes speed and keeps it
 * across clips, and answers the space bar; (script v3) a cue word steps its figure — data-step, the named part "now" —
 * and stop returns every figure whole; the reading wave lights the word the timings predict, with its neighbours,
 * on ONE copy of each word — and narrows to the current word under reduced motion or Motion: Paused; nothing in the
 * dock or the transcript falls under 12px; the page reflows at 390px with the menu inside the screen and no dock
 * control overlapping another. The wave's words are the transcript's (.tx > p > .w): a figure's own .w is not a word,
 * and the wave stays on the voice past it.
 *
 * A page of one section runs every check one section can answer; the checks that need a second (the arrows walking
 * the rows, Next, next and previous, Play all chaining) print SKIP with the reason and are never counted as passed.
 *
 * Usage:  node tools/verify-narration.mjs <page.html>
 * Audio really plays (headless Chromium, autoplay allowed), so the run takes ~40 s. Run it alone (WSL2 rule).
 * Exit 0 = every check passed; 1 = a check failed; 2 = the gate could not run.
 * Spec: references/narration.md §7. Built from the reference kit's player test (handoff 2026-10-03, ptest.mjs).
 */
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

if (!process.argv[2] || !existsSync(resolve(process.argv[2]))) { console.error('usage: node verify-narration.mjs <page.html>'); process.exit(2); }
const target = resolve(process.argv[2]);
const html = await readFile(target, 'utf8');
const results = [];
const check = (name, ok, detail) => {
  results.push({ name, ok: !!ok });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail !== undefined && detail !== '' ? `  — ${detail}` : ''}`);
};
/* a check this page cannot answer (one section has no next) — said out loud, and never counted as passed */
const skipped = [];
const skip = (name, why) => { skipped.push(name); console.log(`SKIP  ${name}  — ${why}`); };
/* What a moving stage's frame is made of — the SAME two lists as verify-motion.mjs (tests/artifact-motion fails if they
   part). 1.9.0's rest frame read size, opacity, transform and background only: a line drawn by stroke-dashoffset could
   rest undrawn, or stop half-drawn, and pass; so could a path's d, a shape's points, a fill or a colour. */
const FP_STYLE = ['transform', 'opacity', 'strokeDashoffset', 'r', 'd', 'fill', 'stroke', 'color', 'backgroundColor', 'borderColor'];
const FP_ATTR = ['d', 'points', 'fill', 'stroke', 'data-hot'];
if (!/data-narration="recorded"/.test(html)) {
  check('the page carries the recorded-narration dock (nav#dock[data-narration="recorded"])', false, 'build it with tools/narrate-build.py');
  process.exit(1);
}

const { chromium } = await import(new globalThis.URL('../../gabe-docsite/tools/_playwright.mjs', import.meta.url).href).catch(() => import(`${process.env.HOME}/.claude/skills/gabe-docsite/tools/_playwright.mjs`));   // the suite's sibling path, else the installed suite (a project fork)
const server = createServer((_q, r) => { r.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); r.end(html); });
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const URL = `http://127.0.0.1:${server.address().port}/`;
const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function until(p, fn, arg, ms = 6000) {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) { if (await p.evaluate(fn, arg)) return true; await sleep(100); }
  return false;
}
const st = (p) => p.evaluate(() => {
  const n = window.__narration, s = n.state(), a = n.audio;
  return { clip: s.clip, chain: s.chain, here: s.here, rate: s.rate, t: a.currentTime, paused: a.paused, dur: a.duration || 0, pr: a.playbackRate, title: document.getElementById('pl-title').textContent,
    idle: document.getElementById('player')?.dataset.idle === 'true', idleText: document.getElementById('pl-title').dataset.idleText };
});
/* the wave as rendered: which word the timings put under the voice now, and which word is lit hardest */
const waveNow = (p) => p.evaluate(() => {
  const n = window.__narration, s = n.state();
  if (!s.clip) return { k: -1, top: -1, n: 0, stroke: 0, kids: false };
  const list = [...document.querySelectorAll(`.tx[data-clip="${s.clip}"] > p > .w`)], T = n.TIMES[s.clip], ms = n.audio.currentTime * 1000;
  let k = -1; while (k + 1 < T.length && T[k + 1] <= ms) k++;
  const lit = list.map((w, i) => [i, parseFloat(w.style.getPropertyValue('--w')) || 0]).filter((x) => x[1] > 0);
  const top = lit.reduce((a, b) => (b[1] > a[1] ? b : a), [-1, 0]);
  return { k, top: top[0], n: lit.length, stroke: top[0] >= 0 ? parseFloat(getComputedStyle(list[top[0]]).webkitTextStrokeWidth) || 0 : 0, kids: list.some((w) => w.children.length > 0) };
});

try {
  /* ── 1 · structure ─────────────────────────────────────────────────────── */
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(URL, { waitUntil: 'load' });
  await sleep(400);
  check('page renders without console errors', errors.length === 0, errors.slice(0, 2).join(' | '));

  const S = await page.evaluate(() => {
    const dock = document.getElementById('dock'), cs = getComputedStyle(dock), n = window.__narration;
    const fixed = [...document.querySelectorAll('body *')].filter((e) => getComputedStyle(e).position === 'fixed');
    const cogEl = document.getElementById('af-cog'), cog = cogEl?.getBoundingClientRect();
    const right = Math.max(...[...dock.querySelectorAll('button, input, .pl-time')].filter((e) => !e.closest('.af-chrome')).map((e) => e.getBoundingClientRect().right));
    const secs = n ? n.ORDER.map((clip) => {
      const tx = document.querySelector(`.tx[data-clip="${clip}"]`), T = n.TIMES[clip] || [];
      return { clip, dur: n.DURS[clip], times: T.length, words: tx ? tx.querySelectorAll(':scope > p > .w').length : -1, rising: T.every((v, i) => !i || v >= T[i - 1]),
        listen: !!document.querySelector(`.listen[data-clip="${clip}"]`), say: !!(tx && [...tx.querySelectorAll(':scope > p')].some((q) => q.textContent.trim())),
        figs: tx ? tx.querySelectorAll(':scope > .fig').length : 0,
        text: tx ? [...tx.querySelectorAll(':scope > p > .w')].map((w) => (w.classList.contains('n') ? (w.getAttribute('data-say') || '') : w.textContent)).join(' ') : '',   /* what the voice says: a number pair speaks its data-say */
        pairs: tx ? [...tx.querySelectorAll(':scope > p > .w.n')].map((w) => ({ shown: w.textContent, say: w.getAttribute('data-say') || '' })) : [] };
    }) : [];
    const toc = document.getElementById('toc');
    const mis = [...document.querySelectorAll('#toc .ti')].map((ti) => ({ id: ti.dataset.target, icon: !!ti.querySelector('.ti-ico svg'), play: !!ti.querySelector('.ti-play'), sec: !!document.querySelector(`section.sec[id="${ti.dataset.target}"]`) }));
    const iconOnly = ['playall', 'gonext'].map((id) => { const b = document.getElementById(id); return { id, ok: !!b && !b.textContent.trim() && !!b.querySelector('svg') && !!b.title && !!b.getAttribute('aria-label'), title: b ? b.title : '' }; });
    const dh = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--dock-h'));
    const margins = [...document.querySelectorAll('section.sec')].map((s) => parseFloat(getComputedStyle(s).scrollMarginTop));
    const foots = mis.map((m) => document.querySelector(`section.sec[id="${m.id}"] .next-btn`)?.dataset.goto || null);
    const plt = document.getElementById('pl-title');
    return { hook: !!n, position: cs.position, fixed: fixed.map((e) => e.id || e.className || e.tagName), cogInDock: !!cogEl && dock.contains(cogEl), clear: cog ? right <= cog.left - 4 : false, right: Math.round(right), cogLeft: cog ? Math.round(cog.left) : -1,
      secs, mis, tocHidden: !!toc && toc.hidden && getComputedStyle(toc).display === 'none', iconOnly, dh, dockH: dock.offsetHeight, margins, foots, ids: mis.map((m) => m.id), idleText: plt?.dataset.idleText || '', title0: plt?.textContent || '', idle0: document.getElementById('player')?.dataset.idle || '', overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth };
  });
  check('the narration engine is on the page (window.__narration)', S.hook);
  check('the dock is sticky in the flow, not fixed', S.position === 'sticky', S.position);
  check('nothing on the page is fixed; the cog rides in the dock', S.fixed.length === 0 && S.cogInDock, S.fixed.length ? `fixed: ${S.fixed.slice(0, 3).join(', ')}` : 'cog in #dock');
  check('the dock\'s controls end before the cog', S.clear, `controls end at ${S.right}px, cog at ${S.cogLeft}px`);
  /* idle is a state, not an English sentence (1.10.0, KIT-7): the engine flags it on #player[data-idle], and the builder
     writes the line it shows, in the page's language, as #pl-title[data-idle-text]. Every check below that asks "is
     nothing playing" reads both, never an English literal — a Spanish page would otherwise fail on its own words. */
  check('the dock says nothing is playing, in the page\'s own words (#player data-idle, #pl-title data-idle-text)',
    S.idle0 === 'true' && !!S.idleText && S.title0 === S.idleText,
    S.idleText ? `"${S.title0}"` + (S.title0 === S.idleText ? '' : ` ≠ data-idle-text "${S.idleText}"`) + ` · data-idle ${S.idle0 || 'missing'}`
      : '#pl-title has no data-idle-text — build it with the 1.10.0 narrate-build.py');
  check('the sections menu lists every narrated section, each iconed, playable and pointing at its section', S.mis.length === S.secs.length && S.mis.every((m) => m.icon && m.play && m.sec), `${S.mis.length} rows · ${S.secs.length} clips`);
  check('the sections menu is hidden until asked (the [hidden] rule is in the page)', S.tocHidden);
  check('Play all and Next are icons, named on hover and to a screen reader', S.iconOnly.every((b) => b.ok), S.iconOnly.map((b) => `${b.id}: ${b.title.split(' · ')[0] || 'no title'}`).join(' · '));
  check('every clip has a duration, a listen row and its script on the page', S.secs.every((s) => s.dur > 0 && s.listen && s.say), S.secs.filter((s) => !(s.dur > 0 && s.listen && s.say)).map((s) => s.clip).join(', '));
  check('every section lands its script on at least one figure', S.secs.every((s) => s.figs > 0), S.secs.map((s) => `${s.clip} ${s.figs}`).join(' · '));
  check('one rising timing per transcript word, in every clip', S.secs.every((s) => s.times === s.words && s.rising), S.secs.filter((s) => s.times !== s.words || !s.rising).map((s) => `${s.clip} ${s.times}≠${s.words}`).join(', '));
  const dirty = S.secs.filter((s) => /\d|[\/\\`_{}<>|#@=*~^$%+]/.test(s.text)).map((s) => s.clip + ': ' + (s.text.match(/\d+|[\/\\`_{}<>|#@=*~^$%+]/) || [''])[0]);
  check('the spoken text carries no digit, id or symbol', dirty.length === 0, dirty.join(', '));
  const pairs = S.secs.flatMap((s) => s.pairs.map((q) => ({ clip: s.clip, ...q })));
  const lame = pairs.filter((q) => !/\d/.test(q.shown) || !q.say.trim() || /\d|[\/\\`_{}<>|#@=*~^$%+]/.test(q.say)).map((q) => `${q.clip}: ${q.shown}`);
  check('every number the page shows carries the words the voice says', lame.length === 0, pairs.length ? (lame.join(', ') || `${pairs.length} pair(s)`) : 'no number pairs');
  check('a jump parks a section below the dock (--dock-h + scroll margin)', Math.abs(S.dh - S.dockH) <= 1 && S.margins.every((m) => m >= S.dockH), `dock ${S.dockH}px, --dock-h ${S.dh}px, smallest margin ${Math.min(...S.margins)}px`);
  check('every section ends in a next button; the last goes back to the top', S.foots.slice(0, -1).every((g, i) => g === S.ids[i + 1]) && S.foots[S.foots.length - 1] === 'top', S.foots.join(' → '));
  check('no horizontal page scroll at 1280px', S.overflow <= 1, `${S.overflow}px`);
  /* at rest — no clip current — a moving stage shows its FINISHED frame and holds still: it never animates on load or
     on scroll into view (operator 2026-10-05: "when we are not reproducing transcriptions, they should go to the final
     state"). Each stage is scrolled into view and sampled at uneven gaps; then replayed through window.FXREPLAY and left
     to settle — the frame a replay settles on is the finished frame, and it must be the frame the stage rested on. */
  await page.evaluate(([S, A]) => {   // sizes, not positions: the frame is compared across scrolls
    window.__fp = (el) => [el, ...el.querySelectorAll('*')].map((e) => {
      const r = e.getBoundingClientRect(), c = getComputedStyle(e);
      return [Math.round(r.width), Math.round(r.height), ...S.map((k) => c[k]), ...A.map((k) => e.getAttribute(k))].join(',');
    }).join('|') + '#' + el.textContent;
  }, [FP_STYLE, FP_ATTR]);
  const stages = await page.evaluate(() => [...document.querySelectorAll('.tx .fig [data-fx]')].map((e) => e.getAttribute('data-fx')));
  const restFP = {}, restBad = [];
  for (const slug of stages) {
    const sel = `.tx .fig [data-fx="${slug}"]`, fpOf = () => page.evaluate((q) => window.__fp(document.querySelector(q)), sel);
    await page.evaluate((q) => document.querySelector(q).scrollIntoView({ block: 'center', behavior: 'instant' }), sel);
    const a = [];
    for (const gap of [150, 550, 1200]) { await sleep(gap); a.push(await fpOf()); }
    let settled = a[0];
    if (await page.evaluate((k) => !!(window.FXREPLAY && window.FXREPLAY[k]), slug)) {
      await page.evaluate((k) => window.FXREPLAY[k](), slug);
      let prev = null;
      for (let i = 0; i < 16; i++) { await sleep(500); const cur = await fpOf(); if (cur === prev) break; prev = cur; }
      settled = prev;
    }
    restFP[slug] = a[0];
    if (!a.every((x) => x === a[0])) restBad.push(`${slug} moves at rest`);
    else if (settled !== a[0]) restBad.push(`${slug} rests on a frame its replay does not end on`);
  }
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  check('at rest a moving figure shows its finished frame and holds still', restBad.length === 0,
    stages.length ? (restBad.join(' · ') || `${stages.length} stage(s)`) : 'no moving stage on this page');

  /* ── 2 · the sections menu ─────────────────────────────────────────────── */
  const tm = () => page.evaluate(() => { const t = document.getElementById('toc'), b = document.getElementById('toc-btn'); return { open: getComputedStyle(t).display !== 'none', exp: b.getAttribute('aria-expanded'), focusIn: t.contains(document.activeElement), focusBtn: document.activeElement === b, row: [...t.querySelectorAll('.ti-go')].indexOf(document.activeElement) }; });
  await page.click('#toc-btn'); await sleep(80);
  const m0 = await tm();
  check('the menu button opens the menu and moves focus into it', m0.open && m0.exp === 'true' && m0.focusIn);
  if (S.mis.length > 1) {
    await page.keyboard.press('ArrowDown'); await sleep(60);
    const m1 = await tm();
    check('the arrow keys walk the rows', m1.row === m0.row + 1, `row ${m0.row} → ${m1.row}`);
  } else skip('the arrow keys walk the rows', 'one section: the menu has one row');
  await page.keyboard.press('Escape'); await sleep(80);
  const me = await tm();
  check('Escape closes it and returns focus to the menu button', !me.open && me.focusBtn && me.exp === 'false');
  await page.click('#toc-btn'); await sleep(80);
  /* the left gutter, outside the column at any width */
  await page.mouse.click(8, page.viewportSize().height - 8); await sleep(80);
  check('an outside click closes it', !(await tm()).open);
  await page.click('#toc-btn'); await sleep(80);
  await page.click('#af-cog'); await sleep(80);
  const withCog = await page.evaluate(() => document.getElementById('af-panel').getAttribute('data-open') === 'true');
  check('opening the cog closes the menu (one panel at a time)', !(await tm()).open && withCog);
  await page.keyboard.press('Escape'); await sleep(80);
  const third = Math.min(2, S.ids.length - 1);
  const settle = async () => { for (let y = -1, i = 0; i < 50; i++) { await sleep(120); const now = await page.evaluate(() => scrollY); if (now === y) break; y = now; } };
  await page.click('#toc-btn'); await sleep(80);
  await page.click(`#toc .ti[data-target="${S.ids[third]}"] .ti-go`);
  /* wait for the smooth scroll to settle, not a fixed time — a page of clips runs to 18k px, and a 5k px jump
     takes Chrome ~1.3 s; a fixed 1.1 s sleep measured it mid-flight */
  await settle();
  const where = (id) => page.evaluate((id) => { const top = document.getElementById(id).getBoundingClientRect().top, d = document.getElementById('dock').offsetHeight, ti = document.querySelector(`#toc .ti[data-target="${id}"]`); return { top: Math.round(top), d, cur: ti.dataset.current, aria: ti.querySelector('.ti-go').getAttribute('aria-current'), count: document.getElementById('toc-cur').textContent.trim() }; }, id);
  const landed = await where(S.ids[third]);
  check('a menu row lands its section just under the dock', landed.top >= landed.d - 2 && landed.top <= landed.d + 48, `top ${landed.top}px, dock ${landed.d}px`);
  check('the scrollspy marks it current (data-current + aria-current) and the button counts it', landed.cur === 'true' && landed.aria === 'location' && landed.count === `${third + 1} / ${S.ids.length}`, `"${landed.count}"`);
  if (S.ids.length > 1) {
    /* from the section in view, or from the one before it when that is the last: Next is proved on every page of two sections or more */
    const from = third + 1 < S.ids.length ? third : third - 1;
    if (from !== third) { await page.click('#toc-btn'); await sleep(80); await page.click(`#toc .ti[data-target="${S.ids[from]}"] .ti-go`); await settle(); }
    await page.click('#gonext'); await settle();
    const nx = await where(S.ids[from + 1]);
    check('Next goes to the following section', nx.top >= nx.d - 2 && nx.top <= nx.d + 48 && nx.cur === 'true', `${from + 1} → ${from + 2}: top ${nx.top}px, ${nx.count}`);
    if (from + 1 !== third) { await page.click('#toc-btn'); await sleep(80); await page.click(`#toc .ti[data-target="${S.ids[third]}"] .ti-go`); await settle(); }
  } else skip('Next goes to the following section', 'one section: there is none to go to');

  /* ── 3 · the player ────────────────────────────────────────────────────── */
  const ORDER = S.secs.map((s) => s.clip), ONE = ORDER.length < 2;
  await page.click('#pl-play');
  const started = await until(page, () => window.__narration.audio.currentTime > 0.4);
  let s = await st(page);
  check('play starts the clip of the section in view, and the audio advances', started && s.clip === ORDER[third], `clip ${s.clip}, t ${s.t.toFixed(2)}s`);
  check('the dock names the playing section', s.title && !s.idle && s.title !== s.idleText, s.title);
  /* the figure under the voice: seek (through the dock's own bar) to the first word of a paragraph that has a figure */
  const target = await page.evaluate((c) => {
    const n = window.__narration, fig = document.querySelector(`.tx[data-clip="${c}"] > .fig`);
    if (!fig) return null;
    const p = fig.dataset.p, list = [...document.querySelectorAll(`.tx[data-clip="${c}"] > p > .w`)];
    const k = list.indexOf(document.querySelector(`.tx[data-clip="${c}"] > p[data-p="${p}"] .w`));
    return { p, frac: (n.TIMES[c][k] + 200) / 1000 / (n.audio.duration || n.DURS[c]) };
  }, s.clip);
  if (target) {
    await page.evaluate((f) => { const k = document.getElementById('pl-seek'); k.value = Math.round(f * 1000); k.dispatchEvent(new Event('input', { bubbles: true })); }, target.frac);
    await sleep(500);
  }
  const lv = await page.evaluate((c) => ({ key: window.__narration.state().live, live: [...document.querySelectorAll('.fig[data-live="true"]')].map((f) => `${f.closest('.tx').dataset.clip}:${f.dataset.p}`) }), s.clip);
  check('the figure tied to the paragraph under the voice goes live, and only it', !!target && lv.key === `${s.clip}:${target.p}` && lv.live.length > 0 && lv.live.every((k) => k === lv.key),
    target ? `live ${lv.live.join(', ') || 'none'} · voice in ${lv.key}` : `no figure in ${s.clip}`);
  await sleep(900);
  const w1 = await waveNow(page);
  check('the wave lights the word the timings put under the voice', w1.top >= 0 && Math.abs(w1.top - w1.k) <= 2, `lit ${w1.top}, timed ${w1.k}`);
  check('the wave carries the neighbours too (a crest, not one word)', w1.n >= 2 && w1.n <= 9, `${w1.n} words lit`);
  check('the crest is drawn as a stroke on ONE copy of each word', w1.stroke > 0 && !w1.kids, `stroke ${w1.stroke}px`);
  /* past a figure: seek to the first word of a paragraph that follows a figure (in the clip playing, else the first
     clip that has one) — the word lit is still the word timed. A figure's own .w counted as a word shifts every
     word after it; the check above sits before the figure and cannot see it */
  const past = await page.evaluate((c) => {
    const n = window.__narration, pick = (clip) => {
      const tx = document.querySelector(`.tx[data-clip="${clip}"]`), q = tx && tx.querySelector(':scope > .fig ~ p[data-p]');
      if (!q) return null;
      const k = [...tx.querySelectorAll(':scope > p > .w')].indexOf(q.querySelector(':scope > .w'));
      return k < 0 ? null : { clip, k, frac: (n.TIMES[clip][k] + 200) / 1000 / ((clip === c && n.audio.duration) || n.DURS[clip]) };
    };
    return pick(c) || n.ORDER.map(pick).find(Boolean) || null;
  }, s.clip);
  if (!past) {
    skip('the wave stays on the voice past a figure', 'no paragraph follows a figure on this page');
  } else {
    if (past.clip === s.clip) {
      await page.evaluate((f) => { const k = document.getElementById('pl-seek'); k.value = Math.round(f * 1000); k.dispatchEvent(new Event('input', { bubbles: true })); }, past.frac);
    } else {
      await page.evaluate((q) => { const k = document.querySelector(`.listen[data-clip="${q.clip}"] .seek`); k.value = Math.round(q.frac * 1000); k.dispatchEvent(new Event('input', { bubbles: true })); }, past);
      await until(page, (c) => { const n = window.__narration; return n.state().clip === c && n.audio.currentTime > 0; }, past.clip);
    }
    await sleep(900);
    const wf = await waveNow(page);
    check('the wave stays on the voice past a figure (a figure\'s own .w is not a word)', wf.top >= 0 && Math.abs(wf.top - wf.k) <= 2,
      `${past.clip}: lit ${wf.top}, timed ${wf.k}`);
  }
  await page.evaluate(() => { const k = document.getElementById('pl-seek'); k.value = 500; k.dispatchEvent(new Event('input', { bubbles: true })); });
  await sleep(500); s = await st(page);
  check('the dock seek bar moves the audio', s.dur > 0 && Math.abs(s.t / s.dur - 0.5) < 0.06, `${(100 * s.t / (s.dur || 1)).toFixed(1)}% of ${s.dur.toFixed(1)}s`);
  const other = ONE ? ORDER[0] : ORDER[third === 1 ? 0 : 1];   /* one section: its own bar */
  await page.evaluate((c) => { const k = document.querySelector(`.listen[data-clip="${c}"] .seek`); k.value = 250; k.dispatchEvent(new Event('input', { bubbles: true })); }, other);
  await until(page, (c) => { const n = window.__narration; return n.state().clip === c && n.audio.duration > 0 && n.audio.currentTime > 0; }, other);
  await sleep(300); s = await st(page);
  check(ONE ? "dragging the section's own bar plays its clip from there" : "dragging another section's bar plays that clip from there",
    s.clip === other && Math.abs(s.t / (s.dur || 1) - 0.25) < 0.06, `clip ${s.clip} at ${(100 * s.t / (s.dur || 1)).toFixed(1)}%`);
  await page.click('#pl-restart'); await sleep(350); s = await st(page);
  check('restart takes the section back to its start', s.clip === other && s.t < 1.2, `t ${s.t.toFixed(2)}s`);
  await page.click('#pl-rate'); await sleep(100);
  const r1 = await st(page);
  check('speed changes the playback rate', r1.pr === 1.15 && r1.rate === 1.15, `${r1.pr}×`);
  if (ONE) {
    skip('next plays the next section, at the chosen speed', 'one section: there is no next clip');
    for (let i = 0; i < 3; i++) await page.click('#pl-rate');
    skip('previous, early in a clip, plays the section before', 'one section: there is none before');
  } else {
    await page.click('#pl-next'); await until(page, () => window.__narration.audio.currentTime > 0.2); s = await st(page);
    const nextOfOther = ORDER[ORDER.indexOf(other) + 1];
    check('next plays the next section, at the chosen speed', s.clip === nextOfOther && s.pr === 1.15, `clip ${s.clip}, ${s.pr}×`);
    for (let i = 0; i < 3; i++) await page.click('#pl-rate');
    await page.click('#pl-prev'); await sleep(350); s = await st(page);
    check('previous, early in a clip, plays the section before', s.clip === other, `clip ${s.clip}`);
  }
  await page.evaluate(() => document.activeElement && document.activeElement.blur());
  await page.keyboard.press('Space'); await sleep(200);
  const sp1 = (await st(page)).paused;
  await page.keyboard.press('Space'); await sleep(250);
  const sp2 = (await st(page)).paused;
  check('the space bar pauses and resumes', sp1 === true && sp2 === false);
  await until(page, () => window.__narration.audio.currentTime > 0.6);
  await page.evaluate(() => window.__setMotion && window.__setMotion(false)); await sleep(350);
  const wm = await waveNow(page);
  await page.evaluate(() => window.__setMotion && window.__setMotion(true));
  check('Motion: Paused narrows the wave to the current word', wm.n === 1, `${wm.n} lit`);
  /* script v3: seek a section's own bar to a cue word whose next cue is well clear — the figure takes that step,
     the part it names reads "now", every named part carries a place, and an earlier part reads "past" */
  const cueAt = await page.evaluate(() => {
    const n = window.__narration;
    for (const clip of n.ORDER) {
      const C = n.CUES[clip] || [], T = n.TIMES[clip];
      for (let j = 0; j < C.length; j++) {
        const q = C[j], nextT = j + 1 < C.length ? T[C[j + 1].i] : Infinity;
        if (q.k >= 2 && nextT - T[q.i] > 1800) return { clip, fig: q.fig, k: q.k, frac: (T[q.i] + 180) / 1000 / n.DURS[clip] };
      }
    }
    return null;
  });
  if (!cueAt) {
    check('a cue word steps its figure (script v3)', false, 'no cue with a step of 2 or more, clear of the next — add [[fig:k]] cues');
  } else {
    await page.evaluate((q) => { const k = document.querySelector(`.listen[data-clip="${q.clip}"] .seek`); k.value = Math.round(q.frac * 1000); k.dispatchEvent(new Event('input', { bubbles: true })); }, cueAt);
    await until(page, (c) => { const n = window.__narration; return n.state().clip === c && n.audio.currentTime > 0; }, cueAt.clip);
    await sleep(250);
    const cs = await page.evaluate((q) => {
      const f = document.querySelector(`.fig[data-fig="${q.fig}"]`), parts = [...f.querySelectorAll('[data-k]')];
      return { step: f.getAttribute('data-step'), steps: window.__narration.state().steps, now: parts.filter((e) => e.dataset.at === 'now').length,
        past: parts.filter((e) => e.dataset.at === 'past').length, placed: parts.every((e) => !!e.dataset.at), parts: parts.length };
    }, cueAt);
    check('a cue word steps its figure: the named part is "now", earlier parts "past" (script v3)',
      cs.step === String(cueAt.k) && cs.steps[cueAt.fig] === cueAt.k && cs.now >= 1 && cs.past >= 1 && cs.placed,
      `${cueAt.clip} · ${cueAt.fig} step ${cs.step} of cue ${cueAt.k} · ${cs.now} now, ${cs.past} past of ${cs.parts}`);
  }
  /* play resets (operator 2026-10-05: "when we play the transcription, it should reset to the original state"): play a
     clip from its start — a figure it cues sits on its FIRST frame until its cue word: step 0, every part waiting, and a
     moving stage inside it off its finished frame. A figure with a moving stage is preferred, so the stage is proved too. */
  const ahead = await page.evaluate(() => {
    const n = window.__narration, cands = [];
    for (const clip of n.ORDER) {
      const C = n.CUES[clip] || [], T = n.TIMES[clip], first = {};
      C.forEach((q) => { if (!(q.fig in first)) first[q.fig] = T[q.i]; });
      Object.keys(first).forEach((f) => { if (first[f] > 2500) cands.push({ clip, fig: f, at: first[f], fx: !!document.querySelector(`.fig[data-fig="${f}"] [data-fx]`) }); });
    }
    return cands.find((c) => c.fx) || cands[0] || null;
  });
  if (!ahead) {
    check('play resets a cued figure to its first frame until its cue', false, 'no cued figure more than 2.5 s into its clip');
  } else {
    await page.evaluate((c) => { const k = document.querySelector(`.listen[data-clip="${c}"] .seek`); k.value = 1; k.dispatchEvent(new Event('input', { bubbles: true })); }, ahead.clip);
    await until(page, (c) => { const n = window.__narration; return n.state().clip === c && n.audio.currentTime > 0; }, ahead.clip);
    await sleep(400);
    const r0 = await page.evaluate((q) => {
      const f = document.querySelector(`.fig[data-fig="${q.fig}"]`), parts = [...f.querySelectorAll('[data-k]')];
      return { step: f.getAttribute('data-step'), t: window.__narration.audio.currentTime * 1000, parts: parts.length,
        next: parts.filter((e) => e.dataset.at === 'next').length, slugs: [...f.querySelectorAll('[data-fx]')].map((e) => e.getAttribute('data-fx')) };
    }, ahead);
    /* each stage is fingerprinted where its finished frame was (1.10.0, KIT-7): paused, centred. Taken wherever the voice
       had scrolled the page, a size rounds another way, the print differs from the finished one, and a stage still on its
       finished frame reads as reset — the check could only pass wrongly. Pausing holds the frame; the scroll is put back. */
    await page.evaluate(() => window.__narration.pause());
    const y1 = await page.evaluate(() => scrollY);
    r0.st = [];
    for (const slug of r0.slugs) {
      const q = `.fig[data-fig="${ahead.fig}"] [data-fx="${slug}"]`;
      await page.evaluate((q) => document.querySelector(q).scrollIntoView({ block: 'center', behavior: 'instant' }), q);
      await sleep(150);
      r0.st.push({ slug, fp: await page.evaluate((q) => window.__fp(document.querySelector(q)), q) });
    }
    await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), y1);
    const unreset = r0.st.filter((x) => x.fp === restFP[x.slug]).map((x) => x.slug);
    check('play resets a cued figure to its first frame until its cue (step 0, every part waiting, a moving stage off its finished frame)',
      r0.t < ahead.at && r0.step === '0' && r0.next === r0.parts && r0.parts > 0 && unreset.length === 0,
      `${ahead.clip} · ${ahead.fig} step ${r0.step} at ${(r0.t / 1000).toFixed(1)}s, cue at ${(ahead.at / 1000).toFixed(1)}s · ${r0.next}/${r0.parts} waiting`
      + (r0.st.length ? ` · ${r0.st.length} stage(s) ${unreset.length ? 'still finished: ' + unreset.join(', ') : 'reset'}` : ''));
  }
  /* the figure the voice is stepping (1.10.0, KIT-3 defect g): the page keeps it in view wherever its paragraph is.
     Seek, paused, a second before a cue of step 1 or later, inside that cue's own paragraph (so no paragraph change can
     carry the figure in; a cue naming a figure another paragraph placed is preferred — the shape the paragraph follow
     alone never reached); scroll the figure off screen; play through the cue: its frame must come under the dock, the
     way narrated.js measures a frame (data-follow-box parts, else the drawing less figcaption and data-follow-skip).
     Twice more from the same place: a wheel the page dispatches must not hold the follow (1.9.0 heard any wheel as the
     reader's hand, and a page hushed the follow with one), and the reader's own wheel must. */
  const fq = await page.evaluate(() => {
    const n = window.__narration, cands = [];
    for (const clip of n.ORDER) {
      const C = n.CUES[clip] || [], T = n.TIMES[clip], W = [...document.querySelectorAll(`.tx[data-clip="${clip}"] > p > .w`)];
      for (const q of C) {
        if (q.k < 1 || !W[q.i]) continue;
        const p = W[q.i].closest('p'), first = W.findIndex((w) => w.closest('p') === p), f = document.querySelector(`.fig[data-fig="${q.fig}"]`);
        if (!f || T[q.i] - T[first] < 1300) continue;
        cands.push({ clip, fig: q.fig, k: q.k, at: T[q.i], from: (T[q.i] - 1100) / 1000 / n.DURS[clip], away: f.closest('.tx') !== p.closest('.tx') || f.getAttribute('data-p') !== p.getAttribute('data-p') });
      }
    }
    return cands.find((c) => c.away) || cands[0] || null;
  });
  const frameNow = (id) => page.evaluate((id) => {
    const vis = (e) => e.getBoundingClientRect().height > 0 && getComputedStyle(e).visibility !== 'hidden';
    const f = [...document.querySelectorAll(`.fig[data-fig="${id}"]`)].find(vis); if (!f) return null;
    let t = Infinity, b = -Infinity;
    const add = (e) => { if (!vis(e)) return; const r = e.getBoundingClientRect(); t = Math.min(t, r.top); b = Math.max(b, r.bottom); };
    f.querySelectorAll('[data-follow-box]').forEach(add);
    if (t === Infinity) { const w = f.querySelector('.widget') || f; [...w.children].forEach((c) => { if (!c.matches('figcaption, [data-follow-skip]')) add(c); }); if (t === Infinity) add(w); }
    const top0 = document.getElementById('dock').offsetHeight + 12, foot = innerHeight - 8;
    return { top: Math.round(t), bottom: Math.round(b), top0, foot, y: Math.round(scrollY), step: f.getAttribute('data-step'),
      inView: b - t > foot - top0 ? Math.abs(t - top0) < 24 : t >= top0 - 2 && b <= foot + 2, off: b <= top0 || t >= foot };
  }, id);
  const followPass = async (q, hand) => {
    if ((await st(page)).clip !== q.clip) {
      await page.evaluate((q) => { const k = document.querySelector(`.listen[data-clip="${q.clip}"] .seek`); k.value = Math.round(q.from * 1000); k.dispatchEvent(new Event('input', { bubbles: true })); }, q);
      await until(page, (c) => window.__narration.state().clip === c && window.__narration.audio.currentTime > 0, q.clip);
    }
    if (!(await st(page)).paused) await page.click('#pl-play');
    await page.evaluate((q) => { const k = document.querySelector(`.listen[data-clip="${q.clip}"] .seek`); k.value = Math.round(q.from * 1000); k.dispatchEvent(new Event('input', { bubbles: true })); }, q);
    await sleep(300);
    const dir = await page.evaluate((id) => {   /* the figure off screen: below the window if there is room above it, else above the dock */
      const f = document.querySelector(`.fig[data-fig="${id}"]`), r = f.getBoundingClientRect(), H = document.documentElement.scrollHeight - innerHeight;
      const top0 = document.getElementById('dock').offsetHeight + 12, below = r.top + scrollY - innerHeight - 120, above = r.bottom + scrollY - top0 + 120;
      if (below >= 0) { scrollTo({ top: below, behavior: 'instant' }); return -1; }
      if (above <= H) { scrollTo({ top: above, behavior: 'instant' }); return 1; }
      return 0;
    }, q.fig);
    await sleep(200);
    if (hand === 'page') await page.evaluate(() => window.dispatchEvent(new WheelEvent('wheel', { deltaY: 1 })));
    if (hand === 'reader') { await page.mouse.move(640, 600); await page.mouse.wheel(0, 40 * (dir || 1)); await sleep(350); }
    const y0 = (await frameNow(q.fig)).y, off0 = (await frameNow(q.fig)).off;
    await page.click('#pl-play');
    await until(page, (q) => +document.querySelector(`.fig[data-fig="${q.fig}"]`).getAttribute('data-step') >= q.k, q, 5000);
    await sleep(400); await settle();
    const fr = await frameNow(q.fig);
    if (!(await st(page)).paused) await page.click('#pl-play');
    return { ...fr, y0, off0, dir };
  };
  if (!fq) {
    skip('the page brings the figure the voice steps into view, under the dock', 'no cue of step 1 or later has a second of its own paragraph before it');
    skip('only the reader\'s own hand holds the follow: a wheel the page dispatches does not', 'no cue to follow (see above)');
  } else {
    const p1 = await followPass(fq, null);
    if (!p1.off0) {
      skip('the page brings the figure the voice steps into view, under the dock', `${fq.fig} cannot be scrolled off screen on this page`);
      skip('only the reader\'s own hand holds the follow: a wheel the page dispatches does not', 'no figure to scroll away (see above)');
    } else {
      check('the page brings the figure the voice steps into view, under the dock', p1.inView,
        `${fq.clip} · ${fq.fig}${fq.away ? ' (placed by another paragraph)' : ''} step ${p1.step} · frame ${p1.top}–${p1.bottom}px, room ${p1.top0}–${p1.foot}px`);
      const p2 = await followPass(fq, 'page'), p3 = await followPass(fq, 'reader');
      const held3 = !p3.inView && Math.abs(p3.y - p3.y0) <= 3;
      check('only the reader\'s own hand holds the follow: a wheel the page dispatches does not', p2.inView && held3,
        `after a page's wheel: ${p2.inView ? 'followed' : `held (frame ${p2.top}–${p2.bottom}px)`} · after the reader's wheel: ${held3 ? 'held' : `moved ${p3.y - p3.y0}px`}`);
    }
  }
  /* the page seam (1.10.0, KIT-4): page code moves the voice through window.__narration.seekTo(clip, t) — seconds on the
     clip's clock — and pause(), never by setting the audio or faking a row's input. On another clip than the one loaded
     (the one when the page has one section), at 40 % of it: the clip loads, plays from t, and the wave and the dock hear
     it; pause() pauses; { play: false } moves to 70 % without playing; an unknown clip is refused. */
  {
    const cur = (await st(page)).clip, sc = ORDER.find((c) => c !== cur) || ORDER[0];
    const D = await page.evaluate((c) => window.__narration.DURS[c], sc), t1 = Math.max(1, +(D * 0.4).toFixed(2)), t2 = +(D * 0.7).toFixed(2);
    const has = await page.evaluate(() => typeof window.__narration.seekTo === 'function' && typeof window.__narration.pause === 'function');
    let detail = 'window.__narration has no seekTo / pause', ok = false;
    if (has) {
      const r = await page.evaluate(([c, t]) => ({ ok: window.__narration.seekTo(c, t), bad: window.__narration.seekTo('no-such-clip', 1) }), [sc, t1]);
      await until(page, (c) => { const n = window.__narration; return n.state().clip === c && !n.audio.paused && n.audio.currentTime > 0; }, sc, 8000);
      await sleep(300);
      const a = await st(page), w = await waveNow(page);
      await page.evaluate(() => window.__narration.pause()); await sleep(250);
      const pz = await st(page);
      await page.evaluate(([c, t]) => window.__narration.seekTo(c, t, { play: false }), [sc, t2]); await sleep(600);
      const b = await st(page);
      /* Play all survives a move inside the clip it is playing (as the row's own seek bar) and ends on a move to another */
      await page.click('#playall');
      await until(page, () => { const n = window.__narration; return n.state().chain && !n.audio.paused; }, null, 4000);
      await page.evaluate(([c, t]) => window.__narration.seekTo(c, t), [sc, t1]); await sleep(300);
      const k1 = await st(page), other = ORDER.find((c) => c !== sc);
      let k2 = null;
      if (other) { await page.evaluate((c) => window.__narration.seekTo(c, 1), other); await sleep(300); k2 = await st(page); }
      const kept = k1.chain === true && k1.clip === sc && !k1.paused, ended = !other || (k2.chain === false && k2.clip === other);
      const landed = a.clip === sc && !a.paused && a.t >= t1 - 0.3 && a.t <= t1 + 2.5, heard = Math.abs(w.top - w.k) <= 2 && !a.idle && a.title !== a.idleText;
      ok = r.ok === true && r.bad === false && landed && heard && pz.paused && b.paused && b.clip === sc && Math.abs(b.t - t2) <= 0.3 && kept && ended;
      detail = `${sc}: seekTo(${t1}s) → ${a.clip} at ${a.t.toFixed(2)}s ${a.paused ? 'paused' : 'playing'}, wave word ${w.top} vs ${w.k} · pause() → ${pz.paused ? 'paused' : 'playing'}`
        + ` · seekTo(${t2}s, { play: false }) → ${b.t.toFixed(2)}s ${b.paused ? 'paused' : 'playing'} · unknown clip → ${r.bad}`
        + ` · Play all, a move inside ${sc} → ${kept ? 'chain kept' : 'chain ended'}${other ? `, a move to ${other} → ${ended ? 'chain ended' : 'chain kept'}` : ''}`;
    }
    check('a page moves the voice through the seam: seekTo(clip, t) lands at t and plays, pause() pauses, { play: false } only moves, Play all survives a move inside its clip', ok, detail);
  }
  await page.click('#pl-stop'); await sleep(250); s = await st(page);
  const whole = await page.evaluate(() => document.querySelectorAll('.fig[data-step], [data-at]').length);
  check('stop returns every cued figure whole (no step, no part dimmed)', whole === 0, `${whole} still stepped`);
  /* a widget settles back to its finished frame on its own clock (bars ease, counters climb): poll for it, bounded — a figure that never gets there still fails */
  /* each stage measured where its rest frame was, centred in view, and the page put back after: a part's rounded box can
     differ by a pixel 17 000 px below the window (Inside GPT-2's stk-iso, 45 → 46 px, when Stop left the page at its top) */
  let back = [];
  const y0 = await page.evaluate(() => scrollY);
  const fpCentred = (slug) => page.evaluate((q) => { const e = document.querySelector(q); e.scrollIntoView({ block: 'center', behavior: 'instant' }); return window.__fp(e); }, `.tx .fig [data-fx="${slug}"]`);
  for (let waited = 0; waited <= 3000; waited += 150) {
    await sleep(150); back = [];
    for (const slug of stages) if (await fpCentred(slug) !== restFP[slug]) back.push(slug);
    if (!back.length) break;
  }
  await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), y0);
  check('stop returns every moving figure to its finished frame', back.length === 0, stages.length ? (back.length ? `not finished: ${back.join(', ')}` : `${stages.length} stage(s)`) : 'no moving stage on this page');
  const w0 = await waveNow(page);
  const litAfterStop = await page.evaluate(() => [...document.querySelectorAll('.w')].filter((w) => w.style.getPropertyValue('--w')).length);
  check('stop pauses, clears the clip and unlights every word', s.paused && s.clip === null && s.idle && !!s.idleText && s.title === s.idleText && litAfterStop === 0 && w0.n === 0,
    `${s.paused ? 'paused' : 'playing'} · clip ${s.clip} · "${s.title}"` + (s.title === s.idleText ? '' : ` ≠ data-idle-text "${s.idleText}"`) + ` · ${litAfterStop} word(s) lit`);
  await page.click('#pl-top'); await until(page, () => window.__narration.audio.currentTime > 0.2); s = await st(page);
  check('start over plays the first section and chains', s.clip === ORDER[0] && s.chain, `clip ${s.clip}, chain ${s.chain}`);
  if (ONE) skip('Play all chains into the next section when a clip ends', 'one section: there is no next clip');
  else {
    await until(page, () => window.__narration.audio.duration > 0);
    await page.evaluate(() => { const a = window.__narration.audio; a.currentTime = Math.max(0, a.duration - 0.6); });
    const chained = await until(page, (c) => window.__narration.state().clip === c && window.__narration.audio.currentTime > 0.1, ORDER[1], 8000);
    check('Play all chains into the next section when a clip ends', chained, `now ${(await st(page)).clip}`);
  }
  await page.click('#pl-stop');
  await page.close();

  /* ── 4 · reduced motion ────────────────────────────────────────────────── */
  const rctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' });
  const rp = await rctx.newPage();
  await rp.goto(URL, { waitUntil: 'load' }); await sleep(300);
  await rp.click('#pl-play'); await until(rp, () => window.__narration.audio.currentTime > 1.0);
  const wr = await waveNow(rp);
  check('reduced motion lights the current word only', wr.n === 1 && Math.abs(wr.top - wr.k) <= 1, `${wr.n} lit`);
  await rctx.close();

  /* ── 5 · the phone, and the floor ──────────────────────────────────────── */
  const phone = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await phone.goto(URL, { waitUntil: 'load' }); await sleep(300);
  const ph = await phone.evaluate(() => ({ overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth, dock: document.getElementById('dock').offsetHeight }));
  check('no horizontal page scroll at 390px', ph.overflow <= 1, `${ph.overflow}px`);
  check('the dock keeps the phone screen readable (≤ 30% of its height)', ph.dock <= 844 * 0.3, `${ph.dock}px`);
  /* the bug this pins: a phone rule squaring every dock icon to 32px squeezed "3 / 7" under Play all */
  const clash = await phone.evaluate(() => {
    const els = [...document.querySelectorAll('#dock .dk-icon, #dock .pl-btn, #dock .af-cog, #dock .pl-now')].filter((e) => e.offsetParent !== null);
    const R = els.map((e) => ({ id: e.id || e.className.split(' ')[0], r: e.getBoundingClientRect() }));
    const out = [];
    for (let i = 0; i < R.length; i++) for (let j = i + 1; j < R.length; j++) {
      const a = R[i].r, b = R[j].r;
      if (a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) out.push(`${R[i].id}×${R[j].id}`);
    }
    /* …and none spills out of its own box: the squeezed button's boxes never touched, its "3 / 7" ran over the next */
    els.filter((e) => e.tagName === 'BUTTON').forEach((e) => {   /* buttons only: the title clips to an ellipsis by design */
      const g = document.createRange(); g.selectNodeContents(e);
      const c = g.getBoundingClientRect(), r = e.getBoundingClientRect();
      if (c.width && (c.left < r.left - 1 || c.right > r.right + 1)) out.push(`${e.id || e.className.split(' ')[0]} spills ${Math.round(Math.max(r.left - c.left, c.right - r.right))}px`);
    });
    const t = document.getElementById('pl-title');
    return { out, n: R.length, title: Math.round(t.getBoundingClientRect().width) };
  });
  check('no dock control overlaps another or spills out of its box on the phone', clash.out.length === 0, clash.out.length ? clash.out.slice(0, 3).join(', ') : `${clash.n} controls`);
  check('what is playing keeps a readable width on the phone (≥ 120px)', clash.title >= 120, `${clash.title}px`);
  await phone.click('#toc-btn'); await sleep(80);
  const fit = await phone.evaluate(() => { const r = document.getElementById('toc').getBoundingClientRect(); return { ok: r.left >= 0 && r.right <= window.innerWidth && r.bottom <= window.innerHeight, l: Math.round(r.left), r: Math.round(r.right), b: Math.round(r.bottom) }; });
  await phone.keyboard.press('Escape');
  check('the sections menu opens inside the phone screen', fit.ok, `${fit.l}–${fit.r}px, bottom ${fit.b}px`);
  const small = await phone.evaluate(() => {
    const out = [];
    document.querySelectorAll('#dock *, .tx *, .listen *, .sec-foot *').forEach((e) => {
      if (e.closest('.af-chrome')) return;   /* the cog's panel is chrome and sets its own labels (chrome gate, H6) */
      if (![...e.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim())) return;
      const px = parseFloat(getComputedStyle(e).fontSize);
      if (px < 12) out.push(`${e.className || e.tagName} ${px}px`);
    });
    return out;
  });
  check('nothing in the dock or the transcript falls under 12px', small.length === 0, small.slice(0, 3).join(', '));
  await phone.close();
} catch (e) {
  console.error('the gate could not finish: ' + (e && e.stack || e));
  /* a page broken badly enough to stop the run (a menu that never closes blocks the outside click)
     still shows how far it got — and INCOMPLETE is never read as a pass */
  const ran = results.filter((r) => r.ok).length;
  console.log(`\nINCOMPLETE  ${ran}/${results.length} checks passed before the run stopped — ${target}`);
  await browser.close(); server.close();
  process.exit(2);
}

await browser.close();
server.close();
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} checks passed${skipped.length ? `, ${skipped.length} skipped (each SKIP line says why)` : ''} — ${target}`);
process.exit(failed.length ? 1 : 0);
