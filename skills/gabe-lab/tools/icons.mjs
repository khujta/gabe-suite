#!/usr/bin/env node
/* gabe-lab - icons.mjs: list the icon names a block can draw with ctx.ic / LAB.svg.
 *
 *   node icons.mjs [filter] [lab-dir]
 *
 * Prints the kit's icon names (the lucide set in kit/lab-icons.js) and, given a lab directory, the names the capture
 * harvested from the app (capture/snapshot.js). A filter is a case-insensitive substring ("arrow" lists arrow-up, ...).
 * A name that is not listed: register it in the block file with LAB.icons({ "name": "<svg inner markup>" }), or add it
 * to the kit with  node build-icons.mjs <lucide-react-dir> --add name . Zero dependencies; Node 18+. */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
if (args.includes('-h') || args.includes('--help')) { process.stdout.write(fs.readFileSync(fileURLToPath(import.meta.url), 'utf8').split('*/')[0].replace(/^[^\n]*\n/, '').replace(/^ \* ?/gm, '') + '\n'); process.exit(0); }
let filter = '', labDir = null;
for (const a of args) {
  if (a.startsWith('--')) { process.stderr.write(`icons: unknown option ${a}\n`); process.exit(2); }
  if (!labDir && fs.existsSync(a) && fs.statSync(a).isDirectory()) labDir = path.resolve(a);
  else if (!filter) filter = a.toLowerCase();
  else { process.stderr.write(`icons: unexpected argument ${a}\n`); process.exit(2); }
}

/* evaluate a file that assigns window.<name>; return that object ({} when it is not there) */
function read(file, name) {
  if (!fs.existsSync(file)) return {};
  const box = {};
  vm.createContext(box);
  try { vm.runInContext('var window = globalThis;' + fs.readFileSync(file, 'utf8'), box, { filename: file }); } catch (e) { return {}; }
  return box[name] && typeof box[name] === 'object' ? box[name] : {};
}
const names = (obj) => Object.keys(obj).filter((n) => !filter || n.toLowerCase().indexOf(filter) >= 0).sort();
const print = (title, list) => {
  process.stdout.write(`${title} (${list.length}${filter ? ` matching "${filter}"` : ''}):\n`);
  if (list.length) process.stdout.write(list.join('  ').replace(/(.{1,110})(\s+|$)/g, '  $1\n'));
  else process.stdout.write('  none\n');
};

const kitDir = labDir && fs.existsSync(path.join(labDir, 'kit', 'lab-icons.js')) ? path.join(labDir, 'kit') : path.join(HERE, '..', 'kit');
print('kit icons', names(read(path.join(kitDir, 'lab-icons.js'), 'LAB_ICONS')));
if (labDir) {
  const snap = read(path.join(labDir, 'capture', 'snapshot.js'), 'LAB_SNAP');
  print('capture icons (harvested from the app)', names(snap.icons || {}));
}
process.stdout.write('A missing name: LAB.icons({ "name": "<svg inner markup>" }) in the block file, or node tools/build-icons.mjs <lucide-react-dir> --add name\n');
