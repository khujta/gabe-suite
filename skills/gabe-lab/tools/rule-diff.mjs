/* gabe-lab - rule-diff.mjs: what a ruling changes and what it asks the app to do. Pure node, used by rule.mjs.
 *
 *   modeSnap(LAB, def, view, mode)          one mode's view as plain data: variant, density, icons, skin, options, order,
 *                                            the look of every part the variant draws, the state of every field
 *   diffItems(LAB, def, before, after, modes)  plain "what changed" lines between two views (grouped across modes)
 *   portItems(LAB, def, after, modes, all)     the PORT CHECKLIST: what the app must do to match the ruled view
 *
 * "Today" is known from the def: a field's `today` ("show" | "fold" | "hide"; default hide for isNew, else show), a variant
 * flagged `today: true` (or whose id is "today"), a look flagged `today: true` (or whose id is "today"). When the def has
 * none of those the checklist says so instead of guessing. */

const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);

export const todayState = (f) => f.today || (f.isNew ? 'hide' : 'show');
export const todayVariant = (def) => def.variants.filter((v) => v.today === true)[0] || def.variants.filter((v) => v.id === 'today')[0] || null;
export const todayLook = (p) => p.styles.filter((s) => s.today === true)[0] || p.styles.filter((s) => s.id === 'today')[0] || null;

/* one mode of a view, as plain data (no kit objects leak out) */
export function modeSnap(LAB, def, view, mode) {
  const _ = LAB._, V = LAB.modeView(view, mode);
  const variant = def.variants.filter((x) => x.id === V.variant)[0] || def.variants[0];
  const out = { mode, variant: variant.id, variantName: variant.name, density: V.density, icons: V.icons, skin: V.skin, opts: {}, order: _.orderNow(def, V) || '', orderRaw: V.order || '',
    parts: {}, picked: {}, fields: {}, more: (V.fields && V.fields.more) || null, type: {} };
  Object.keys(V.type || {}).forEach((k) => { const t = _.typeStr(V.type[k]); if (t) out.type[k] = t; });
  Object.keys(V.opts || {}).forEach((k) => { out.opts[k] = V.opts[k]; });
  (def.parts || []).forEach((p) => { if (!p.only || p.only.indexOf(variant.id) >= 0) { out.parts[p.id] = _.styleOf(def, variant, V, p.id); out.picked[p.id] = out.parts[p.id] !== _.baseStyle(variant, p); } });
  def.fields.forEach((f) => {
    const drawn = !f.only || f.only.indexOf(variant.id) >= 0, pin = V.fields && has(V.fields, f.id) ? V.fields[f.id] : null;
    const auto = drawn ? _.autoState(_.prioOf(def, variant, f.id, V.opts), V.density) : 'hide';
    out.fields[f.id] = { drawn, pin, auto, state: drawn ? (pin || auto) : 'hide' };
  });
  return out;
}

/* identical strings across modes become one item tagged with the modes that have it (untagged when every mode has it) */
function group(perMode, modeIds, tagAll) {
  const byText = new Map(), order = [];
  modeIds.forEach((m) => (perMode[m] || []).forEach((t) => {
    if (!byText.has(t)) { byText.set(t, []); order.push(t); }
    byText.get(t).push(m);
  }));
  return order.map((t) => {
    const ms = byText.get(t), all = ms.length === tagAll.length && tagAll.every((m) => ms.indexOf(m) >= 0);
    return all || tagAll.length < 2 ? t : `${t}  [${ms.join(', ')}]`;
  });
}

const fieldWord = (fs) => (!fs.drawn ? 'not drawn' : fs.pin ? fs.pin : `auto (${fs.auto})`);

/* before / after: { [mode]: modeSnap }; modes: the config's mode ids */
export function diffItems(LAB, def, before, after, modes) {
  const per = {}, tagAll = modes;
  modes.forEach((m) => {
    const b = before[m], a = after[m], out = [];
    if (b.variant !== a.variant) out.push(`variant: ${b.variant} → ${a.variant}`);
    if (b.density !== a.density) out.push(`density: ${b.density} (${LAB.densityName(b.density)}) → ${a.density} (${LAB.densityName(a.density)})`);
    if (b.icons !== a.icons) out.push(`icons: ${b.icons} → ${a.icons}`);
    if (b.skin !== a.skin) out.push(`skin: ${b.skin} → ${a.skin}`);
    def.options.forEach((o) => { if (b.opts[o.id] !== a.opts[o.id]) out.push(`option ${o.id}: ${b.opts[o.id]} → ${a.opts[o.id]}`); });
    if (b.order !== a.order) out.push(`order: ${b.order || "the variant's own"} → ${a.order || "the variant's own"}`);
    (def.parts || []).forEach((p) => {
      const x = b.parts[p.id], y = a.parts[p.id];
      if (x !== y) out.push(`look ${p.id}: ${x || '(not drawn)'} → ${y || '(not drawn)'}`);
    });
    def.fields.forEach((f) => {
      const x = fieldWord(b.fields[f.id]), y = fieldWord(a.fields[f.id]);
      if (x !== y) out.push(`field ${f.id}: ${x} → ${y}`);
    });
    if (b.more !== a.more) out.push(`more: ${b.more || 'auto'} → ${a.more || 'auto'}`);
    LAB._.typeKeys(def).forEach((k) => { const x = (b.type || {})[k] || '', y = (a.type || {})[k] || ''; if (x !== y) out.push(`type ${k}: ${x || 'auto'} → ${y || 'auto'}`); });
    per[m] = out;
  });
  return group(per, modes, tagAll);
}

/* the checklist for the ruled views of `ruledModes`; allModes decides whether an item needs a mode tag */
export function portItems(LAB, def, after, ruledModes, allModes) {
  const per = {}, tv = todayVariant(def), cfg = LAB.config();
  const valueName = (o, v) => { const x = o.values.filter((q) => q[0] === v)[0]; return x ? x[1] : v; };
  ruledModes.forEach((m) => {
    const a = after[m], out = [];
    /* the variant */
    const variant = def.variants.filter((v) => v.id === a.variant)[0];
    if (!tv) out.push(`today's variant unknown — compare by hand (ruled: ${variant.name})`);
    else if (tv.id !== a.variant) out.push(`restructure: ${variant.name} (the app draws ${tv.name} today)`);
    /* the fields */
    def.fields.forEach((f) => {
      const now = a.fields[f.id].state, was = todayState(f);
      if (f.isNew) { if (now !== 'hide') out.push(`needs code: ${f.label} (the app does not draw it today; the ruling ${now === 'fold' ? 'folds' : 'shows'} it)`); return; }
      if (now === was) return;
      if (now === 'hide') out.push(`${was} → hide: stop drawing ${f.label}`);
      else if (now === 'fold') out.push(`${was} → fold: draw ${f.label} only behind "+ more"`);
      else out.push(`${was} → show: draw ${f.label} in full`);
    });
    if (a.more === 'hide') out.push('more → hide: drop the "+ more" row (a folded field is then not drawn at all; it shows only in the Fields tab of the lab)');
    /* the looks */
    (def.parts || []).forEach((p) => {
      const sid = a.parts[p.id];
      if (!sid) return;
      const s = p.styles.filter((x) => x.id === sid)[0], td = todayLook(p);
      if (td ? td.id === sid : !a.picked[p.id]) return;   /* today's look unknown: only a look picked off the variant's own is a decision */
      out.push(`build look ${s ? s.name : sid} of ${p.name}${td ? ` (the app draws ${td.name} today)` : " (today's look unknown — compare by hand)"}`);
    });
    /* options, icons, skin, order */
    def.options.forEach((o) => {
      if (o.only && o.only.indexOf(a.variant) < 0) return;
      if (a.opts[o.id] !== o.def) out.push(`option ${o.name}: ${valueName(o, a.opts[o.id])} (the block's default is ${valueName(o, o.def)})`);
    });
    const defIcons = def.icons || cfg.iconSets[0].id, sets = LAB.iconSetsFor(def);
    if (a.icons !== defIcons) out.push(`icon set: ${(sets.filter((s) => s.id === a.icons)[0] || { name: a.icons }).name} (default ${(sets.filter((s) => s.id === defIcons)[0] || { name: defIcons }).name})`);
    if (a.skin !== cfg.skins[0].id) out.push(`skin: ${(cfg.skins.filter((s) => s.id === a.skin)[0] || { name: a.skin }).name} — apply its look across the block`);
    /* a field's type (0.8.0): its size in the unit the owner set it in, and its face by the lab's font name */
    const typeSay = (t) => { const r = LAB._.typeRead(t).t || {}, fo = r.font ? (cfg.fonts.filter((x) => x.id === r.font)[0] || { name: r.font }) : null; return `${r.size ? ` size ${r.size}` : ''}${fo ? ` face ${fo.name}` : ''}`; };
    /* a section (a field group; 0.8.1 lists, 0.8.3 every section) whose rows all carry the same type is one item; a list with
       columns (0.8.2), one item per column so set */
    const said = {}, keyLabel = (k) => { const tk = LAB._.typeKey(def, k), f = def.fields.filter((x) => x.id === tk.fid)[0], c = f && tk.col ? LAB._.colsOf(def, tk.fid).filter((x) => x.id === tk.col)[0] : null; return f ? f.label + (c ? ` · ${c.name}` : '') : k; };
    const groups = [];
    def.fields.forEach((f) => { if (groups.indexOf(f.group) < 0) groups.push(f.group); });
    groups.forEach((g) => {
      const fs = def.fields.filter((f) => f.group === g), cs = (def.listCols || {})[g] || [];
      (cs.length ? cs : [null]).forEach((c) => {
        const ks = fs.map((f) => (c ? `${f.id}.${c.id}` : f.id)), ts = ks.map((k) => (a.type || {})[k] || '');
        if (ks.length < 2 || !ts[0] || ts.some((t) => t !== ts[0])) return;
        ks.forEach((k) => { said[k] = 1; });
        out.push(`set type: ${c ? `the ${c.name.toLowerCase()} of ` : ''}every row of ${g} (${fs.map((f) => f.label).join(', ')})${typeSay(ts[0])} (the look draws the rest)`);
      });
    });
    LAB._.typeKeys(def).forEach((k) => {
      const t = (a.type || {})[k]; if (!t || said[k]) return;
      out.push(`set type: ${keyLabel(k)}${typeSay(t)} (the look draws the rest)`);
    });
    if (a.orderRaw === 'one') out.push('order: one region - no grouping of the parts');
    else if (a.orderRaw) out.push(`order: arrange the parts in regions ${a.orderRaw}${def.orderRec && a.orderRaw === def.orderRec ? ' (the recommended grouping)' : ''}`);
    per[m] = out;
  });
  return group(per, ruledModes, allModes);
}
