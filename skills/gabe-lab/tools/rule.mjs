#!/usr/bin/env node
/* gabe-lab - rule.mjs: turn the lines the owner pasted back into the lab's rulings.
 *
 *   node rule.mjs <lab-dir> <pasted.txt | -> [--dry-run] [--note "<why>"] [--date YYYY-MM-DD] [--strict]
 *
 * Reads the pasted text (a file, or - for stdin; a line per row or run together as a chat window wraps them), lints every
 * line with the kit's own LAB.lintLine and reports each token the kit would skip, by name. Then, per block:
 *   - rulings.js   window.LAB_RULINGS is rewritten: a pasted line replaces that block's line for its mode, the other
 *                  modes and the other blocks are kept; every block ends with one complete line per mode. The file is
 *                  generated - the header says so - and its key order follows the lab's block order.
 *   - RULINGS.md   appended: the date, the note, the ruled lines, a plain diff against the previous ruling (or the
 *                  recommended defaults), and a PORT CHECKLIST of what the app must change to match.
 *   - stdout       a suggested decision entry (Chosen / Over / Breaks if / Port) for the project's decision log.
 * Exit 0 done; 1 a line is not a block line, names an unknown block or an unknown mode (nothing is written), or --strict
 * and a token was ignored, or lab.config.js has problems, or a pasted line names a block whose file failed to load (the
 * load errors are printed first and the real error is named, not "unknown block"); 2 the lab directory or the input
 * cannot be read. --dry-run prints everything and writes nothing.
 * It writes only rulings.js and RULINGS.md inside the lab directory. Pure node, no browser. */
import fs from 'node:fs';
import path from 'node:path';
import { loadLab } from './lines.mjs';
import { modeSnap, diffItems, portItems } from './rule-diff.mjs';

const out = (s = '') => process.stdout.write(s + '\n');
const err = (s) => process.stderr.write(s + '\n');
const die = (m, code = 2) => { err('rule: ' + m); process.exit(code); };

/* ---------- arguments ---------- */
const args = process.argv.slice(2), opt = { dir: null, input: null, dry: false, note: '', date: null, strict: false };
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === '--dry-run') opt.dry = true;
  else if (a === '--strict') opt.strict = true;
  else if (a === '--note') opt.note = String(args[++i] == null ? '' : args[i]);
  else if (a === '--date') opt.date = args[++i];
  else if (a === '-h' || a === '--help') { out(fs.readFileSync(new URL(import.meta.url), 'utf8').split('\n').slice(1, 19).join('\n').replace(/^ \* ?/gm, '')); process.exit(0); }
  else if (a === '-') { if (opt.input == null) opt.input = '-'; else die(`unexpected argument ${a}`); }
  else if (a.startsWith('--')) die(`unknown option ${a}`);
  else if (!opt.dir) opt.dir = a;
  else if (opt.input == null) opt.input = a;
  else die(`unexpected argument ${a}`);
}
if (!opt.dir || opt.input == null) die('usage: rule.mjs <lab-dir> <pasted.txt | -> [--dry-run] [--note "<why>"] [--date YYYY-MM-DD] [--strict]');
const pad = (n) => String(n).padStart(2, '0'), now = new Date();
const date = opt.date || `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date))) die(`--date "${date}" is not YYYY-MM-DD`);

const labDir = path.resolve(opt.dir);
if (!fs.existsSync(labDir) || !fs.statSync(labDir).isDirectory()) die(`not a directory: ${labDir}`);
for (const f of ['lab.config.js', 'kit/lab-core.js', 'kit/lab-core-lines.js']) if (!fs.existsSync(path.join(labDir, f))) die(`cannot load ${labDir}: missing ${f}`);
let text;
try { text = opt.input === '-' ? fs.readFileSync(0, 'utf8') : fs.readFileSync(path.resolve(opt.input), 'utf8'); } catch (e) { die(`cannot read ${opt.input === '-' ? 'stdin' : opt.input}: ${e.message}`); }

const loaded = loadLab(labDir);
if (!loaded.LAB || !loaded.config) die(`cannot load ${labDir}: the kit did not load (${loaded.errors.join('; ')})`);
const { LAB, config, sandbox } = loaded;
/* what the kit said while loading: config problems, a block file that threw or never registered */
const loadErrors = loaded.errors.slice();
const loadErrorsOf = (id) => loadErrors.filter((e) => e.indexOf(id + '.js') >= 0 || e.indexOf('block ' + id) >= 0 || e.indexOf('LAB.block "' + id + '"') >= 0);
if (loadErrors.length) { err('rule: the lab loaded with problems:'); loadErrors.forEach((e) => err('  ' + e)); }
if (config.problems && config.problems.length) die(`lab.config.js has problems (listed above); fix them first - nothing written`, 1);
const blockIds = config.blocks.map((b) => b.id), modeIds = config.modeIds;
const registered = (id) => !!LAB.def(id);
const plain = (x) => JSON.parse(JSON.stringify(x));

/* ---------- lint every pasted line ---------- */
const FATAL = /^(not a block line|unknown block|unknown mode)/;
const rows = LAB.splitLines(text).map((l, i) => ({ n: i + 1, line: l, lint: LAB.lintLine(l) })).filter((r) => !r.lint.skip);
if (!rows.length) die('nothing to rule: the pasted text holds no block lines', 1);
let fatal = 0, ignored = 0;
const short = (s, n = 74) => (s.length > n ? s.slice(0, n - 1) + '…' : s);
out(`rule: ${rows.length} pasted line${rows.length === 1 ? '' : 's'} for ${labDir}`);
for (const r of rows) {
  const bad = r.lint.problems.filter((p) => FATAL.test(p)).map((p) => {
    const m = /^unknown block "([^"]+)"/.exec(p);
    if (!m || !config.blocks.some((b) => b.id === m[1]) || registered(m[1])) return p;
    const why = loadErrorsOf(m[1]);
    return `block "${m[1]}" is in lab.config.js but its file failed to load: ${why.length ? why.join(' | ') : m[1] + '.js did not register it with LAB.block'}`;
  }), soft = r.lint.problems.filter((p) => !FATAL.test(p));
  r.fatal = bad.length > 0;
  const tag = `#${r.n}  ${short(r.line)}`;
  if (bad.length) { fatal++; out(`  ERROR ${tag}`); bad.forEach((p) => out(`        ${p}`)); }
  else if (soft.length) { ignored += soft.length; out(`  WARN  ${tag}`); soft.forEach((p) => out(`        ignored: ${p}`)); }
  else out(`  ok    ${tag}`);
  if (!bad.length && r.lint.mode == null) out('        (no mode= named: the line sets the nearest mode and seeds the others)');
}
if (fatal) { out(`rule: ${fatal} line${fatal === 1 ? '' : 's'} cannot be ruled - nothing written`); process.exit(1); }
if (opt.strict && ignored) { out(`rule: --strict and ${ignored} token${ignored === 1 ? '' : 's'} ignored - nothing written`); process.exit(1); }

/* ---------- per block: merge, rebuild, prove it reloads ---------- */
const pastedIds = [];
rows.forEach((r) => { if (pastedIds.indexOf(r.lint.id) < 0) pastedIds.push(r.lint.id); });
const old = plain(sandbox.LAB_RULINGS || {});                 /* what rulings.js holds now */
const next = {};
Object.keys(old).forEach((k) => { next[k] = old[k]; });
const results = [];
for (const id of pastedIds) {
  const def = LAB.def(id);
  const hadRuling = !!LAB.ruling(id);
  const baseWord = hadRuling ? 'the previous ruling' : def.start && def.start.length ? "the block's start lines (recommended)" : 'the recommended defaults';
  const before = LAB.defaults(id);
  const snapBefore = {};
  modeIds.forEach((m) => { snapBefore[m] = modeSnap(LAB, def, before, m); });
  const mine = rows.filter((r) => r.lint.id === id).map((r) => r.line.replace(/(^|\s)#.*$/, '').trim());
  const got = LAB.parseBlock(mine.join('\n'), id, before);
  if (!got) die(`block ${id}: no pasted line took (internal)`, 1);
  const lines = modeIds.map((m) => LAB.lineOf(def, LAB.modeView(got.v, m), m));
  /* the ruling as the kit will load it: lint clean and the same view in every mode */
  const entry = { lines, at: date }; if (opt.note) entry.note = opt.note;
  sandbox.LAB_RULINGS = Object.assign({}, plain(next), { [id]: entry });
  const problems = [];
  lines.forEach((l, i) => { const t = LAB.lintLine(l); if (!t.ok || t.id !== id) problems.push(`line for ${modeIds[i]}: ${t.problems.join('; ') || 'wrong block'}`); });
  const after = LAB.defaults(id), snapAfter = {}, want = {};
  modeIds.forEach((m) => { snapAfter[m] = modeSnap(LAB, def, after, m); want[m] = modeSnap(LAB, def, got.v, m); });
  modeIds.forEach((m) => { if (JSON.stringify(snapAfter[m]) !== JSON.stringify(want[m])) problems.push(`mode ${m} does not reload as ruled`); });
  if (problems.length) die(`block ${id}: the rebuilt ruling does not reload identically (${problems.join(' | ')}) - nothing written`, 1);
  next[id] = entry;
  const named = rows.filter((r) => r.lint.id === id).map((r) => r.lint.mode).filter(Boolean);
  const ruledModes = hadRuling || rows.some((r) => r.lint.id === id && r.lint.mode == null) ? modeIds : modeIds.filter((m) => named.indexOf(m) >= 0);
  results.push({ id, def, lines, baseWord, hadRuling, entry, snapBefore, snapAfter, ruledModes,
    diff: diffItems(LAB, def, snapBefore, snapAfter, modeIds), port: portItems(LAB, def, snapAfter, ruledModes, modeIds) });
}

/* ---------- the files ---------- */
const ordered = blockIds.filter((k) => next[k]).concat(Object.keys(next).filter((k) => blockIds.indexOf(k) < 0));
const q = JSON.stringify;
const rulingsJs = '/* Generated by gabe-lab rule — edit by pasting lines, not by hand */\nwindow.LAB_RULINGS = {\n' + ordered.map((k) => {
  const e = next[k], extra = Object.keys(e).filter((x) => ['lines', 'at', 'note'].indexOf(x) < 0);
  const parts = ['    lines: [\n' + e.lines.map((l) => '      ' + q(l)).join(',\n') + '\n    ]'];
  if (e.at) parts.push('    at: ' + q(e.at));
  if (e.note) parts.push('    note: ' + q(e.note));
  extra.forEach((x) => parts.push('    ' + q(x) + ': ' + q(e[x])));
  return '  ' + q(k) + ': {\n' + parts.join(',\n') + '\n  }';
}).join(',\n') + '\n};\n';

const bullets = (xs, empty) => (xs.length ? xs.map((x) => '- ' + x).join('\n') : '- ' + empty);
const checks = (xs, empty) => (xs.length ? xs.map((x) => '- [ ] ' + x).join('\n') : '- ' + empty);
const section = (r) => [
  `### block:${r.id}`, '',
  'Ruled lines:', '', '```text', ...r.lines, '```', '',
  `Change vs ${r.baseWord}:`, '', bullets(r.diff, `none - the ruling matches ${r.baseWord}`), '',
  'PORT CHECKLIST', '', checks(r.port, 'nothing to port: the ruled view matches the app as it is today'), '',
].join('\n');
const mdFile = path.join(labDir, 'RULINGS.md');
const mdHead = '# Rulings\n\nThe owner\'s decisions on the blocks, newest last. Appended by `tools/rule.mjs`; each entry holds the ruled lines, what changed and what the app must do to match.\n\n';
const entryMd = `## ${date} — ${results.map((r) => r.id).join(', ')}\n\n` + (opt.note ? `Note: ${opt.note}\n\n` : '') + results.map(section).join('\n');

/* ---------- the suggested decision entry ---------- */
const brief = (r) => {
  const mm = r.ruledModes.map((m) => {
    const s = r.snapAfter[m], looks = Object.keys(s.parts).map((p) => `${p}=${s.parts[p]}`);
    return `${m}: ${s.variantName} at density ${s.density}${looks.length ? ` (looks ${looks.join(', ')})` : ''}`;
  });
  return `block ${r.id} - ${mm.join('; ')}`;
};
const over = (r) => `block ${r.id} - ${r.baseWord}: ${r.ruledModes.map((m) => `${m}: ${r.snapBefore[m].variantName}`).join('; ')}`;
const breaks = (r) => {
  const nu = r.port.filter((p) => /^needs code:/.test(p)).map((p) => p.replace(/^needs code: /, '').replace(/ \(.*$/, '')).filter((x, i, a) => a.indexOf(x) === i);
  return nu.length ? `the new field${nu.length > 1 ? 's' : ''} (${nu.join(', ')}) cannot be built or fed with data` : '(fill in: what would make this ruling wrong)';
};
const decision = [
  `${date} - Ruling: ${results.map((r) => r.id).join(', ')}`,
  `  Chosen:    ${results.map(brief).join(' | ')}${opt.note ? ` - ${opt.note}` : ''}`,
  `  Over:      ${results.map(over).join(' | ')}`,
  `  Breaks if: ${results.map((r) => `${r.id}: ${breaks(r)}`).join(' | ')}`,
  `  Port:      ${results.map((r) => `${r.id}: ${r.port.length} item${r.port.length === 1 ? '' : 's'} (see RULINGS.md ${date})`).join(' | ')}`,
].join('\n');

/* ---------- write (never outside the lab dir) ---------- */
const inside = (f) => path.resolve(f).startsWith(labDir + path.sep);
out('');
results.forEach((r) => {
  out(`block:${r.id}  ruled lines (${r.lines.length}):`);
  r.lines.forEach((l) => out('  ' + l));
  out(`  change vs ${r.baseWord}:`);
  (r.diff.length ? r.diff : ['none']).forEach((d) => out('    - ' + d));
  out('  PORT CHECKLIST:');
  (r.port.length ? r.port : ['nothing to port']).forEach((d) => out('    - ' + d));
});
out('');
out('Suggested decision entry:');
out(decision);
out('');
const jsFile = path.join(labDir, 'rulings.js');
if (opt.dry) out(`rule: --dry-run - would write ${jsFile} and append ${mdFile} (nothing written)`);
else {
  if (!inside(jsFile) || !inside(mdFile)) die('refusing to write outside the lab directory', 1);
  const prev = fs.existsSync(mdFile) ? fs.readFileSync(mdFile, 'utf8') : mdHead;
  fs.writeFileSync(jsFile, rulingsJs);
  fs.writeFileSync(mdFile, prev.replace(/\s*$/, '\n\n') + entryMd.replace(/\s*$/, '\n'));
  /* read it back the way a page does */
  const back = loadLab(labDir, { blocks: true });
  const miss = results.filter((r) => { const g = back.LAB && back.LAB.ruling(r.id); return !g || JSON.stringify(g.lines) !== JSON.stringify(r.lines); });
  if (miss.length) die(`wrote ${jsFile} but it does not read back for: ${miss.map((r) => r.id).join(', ')}`, 1);
  out(`rule: wrote ${jsFile} (${ordered.length} ruled block${ordered.length === 1 ? '' : 's'}) and appended ${mdFile}`);
}
process.exit(0);
