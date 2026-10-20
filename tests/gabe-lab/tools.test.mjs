/* gabe-lab battery - tools.test.mjs: the tools' own tests and their refusals, no browser.
 *   - capture-css.selftest.mjs passes, and FIRES when the css rewrite is broken
 *   - every tool answers --help / no arguments with usage and the documented exit code
 *   - a lab that cannot be loaded is refused with exit 2, naming the missing file, before any browser starts */
import fs from 'node:fs';
import path from 'node:path';
import { ok, eq, finish, TOOLS, tool, node, tmp, copyDir, read, write, demoCopy } from './lib.mjs';

console.log('capture-css selftest');
{
  const r = tool('capture-css.selftest.mjs', []);
  ok(r.code === 0 && /PASS \d+ cases/.test(r.out), 'tools/capture-css.selftest.mjs passes', r.out.slice(-300));
  const t = tmp('csstools'), copy = path.join(t, 'tools');
  copyDir(TOOLS, copy);
  const f = path.join(copy, 'capture-css.mjs');
  write(f, read(f).replace("export const ROOT_CLASS = 'lab-app-root';", "export const ROOT_CLASS = 'broken-root';"));
  const broken = node(path.join(copy, 'capture-css.selftest.mjs'), []);
  ok(broken.code !== 0, 'FIRES: the selftest fails when the css rewrite is broken', broken.out.slice(-200));
}

console.log('usage and exit codes');
{
  for (const name of ['scaffold.mjs', 'check.mjs', 'rule.mjs']) {
    const h = tool(name, ['--help']);
    ok(h.code === 0 && /gabe-lab/.test(h.out) && h.out.length > 100, `${name} --help prints its header and exits 0`);
  }
  ok(tool('check.mjs', []).code === 2 && tool('rule.mjs', []).code === 2 && tool('capture.mjs', []).code === 2, 'check, rule and capture with no arguments exit 2 with a usage line');
  ok(tool('scaffold.mjs', []).code === 1, 'scaffold with no arguments exits 1 with usage');
  ok(tool('build-icons.mjs', []).code === 1, 'build-icons with no arguments exits 1 with usage');
  ok(tool('check.mjs', ['--frobnicate']).code === 2 && tool('rule.mjs', ['x', 'y', '--frobnicate']).code === 2, 'an unknown option exits 2');
}

console.log('a lab that cannot be loaded');
{
  const base = tmp('noload');
  const nowhere = path.join(base, 'nowhere'), empty = path.join(base, 'empty');
  fs.mkdirSync(empty);
  eq(tool('check.mjs', [nowhere]).code, 2, 'check: a directory that does not exist exits 2');
  const noCfg = tool('check.mjs', [empty]);
  ok(noCfg.code === 2 && /missing lab\.config\.js/.test(noCfg.out), 'check: no lab.config.js exits 2 naming it', noCfg.out);
  const { lab } = demoCopy('noload');
  fs.rmSync(path.join(lab, 'kit', 'lab-core.js'));
  const noKit = tool('check.mjs', [lab]);
  ok(noKit.code === 2 && /missing kit\/lab-core\.js/.test(noKit.out), 'check: a lab with no kit exits 2 naming kit/lab-core.js', noKit.out);
  const { lab: labOld } = demoCopy('noload-rail');
  fs.rmSync(path.join(labOld, 'kit', 'lab-rail.css'));
  const oldKit = tool('check.mjs', [labOld]);
  ok(oldKit.code === 2 && /missing kit\/lab-rail\.css/.test(oldKit.out) && /scaffold\.mjs --update/.test(oldKit.out), 'check: a lab whose kit predates the tabbed rail (no kit/lab-rail.css) exits 2, naming it and the fix', oldKit.out);
  const { lab: lab2 } = demoCopy('noload2');
  fs.rmSync(path.join(lab2, 'capture', 'snapshot.js'));
  const noSnap = tool('check.mjs', [lab2]);
  ok(noSnap.code === 2 && /missing capture\/snapshot\.js/.test(noSnap.out), 'check: a lab with no capture exits 2 naming capture/snapshot.js', noSnap.out);
  const { lab: lab3 } = demoCopy('noload3');
  const unk = tool('check.mjs', [lab3, '--block', 'nosuch']);
  ok(unk.code === 2 && /unknown block "nosuch"/.test(unk.out) && /topbar/.test(unk.out), 'check: --block with an unknown id exits 2 and lists the blocks', unk.out);
  eq(tool('capture.mjs', [nowhere]).code, 2, 'capture: a directory with no capture.config.json exits 2');
  write(path.join(empty, 'capture.config.json'), '{"states":[]}');
  const noUrl = tool('capture.mjs', [empty]);
  ok(noUrl.code === 2 && /app\.url is required/.test(noUrl.out), 'capture: a config with no app.url exits 2 naming it', noUrl.out);
  write(path.join(empty, 'capture.config.json'), '{"app":{"url":"missing.html"},"states":[{"key":"a","label":"A","steps":[]}]}');
  const gone = tool('capture.mjs', [empty]);
  ok(gone.code === 2 && /missing\.html does not exist/.test(gone.out), 'capture: an app file that does not exist exits 2', gone.out);
  write(path.join(empty, 'capture.config.json'), 'not json');
  eq(tool('capture.mjs', [empty]).code, 2, 'capture: a config that is not JSON exits 2');
  const { loadLab } = await import(path.join(TOOLS, 'lines.mjs'));
  let threw = '';
  try { (await import(path.join(TOOLS, 'lines.mjs'))).readConfig(nowhere); } catch (e) { threw = e.message; }
  ok(/no lab\.config\.js/.test(threw), 'lines.mjs: readConfig on a directory with no config throws, naming it');
  const r = loadLab(empty);
  ok(r.errors.some((e) => /no lab\.config\.js/.test(e)), 'lines.mjs: loadLab reports a missing config as an error instead of crashing');
}
finish();
