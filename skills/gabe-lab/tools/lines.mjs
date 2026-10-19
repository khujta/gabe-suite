/* gabe-lab - lines.mjs: the shared node loader.
 *
 * Loads a lab directory into a vm sandbox the way a page does, minus the DOM: window is the sandbox's global, console is
 * captured, then lab.config.js, the kit's core files (icons, glyphs, core, core-lines, and the capture access when it
 * loads without a DOM), rulings.js and every block file listed in the config. Nothing touches the real filesystem beyond
 * reading those files, and nothing is printed.
 *
 *   import { loadLab, readConfig } from './lines.mjs';
 *   const { LAB, config, defs, errors } = loadLab('/path/to/lab');
 *   LAB.lintLine('block:topbar variant=bar density=2');
 *
 * loadLab(labDir, { kit?, snapshot?, blocks? }) -> { LAB, config, defs, errors, sandbox, files }
 *   kit       directory holding the kit's files (default <labDir>/kit when present, else the skill's own kit/)
 *   snapshot  true also loads capture/snapshot.js (LAB_SNAP; large, so off by default)
 *   blocks    false skips the block files (the config and the kit only)
 * errors is every console.error line, every LAB.problems entry and every file that threw, as strings.
 * readConfig(labDir) -> the raw LAB_CONFIG object (evaluated in a bare sandbox), for tools that need no kit. */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { KIT_CORE } from './kit-order.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const SKILL_KIT = path.join(HERE, '..', 'kit');

function sandboxWith(errors, logs) {
  const sandbox = {};
  const note = (list, args) => list.push(args.map((a) => (typeof a === 'string' ? a : (() => { try { return JSON.stringify(a); } catch { return String(a); } })())).join(' '));
  sandbox.console = {
    log: (...a) => note(logs, a), info: (...a) => note(logs, a), debug: (...a) => note(logs, a), warn: (...a) => note(logs, a),
    error: (...a) => note(errors, a),
  };
  vm.createContext(sandbox);
  vm.runInContext('var window = globalThis;', sandbox);
  return sandbox;
}

function run(sandbox, file, errors, label) {
  const code = fs.readFileSync(file, 'utf8');
  try {
    vm.runInContext(code, sandbox, { filename: file });
    return true;
  } catch (e) {
    errors.push(`${label || path.basename(file)}: ${e && e.message ? e.message : e}`);
    return false;
  }
}

export function readConfig(labDir) {
  const file = path.join(labDir, 'lab.config.js');
  if (!fs.existsSync(file)) throw new Error(`no lab.config.js in ${labDir}`);
  const errors = [], logs = [], sandbox = sandboxWith(errors, logs);
  if (!run(sandbox, file, errors)) throw new Error(errors.join('; '));
  const cfg = vm.runInContext('typeof LAB_CONFIG === "undefined" ? null : LAB_CONFIG', sandbox);
  if (!cfg || typeof cfg !== 'object') throw new Error(`${file} did not define window.LAB_CONFIG`);
  /* the sandbox's objects belong to another realm: hand back plain data */
  return JSON.parse(JSON.stringify(cfg));
}

export function loadLab(labDir, opts = {}) {
  labDir = path.resolve(labDir);
  const errors = [], logs = [], files = [], sandbox = sandboxWith(errors, logs);
  const own = path.join(labDir, 'kit');
  const kit = opts.kit ? path.resolve(opts.kit) : fs.existsSync(path.join(own, 'lab-core.js')) ? own : SKILL_KIT;
  const load = (file, label) => { files.push(file); return run(sandbox, file, errors, label); };
  const cfgFile = path.join(labDir, 'lab.config.js');
  if (fs.existsSync(cfgFile)) load(cfgFile, 'lab.config.js'); else errors.push(`no lab.config.js in ${labDir}`);
  for (const name of KIT_CORE) {
    const f = path.join(kit, name);
    if (!fs.existsSync(f)) { errors.push(`kit file missing: ${f}`); continue; }
    load(f, `kit/${name}`);
  }
  if (opts.snapshot) { const f = path.join(labDir, 'capture', 'snapshot.js'); if (fs.existsSync(f)) load(f, 'capture/snapshot.js'); }
  const rulings = path.join(labDir, 'rulings.js');
  if (fs.existsSync(rulings)) load(rulings, 'rulings.js');
  const LAB = sandbox.LAB || null;
  const config = LAB && LAB.config ? LAB.config() : null;
  if (opts.blocks !== false && LAB && config) {
    for (const b of config.blocks) {
      for (const name of [`${b.id}.js`, ...(b.files || []).filter((x) => /\.js$/.test(x))]) {
        const f = path.join(labDir, name);
        if (!fs.existsSync(f)) { errors.push(`block file missing: ${name} (block ${b.id})`); continue; }
        load(f, name);
      }
    }
  }
  if (LAB && Array.isArray(LAB.problems)) for (const p of LAB.problems) if (!errors.includes(p)) errors.push(p);
  return { LAB, config, defs: LAB && LAB.defs ? LAB.defs() : {}, errors, logs, sandbox, files, kit };
}

/* ---------- the capture's age against capture.config.json ---------- */
/* capture stores a short hash of capture.config.json (parsed, so whitespace does not count) in LAB_SNAP.spec_hash */
export const specHashOf = (parsed) => createHash('sha1').update(JSON.stringify(parsed)).digest('hex').slice(0, 8);

/** null when the capture matches capture.config.json (or there is nothing to compare); else the warning line to print */
export function captureStaleNote(labDir) {
  const cfgFile = path.join(labDir, 'capture.config.json'), snapFile = path.join(labDir, 'capture', 'snapshot.js');
  if (!fs.existsSync(cfgFile) || !fs.existsSync(snapFile)) return null;
  let now;
  try { now = specHashOf(JSON.parse(fs.readFileSync(cfgFile, 'utf8'))); } catch { return null; }
  const m = /"spec_hash":\s*"([0-9a-f]+)"/.exec(fs.readFileSync(snapFile, 'utf8'));
  if (!m || m[1] === now) return null;
  return 'capture is older than capture.config.json — rerun capture';
}

/* the app's document mode (LAB_SNAP.mode): a shadow root takes the lab page's standards mode, so a quirks page cannot be drawn as it renders */
export const QUIRKS_NOTE = 'the app renders in quirks mode (its page has no <!doctype html>), the lab in standards mode, the only mode a shadow root has: what quirks mode changes (a line holding only an inline block loses its line height, percentage heights, table cells) can differ from the app by a pixel or more in Today and the variants';

/** null unless the capture recorded a quirks-mode app (LAB_SNAP.mode "BackCompat"); a capture made before LAB_SNAP.mode existed says nothing */
export function quirksNote(labDir) {
  const snapFile = path.join(labDir, 'capture', 'snapshot.js');
  if (!fs.existsSync(snapFile)) return null;
  return /"mode":\s*"BackCompat"/.test(fs.readFileSync(snapFile, 'utf8').slice(0, 4000)) ? QUIRKS_NOTE : null;
}

/** null when the lab's capture.attr agrees with the attribute the capture used (LAB_SNAP.attr); else the line to print.
 * labCfg is the raw LAB_CONFIG; compared only when it names capture.attr (the kit follows the capture's own otherwise), and not for a capture made before LAB_SNAP.attr existed. */
export function attrMismatchNote(labDir, labCfg) {
  const snapFile = path.join(labDir, 'capture', 'snapshot.js');
  if (!fs.existsSync(snapFile)) return null;
  const m = /"attr":\s*"([^"]*)"/.exec(fs.readFileSync(snapFile, 'utf8').slice(0, 4000));
  if (!m) return null;
  const want = labCfg && labCfg.capture && typeof labCfg.capture.attr === 'string' ? labCfg.capture.attr : '';
  if (!want) return null;   /* not named: the kit follows the capture's own */
  return m[1] === want ? null : `attr mismatch: the capture used "${m[1]}" (capture.config.json attr), lab.config.js capture.attr says "${want}" — make them the same, then rerun capture if the capture changed`;
}
