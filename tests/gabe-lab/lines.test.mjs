/* gabe-lab battery - lines.test.mjs: the demo lab loads through tools/lines.mjs and its lines behave.
 *   - 0 load errors; the demo has the shape the contract promises (it is the proof the kit is app-agnostic)
 *   - every block's every variant x density x mode line round-trips parse -> line, and lints clean
 *   - lintLine FIRES on tokens the kit would skip, and is SILENT on the recommended lines
 *   - the same on a single-mode copy: no mode= in any line */
import path from 'node:path';
import { ok, eq, finish, TOOLS, DEMO_LAB, demoCopy, setModes } from './lib.mjs';

const { loadLab } = await import(path.join(TOOLS, 'lines.mjs'));

/* every combination of variant x density x mode, with a varied set of looks, options, pins and icons/skin */
function roundtrip(r, single) {
  const { LAB, config, defs } = r, N = config.N, modes = config.modeIds, bad = [];
  let total = 0;
  const lineBack = (id, v, mode) => {
    const line = LAB.line(id, v, mode), got = LAB.parseLine(line);
    const back = got && LAB.line(id, LAB.modeView(got.v, mode), mode);
    total++;
    if (!got) bad.push(`unparsed: ${line}`);
    else if (back !== line) bad.push(`${line}\n -> ${back}`);
    const lint = LAB.lintLine(line);
    if (!lint.ok) bad.push(`lint: ${line}: ${lint.problems.join('; ')}`);
    if (single && /\smode=/.test(line)) bad.push(`single-mode line names a mode: ${line}`);
    if (!single && !new RegExp(`^block:${id} mode=${mode} `).test(line)) bad.push(`line does not lead with its mode: ${line}`);
    if (!LAB.parseBlock(LAB.text(id, v), id)) bad.push(`parseBlock null: ${line}`);
  };
  for (const id of Object.keys(defs)) {
    const def = defs[id];
    for (const variant of def.variants) for (let d = 1; d <= N; d++) for (const mode of modes) {
      const v = LAB.baseDefaults(def); LAB.flat(LAB.stash(v), mode);
      v.variant = variant.id; v.density = d;
      v.icons = config.iconSets[d % config.iconSets.length].id;
      v.skin = config.skins[d % config.skins.length].id;
      (def.parts || []).forEach((p) => { v.parts[p.id] = p.styles[d % p.styles.length].id; });
      (def.options || []).forEach((o) => { v.opts[o.id] = o.values[d % o.values.length][0]; });
      const f = (def.fields || [])[d % def.fields.length];
      if (d % 2 && f) v.fields[f.id] = ['show', 'fold', 'hide'][d % 3];
      LAB.stash(v);
      lineBack(id, v, mode);
    }
    /* every look, option value, icon set and skin on its own */
    for (const mode of modes) {
      (def.parts || []).forEach((p) => p.styles.forEach((s) => { const v = LAB.baseDefaults(def); LAB.flat(LAB.stash(v), mode); v.parts[p.id] = s.id; LAB.stash(v); lineBack(id, v, mode); }));
      (def.options || []).forEach((o) => o.values.forEach((val) => { const v = LAB.baseDefaults(def); LAB.flat(LAB.stash(v), mode); v.opts[o.id] = val[0]; LAB.stash(v); lineBack(id, v, mode); }));
      config.iconSets.forEach((s) => { const v = LAB.baseDefaults(def); LAB.flat(LAB.stash(v), mode); v.icons = s.id; LAB.stash(v); lineBack(id, v, mode); });
      config.skins.forEach((s) => { const v = LAB.baseDefaults(def); LAB.flat(LAB.stash(v), mode); v.skin = s.id; LAB.stash(v); lineBack(id, v, mode); });
    }
  }
  return { total, bad };
}

function lintCases(r, single) {
  const { LAB, config, defs } = r, ids = Object.keys(defs), modes = config.modeIds;
  const rec = ids.flatMap((id) => modes.map((m) => ({ id, mode: m, line: LAB.text(id, LAB.defaultsOf(id, m)).split('\n').find((l) => single || l.indexOf(` mode=${m} `) > 0) })));
  eq(rec.length, ids.length * modes.length, `one recommended line per block per mode (${rec.length})`);
  const dirty = rec.filter((x) => { const l = LAB.lintLine(x.line); return !l.ok || l.problems.length; });
  ok(dirty.length === 0, 'SILENT: lintLine passes every recommended line', dirty.map((x) => x.line + ' ' + LAB.lintLine(x.line).problems).join(' | '));
  ok(rec.every((x) => LAB.lintLine(x.line + '   # recommended, untouched').ok), 'SILENT: a trailing "# recommended, untouched" comment is fine');
  const starts = ids.flatMap((id) => defs[id].start || []);
  ok(starts.every((l) => LAB.lintLine(l).ok), `SILENT: lintLine passes every block's own start lines (${starts.length})`);
  ok(LAB.lintLine('').ok && LAB.lintLine('# just a note').skip === true, 'SILENT: blank and comment lines are skipped');

  const id = ids[0], def = defs[id], good = rec.find((x) => x.id === id).line;
  const field = def.fields[0].id, part = def.parts[0];
  /* a token goes before the "| pinned: / | auto:" tail, where the kit reads tokens */
  const tok = (line, t) => { const i = line.indexOf(' | '); return i < 0 ? line + ' ' + t : line.slice(0, i) + ' ' + t + line.slice(i); };
  const fire = (name, line, needle) => {
    const l = LAB.lintLine(line);
    ok(!l.ok && l.problems.some((p) => p.indexOf(needle) >= 0), `FIRES: ${name}`, l.problems.join(' || ') || 'lint said ok');
  };
  fire('an unknown token is named', tok(good, 'frobnicate=1'), 'frobnicate=1');
  fire('a density past the dial is named', good.replace(/density=\d+/, 'density=9'), 'density');
  fire('an unknown variant is named', good.replace(/variant=[\w.-]+/, 'variant=zzz'), 'zzz');
  fire('an unknown look is named', good.replace(new RegExp(part.id + '\\.style=[\\w.-]+'), part.id + '.style=wild'), 'wild');
  fire('an unknown part look key is named', tok(good, 'nope.style=a'), 'nope');
  fire('a bad field state is named', good + ' | pinned: ' + field + '=maybe', 'maybe');
  fire('a repeated token is named', tok(good, 'variant=' + def.variants[0].id), 'repeated');
  fire('"more" other than hide is named', good + ' | pinned: more=show', 'more');
  fire('an unknown icon set is named', good.replace(/icons=[\w.-]+/, 'icons=pixel'), 'pixel');
  fire('an unknown skin is named', good.replace(/skin=[\w.-]+/, 'skin=nope'), 'nope');
  if (!single) fire('an unknown mode is named', good.replace(/mode=[\w.-]+/, 'mode=zz'), 'zz');
  const o = (def.options || [])[0];
  if (o) fire('an option value outside its list is named', tok(good, o.id + '=purple'), 'purple');
  fire('an unknown block is named', 'block:zzz variant=a', 'unknown block "zzz"');
  fire('a line that is not a block line is flagged', 'hello world', 'not a block line');
  /* the loader reports the same tokens by name when it skips them */
  const skipped = LAB.parseLine(tok(good, 'frobnicate=1'));
  ok(skipped && skipped.v.variant === LAB.parseLine(good).v.variant, 'parseLine drops the unknown token and keeps the rest');
}

function shape(r) {
  const { LAB, defs } = r, bad = [];
  for (const id of Object.keys(defs)) {
    const d = defs[id], groups = new Set((d.fields || []).map((f) => f.group));
    if (d.variants.length < 3) bad.push(`${id}: ${d.variants.length} variants`);
    if (d.variants.filter((v) => v.rec).length !== 1) bad.push(`${id}: need exactly one starred variant`);
    if ((d.parts || []).length < 2) bad.push(`${id}: ${(d.parts || []).length} parts`);
    (d.parts || []).forEach((p) => { if (p.styles.length < 3) bad.push(`${id}.${p.id}: ${p.styles.length} looks`); if (p.styles.filter((s) => s.rec).length !== 1) bad.push(`${id}.${p.id}: need exactly one starred look`); });
    if (groups.size < 3) bad.push(`${id}: ${groups.size} field groups`);
    if (!(d.fields || []).some((f) => f.isNew)) bad.push(`${id}: no isNew field`);
    if ((d.states || []).length < 3) bad.push(`${id}: ${(d.states || []).length} states`);
    if (!(d.states || []).some((s) => s.base && s.derive)) bad.push(`${id}: no derived state`);
    if (!(d.options || []).length) bad.push(`${id}: no option`);
    d.variants.forEach((v) => { if (!v.sketch && !v.glyph) bad.push(`${id}.${v.id}: no sketch or glyph`); });
  }
  if (!Object.keys(defs).some((id) => defs[id].order && defs[id].orderRec)) bad.push('no block has order/orderRec');
  return bad;
}

/* ================================================================================================================ */
console.log('the demo lab');
const demo = loadLab(DEMO_LAB);
ok(demo.errors.length === 0, 'lines.mjs loads the demo with 0 errors', demo.errors.slice(0, 3).join(' | '));
ok(!!demo.LAB && demo.config.blocks.length >= 3 && demo.config.blocks.every((b) => demo.defs[b.id]), `every configured block registers (${demo.config.blocks.map((b) => b.id).join(', ')})`);
eq(`${demo.config.N} densities, ${demo.config.modeIds.length} modes, brand ${demo.config.brand}`, '3 densities, 2 modes, brand Tidy block lab', 'the demo config reads as the contract says (3 densities, 2 modes)');
{ const bad = shape(demo); ok(bad.length === 0, 'the demo blocks have the contract shape (variants, looks, groups, isNew, derived state, order, sketches)', bad.join('; ')); }
{ const { total, bad } = roundtrip(demo, false); ok(bad.length === 0 && total > 100, `${total} lines round-trip and lint clean (variant x density x mode, every look, option, icon set, skin)`, bad.slice(0, 2).join('\n')); }
lintCases(demo, false);
{
  const before = demo.errors.length;
  demo.LAB.block({ id: 'Bad_Id' });
  const errs = demo.errors.slice(before);   /* the sandbox's console.error lands in loaded.errors */
  ok(errs.length >= 1 && /Bad_Id/.test(errs[0]) && !demo.LAB.defs().Bad_Id, 'FIRES: an illegal block id is named on console.error and not registered');
}
/* a part drawn only by some variants (thin does not draw the mark; its own look there is dot, wide's own is ring). A pick
   on a variant that does not draw the part is named, whatever it is, and reads back as named; a view with no pick reads
   back with none, even under defaults that rule one (here start lines that pick ring on thin) */
{
  const { LAB } = demo, modes = demo.config.modeIds, mode = modes[0], before = demo.errors.length, none = function () { return null; };
  LAB.block({ id: 'onlypart', title: 'Only part', states: [{ key: 'typical', label: 'Typical' }], extract: function () { return {}; },
    fields: [{ id: 'f', label: 'F', prio: 1 }],
    parts: [{ id: 'mark', name: 'Mark', only: ['wide'], styles: [{ id: 'dot', name: 'Dot', rec: true }, { id: 'ring', name: 'Ring' }], draw: none }],
    variants: [{ id: 'wide', name: 'Wide', rec: true, parts: { mark: 'ring' }, render: none }, { id: 'thin', name: 'Thin', render: none }] });
  const def = LAB.defs().onlypart, thin = function (v) { modes.forEach(function (m) { LAB.flat(LAB.stash(v), m); v.variant = 'thin'; LAB.stash(v); }); return LAB.flat(v, mode); };
  ok(demo.errors.length === before && !!def, 'a block with a part only some variants draw registers with 0 errors', demo.errors.slice(before).join(' | '));
  const lines = ['dot', 'ring'].map((pick) => {
    const v = thin(LAB.baseDefaults(def)); v.parts.mark = pick;
    const line = LAB.line('onlypart', v, mode), got = LAB.parseLine(line);
    return { line, back: got && LAB.line('onlypart', LAB.modeView(got.v, mode), mode) };
  });
  ok(lines[0].back === lines[0].line && /mark\.style=dot/.test(lines[0].line), 'a pick on its own look, on a variant without the part, is named and reads back the same', `${lines[0].line}\n -> ${lines[0].back}`);
  ok(lines[1].back === lines[1].line && /mark\.style=ring/.test(lines[1].line), 'SILENT: a pick off its own look, on a variant without the part, is named and reads back the same', `${lines[1].line}\n -> ${lines[1].back}`);
  { const v = thin(LAB.baseDefaults(def)); v.parts.mark = 'ring'; def.start = LAB.text('onlypart', v).split('\n'); }
  /* the view saved as text and read back over the defaults: the mark's look in every mode, and the text again */
  const reload = function (v) {
    const text = LAB.text('onlypart', v), got = LAB.parseBlock(text, 'onlypart'), w = got && got.v;
    const looks = (x) => modes.map((m) => LAB.styleOf('onlypart', LAB.modeView(x, m), 'mark')).join(',');
    return { want: looks(v), got: w ? looks(w) : 'null', same: !!w && LAB.text('onlypart', w) === text, text };
  };
  ok(LAB.defaultsOf('onlypart', mode).parts.mark === 'ring', 'SILENT: start lines that pick ring on thin give the defaults that pick');
  { const v = LAB.defaultsOf('onlypart', mode); v.parts.mark = 'dot'; const r = reload(v);
    ok(r.got === r.want && r.same, 'a pick on its own look, under defaults that pick another, reloads as picked', `${r.want} -> ${r.got}\n${r.text}`); }
  /* a hash that names the variant clears the picks: the defaults' pick must not come back on reload */
  { const v = LAB.readHash(def, LAB.defaultsOf('onlypart', mode), 'v=thin'), r = reload(v);
    ok(!v.parts.mark && r.got === r.want && r.same, 'a view with no pick, under defaults that pick one, reloads with none', `${r.want} -> ${r.got}\n${r.text}`); }
  if (modes.length > 1) {
    /* one mode draws the mark on its own look (ring, the same as the defaults' pick), the other does not draw it */
    const v = LAB.readHash(def, LAB.defaultsOf('onlypart', mode), 'v=thin'); LAB.flat(LAB.stash(v), modes[1]); v.variant = 'wide'; LAB.flat(LAB.stash(v), mode);
    const r = reload(v);
    ok(r.got === r.want && r.same, 'a view with no pick reloads with none when one mode draws the part on the look the defaults pick', `${r.want} -> ${r.got}\n${r.text}`);
  }
  delete LAB.defs().onlypart;
}

console.log('a single-mode lab');
{
  const { lab } = demoCopy('single');
  setModes(lab);
  const one = loadLab(lab);
  ok(one.errors.length === 0 && one.config.single && one.config.modeIds.length === 1, 'a copy with one mode loads with 0 errors and is single-mode', one.errors.join(' | '));
  const { total, bad } = roundtrip(one, true);
  ok(bad.length === 0 && total > 60, `${total} single-mode lines round-trip without mode=`, bad.slice(0, 2).join('\n'));
  lintCases(one, true);
  const id = Object.keys(one.defs)[0], v = one.LAB.baseDefaults(one.defs[id]);
  ok(one.LAB.hashOf(v).indexOf('&m=') < 0, 'a single-mode hash carries no m=');
}
finish();
