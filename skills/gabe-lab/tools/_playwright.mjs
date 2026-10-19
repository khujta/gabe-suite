/* Resolve Playwright's chromium for the gabe-lab tools (capture, check).
 * The suite has no Node install of its own; the tools borrow a Playwright that is
 * already on the machine. Resolution order:
 *   1. PLAYWRIGHT_DIR=/path/to/node_modules/playwright  (explicit override)
 *   2. import('playwright')                               (cwd / ancestors' node_modules)
 *   3. ../../gabe-docsite/tools/_playwright.mjs           (the suite's own resolver)
 *   4. ~/.claude/skills/gabe-docsite/tools/_playwright.mjs
 * Exports { chromium }. Throws one clear message when none resolves. */
import { existsSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import path from 'node:path';

const tried = [];

async function fromDir(dir) {
  for (const entry of ['index.js', 'index.mjs']) {
    const file = path.join(dir, entry);
    if (!existsSync(file)) continue;
    try {
      const mod = await import(pathToFileURL(file).href);
      const pw = mod.chromium ? mod : mod.default;
      if (pw && pw.chromium) return pw.chromium;
    } catch (e) { tried.push(file + ': ' + (e && e.message)); }
  }
  return null;
}

async function resolveChromium() {
  if (process.env.PLAYWRIGHT_DIR) {
    tried.push('PLAYWRIGHT_DIR=' + process.env.PLAYWRIGHT_DIR);
    const c = await fromDir(process.env.PLAYWRIGHT_DIR);
    if (c) return c;
  }
  try {
    const mod = await import('playwright');
    const pw = mod.chromium ? mod : mod.default;
    if (pw && pw.chromium) return pw.chromium;
  } catch (e) { tried.push("import('playwright'): not on the module path"); }
  const home = process.env.HOME || '';
  const resolvers = [
    new URL('../../gabe-docsite/tools/_playwright.mjs', import.meta.url).href,
    home && pathToFileURL(path.join(home, '.claude/skills/gabe-docsite/tools/_playwright.mjs')).href,
  ].filter(Boolean);
  for (const href of resolvers) {
    try {
      if (href.startsWith('file:') && !existsSync(new URL(href))) { tried.push(href + ': missing'); continue; }
      const mod = await import(href);
      if (mod.chromium) return mod.chromium;
    } catch (e) { tried.push(href + ': ' + (e && e.message)); }
  }
  return null;
}

const chromium = await resolveChromium();
if (!chromium) {
  throw new Error('Playwright not found. Set PLAYWRIGHT_DIR=/path/to/node_modules/playwright and retry.\nTried: ' + tried.join('; '));
}
export { chromium };
