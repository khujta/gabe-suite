/* gabe-lab - check-roundtrip.mjs: the in-page line round-trip, as source text for page.evaluate.
 *
 * For one block it builds, from the registry, every view a line can describe - each variant x density x mode, each variant x
 * part look, each option value, icon set, skin, field pin (and the more pin), a field's type (each unit, each face), and the
 * recommended order - writes its line
 * with LAB.lineOf, lints it (nothing may be skipped), parses it back and writes it again: the two lines must be equal.
 * Returns { n: lines tried, bad: [reasons] }. ES5, runs in the lab page. */
export const ROUNDTRIP_SRC = function (id) {
  var def = LAB.def(id), cfg = LAB.config(), bad = [], n = 0, N = cfg.N, m0 = cfg.modeIds[0];
  var fresh = function (m, variant, d) {
    var v = LAB.baseDefaults(def);
    LAB.stash(v); LAB.flat(v, m);
    v.variant = variant; v.density = d; v.fields = {};
    return v;
  };
  var chk = function (v, m, label) {
    n++;
    var line = LAB.lineOf(def, LAB.modeView(v, m), m), lint = LAB.lintLine(line);
    if (!lint.ok) { bad.push(label + ': ' + lint.problems.join('; ')); return; }
    var p = LAB.parseLine(line);
    if (!p) { bad.push(label + ': not parsed'); return; }
    var pm = p.mode || p.v.mode, back = LAB.lineOf(def, LAB.modeView(p.v, pm), pm);
    if (back !== line) bad.push(label + ': ' + line + '  =>  ' + back);
  };
  var d1 = Math.min(2, N);
  def.variants.forEach(function (vr) {
    for (var d = 1; d <= N; d++) cfg.modeIds.forEach(function (m) { chk(fresh(m, vr.id, d), m, vr.id + '@' + d + ' ' + m); });
    (def.parts || []).forEach(function (p) {
      p.styles.forEach(function (s) { var v = fresh(m0, vr.id, d1); v.parts[p.id] = s.id; chk(v, m0, vr.id + ' ' + p.id + '.style=' + s.id); });
    });
  });
  var first = def.variants[0].id;
  (def.options || []).forEach(function (o) {
    o.values.forEach(function (x) { var v = fresh(m0, first, d1); v.opts[o.id] = x[0]; chk(v, m0, 'option ' + o.id + '=' + x[0]); });
  });
  LAB.iconSetsFor(def).forEach(function (s) { var v = fresh(m0, first, d1); v.icons = s.id; chk(v, m0, 'icons=' + s.id); });
  cfg.skins.forEach(function (s) { var v = fresh(m0, first, d1); v.skin = s.id; chk(v, m0, 'skin=' + s.id); });
  def.fields.forEach(function (f) {
    ['show', 'fold', 'hide'].forEach(function (st) { var v = fresh(m0, first, d1); v.fields[f.id] = st; chk(v, m0, 'pin ' + f.id + '=' + st); });
  });
  var vm = fresh(m0, first, d1); vm.fields.more = 'hide'; chk(vm, m0, 'more=hide');
  /* a field's type (0.8.0): the first type key in each unit, in each face alone and with a size, then every key typed at once;
     a key is a field, or a column of a field in a list with columns (0.8.2), and the first such column is tried alone too */
  var keys = LAB._.typeKeys(def), k0 = keys[0], U = LAB._.UNITS;
  if (k0) {
    LAB._.UNIT_IDS.forEach(function (u) { var v = fresh(m0, first, d1); v.type[k0] = { size: U[u].min + u }; chk(v, m0, 'type ' + k0 + '=' + U[u].min + u); });
    cfg.fonts.forEach(function (fo) {
      var v = fresh(m0, first, d1); v.type[k0] = { font: fo.id }; chk(v, m0, 'type ' + k0 + '=/' + fo.id);
      var w = fresh(m0, first, d1); w.type[k0] = { size: '1.25rem', font: fo.id }; chk(w, m0, 'type ' + k0 + '=1.25rem/' + fo.id);
    });
    var kc = keys.filter(function (k) { return LAB._.typeKey(def, k).col; })[0];
    if (kc && kc !== k0) { var vc = fresh(m0, first, d1); vc.type[kc] = { size: '1.25rem', font: cfg.fonts[0] && cfg.fonts[0].id }; chk(vc, m0, 'type ' + kc + ' (a column)'); }
    var va = fresh(m0, first, d1); keys.forEach(function (k) { va.type[k] = { size: '0.875rem' }; }); chk(va, m0, 'type: every key 0.875rem');
  }
  if (def.orderRec) { var vo = fresh(m0, first, d1); vo.order = LAB._.orderNorm(def, def.orderRec); chk(vo, m0, 'order=' + def.orderRec); }
  return { n: n, bad: bad };
}.toString();
