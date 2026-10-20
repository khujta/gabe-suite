/* gabe-lab battery - static.test.mjs: what can be checked by reading the files.
 *   project words, ES5, size budget, syntax (node --check), the vendored kit, the skill's own references.
 * Each scan is run on the real tree (it must be SILENT) and on a temp copy with the fault planted (it must FIRE). */
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { ok, note, finish, SK, DEMO_LAB, HERE, tmp, copyDir, read, write, eq } from './lib.mjs';

/* ---------- project words (contract 0.2) ---------- */
const WORDS = /\b(archie|quest|xp|expert|challenge|react-flow|zustand|5174|5173|LX_SNAP|BL_ICONS|LL_GLYPHS|inspector|explainer|toolbox|gastify|gustify|free\.beginner|khujta|brownbull)\b/i;
const PATHS = /\/home\/[a-z]|\/tmp\/claude-|[A-Z]:\\Users\\/;
const WORD_ROOTS = ['kit', 'tools', 'templates', 'references', 'SKILL.md', 'examples'];

function filesUnder(p, out = []) {
  if (!fs.existsSync(p)) return out;
  const st = fs.statSync(p);
  if (st.isFile()) { out.push(p); return out; }
  for (const e of fs.readdirSync(p, { withFileTypes: true })) {
    if (e.name === 'node_modules' || e.name === '.git') continue;
    filesUnder(path.join(p, e.name), out);
  }
  return out;
}
const isText = (f) => /\.(js|mjs|css|json|html|md|svg|txt)$|VERSION$/.test(f);
/* -> [ "relative/file: word" ] */
function wordHits(skill) {
  const hits = [];
  for (const r of WORD_ROOTS) for (const f of filesUnder(path.join(skill, r))) {
    if (!isText(f)) continue;
    const src = read(f), rel = path.relative(skill, f);
    const m = WORDS.exec(src) || PATHS.exec(src);
    if (m) hits.push(`${rel}: "${m[0]}"`);
  }
  return hits;
}

/* ---------- ES5: strip comments, string and regex contents, then look for what ES5 lacks ---------- */
const REGEX_AFTER = /[(,=:[!&|?{};+\-*%<>~^]/;
const KEYWORD_BEFORE_REGEX = /\b(return|typeof|case|in|of|void|delete|throw|new|else|do)$/;
function codeOnly(src) {
  let out = '', i = 0, sig = '', word = '', template = false;
  const n = src.length;
  while (i < n) {
    const c = src[i], d = src[i + 1];
    if (c === '/' && d === '/') { while (i < n && src[i] !== '\n') i++; continue; }
    if (c === '/' && d === '*') { const e = src.indexOf('*/', i + 2); const stop = e < 0 ? n : e + 2; for (; i < stop; i++) if (src[i] === '\n') out += '\n'; continue; }
    if (c === '"' || c === "'") { let j = i + 1; while (j < n && src[j] !== c && src[j] !== '\n') { if (src[j] === '\\') j++; j++; } out += c + c; i = j + 1; sig = c; word = ''; continue; }
    if (c === '`') { template = true; let j = i + 1; while (j < n && src[j] !== '`') { if (src[j] === '\\') j++; j++; } out += '"__TEMPLATE__"'; i = j + 1; sig = '`'; word = ''; continue; }
    if (c === '/') {
      const regexHere = sig === '' || REGEX_AFTER.test(sig) || KEYWORD_BEFORE_REGEX.test(word);
      if (regexHere) {
        let j = i + 1, cls = false;
        while (j < n && src[j] !== '\n' && (cls || src[j] !== '/')) { if (src[j] === '\\') j++; else if (src[j] === '[') cls = true; else if (src[j] === ']') cls = false; j++; }
        j++; while (/[a-z]/i.test(src[j] || '')) j++;
        out += '/re/'; i = j; sig = ')'; word = ''; continue;
      }
    }
    out += c; i++;
    if (/\s/.test(c)) continue;
    if (/[A-Za-z0-9_$]/.test(c)) word = /[A-Za-z0-9_$]/.test(src[i - 2] || '') ? word + c : c; else word = '';
    sig = c;
  }
  return { code: out, template };
}
const ES6 = [
  [/=>/, 'arrow function'], [/\blet\b/, 'let'], [/\bconst\b/, 'const'], [/__TEMPLATE__/, 'template literal'],
  [/\bclass\s+[A-Za-z_$][\w$]*/, 'class'], [/^\s*import\s/m, 'import'], [/^\s*export\s/m, 'export'],
  [/\.\.\.[A-Za-z_$({[]/, 'spread/rest'], [/\?\?/, 'nullish coalescing'], [/\?\.(?![0-9])/, 'optional chaining'],
  [/\basync\s+function|\bawait\s/, 'async/await'], [/\bfunction\s*\*|\byield\b/, 'generator']
];
/* -> [] when ES5, else the names of what is not */
function es5Problems(src) {
  const { code } = codeOnly(src);
  return ES6.filter(([re]) => re.test(code)).map(([, name]) => name);
}

/* ---------- size ---------- */
const BUDGET = 800;
function overBudget(skill, extraDirs = []) {
  const roots = ['kit', 'tools', 'templates', 'examples/demo/app', ...extraDirs.map((d) => path.relative(skill, d))];
  const rows = [];
  for (const r of roots) for (const f of filesUnder(path.join(skill, r))) {
    if (!/\.(js|mjs|css|html)$/.test(f)) continue;
    const rel = path.relative(skill, f);
    if (/lab-icons\.js$/.test(rel)) continue;                       /* generated lucide subset */
    const lines = read(f).split('\n').length - (read(f).endsWith('\n') ? 1 : 0);
    rows.push({ rel, lines });
  }
  /* the demo lab's own files, not its generated capture or its vendored kit */
  for (const f of fs.readdirSync(path.join(skill, 'examples/demo/lab'))) if (/\.(js|css|html)$/.test(f)) {
    const t = read(path.join(skill, 'examples/demo/lab', f));
    rows.push({ rel: 'examples/demo/lab/' + f, lines: t.split('\n').length - (t.endsWith('\n') ? 1 : 0) });
  }
  return rows;
}

/* =====================================================================================================================
 * required files
 * ===================================================================================================================== */
console.log('project words');
const real = wordHits(SK);
ok(real.length === 0, 'no project word or machine path in kit/ tools/ templates/ references/ SKILL.md examples/', real.slice(0, 4).join('; '));
{
  const t = tmp('words'), copy = path.join(t, 'skill');
  copyDir(SK, copy);
  const kitFile = path.join(copy, 'kit', 'lab-capture.js'), kitBefore = read(kitFile);
  write(kitFile, kitBefore + '\n/* the Quest panel */\n');
  const hits = wordHits(copy);
  ok(hits.length === 1 && /kit\/lab-capture\.js: "Quest"/.test(hits[0]), 'FIRES: a planted word in kit/ is caught and the file is named', hits.join('; '));
  write(kitFile, kitBefore);
  for (const [rel, planted] of [['tools/check.mjs', '// see expert mode'], ['templates/block.example.js', '/* challenge */'], ['examples/demo/lab/list.js', '// archie']]) {
    const f = path.join(copy, rel); const before = read(f);
    write(f, before + '\n' + planted + '\n');
    ok(wordHits(copy).some((h) => h.startsWith(rel + ':')), `FIRES: a planted word in ${rel}`);
    write(f, before);
  }
  const f = path.join(copy, 'tools', 'rule.mjs'), before = read(f);
  write(f, before + '\nconst where = "/home/someone/proj";\n');
  ok(wordHits(copy).some((h) => h.startsWith('tools/rule.mjs:')), 'FIRES: a machine path in tools/ is caught');
  write(f, before + '\nconst request = "expected expression, sixpack, quested";\n');
  ok(wordHits(copy).length === 0, 'SILENT: "request", "expected", "expression" are not project words');
}

/* =====================================================================================================================
 * ES5
 * ===================================================================================================================== */
console.log('ES5');
const FX = path.join(HERE, 'fixtures');
ok(es5Problems(read(path.join(FX, 'es5-good.js'))).length === 0, 'SILENT: ES5 that mentions arrows, const, let, templates in comments, strings and regexes', es5Problems(read(path.join(FX, 'es5-good.js'))).join(','));
eq(es5Problems(read(path.join(FX, 'es5-bad-arrow.js'))).join(','), 'arrow function', 'FIRES: a planted arrow function');
eq(es5Problems(read(path.join(FX, 'es5-bad-const.js'))).join(','), 'const', 'FIRES: a planted const');
eq(es5Problems(read(path.join(FX, 'es5-bad-template.js'))).join(','), 'template literal', 'FIRES: a planted template literal');
ok(['spread/rest', 'nullish coalescing', 'optional chaining'].every((n) => es5Problems(read(path.join(FX, 'es5-bad-modern.js'))).indexOf(n) >= 0), 'FIRES: spread, ?? and ?. are caught');
{
  const kit = filesUnder(path.join(SK, 'kit')).filter((f) => /\.js$/.test(f));
  const blocks = ['topbar', 'list', 'card'].map((b) => path.join(DEMO_LAB, b + '.js')).concat([path.join(DEMO_LAB, 'lab.config.js')],
    ['block.example.js', 'lab.config.example.js'].map((n) => path.join(SK, 'templates', n)));
  const missing = blocks.filter((f) => !fs.existsSync(f));
  ok(missing.length === 0, 'the demo block files and the browser templates exist', missing.join(', '));
  const bad = [];
  kit.concat(blocks.filter((f) => fs.existsSync(f))).forEach((f) => { const p = es5Problems(read(f)); if (p.length) bad.push(`${path.relative(SK, f)}: ${p.join(',')}`); });
  ok(bad.length === 0, `kit/*.js (${kit.length}), the demo's block files and the browser templates are ES5`, bad.join('; '));
}

{
  /* kit/lab-go.js (go to it, Go back, Undo) is named on its own: it must stay ES5 and a scan must be able to see it go modern */
  const goSrc = read(path.join(SK, 'kit', 'lab-go.js'));
  ok(es5Problems(goSrc).length === 0, 'SILENT: kit/lab-go.js is ES5', es5Problems(goSrc).join(','));
  eq(es5Problems(goSrc.replace('var h = LAB.h,', 'var h2 = function () { return () => 1; }, h = LAB.h,')).join(','), 'arrow function', 'FIRES: an arrow function planted in kit/lab-go.js is caught');
  eq(es5Problems(goSrc.replace('var h = LAB.h,', 'const h2 = 1; var h = LAB.h,')).join(','), 'const', 'FIRES: a const planted in kit/lab-go.js is caught');
}

/* =====================================================================================================================
 * size budget: report, never gate (contract 0.3) - but the scan itself must be able to see a long file
 * ===================================================================================================================== */
console.log('size');
{
  const rows = overBudget(SK), over = rows.filter((r) => r.lines > BUDGET);
  const top = rows.slice().sort((a, b) => b.lines - a.lines).slice(0, 3).map((r) => `${r.rel} ${r.lines}`).join(', ');
  ok(true, `every code file is measured (${rows.length} files, largest: ${top})`);
  if (over.length) note(`OVER ${BUDGET} lines (report only): ${over.map((r) => r.rel + ' ' + r.lines).join(', ')}`);
  else ok(true, `every code file is at most ${BUDGET} lines`);
  const t = tmp('size'), copy = path.join(t, 'skill');
  copyDir(SK, copy);
  write(path.join(copy, 'tools', 'long.mjs'), '// x\n'.repeat(BUDGET + 1));
  const seen = overBudget(copy).filter((r) => r.lines > BUDGET).map((r) => r.rel);
  ok(seen.length === over.length + 1 && seen.indexOf('tools/long.mjs') >= 0, 'FIRES: a planted 801-line file is reported', seen.join(','));
  /* kit/lab-go.js is a code file of the kit: measured, within the budget, and a long one is reported */
  ok(rows.some((r) => r.rel === 'kit/lab-go.js' && r.lines <= BUDGET), 'kit/lab-go.js is measured and within the budget');
  write(path.join(copy, 'kit', 'lab-go.js'), '// x\n'.repeat(BUDGET + 1));
  ok(overBudget(copy).some((r) => r.rel === 'kit/lab-go.js' && r.lines > BUDGET), 'FIRES: a planted 801-line kit/lab-go.js is reported');
  /* the tab bar's own stylesheet is measured too: a lab-rail.css that grows past the budget is reported */
  const railCss = path.join(SK, 'kit', 'lab-rail.css');
  ok(fs.existsSync(railCss), 'kit/lab-rail.css ships (the tab bar, the top bar picker and the nav fade are styled there)');
  ok(rows.some((r) => r.rel === 'kit/lab-rail.css' && r.lines <= BUDGET), 'kit/lab-rail.css is measured and within the budget');
  write(path.join(copy, 'kit', 'lab-rail.css'), '/* x */\n'.repeat(BUDGET + 1));
  ok(overBudget(copy).some((r) => r.rel === 'kit/lab-rail.css' && r.lines > BUDGET), 'FIRES: a planted 801-line kit/lab-rail.css is reported');
}

/* =====================================================================================================================
 * syntax
 * ===================================================================================================================== */
console.log('syntax');
{
  const files = [SK, HERE].flatMap((r) => filesUnder(r)).filter((f) => /\.(mjs|js)$/.test(f) && f.indexOf(path.join('tests', 'gabe-lab', 'fixtures')) < 0);
  const bad = [];
  for (const f of files) {
    const r = spawnSync(process.execPath, ['--check', f], { encoding: 'utf8' });
    if (r.status !== 0) bad.push(`${path.relative(SK, f)}: ${(r.stderr || '').split('\n').find((l) => /Error/.test(l)) || r.status}`);
  }
  ok(bad.length === 0, `node --check passes on every .mjs and .js (${files.length} files)`, bad.slice(0, 3).join('; '));
  const t = tmp('syntax'), f = path.join(t, 'broken.mjs');
  write(f, 'export const x = ;\n');
  ok(spawnSync(process.execPath, ['--check', f]).status !== 0, 'FIRES: node --check rejects a broken file');
}

/* =====================================================================================================================
 * the vendored kit
 * ===================================================================================================================== */
console.log('vendored kit');
{
  const a = path.join(SK, 'kit'), b = path.join(DEMO_LAB, 'kit');
  const d = spawnSync('diff', ['-rq', a, b], { encoding: 'utf8' });
  ok(d.status === 0, "the demo's vendored kit equals skills/gabe-lab/kit", d.stdout);
  const t = tmp('drift'), c = path.join(t, 'kit');
  copyDir(b, c);
  write(path.join(c, 'lab-core.js'), read(path.join(c, 'lab-core.js')) + '\n/* drift */\n');
  ok(spawnSync('diff', ['-rq', a, c]).status !== 0, 'FIRES: a drifted vendored file is caught');
  fs.rmSync(path.join(c, 'lab-core.js'));
  ok(spawnSync('diff', ['-rq', a, c]).status !== 0, 'FIRES: a missing vendored file is caught');
  eq(read(path.join(a, 'VERSION')).trim(), read(path.join(b, 'VERSION')).trim(), 'kit/VERSION matches the vendored VERSION');
}

/* =====================================================================================================================
 * one version: kit/VERSION is the version SKILL.md names in its front matter (they drifted once: VERSION said 0.1.0 under a
 * skill at 0.2.0)
 * ===================================================================================================================== */
console.log('version agreement');
{
  const skillVersion = (skillMd) => { const fm = /^---\n([\s\S]*?)\n---/.exec(skillMd); const m = fm && /^\s+version:\s*"?([0-9][^\s"]*)"?\s*$/m.exec(fm[1]); return m ? m[1] : null; };
  const agree = (skill) => { const k = read(path.join(skill, 'kit', 'VERSION')).trim(), s = skillVersion(read(path.join(skill, 'SKILL.md'))); return { k, s, same: !!s && k === s }; };
  const real = agree(SK);
  ok(/^\d+\.\d+\.\d+$/.test(real.k) && /^\d+\.\d+\.\d+$/.test(real.s || ''), 'kit/VERSION and the SKILL.md front matter metadata.version are both x.y.z', JSON.stringify(real));
  ok(real.same, 'SILENT: kit/VERSION equals the version in SKILL.md metadata', JSON.stringify(real));
  const t = tmp('version'), copy = path.join(t, 'skill');
  copyDir(SK, copy);
  write(path.join(copy, 'kit', 'VERSION'), '9.9.9\n');
  const drift = agree(copy);
  ok(!drift.same && drift.k === '9.9.9', 'FIRES: a kit/VERSION that differs from the SKILL.md version is caught', JSON.stringify(drift));
  write(path.join(copy, 'kit', 'VERSION'), real.k + '\n');
  write(path.join(copy, 'SKILL.md'), read(path.join(copy, 'SKILL.md')).replace(/^(\s+version:\s*)\S+/m, '$10.0.1'));
  ok(!agree(copy).same, 'FIRES: a SKILL.md metadata.version that differs from kit/VERSION is caught', JSON.stringify(agree(copy)));
  write(path.join(copy, 'SKILL.md'), read(path.join(copy, 'SKILL.md')).replace(/^\s+version:.*\n/m, ''));
  ok(agree(copy).s === null && !agree(copy).same, 'FIRES: a SKILL.md with no metadata.version is caught');
}

/* =====================================================================================================================
 * the kit's page scripts, the templates
 * ===================================================================================================================== */
console.log('kit order and templates');
{
  const { KIT_SCRIPTS } = await import(path.join(SK, 'tools', 'kit-order.mjs'));
  const onDisk = fs.readdirSync(path.join(SK, 'kit')).filter((n) => /\.js$/.test(n)).sort();
  eq(KIT_SCRIPTS.slice().sort().join(), onDisk.join(), 'tools/kit-order.mjs lists exactly the kit/*.js files (a new kit file cannot be left out of the pages)');
  const bad = [];
  for (const f of ['templates/capture.config.example.json', 'examples/demo/lab/capture.config.json']) { try { JSON.parse(read(path.join(SK, f))); } catch (e) { bad.push(f + ': ' + e.message); } }
  ok(bad.length === 0, 'the capture config template and the demo\'s capture.config.json are valid JSON', bad.join('; '));
  const bt = read(path.join(SK, 'templates', 'block.example.js'));
  ok(/LAB\.block\(/.test(bt) && /id:\s*"example"/.test(bt) && /title:\s*"Example"/.test(bt), 'the block template calls LAB.block with the id and title scaffold substitutes');
}

/* =====================================================================================================================
 * the skill text names things that exist
 * ===================================================================================================================== */
console.log('skill text');
{
  const docs = ['SKILL.md'].concat(fs.existsSync(path.join(SK, 'references')) ? fs.readdirSync(path.join(SK, 'references')).map((n) => 'references/' + n) : []).filter((n) => /\.md$/.test(n));
  const fm = /^---\n([\s\S]*?)\n---/.exec(read(path.join(SK, 'SKILL.md')));
  ok(!!fm && /^name:\s*gabe-lab\s*$/m.test(fm[1]) && /^description:\s*\S/m.test(fm[1]), 'SKILL.md has front matter with name: gabe-lab and a description');
  const refs = new Set();
  docs.forEach((d) => { const t = read(path.join(SK, d)); (t.match(/(?<![\w/.-])(?:tools|kit|templates|references|examples)\/[A-Za-z0-9_./-]+\.(?:mjs|js|css|json|md|html)\b/g) || []).forEach((r) => refs.add(r)); });
  const missing = [...refs].filter((r) => !fs.existsSync(path.join(SK, r)) && !fs.existsSync(path.join(DEMO_LAB, r)));
  ok(missing.length === 0, `every tools/ kit/ templates/ references/ path the skill text names exists (${refs.size} named)`, missing.join(', '));
  const t = tmp('skilltext'), f = path.join(t, 'SKILL.md');
  write(f, 'Run tools/nonexistent-tool.mjs first.\n');
  const named = (read(f).match(/\btools\/[A-Za-z0-9_./-]+\.mjs\b/g) || []).filter((r) => !fs.existsSync(path.join(SK, r)));
  ok(named.length === 1, 'FIRES: a named tool that does not exist is caught');
}
finish();
