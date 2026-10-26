#!/usr/bin/env node
/* gabe-lab - check.mjs: the headless probe of a lab directory, derived from the registry (no hand tables).
 *
 *   node check.mjs <lab-dir> [--out <dir>] [--shots] [--block <id>] [--quick]
 *
 * Loads the block definitions with lines.mjs, then opens the generated pages from disk (file://) in one chromium and
 * asserts, per block: the page opens clean, the rail / matrix / Today / lines are what the registry says, Focus,
 * Components, pins, Recommended or Ruled, Load (also run together), modes, options, states, skins, both chrome themes, the
 * rail tabs and the top-bar layout picker, go to it in Focus with Go back, Undo and Ctrl+Z, the icon-only Copy (check-go.mjs),
 * the Use case panel and the rail's tab bands, Go to, the panel folded and open (check-side.mjs),
 * Order card (drag and keys), hover deps, 390px, a pasted line for another block;
 * lab-wide: the config and rulings, the generated pages against what scaffold would write now (stale or unlinked css fail), the All lines page and
 * the Screen page. An assertion about a feature the block does not have (fields, several variants, a star, Order
 * chips) is recorded as passed with "skipped: <why>". A capture older than capture.config.json prints a note.
 *   --quick   page opens + matrix counts + lines round-trip only
 *   --block   one block only (the lab-wide pages are skipped)
 *   --shots   PNGs into --out (default: a fresh folder under the system temp dir; printed)
 * Writes <out>/record.json (every assertion { block, name, ok, detail }), prints one line per failure and
 * "check: PASS n/n" or "check: FAIL k of n". Exit 0 pass, 1 fail, 2 the lab directory cannot be loaded.
 * Always run under the shared lock on this machine:  ~/.local/bin/heavy node check.mjs <lab-dir> ... */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { loadLab, captureStaleNote, quirksNote } from './lines.mjs';
import { makeRecorder } from './check-lib.mjs';
import { checkBlock } from './check-block.mjs';
import { checkRegistry, checkGenerated, checkIndex, checkScreen } from './check-pages.mjs';

const die = (m) => { process.stderr.write('check: ' + m + '\n'); process.exit(2); };
const args = process.argv.slice(2), opt = { dir: null, out: null, shots: false, block: null, quick: false };
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === '--shots') opt.shots = true;
  else if (a === '--quick') opt.quick = true;
  else if (a === '--out') opt.out = args[++i];
  else if (a === '--block') opt.block = args[++i];
  else if (a === '-h' || a === '--help') { process.stdout.write(fs.readFileSync(new URL(import.meta.url), 'utf8').split('\n').slice(1, 19).join('\n').replace(/^ \* ?/gm, '') + '\n'); process.exit(0); }
  else if (a.startsWith('--')) die(`unknown option ${a}`);
  else if (!opt.dir) opt.dir = a;
  else die(`unexpected argument ${a}`);
}
if (!opt.dir) die('usage: check.mjs <lab-dir> [--out <dir>] [--shots] [--block <id>] [--quick]');
const labDir = path.resolve(opt.dir);
if (!fs.existsSync(labDir) || !fs.statSync(labDir).isDirectory()) die(`not a directory: ${labDir}`);

/* a lab that cannot be loaded: say which file is missing (exit 2) */
const need = [['lab.config.js', 'the lab configuration'], ['kit/lab-core.js', 'the vendored kit (run tools/scaffold.mjs --update)'], ['kit/lab.css', 'the vendored kit styles (run tools/scaffold.mjs --update)'], ['kit/lab-rail.css', 'the vendored tab-bar styles, kit 0.3.0 (run tools/scaffold.mjs --update)'], ['kit/lab-go.js', 'the vendored go-to, Go back and Undo script, kit 0.3.0 (run tools/scaffold.mjs --update)'], ['kit/lab-side.js', 'the vendored Use case panel, kit 0.6.0 (run tools/scaffold.mjs --update)'], ['kit/lab-side.css', 'the vendored Use case panel styles, kit 0.6.0 (run tools/scaffold.mjs --update)'], ['capture/snapshot.js', 'the capture (run tools/capture.mjs)']];
for (const [f, why] of need) if (!fs.existsSync(path.join(labDir, f))) die(`cannot load ${labDir}: missing ${f} - ${why}`);

const loaded = loadLab(labDir, { snapshot: true });
if (!loaded.LAB || !loaded.config) die(`cannot load ${labDir}: the kit did not load (${loaded.errors.join('; ')})`);
const { LAB, config } = loaded;
if (opt.block && !config.blocks.some((b) => b.id === opt.block)) die(`unknown block "${opt.block}" (blocks: ${config.blocks.map((b) => b.id).join(', ')})`);

const outDir = path.resolve(opt.out || fs.mkdtempSync(path.join(os.tmpdir(), 'gabe-lab-check-')));
fs.mkdirSync(outDir, { recursive: true });

let chromium;
try { ({ chromium } = await import('./_playwright.mjs')); } catch (e) { die(String(e.message || e).split('\n')[0]); }

const { rows, rec, guard } = makeRecorder();
const notes = [];
const stale = captureStaleNote(labDir);
if (stale) notes.push(stale);
const quirks = quirksNote(labDir);
if (quirks) notes.push(quirks);
if (/^(gabe-lab|my-app-lab)$/.test(config.storage)) notes.push(`storage "${config.storage}" is a key the skill ships: every lab opened from disk shares one localStorage, so another lab with the same key would adopt this lab's picks - give this lab its own storage key in lab.config.js`);
const browser = await chromium.launch();
try {
  const c = { browser, labDir, outDir, LAB, config, loaded, rec, guard, quick: opt.quick, shots: opt.shots };
  if (!opt.block) { checkRegistry(c); checkGenerated(c, config.blocks.map((b) => b.id), true); }
  else checkGenerated(c, [opt.block], false);
  if (opt.block) config.blocks.filter((b) => b.id === opt.block).forEach((b) => {
    const mine = loaded.errors.filter((e) => e.indexOf(b.id + '.js') >= 0 || e.indexOf('block ' + b.id) >= 0 || e.indexOf('LAB.block "' + b.id + '"') >= 0);
    rec(b.id, 'block file loads and registers with no problems', mine.length === 0 && !!LAB.def(b.id), mine.join(' | '));
  });
  for (const b of config.blocks) {
    if (opt.block && b.id !== opt.block) continue;
    const def = LAB.def(b.id);
    if (!def) { rec(b.id, 'block is registered', false, `${b.id}.js did not register a block "${b.id}"`); continue; }
    await checkBlock(c, def);
  }
  if (!opt.block && !opt.quick) { await checkIndex(c); await checkScreen(c); }
} finally {
  await browser.close();
}

const failed = rows.filter((r) => !r.ok);
fs.writeFileSync(path.join(outDir, 'record.json'), JSON.stringify({ lab: labDir, at: new Date().toISOString(), quick: opt.quick, block: opt.block, total: rows.length, failed: failed.length, notes, rows }, null, 1) + '\n');
for (const r of failed) process.stdout.write(`FAIL [${r.block}] ${r.name}${r.detail ? ' -- ' + r.detail : ''}\n`);
for (const n of notes) process.stdout.write(`note: ${n}\n`);
process.stdout.write(`check: output in ${outDir}\n`);
process.stdout.write(failed.length ? `check: FAIL ${failed.length} of ${rows.length}\n` : `check: PASS ${rows.length}/${rows.length}\n`);
process.exit(failed.length ? 1 : 0);
