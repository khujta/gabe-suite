/* gabe-lab battery - slide.test.mjs: an option drawn as a slider (option.slide, kit 0.7.0; from element-lab's lib/opt-slider.js)
 * under node, no browser.
 *   - the row holds a range input (data-bl-slide, 0 to n-1, at the picked stop, its value and unit as its aria-valuetext), the
 *     value at the end, and the option's buttons kept under it as ticks: one per stop, out of the tab order, the picked one on.
 *     Past 21 stops every fifth tick is drawn (bl-minor on the others) and the ticks sit in staggered rows: 2, past 40 stops 3
 *   - LAB.block names a slide that is not { unit: string, live: function } and a slider with fewer than 3 steps
 *   - the stage picks on release and calls live while the thumb moves; the focus and the rail's place survive the redraw;
 *     Go to focuses the slider; a range is not text being typed; lab-rail.css draws the ticks on their stops
 * Each rule is run on the real kit (it must be SILENT) and on a temp copy with the fault planted (it must FIRE). */
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { ok, finish, SK, tmp, copyDir, read, write } from './lib.mjs';

const KIT = path.join(SK, 'kit');
const DRIVER = path.join(tmp('slide-driver'), 'driver.mjs');
write(DRIVER, `import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
globalThis.window = globalThis;
const K = process.argv[2];
for (const f of ['lab-icons.js', 'lab-glyphs.js', 'lab-core.js', 'lab-core-lines.js', 'lab-capture.js', 'lab-rail-cards.js']) await import(pathToFileURL(join(K, f)).href);
const _ = LAB._, R = _.rail, h = LAB.h;
const html = (n) => n == null || n === false ? '' : Array.isArray(n) ? n.map(html).join('') : n.__html != null ? n.__html : String(n);
const quiet = (fn) => { const msgs = [], old = console.error; console.error = (m) => msgs.push(String(m)); try { fn(); } finally { console.error = old; } return msgs; };
LAB.env({ storage: null, hash: null });
LAB.config({ storage: 'sl' });
const steps = (n, by) => Array.apply(null, Array(n)).map((x, i) => [String(i * by), String(i * by)]);
function mk(options) {
  return {
    id: 'sl', title: 'Slide', what: 'a block with sliders', icon: 'list', width: 300,
    states: [{ key: 'typical', label: 'Typical' }],
    extract: () => ({ title: 'T' }),
    fields: [{ id: 'title', label: 'Title', group: 'Core', prio: 1 }],
    variants: [{ id: 'card', name: 'Card', rec: true, render: (d, ctx) => h('div', ctx.f('title', h('b', d.title))) }],
    options: options
  };
}
const out = {};
out.errs = quiet(() => {
  LAB.unregister('sl');
  const def = LAB.block(mk([
    { id: 'fine', name: 'Fine', def: '40', values: steps(51, 2), slide: { unit: '%', live: () => {} } },
    { id: 'mid', name: 'Mid', def: '0', values: steps(25, 1), slide: { unit: 'px' } },
    { id: 'few', name: 'Few', def: '10', values: steps(11, 5), slide: {} },
    { id: 'plain', name: 'Plain', def: '0', values: steps(4, 1) }
  ])), V = LAB.baseDefaults(def);
  V.opts.fine = '62'; LAB.stash(V);
  for (const o of def.options) out[o.id] = html(R.optRow(def, V, o));
});
const bad = (o) => quiet(() => { LAB.unregister('sl'); LAB.block(mk([Object.assign({ id: 'z', name: 'Z', def: '0', values: steps(5, 1) }, o)])); });
out.v = { num: bad({ slide: 5 }), arr: bad({ slide: [] }), unit: bad({ slide: { unit: 3 } }), live: bad({ slide: { live: 'x' } }), two: bad({ values: steps(2, 1), slide: {} }), good: bad({ slide: { unit: '%', live: () => {} } }) };
LAB.unregister('sl');
process.stdout.write(JSON.stringify(out));
`);

function facts(kitDir) {
  const r = spawnSync(process.execPath, [DRIVER, kitDir], { encoding: 'utf8', timeout: 60000 });
  if (r.status !== 0) return { crashed: (r.stderr || '').split('\n').find((l) => /Error/.test(l)) || 'exit ' + r.status };
  return JSON.parse(r.stdout);
}
function mutant(name, file, from, to) {
  const dir = path.join(tmp('slide-' + name.replace(/[^a-z0-9]+/gi, '-').slice(0, 30)), 'kit');
  copyDir(KIT, dir);
  const f = path.join(dir, file), src = read(f);
  if (!src.includes(from)) throw new Error('mutant ' + name + ': the text to break is gone from ' + file + ' - update the case');
  write(f, src.split(from).join(to));
  return dir;
}

const tags = (s, re) => [...(s || '').matchAll(re)].map((m) => m[0]);
const attr = (t, a) => { const m = new RegExp('\\s' + a + '="([^"]*)"').exec(t || ''); return m ? m[1] : null; };
const cls = (t, c) => new RegExp('class="[^"]*\\b' + c + '\\b').test(t || '');
/* what the drawn rows must hold */
function drawProblems(F) {
  if (F.crashed) return ['the kit did not load: ' + F.crashed];
  const bad = [];
  if (F.errs.length) bad.push('the good block has errors: ' + F.errs.join(' | '));
  const row = (id, n, unit, at, K) => {
    const s = F[id] || '', input = tags(s, /<input[^>]*>/g)[0], ticks = tags(s, /<button[^>]*data-bl-opt="[^"]*"[^>]*>/g), seg = tags(s, /<div class="bl-seg bl-stops[^"]*"[^>]*>/g)[0];
    if (!input || attr(input, 'type') !== 'range' || attr(input, 'data-bl-slide') !== id) return bad.push(id + ': no range input with data-bl-slide');
    if (attr(input, 'min') !== '0' || attr(input, 'max') !== String(n - 1) || attr(input, 'value') !== String(at[0])) bad.push(id + ': the range runs ' + attr(input, 'min') + '..' + attr(input, 'max') + ' at ' + attr(input, 'value') + ', want 0..' + (n - 1) + ' at ' + at[0]);
    if (attr(input, 'aria-valuetext') !== at[1] + unit) bad.push(id + ': aria-valuetext is ' + attr(input, 'aria-valuetext') + ', want ' + at[1] + unit);
    if (!new RegExp('<output class="bl-slide-v"[^>]*>' + at[1] + unit + '</output>').test(s)) bad.push(id + ': the value at the row\'s end is not ' + at[1] + unit);
    if (ticks.length !== n) bad.push(id + ': ' + ticks.length + ' ticks, want ' + n);
    if (!ticks.every((t) => attr(t, 'tabindex') === '-1')) bad.push(id + ': a tick is in the tab order');
    if (ticks.filter((t) => cls(t, 'on')).map((t) => attr(t, 'data-v')).join() !== at[1]) bad.push(id + ': the tick on is not ' + at[1]);
    const minors = ticks.filter((t) => cls(t, 'bl-minor')).length, wantMinor = n > 21 ? n - Math.ceil(n / 5) : 0;
    if (minors !== wantMinor) bad.push(id + ': ' + minors + ' minor ticks, want ' + wantMinor);
    if (!seg || attr(seg, 'style').indexOf('--n:' + n) < 0) bad.push(id + ': the ticks do not know their count (--n)');
    const rows = !!seg && cls(seg, 'bl-rows'), k = /--k:(\d+)/.exec(attr(seg, 'style') || '');
    if (K > 1 && (!rows || !k || +k[1] !== K)) bad.push(id + ': want the ticks in ' + K + ' staggered rows, got ' + (rows ? (k ? k[1] : '?') : 'one row'));
    if (K === 1 && rows) bad.push(id + ': ' + n + ' stops in staggered rows, want one');
    if (K > 1 && !ticks.every((t, i) => (attr(t, 'style') || '').indexOf('--i:' + i + ';--row:' + i % K) >= 0)) bad.push(id + ': a tick is not on its own stop and row (--i, --row)');
  };
  row('fine', 51, '%', [31, '62'], 3);
  row('mid', 25, 'px', [0, '0'], 2);
  row('few', 11, '', [2, '10'], 1);
  if (/data-bl-slide/.test(F.plain) || !/bl-seg-wrap/.test(F.plain)) bad.push('plain: an option without slide is drawn as a slider');
  return bad;
}

console.log('a slider in the rail: the range, its value, its ticks');
{
  const p = drawProblems(facts(KIT));
  ok(p.length === 0, 'SILENT: 51, 25 and 11 stops draw a range at the pick, its value, a tick per stop out of the tab order; fine scales minor and staggered', p.join(' | '));
  const fire = (name, file, from, to, want) => {
    const pr = drawProblems(facts(mutant(name, file, from, to)));
    ok(pr.some((x) => want.test(x)), `FIRES: ${name}`, pr.join(' | ') || 'nothing reported');
  };
  fire('a kit that ignores slide', 'lab-rail-cards.js', 'o.slide ? slideRow(def, V, o, fresh, there) : ', '', /no range input/);
  fire('ticks in one row however many', 'lab-rail-cards.js', 'K = n > 40 ? 3 : n > SLIDE_MANY ? 2 : 1', 'K = 1', /staggered rows/);
  fire('every tick drawn on a fine scale', 'lab-rail-cards.js', '(n > SLIDE_MANY && i % 5 ? " bl-minor" : "")', '""', /minor ticks/);
  fire('ticks in the tab order', 'lab-rail-cards.js', 'type: "button", tabindex: "-1", class', 'type: "button", class', /tab order/);
  fire('a range that opens at the default, not the pick', 'lab-rail-cards.js', 'if (at < 0 && String(x[0]) === String(V.opts[o.id])) at = i;', '', /range runs/);
}

console.log('LAB.block guards a slide');
{
  const F = facts(KIT), V = F.v || {}, named = (ms, re) => (ms || []).some((m) => re.test(m));
  const shape = /slide must be \{ unit: "%", live: function \(value\) \}/;
  ok(!F.crashed && named(V.num, shape) && named(V.arr, shape) && named(V.unit, shape) && named(V.live, shape), 'SILENT: a slide that is a number, an array, or has a unit or live of the wrong kind is named', JSON.stringify(V));
  ok(!F.crashed && named(V.two, /a slider needs 3 or more steps/) && (V.good || []).length === 0, 'SILENT: a slider of 2 steps is named; a good one is fine', JSON.stringify({ two: V.two, good: V.good }));
  const M = facts(mutant('no-slide-guard', 'lab-core-lines.js', ' || (op.slide.live != null && typeof op.slide.live !== "function")', ''));
  ok(!M.crashed && !named(M.v.live, shape), 'FIRES: a kit that takes a live that is not a function is caught', JSON.stringify(M.v || M.crashed));
}

console.log('the stage picks on release and shows live; focus and place survive the redraw; the ticks sit on their stops');
{
  const wired = (k) => {
    const st = read(path.join(k, 'lab-stage.js')), rl = read(path.join(k, 'lab-rail.js')), css = read(path.join(k, 'lab-rail.css')), bad = [];
    if (!/document\.addEventListener\("change"[\s\S]*?var sl = slider\(e\);[\s\S]*?tk\.click\(\)/.test(st)) bad.push('a release does not pick its stop');
    if (!/document\.addEventListener\("input"[\s\S]*?sl\.o\.slide\.live\(/.test(st)) bad.push('a moving thumb does not call live');
    if (!/typing = tg\.matches\("input:not\(\[type=range\]\)/.test(st)) bad.push('a focused slider counts as typing (Ctrl+Z, Escape lost)');
    if (!/FOCUS_ATTRS = \[[^\]]*"data-bl-slide"/.test(rl)) bad.push('the slider loses the keyboard focus on a redraw');
    if (!/HOLD_ATTRS = \[[^\]]*"data-bl-slide"/.test(rl)) bad.push('the rail does not hold the slider in place across a pick');
    if (!/\$\("\[data-bl-slide\]", row\)/.test(rl)) bad.push('Go to does not focus the slider');
    [[':is(#bl-rail, #bl-side) .bl-stops {', 'the ticks row'], ['width: calc((100% - 2 * var(--r)) * var(--n) / (var(--n) - 1))', 'the ticks under the stops'],
      ['.bl-stops.bl-rows button {', 'the staggered rows'], ['.bl-stops button.bl-minor:not(.on):not(:hover)::after { content: none; }', 'the minor ticks'], [':is(#bl-rail, #bl-side) .bl-slide-v', 'the value']]
      .forEach(([s, what]) => { if (css.indexOf(s) < 0) bad.push('lab-rail.css draws no ' + what); });
    return bad;
  };
  const p = wired(KIT);
  ok(p.length === 0, 'SILENT: change picks, input calls live, a range is not typing, focus and hold keep the slider, Go to focuses it, the CSS draws the ticks', p.join(' | '));
  ok(wired(mutant('no-live', 'lab-stage.js', 'sl.o.slide.live(', 'void(')).some((x) => /live/.test(x)), 'FIRES: a thumb that does not call live is caught');
  ok(wired(mutant('no-focus', 'lab-rail.js', '"data-bl-side", "data-bl-slide"];', '"data-bl-side"];')).some((x) => /focus/.test(x)), 'FIRES: a slider that loses the focus is caught');
  ok(wired(mutant('typing', 'lab-stage.js', 'input:not([type=range]), textarea', 'input, textarea')).some((x) => /typing/.test(x)), 'FIRES: a slider counted as typing is caught');
}
finish();
