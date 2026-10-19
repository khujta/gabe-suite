/* gabe-lab battery - lib.mjs: the shared bits of the case files.
 *
 * Every case file prints one line per case in the battery's protocol, and run.sh counts them:
 *     "  ok: <name>"      "  FAIL: <name>"      "  note: <text>" (not counted)
 * and exits non-zero when any case failed. Pure node (>=18), no dependencies. */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

export const HERE = path.dirname(fileURLToPath(import.meta.url));
export const REPO = path.resolve(HERE, '..', '..');
/* GABE_LAB_SKILL points the whole battery at another copy of the skill (the battery's own self-test uses it) */
export const SK = process.env.GABE_LAB_SKILL ? path.resolve(process.env.GABE_LAB_SKILL) : path.join(REPO, 'skills', 'gabe-lab');
export const TOOLS = path.join(SK, 'tools');
export const DEMO = path.join(SK, 'examples', 'demo');
export const DEMO_LAB = path.join(DEMO, 'lab');

let failed = 0, passed = 0;
export function ok(cond, name, extra) {
  if (cond) { passed++; process.stdout.write(`  ok: ${name}\n`); }
  else { failed++; process.stdout.write(`  FAIL: ${name}${extra ? ' -- ' + String(extra).split('\n').slice(0, 6).join(' / ') : ''}\n`); }
  return !!cond;
}
export const note = (m) => process.stdout.write(`  note: ${m}\n`);
export const eq = (a, b, name) => ok(a === b, name, `got ${JSON.stringify(a)} want ${JSON.stringify(b)}`);
export function finish() {
  process.stdout.write(`  (${passed} ok, ${failed} failed)\n`);
  process.exit(failed ? 1 : 0);
}

/* a fresh temp dir; the caller (run.sh) removes the parent through TMPDIR, so leftovers never outlive the battery */
export function tmp(prefix = 'gl') { return fs.mkdtempSync(path.join(process.env.GABE_LAB_TMP || os.tmpdir(), `${prefix}-`)); }

/* run a node script: { code, out (stdout+stderr) } */
export function node(script, args = [], opts = {}) {
  const r = spawnSync(process.execPath, [script, ...args], { encoding: 'utf8', timeout: opts.timeout || 120000, input: opts.input, cwd: opts.cwd || os.tmpdir() });
  return { code: r.status == null ? -1 : r.status, out: (r.stdout || '') + (r.stderr || ''), stdout: r.stdout || '', stderr: r.stderr || '' };
}
export const tool = (name, args, opts) => node(path.join(TOOLS, name), args, opts);

export function copyDir(from, to) {
  fs.mkdirSync(to, { recursive: true });
  for (const e of fs.readdirSync(from, { withFileTypes: true })) {
    if (e.name === 'node_modules' || e.name === '.git') continue;
    const s = path.join(from, e.name), d = path.join(to, e.name);
    if (e.isDirectory()) copyDir(s, d); else fs.copyFileSync(s, d);
  }
}

/* every file under dir -> sha1, keyed by the path relative to dir (for "nothing else changed" checks) */
export function tree(dir) {
  const out = {};
  (function walk(d) {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) walk(p);
      else out[path.relative(dir, p)] = crypto.createHash('sha1').update(fs.readFileSync(p)).digest('hex');
    }
  })(dir);
  return out;
}
export function changed(before, after) {
  const names = new Set([...Object.keys(before), ...Object.keys(after)]);
  return [...names].filter((n) => before[n] !== after[n]).sort();
}

export const read = (f) => fs.readFileSync(f, 'utf8');
export const write = (f, s) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); };

/* a copy of the demo lab with its app next to it (capture.config.json reaches ../app), under a fresh temp dir:
 * returns { root, lab } */
export function demoCopy(prefix = 'demo') {
  const root = tmp(prefix);
  copyDir(DEMO, root);
  return { root, lab: path.join(root, 'lab') };
}

/* lab.config.js of a lab with its `<key>: [ ... ]` list replaced */
export function setList(labDir, key, src) {
  const f = path.join(labDir, 'lab.config.js'), text = read(f);
  const m = new RegExp('\\b' + key + '\\s*:\\s*\\[').exec(text);
  if (!m) throw new Error('no ' + key + ': [ in ' + f);
  let depth = 0, i = m.index + m[0].length - 1;
  for (; i < text.length; i++) { if (text[i] === '[') depth++; else if (text[i] === ']' && --depth === 0) break; }
  write(f, text.slice(0, m.index) + key + ': ' + src + text.slice(i + 1));
}
/* ... its modes (default: one mode, so the lab is single-mode) */
export const setModes = (labDir, modesSrc = '[{ id: "only", name: "Only", density: 2 }]') => setList(labDir, 'modes', modesSrc);
/* ... nothing to choose between: one skin and one icon set */
export function setOneChoice(labDir) {
  setList(labDir, 'skins', '[{ id: "today", name: "Today" }]');
  const f = path.join(labDir, 'lab.config.js'), text = read(f);
  if (!/\biconSets\s*:/.test(text)) write(f, text.replace(/window\.LAB_CONFIG\s*=\s*\{/, 'window.LAB_CONFIG = {\n  iconSets: [{ id: "line", name: "Line" }],'));
  else setList(labDir, 'iconSets', '[{ id: "line", name: "Line" }]');
}
