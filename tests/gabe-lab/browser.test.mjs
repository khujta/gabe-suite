/* gabe-lab battery - browser.test.mjs <case>: the cases that need a browser. run.sh runs them only when
 * GABE_LAB_BROWSER=1, one at a time, each wrapped in ~/.local/bin/heavy (this file never starts heavy itself, and the
 * battery is never run under heavy: its lock is not re-entrant).
 *   capture        tools/capture.mjs against the demo app into a temp lab: the same states, fragments, icons and tokens as the fixture
 *   capture-fire   a state that cannot be reached is skipped and the run exits 1 (the other states are still written)
 *   check-demo     tools/check.mjs --quick on the demo -> PASS
 *   check-single   tools/check.mjs (full) on a single-mode temp copy -> PASS
 *   check-fire     a console error on a block page fails check.mjs (exit 1, the page named)
 *   capture-guards capture against a scratch app with hostile markup and secrets: event handlers, javascript: URLs, frames stripped, secrets gone,
 *                  attr recorded, inject in steps, css.exclude; a failed setup or an unreachable app keeps the previous capture
 *   kit-capture    the kit in a real page: sanitize, string islands, chain markers, the three "drew nothing" notes, the overlay
 *                  Today, the matrix caption, a lab with one skin and one icon set, LAB.after on a block page, All lines and Screen
 *   rail-tabs      the tabbed rail in a real page (D1-D10): the tab set per block, the open tab kept across reloads and block pages
 *                  (a page without it falls back without overwriting the store), a tab click is a class flip (a typed Load text
 *                  stays), arrows / Home / End with no wrap, a stage hover badges tabs and opens none, the top-bar layout
 *                  picker switches the mode and is absent on index / screen / a single-mode lab, the "hidden - show" pill shows
 *                  the field, the drawer at 390px; each fact flips on a kit copy with that one piece broken
 *   check-guards   check.mjs FIRES on a stale page, an attr mismatch, a state key the capture lacks, an undeclared field, a
 *                  missing icon, a go-to that rings nothing, a Go back that keeps the switched variant, a pill that outlives
 *                  Focus, an Undo that records nothing, a dead Ctrl+Z, a Copy that loses its icon; SILENT on the untouched demo
 * Screenshots and records go under the system temp dir, never into a repo. */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { ok, eq, note, finish, tool, tmp, read, write, demoCopy, setModes, setOneChoice, tree, changed, DEMO_LAB, TOOLS } from './lib.mjs';
import { pathToFileURL } from 'node:url';
import { setList, copyDir } from './lib.mjs';

const which = process.argv[2];
const snap = (file) => {
  const sb = { window: {} }; sb.window = sb; vm.createContext(sb);
  vm.runInContext(read(file), sb, { filename: file });
  return JSON.parse(JSON.stringify(sb.LAB_SNAP));
};
const summary = (out) => (out.match(/check: (PASS|FAIL).*/) || [''])[0];

if (which === 'capture') {
  console.log('capture against the demo app');
  const { lab } = demoCopy('capture');
  fs.rmSync(path.join(lab, 'capture'), { recursive: true, force: true });
  const r = tool('capture.mjs', [lab], { timeout: 300000 });
  ok(r.code === 0 && /capture: PASS/.test(r.out), 'capture.mjs exits 0 and says PASS', r.out.slice(-400));
  const got = path.join(lab, 'capture');
  ok(['snapshot.js', 'snapshot.css', 'fonts.css'].every((f) => fs.existsSync(path.join(got, f))) && fs.readdirSync(path.join(got, 'assets')).length >= 1, 'it writes snapshot.js, snapshot.css, fonts.css and assets/');
  const a = snap(path.join(DEMO_LAB, 'capture', 'snapshot.js')), b = snap(path.join(got, 'snapshot.js'));
  eq(Object.keys(b.states).join(), Object.keys(a.states).join(), 'the same state keys as the fixture');
  eq(Object.keys(b.frags).join(), Object.keys(a.frags).join(), 'the same fragment keys as the fixture');
  ok(Object.keys(a.frags).every((k) => b.frags[k].kind === a.frags[k].kind && b.frags[k].state === a.frags[k].state), 'the same fragment kinds and states', Object.keys(a.frags).map((k) => k + ':' + a.frags[k].kind + '/' + b.frags[k].kind).join(' '));
  eq(Object.keys(b.icons).sort().join(), Object.keys(a.icons).sort().join(), 'the same harvested icons');
  eq(Object.keys(b.tokens).sort().join(), 'accent,accentFg,bg,border,fg,font,heading,mono,muted,radius,surface', 'all eleven app tokens are recorded (heading included)');
  ok(b.skipped.length === 0 && a.skipped.length === 0, 'nothing is skipped', b.skipped.join('; '));
  ok(Object.keys(a.states).every((k) => b.states[k].label === a.states[k].label && JSON.stringify(b.states[k].tags) === JSON.stringify(a.states[k].tags)), 'state labels and tags match the fixture');
  const same = Object.keys(a.states).filter((k) => a.states[k].html === b.states[k].html);
  if (same.length === Object.keys(a.states).length) ok(true, 'the captured markup of every state equals the fixture');
  else note(`markup differs from the fixture for ${Object.keys(a.states).filter((k) => same.indexOf(k) < 0).join(', ')} (browser version?)`);
  ok(b.viewport.width === a.viewport.width && b.app === a.app && /^[0-9a-f]{8}$/.test(b.spec_hash), 'viewport, app name and a spec hash match');
  const css = read(path.join(got, 'snapshot.css'));
  ok(/\.lab-app-root/.test(css) && !/(^|[\s,{}])(html|body)\s*[{,]/.test(css) && !/@media/.test(css), 'snapshot.css is rewritten: no bare html/body selectors, @media frozen');
  const r2 = tool('capture.mjs', [lab, '--only', Object.keys(a.states)[1]], { timeout: 300000 });
  const c = snap(path.join(got, 'snapshot.js'));
  ok(r2.code === 0 && Object.keys(c.states).join() === Object.keys(a.states).join(), '--only re-captures one state and keeps the rest', r2.out.slice(-300));
  finish();
}

if (which === 'capture-fire') {
  console.log('capture of an unreachable state');
  const { lab } = demoCopy('capture-fire');
  const f = path.join(lab, 'capture.config.json'), cfg = JSON.parse(read(f));
  cfg.timeoutMs = 1500;
  cfg.states[1].steps = [{ goto: '#empty' }, { wait: '@no-such-element' }];
  write(f, JSON.stringify(cfg, null, 1));
  const r = tool('capture.mjs', [lab], { timeout: 300000 });
  ok(r.code === 1, 'FIRES: capture exits 1 when a state cannot be reached', `rc=${r.code} ${r.out.slice(-300)}`);
  const s = snap(path.join(lab, 'capture', 'snapshot.js'));
  ok(s.skipped.some((x) => x.indexOf(cfg.states[1].key + ':') === 0), '...and names the state it skipped', s.skipped.join('; '));
  ok(Object.keys(s.states).length === cfg.states.length - 1 && !s.states[cfg.states[1].key], '...while the other states are still written');
  finish();
}

if (which === 'check-demo') {
  console.log('check.mjs --quick on the demo');
  const out = tmp('check-demo');
  const r = tool('check.mjs', [DEMO_LAB, '--quick', '--out', out], { timeout: 300000 });
  ok(r.code === 0 && /check: PASS \d+\/\d+/.test(r.out), 'check.mjs --quick on the demo -> PASS', summary(r.out) + ' ' + r.out.slice(-400));
  const rec = JSON.parse(read(path.join(out, 'record.json')));
  ok(rec.total >= 30 && rec.failed === 0 && rec.rows.every((x) => x.ok), `record.json holds every assertion (${rec.total}) and none failed`);
  ok(['topbar', 'list', 'card'].every((b) => rec.rows.some((x) => x.block === b)), 'every block was probed');
  finish();
}

if (which === 'check-single') {
  console.log('check.mjs on a single-mode, one-skin, one-icon-set copy');
  const { lab } = demoCopy('check-single');
  setModes(lab);
  setOneChoice(lab);   /* and nothing to choose between: one skin, one icon set (no segment for either) */
  const s = tool('scaffold.mjs', [lab, '--update']);
  ok(s.code === 0, 'scaffold --update on the single-mode copy', s.out);
  const out = tmp('check-single');
  const r = tool('check.mjs', [lab, '--out', out], { timeout: 580000 });
  ok(r.code === 0 && /check: PASS \d+\/\d+/.test(r.out), 'check.mjs (full) on the single-mode, one-skin copy -> PASS', summary(r.out) + ' ' + r.out.split('\n').filter((l) => /^FAIL/.test(l)).slice(0, 4).join(' | '));
  const rec = JSON.parse(read(path.join(out, 'record.json')));
  const lines = rec.rows.filter((x) => /lines/i.test(x.name) && /mode/i.test(x.name));
  ok(rec.total >= 80, `the full probe ran (${rec.total} assertions)`);
  ok(lines.every((x) => x.ok), 'the line / mode assertions pass with one mode');
  finish();
}

if (which === 'check-fire') {
  console.log('check.mjs on a broken block');
  const { lab } = demoCopy('check-fire');
  fs.appendFileSync(path.join(lab, 'topbar.js'), '\nconsole.error("planted failure");\n');
  const out = tmp('check-fire');
  const r = tool('check.mjs', [lab, '--quick', '--block', 'topbar', '--out', out], { timeout: 300000 });
  ok(r.code === 1 && /check: FAIL \d+ of \d+/.test(r.out), 'FIRES: a console error on a block page fails check.mjs (exit 1)', summary(r.out) + ' ' + r.out.slice(-300));
  ok(/FAIL \[topbar\]/.test(r.out) && /planted failure/.test(r.out), '...and names the block and the error', r.out.slice(-400));
  const good = tool('check.mjs', [DEMO_LAB, '--quick', '--block', 'list', '--out', tmp('check-ok')], { timeout: 300000 });
  ok(good.code === 0, 'SILENT: the same probe on the untouched demo passes', summary(good.out));
  finish();
}

/* ---------------------------------------------------------------------------------------------------------------- */
const HOSTILE_APP = `<!doctype html><html lang="en" data-user-email="alice@corp.example" data-session="SESSION-TOKEN-123"><head><meta charset="utf-8"><title>Scratch</title>
<style>body{font-family:Georgia,serif;margin:0} header.top{display:flex;gap:8px;padding:8px;background:#fff} button.go{background:#b65a2b;color:#fff;border:0;border-radius:6px;padding:6px 10px} h1{font-size:18px}</style>
<style id="mermaid-1792">#mermaid-1792 .node{fill:red}</style>
<style>.bx{border:1px solid var(--line);border-left:3px solid var(--ec, var(--line))} .mg{margin:0 var(--m) 2px;margin-top:4px}
@media print{.dup{margin:0 var(--m) 9px;margin-top:1px}} .dup{margin:0 var(--m) 3px;margin-top:5px}</style>
<link rel="stylesheet" href="app.css"></head><body>
<header class="top"><h1>Scratch</h1>
<img src="nope.png" alt="" onerror="window.__pwned=(window.__pwned||0)+1">
<button class="go" data-qa="go" onclick="window.__clicked=1">Go</button>
<a data-qa="evil" href="javascript:window.__nav=1">evil</a>
<iframe src="about:blank" title="frame"></iframe>
<input type="password" value="hunter2-secret" data-qa="pw"><input data-qa="mail" value="bob@corp.example">
<script>window.__ran = 1;</script></header>
<main data-qa="main"><p>Hello alice@corp.example</p></main>
<script>setTimeout(function(){var s=document.createElement('section');s.className='late';s.textContent='late';document.body.appendChild(s);},500);</script>
</body></html>
`;

if (which === 'capture-guards') {
  console.log('capture against a scratch app with hostile markup');
  const root = tmp('capture-guards'), lab = path.join(root, 'lab');
  write(path.join(root, 'app', 'index.html'), HOSTILE_APP);
  write(path.join(root, 'app', 'app.css'), '.lk{border:2px dashed var(--line);border-top:0}\n@media (min-width:1px){.lkm{padding:0 var(--p);padding-left:3px}}\n');
  const sc = tool('scaffold.mjs', [lab]);
  ok(sc.code === 0, 'scaffold makes the lab', sc.out);
  const cfgFile = path.join(lab, 'capture.config.json');
  const cfg = {
    app: { name: 'Scratch', url: '../app/index.html', git: false }, attr: 'data-qa', timeoutMs: 4000,
    css: { exclude: ["style[id^='mermaid-']"] },
    inject: [{ selector: 'header.top', value: 'topbar' }, { selector: 'section.late', value: 'late' }],
    privacy: { redact: [{ textRegex: '[\\w.+-]+@[\\w-]+\\.[\\w.]+', with: 'user@example.com' }] },
    states: [{ key: 'typical', label: 'Typical', steps: [{ wait: '@topbar' }, { wait: '@late' }] }],
  };
  write(cfgFile, JSON.stringify(cfg, null, 1));
  const r = tool('capture.mjs', [lab], { timeout: 300000 });
  ok(r.code === 0 && /capture: PASS/.test(r.out), 'the capture passes: waits on injected @topbar and a late @late resolved (inject runs inside steps)', r.out.slice(-600));
  ok(r.out.indexOf('wrote ' + path.join(lab, 'capture')) >= 0, 'the run prints the absolute capture folder', r.out.slice(-300));
  ok(/look tokens/.test(r.out) && /<- /.test(r.out), 'the run prints every look token with the element it came from');
  ok(/WARNING 1 password input/.test(r.out), 'the run warns about the password input');
  const js = read(path.join(lab, 'capture', 'snapshot.js')), css = read(path.join(lab, 'capture', 'snapshot.css'));
  const sn = snap(path.join(lab, 'capture', 'snapshot.js'));
  eq(sn.attr, 'data-qa', 'the snapshot records the attribute it was captured with (LAB_SNAP.attr)');
  ok(sn.mode === 'CSS1Compat' && !/quirks mode/.test(r.out), 'SILENT: a page with a doctype is recorded in standards mode (LAB_SNAP.mode CSS1Compat), with no quirks note', sn.mode);
  ok(Object.keys(sn.states).join() === 'typical' && sn.skipped.length === 0, 'the state was captured, nothing skipped', sn.skipped.join('; '));
  ok(!/onerror|onclick/i.test(js), 'on* attributes (onerror, onclick) are stripped from the capture');
  ok(!/javascript:/i.test(js), 'javascript: URLs are stripped');
  ok(!/<iframe|<script/i.test(js), 'iframes and scripts are stripped');
  ok(!/hunter2-secret/.test(js), 'a password input keeps no value');
  ok(!/SESSION-TOKEN-123/.test(js) && !/data-session/.test(js), 'a secret-looking <html> attribute is dropped');
  ok(!/alice@corp\.example/.test(js) && !/bob@corp\.example/.test(js) && /user@example\.com/.test(js), 'redact rules reach <html> attributes and input values (alice@ and bob@ are gone)');
  ok(!/mermaid-/.test(css) && /css\.exclude left out 1 stylesheet/.test(r.out), 'css.exclude leaves the matching <style> out of snapshot.css and says so');
  /* Chrome writes a var() shorthand that a later longhand overrides as empty longhands; the capture rebuilds it from the source */
  ok(/\.bx \{border:1px solid var\(--line\);border-left:3px solid var\(--ec, var\(--line\)\)\}/.test(css) && /\.mg \{margin:0 var\(--m\) 2px;margin-top:4px\}/.test(css), 'FIRES: a var() shorthand overridden by a longhand (border, margin) comes back as written in the <style>', (css.match(/\.bx[^}]*\}/) || [''])[0]);
  ok(/\.dup \{margin:0 var\(--m\) 3px;margin-top:5px\}/.test(css) && !/9px/.test(css), 'FIRES: the k-th rule with a selector is rebuilt from the k-th in the source, counting the @media print one the capture drops', (css.match(/\.dup[^}]*\}/) || [''])[0]);
  ok(/\.lk \{border:2px dashed var\(--line\);border-top:0\}/.test(css) && /\.lkm \{padding:0 var\(--p\);padding-left:3px\}/.test(css), 'FIRES: the same for a <link> opened from disk, inside a matching @media too', (css.match(/\.lkm?[^}]*\}/g) || []).join(' '));
  ok(!/(^|[;{\s])[a-z][a-z-]*\s*:\s*;/.test(css), 'no declaration in snapshot.css is left empty', (css.match(/[^\n]{0,60}[a-z]\s*:\s*;[^\n]{0,20}/) || [''])[0]);
  ok(/header\.top \{ display: flex; gap: 8px; padding: 8px;/.test(css), 'SILENT: a rule Chrome serialises whole stays as Chrome wrote it', (css.match(/header\.top[^}]*\}/) || [''])[0]);
  const html = sn.states.typical.html;
  ok(/data-qa="main"/.test(html) && /data-qa="topbar"/.test(html) && /data-qa="late"/.test(html), 'the app\'s own marks and the injected ones are in the capture', html.slice(0, 600));
  ok(fs.readdirSync(lab).every((n) => !/^\.capture-work-/.test(n)) && fs.readdirSync(lab).every((n) => !/\.old-/.test(n)), 'no scratch folder is left behind');

  /* a failed run keeps the previous capture, byte for byte */
  const kept = tree(path.join(lab, 'capture'));
  cfg.setup = [{ hook: 'login' }];
  write(cfgFile, JSON.stringify(cfg, null, 1));
  const f1 = tool('capture.mjs', [lab], { timeout: 300000 });
  ok(f1.code === 1 && /capture: FAIL setup/.test(f1.out) && /hook "login" is not exported/.test(f1.out) && /no such file in the lab folder/.test(f1.out), 'FIRES: a setup step that fails exits 1 and names the step and the missing hooks file', f1.out.slice(-400));
  ok(/nothing was written/.test(f1.out) && changed(kept, tree(path.join(lab, 'capture'))).length === 0, '...and the previous capture is untouched', changed(kept, tree(path.join(lab, 'capture'))).join(','));
  delete cfg.setup;
  cfg.app.url = 'http://127.0.0.1:1/';
  write(cfgFile, JSON.stringify(cfg, null, 1));
  const f2 = tool('capture.mjs', [lab], { timeout: 300000 });
  ok(f2.code === 2 && /cannot open http:\/\/127\.0\.0\.1:1\//.test(f2.out), 'FIRES: an app that cannot be reached exits 2 naming the url', f2.out.slice(-300));
  ok(changed(kept, tree(path.join(lab, 'capture'))).length === 0 && fs.readdirSync(lab).every((n) => !/^\.capture-work-/.test(n)), '...and the previous capture (assets included) is untouched, no scratch folder left', changed(kept, tree(path.join(lab, 'capture'))).join(','));
  /* a damaged rule the source text does not hold (a script inserted it) cannot be rebuilt: the capture says so and fails */
  write(path.join(root, 'app', 'ins.html'), HOSTILE_APP.replace('</body>', '<script>document.styleSheets[0].insertRule(".ins{border:1px solid var(--x);border-left:0}")</script></body>'));
  cfg.app.url = '../app/ins.html';
  write(cfgFile, JSON.stringify(cfg, null, 1));
  const f3 = tool('capture.mjs', [lab], { timeout: 300000 });
  ok(f3.code === 1 && /FAIL skipped: css: inline sheet \d+: rule "\.ins" lost a var\(\) shorthand and its source rule was not found/.test(f3.out), 'FIRES: a damaged rule with no source fails the capture and names the selector', f3.out.slice(-500));
  /* a page with no doctype renders in quirks mode, which the lab's shadow roots cannot: the capture records it and says so */
  write(path.join(root, 'app', 'quirks.html'), HOSTILE_APP.replace('<!doctype html>', ''));
  cfg.app.url = '../app/quirks.html';
  write(cfgFile, JSON.stringify(cfg, null, 1));
  const f4 = tool('capture.mjs', [lab], { timeout: 300000 });
  ok(f4.code === 0 && snap(path.join(lab, 'capture', 'snapshot.js')).mode === 'BackCompat' && /capture: note: the app renders in quirks mode/.test(f4.out), 'FIRES: a page with no doctype is recorded in quirks mode (LAB_SNAP.mode BackCompat) and the run says the lab draws it in standards mode', f4.out.slice(-500));
  finish();
}

/* ---------------------------------------------------------------------------------------------------------------- */
if (which === 'kit-capture') {
  console.log('the kit in a real page');
  const { chromium } = await import(pathToFileURL(path.join(TOOLS, '_playwright.mjs')).href);
  const { lab } = demoCopy('kit-capture');
  const { lab: one } = demoCopy('kit-one');
  setOneChoice(one);
  ok(tool('scaffold.mjs', [one, '--update']).code === 0, '(setup) a one-skin, one-icon-set copy is scaffolded');
  const browser = await chromium.launch();
  try {
    const open = async (dir, page, hash = '') => {
      const pg = await browser.newPage({ viewport: { width: 1440, height: 900 } });
      const errs = []; pg.on('pageerror', (e) => errs.push(String(e.message || e))); pg.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });   /* the hostile <img src=x> is a missing file by design */
      await pg.goto(pathToFileURL(path.join(dir, page)).href + hash);
      await pg.waitForSelector('#bl-stage > *', { timeout: 10000 });
      await pg.waitForTimeout(400);
      pg.errs = errs;
      return pg;
    };
    const pg = await open(lab, 'topbar.html');
    const r = await pg.evaluate(async () => {
      const out = {}, key = Object.keys(LAB_SNAP.states)[0];
      LAB_SNAP.states[key].html += '<img src=x onerror="window.__pwned=(window.__pwned||0)+1"><button onclick="window.__c=1" data-qa="evil">x</button><a href="  java\tscript:window.__n=1" data-qa="ev2">e</a><iframe src="about:blank"></iframe><script>window.__s=1</script><object data="x"></object><form action="javascript:1"><button formaction="javascript:2">f</button></form><svg><a xlink:href="javascript:3"><text>t</text></a></svg>';
      LAB.docReset();
      const doc = LAB.doc(key), all = Array.prototype.slice.call(doc.querySelectorAll('*'));
      out.handlers = all.filter((e) => Array.prototype.some.call(e.attributes, (a) => /^on/i.test(a.name))).length;
      out.jsurls = all.filter((e) => Array.prototype.some.call(e.attributes, (a) => /^(javascript|vbscript):/i.test(a.value.replace(/[\u0000- ]/g, '')))).length;
      out.banned = doc.querySelectorAll('script,iframe,object,embed,base,noscript').length;
      out.keptEvil = !!doc.querySelector('[data-qa=evil]');
      /* a string island holding runnable markup is cleaned, then hydrated: nothing runs */
      document.body.insertAdjacentHTML('beforeend', LAB.island('<p>x<img src=x onerror="window.__pwned=(window.__pwned||0)+1"></p><a href="javascript:window.__n=2">j</a>').__html);
      LAB.hydrate(document.body);
      await new Promise((res) => setTimeout(res, 300));
      const isl = Object.keys(LAB._islands).map((k) => LAB._islands[k].html).join('');
      out.islandDirty = /onerror|javascript:/i.test(isl);
      out.pwned = window.__pwned || 0; out.clicked = window.__c || 0; out.ran = window.__s || 0;
      /* chain markers */
      const el = doc.querySelector('[' + LAB.captureAttr() + '] [' + LAB.captureAttr() + ']') || doc.querySelector('[' + LAB.captureAttr() + ']');
      let depth = 0; for (let a = el.parentElement; a && !/^(body|html)$/i.test(a.tagName); a = a.parentElement) depth++;
      const ch = LAB.chainHtml(el);
      out.chain = (ch.match(/data-lab-chain/g) || []).length; out.depth = depth; out.root = (ch.match(/data-lab-root=""/g) || []).length;
      out.noChain = /data-lab-chain/.test(LAB.island(el, { chain: false }).__html) || /data-lab-chain/.test(LAB._islands[Object.keys(LAB._islands).pop()].html);
      out.rootNoChain = /data-lab-root=""/.test(LAB._islands[Object.keys(LAB._islands).pop()].html);
      out.elStaysClean = !el.hasAttribute('data-lab-root');
      /* the three notes */
      const def = LAB.def('topbar'), note = (V, data) => LAB._.noneNote(def, V, data, 'bv-none', 'Top bar').__html;
      out.empty = note({ state: key }, null); out.missing = note({ state: 'no-such-state' }, null); out.error = note({ state: key }, { __error: 'boom' });
      out.attr = LAB.captureAttr();
      return out;
    });
    ok(r.handlers === 0 && r.jsurls === 0 && r.banned === 0, 'LAB.doc strips on* handlers, javascript: URLs (control characters inside, xlink:href, formaction, action) and script/iframe/object', JSON.stringify(r));
    ok(r.keptEvil, '...and keeps the element itself (only the attribute goes)');
    ok(!r.islandDirty && r.pwned === 0 && r.clicked === 0 && r.ran === 0, 'a string island holding onerror / javascript: is cleaned before it is hydrated: nothing ran (window.__pwned stays 0)', JSON.stringify(r));
    ok(r.depth >= 1 && r.chain === r.depth && r.root === 1 && r.elStaysClean, `chainHtml marks every ancestor clone data-lab-chain (${r.chain} of ${r.depth}) and the element data-lab-root, without marking the captured doc`, JSON.stringify(r));
    ok(!r.noChain && r.rootNoChain, 'island chain:false: the element alone, data-lab-root, no chain clones');
    ok(/data-bl-why="empty"/.test(r.empty) && /drew nothing/.test(r.empty) && r.empty.indexOf(r.attr) >= 0 && /bv-none-hint/.test(r.empty), 'a captured state the extract found nothing in: data-bl-why=empty, "drew nothing", and the selector attribute named in the hint', r.empty);
    ok(/data-bl-why="missing"/.test(r.missing) && /Not in this capture: no-such-state/.test(r.missing), 'a state the capture lacks: data-bl-why=missing, naming the key', r.missing);
    ok(/data-bl-why="error"/.test(r.error) && /Extract failed: boom/.test(r.error), 'an extract that threw: data-bl-why=error with the message', r.error);
    ok(pg.errs.length === 0, 'the page raised no console error while all this ran', pg.errs.join(' | '));
    /* an island draws in the app's colour scheme and language, not the lab's (here dark, lang en): the demo app's own (light,
       en) are kept; an app that declares neither gets the page defaults (normal, no language) */
    const sc = await pg.evaluate(async () => {
      document.documentElement.setAttribute('data-theme', 'dark');
      const one = async () => { document.body.insertAdjacentHTML('beforeend', LAB.island('<p class="zz-scheme">x</p>').__html); LAB.hydrate(document.body);
        await new Promise((res) => setTimeout(res, 100));
        const hosts = document.querySelectorAll('.bl-island'), r = hosts[hosts.length - 1].shadowRoot, p = r.querySelector('.zz-scheme');
        return { scheme: getComputedStyle(p).colorScheme, locale: getComputedStyle(p).getPropertyValue('-webkit-locale') }; };
      const lab = getComputedStyle(document.body).colorScheme, own = await one();
      LAB_SNAP.html.cls = ''; delete LAB_SNAP.html.attrs.lang;
      return { lab, own, bare: await one() }; });
    ok(sc.lab === 'dark' && sc.own.scheme === 'light' && sc.own.locale === '"en"', "SILENT: an island keeps the app's own colour scheme and language (light, en) under the lab's dark", JSON.stringify(sc));
    ok(sc.bare.scheme === 'normal' && sc.bare.locale === 'auto', "an island of an app that declares no scheme or language draws in neither of the lab's (normal, auto)", JSON.stringify(sc));
    await pg.close();

    /* the overlay's Today draws the menu, and the matrix caption names the state by its label */
    const ov = await open(lab, 'topbar.html', '#s=user-menu&view=focus');
    const o1 = await ov.evaluate(() => { const f = document.querySelector('.bl-today-frame'); return { h: f ? f.getBoundingClientRect().height : -1, hostH: f && f.firstElementChild ? f.firstElementChild.getBoundingClientRect().height : -1 }; });
    ok(o1.h > 40 && o1.hostH > 40, 'Today for a captured overlay (the account menu) draws the menu, not an empty strip', JSON.stringify(o1));
    await ov.close();
    const mx = await open(lab, 'list.html', '#s=error&view=matrix');
    const cap = await mx.evaluate(() => (document.querySelector('.bl-cap-line') || {}).textContent || '');
    ok(/drawn from The list failed to load/.test(cap) && !/drawn from error/.test(cap), 'the matrix caption names the previewed state by its label, not its key', cap);
    await mx.close();

    /* nothing to choose between: the rail draws no one-button icon-set or skin control */
    const full = await open(lab, 'card.html', '#view=focus');
    const rows = (p) => p.evaluate(() => ({ icons: document.querySelectorAll('[data-bl-rrow=icons]').length, skin: document.querySelectorAll('[data-bl-rrow=skin]').length }));
    const a = await rows(full);
    ok(a.icons === 1 && a.skin === 1, 'SILENT: a lab with several icon sets and skins draws both rows in the Look card', JSON.stringify(a));
    await full.close();
    const mono = await open(one, 'card.html', '#view=focus');
    const b = await rows(mono);
    ok(b.icons === 0 && b.skin === 0 && mono.errs.length === 0, 'a lab with one skin and one icon set draws neither row', JSON.stringify(b) + mono.errs.join('|'));
    await mono.close();

    /* a mode id with a dot (the id grammar allows it): a pasted line for another block lands in that mode */
    const { lab: dot } = demoCopy('kit-dot');
    setModes(dot, '[{ id: "v1.compact", name: "Compact", density: 1 }, { id: "v1.mid", name: "Mid", density: 2 }, { id: "v1.comfortable", name: "Comfortable", density: 3 }]');
    ok(tool('scaffold.mjs', [dot, '--update']).code === 0, '(setup) a copy with dotted mode ids is scaffolded');
    const { loadLab } = await import(pathToFileURL(path.join(TOOLS, 'lines.mjs')).href);
    const dl = loadLab(dot), cardLine = dl.LAB.text('card', dl.LAB.defaults('card')).split('\n').find((l) => / mode=v1\.comfortable( |$)/.test(l));
    ok(!!cardLine && dl.errors.length === 0, '(setup) the dotted-mode lab loads clean and writes a v1.comfortable line', dl.errors.join(' | '));
    const dp = await open(dot, 'topbar.html');
    await dp.fill('#bl-rail .bl-paste', cardLine);
    await Promise.all([dp.waitForURL(/card\.html/, { timeout: 5000 }), dp.click('#bl-rail [data-bl-act=load]')]);
    await dp.waitForSelector('#bl-stage > *', { timeout: 5000 });
    const dm = await dp.evaluate(() => ({ mode: LAB.labMode(), hash: location.hash }));
    ok(dm.mode === 'v1.comfortable' && /m=v1\.comfortable/.test(dm.hash), 'a pasted line naming mode=v1.comfortable opens the other block in that mode (the id is not cut at the dot)', JSON.stringify(dm));
    await dp.close();

    /* six densities: the density segment fits its card */
    const { lab: six } = demoCopy('kit-six');
    setList(six, 'densities', '["a", "b", "c", "d", "e", "f"]');
    ok(tool('scaffold.mjs', [six, '--update']).code === 0, '(setup) a six-density copy is scaffolded');
    for (const w of [1440, 390]) {
      const sp = await open(six, 'card.html', '#view=focus');
      await sp.setViewportSize({ width: w, height: 900 });
      await sp.waitForTimeout(250);
      const fit = await sp.evaluate(() => {
        const t = document.querySelector('[data-bl-rrow=density] .bl-ticks');
        if (!t) return { none: true };
        const bs = t.querySelectorAll('button'), box = t.getBoundingClientRect(), last = bs[bs.length - 1].getBoundingClientRect();
        return { n: bs.length, w: Math.round(box.width), sw: t.scrollWidth, cw: t.clientWidth, over: Math.round(last.right - box.right) };
      });
      ok(fit.n === 6 && (fit.w === 0 || (fit.sw <= fit.cw + 1 && fit.over <= 1)), `six density buttons fit their segment at ${w}px wide`, JSON.stringify(fit));
      await sp.close();
    }

    /* LAB.after runs after every redraw of a page that draws blocks, once its islands are filled: a block page (SILENT
       on the old kit too), All lines and Screen (FIRE on a kit that runs it only on block pages) */
    const { lab: aft } = demoCopy('kit-after');
    fs.appendFileSync(path.join(aft, 'card.js'), '\nLAB.after.push(function () { var s = document.getElementById("bl-stage"); (window.__after = window.__after || []).push({ kids: s ? s.children.length : 0, raw: s ? s.querySelectorAll(".bl-island:not([data-bl-hyd])").length : -1, hyd: s ? s.querySelectorAll(".bl-island[data-bl-hyd]").length : -1 }); });\n');
    const runs = (pg) => pg.evaluate(() => window.__after || []);
    const last = (r) => r[r.length - 1] || {};
    const ap = await open(aft, 'card.html');
    const a0 = await runs(ap);
    ok(a0.length >= 1 && last(a0).raw === 0 && last(a0).hyd >= 1, 'SILENT: a block page runs LAB.after once its islands are filled', JSON.stringify(a0));
    await ap.close();
    const ip = await open(aft, 'index.html');
    const i0 = await runs(ip);
    await ip.click('[data-bl-skin]:not(.on)');
    await ip.waitForTimeout(200);
    const i1 = await runs(ip);
    ok(i0.length === 1 && last(i0).kids > 0 && last(i0).raw === 0 && i1.length === 2, 'All lines runs LAB.after after it draws, and again after a skin switch', JSON.stringify({ i0, i1 }));
    ok(ip.errs.length === 0, 'All lines with a hook: no console error', ip.errs.join(' | '));
    await ip.close();
    const sp2 = await open(aft, 'screen.html');
    const s0 = await runs(sp2);
    await sp2.click('[data-bl-sview][data-v=today]');
    await sp2.waitForTimeout(200);
    const s1 = await runs(sp2);
    ok(s0.length === 1 && last(s0).kids > 0 && s1.length === 2 && last(s1).hyd >= 1 && last(s1).raw === 0, 'Screen runs LAB.after after it draws, and after Today, once its island is filled', JSON.stringify({ s0, s1 }));
    await sp2.close();
  } finally { await browser.close(); }
  finish();
}

/* ---------------------------------------------------------------------------------------------------------------- */
/* the light both ways, over the demo's list (its rows box is an element the Row dividers option declares, on: ["rows"]) and
   a scratch block that draws in a shadow root and lays ghost boxes (LAB.ghosts). Every fact is read on a good kit, then on a
   copy whose vendored kit lost one piece, where that fact must flip */
if (which === 'kit-light') {
  console.log('the light runs both ways: a stage box lights its rail controls, a rail control outlines and flashes its box');
  const { chromium } = await import(pathToFileURL(path.join(TOOLS, '_playwright.mjs')).href);
  const { root: base, lab } = demoCopy('kit-light');
  ok(tool('scaffold.mjs', [lab, '--new-block', 'ghost', 'Ghost']).code === 0, '(setup) a block "ghost" is added');
  /* two islands: one alone (its edge only a ghost), one inside a real marked box (frame) with a ghost (knob) inside it; a part
     that declares the field it reads (Components); an option shown only under another option's value (when) */
  write(path.join(lab, 'ghost.js'), 'LAB.block({ id: "ghost", title: "Ghost", what: "A drawing in a shadow root.", icon: "list",\n' +
    '  states: [{ key: "typical", label: "Typical" }], extract: function () { return { t: "x" }; },\n' +
    '  fields: [{ id: "word", label: "Word", prio: 1 }],\n' +
    '  elements: [{ id: "edge", label: "Edge", icon: "panel-left", what: "The side rule." }, { id: "frame", label: "Frame", icon: "square", what: "A real box." }, { id: "knob", label: "Knob", icon: "circle", what: "A ghost inside the frame." }],\n' +
    '  options: [{ id: "side", name: "Side", icon: "panel-left", on: ["edge"], def: "l", values: [["l", "Left", "", "@arrow-left"], ["r", "Right", "", "@arrow-right"]] },\n' +
    '    { id: "tone", name: "Tone", icon: "circle", on: ["knob"], def: "a", values: [["a", "A", "", "@sun"], ["b", "B", "", "@moon"]] },\n' +
    '    { id: "extra", name: "Extra", icon: "square", on: ["frame"], def: "x", when: { side: ["r"] }, values: [["x", "X", "", "@plus"], ["y", "Y", "", "@minus"]] },\n' +
    '    { id: "case", name: "Case", icon: "type", on: ["word"], def: "low", values: [["low", "Low", "", "@arrow-down"], ["up", "Up", "", "@arrow-up"]] }],\n' +
    '  parts: [{ id: "chip", name: "Chip", reads: ["word"], styles: [{ id: "a", name: "A", rec: true, today: true }, { id: "b", name: "B" }], draw: function (d, ctx) { return LAB.h("span", { "data-bl-f": "word" }, ctx.o("case") === "up" ? "WORD" : "word"); } }],\n' +
    '  variants: [{ id: "only", name: "Only", summary: "one", render: function (d, ctx) { return LAB.h("div.gh-col",\n' +
    '    LAB.h("div.gh-wrap", LAB.island(\'<div data-bl-f="edge" style="width:220px;height:70px;border-left:6px solid #c33">\' + ctx.o("side") + "</div>")),\n' +
    '    LAB.h("div.gh-frame", { "data-bl-f": "frame", style: "padding:14px;border:1px solid #888;width:260px;margin-top:12px" },\n' +
    '      LAB.h("div.gh-wrap", LAB.island(\'<div style="height:60px"><span data-bl-f="knob" style="display:inline-block;width:40px;height:30px;background:#36c">\' + ctx.o("tone") + "</span></div>")))); } }]\n});\n' +
    'LAB.after.push(function () { [].forEach.call(document.querySelectorAll("#bl-stage .gh-wrap > .bl-island[data-bl-hyd]"), function (host) { LAB.ghosts(host.parentNode, host.shadowRoot); }); });\n');
  ok(tool('scaffold.mjs', [lab, '--update']).code === 0, '(setup) pages regenerated');
  const browser = await chromium.launch();
  /* every fact the cases assert, read from one lab */
  const facts = async (dir, reduce = false) => {
    const F = {}, errs = [];
    const pg = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: reduce ? 'reduce' : 'no-preference' });
    pg.on('pageerror', (e) => errs.push(String(e.message || e)));
    /* by way of a blank page: a goto that changes only the hash would not reload the lab */
    const go = async (page, hash) => { await pg.goto('about:blank'); await pg.goto(pathToFileURL(path.join(dir, page)).href + hash); await pg.waitForSelector('#bl-stage > *', { timeout: 10000 }); await pg.waitForTimeout(300); };
    const at = (sel) => pg.evaluate((s) => { const e = document.querySelector(s); if (!e) return null; e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, sel);
    const cls = (sel) => pg.evaluate((s) => { const e = document.querySelector(s); return e ? e.className : ''; }, sel);
    const lit = async () => ({ opt: await cls('#bl-rail [data-bl-rrow="opt:separators"]'), band: await cls('#bl-rail [data-bl-rrow="el:rows"]') });
    const hover = async (p) => { if (!p) return false; await pg.mouse.move(p.x, p.y); await pg.mouse.move(p.x + 1, p.y); await pg.waitForTimeout(120); return true; };
    const away = async () => { const p = await at('#bl-rail .bl-head-t h2'); if (p) await hover(p); };
    const hl = () => pg.evaluate(() => [...document.querySelectorAll('#bl-stage .bl-hl')].map((x) => x.getAttribute('data-bl-f')));
    /* the rail is tabbed: a control is hovered, focused or clicked on its own tab (every pane is in the page, the closed ones hidden) */
    const tab = async (id) => { await pg.click('#bl-rail [data-bl-rtab="' + id + '"]'); await pg.waitForTimeout(60); };
    const flash = () => pg.evaluate(() => [...document.querySelectorAll('#bl-stage .bl-flash')].map((x) => ({ f: x.getAttribute('data-bl-f'), anim: getComputedStyle(x).animationName, w: getComputedStyle(x).outlineWidth, hl: x.classList.contains('bl-hl') })));
    try {
      await go('list.html', '#view=focus');
      F.dom = await pg.evaluate(() => {
        const band = document.querySelector('#bl-rail .bl-card[data-card=elements] .bl-band[data-bl-rrow="el:rows"]');
        const btns = band ? [...band.querySelectorAll('[data-bl-opt=separators]')] : [];
        return { band: !!band, outside: [...document.querySelectorAll('[data-bl-rrow="opt:separators"]')].some((x) => !x.closest('.bl-card[data-card=elements]')), n: btns.length, svg: btns.every((b) => b.querySelector('svg')),
          text: btns.map((b) => b.textContent.replace(/[•\s]/g, '')).join(''), labels: btns.map((b) => b.getAttribute('aria-label')).join(',') };
      });
      await hover(await at('#bl-stage .bl-live [data-bl-f="title"]')); F.focusTitle = await lit();
      /* a point in the rows box that no field inside it covers */
      const gap = await pg.evaluate(() => {
        const box = document.querySelector('#bl-stage .bl-live [data-bl-f="rows"]'); if (!box) return null;
        box.scrollIntoView({ block: 'center' }); const r = box.getBoundingClientRect();
        for (let y = r.top + 2; y < r.bottom - 1; y += 3) for (let x = r.left + 2; x < r.right - 1; x += 7) { const e = document.elementFromPoint(x, y), f = e && e.closest('[data-bl-f]'); if (f === box) return { x, y }; }
        return null;
      });
      F.gapFound = await hover(gap); F.focusGap = await lit();
      await hover(await at('#bl-stage .bl-live [data-bl-f="list-title"]')); F.focusOther = await lit();
      await tab('elements');
      await hover(await at('#bl-rail [data-bl-opt=separators][data-v=zebra]')); F.railHover = await hl();
      await away(); F.railAway = await hl();
      await pg.focus('#bl-rail [data-bl-opt=separators][data-v=none]'); await pg.waitForTimeout(60); F.kbFocus = await hl();
      await pg.evaluate(() => document.activeElement && document.activeElement.blur()); await pg.waitForTimeout(60); F.kbBlur = await hl();
      await pg.click('#bl-rail [data-bl-opt=separators][data-v=zebra]'); await pg.waitForTimeout(80); F.flashOn = await flash();
      await pg.waitForTimeout(1500); F.flashOff = await flash();
      await away();
      await tab('shape');
      await pg.click('#bl-rail [data-bl-set=density]:not(.on)'); await pg.waitForTimeout(80); F.flashDensity = await flash();
      await go('list.html', '#view=matrix');
      await hover(await at('#bl-stage .bl-cell [data-bl-f="title"]')); F.matrixTitle = await lit();
      await go('ghost.html', '#view=focus');
      F.ghosts = await pg.evaluate(() => document.querySelectorAll('#bl-stage .bl-live .bl-ghost[data-bl-f="edge"]').length);
      F.whenHidden = await pg.evaluate(() => !document.querySelector('#bl-rail [data-bl-rrow="opt:extra"]'));
      await hover(await at('#bl-stage .bl-live .bl-ghost[data-bl-f="knob"]')); F.knobLit = await cls('#bl-rail [data-bl-rrow="opt:tone"]');
      await hover(await at('#bl-stage .bl-live .bl-ghost[data-bl-f="edge"]')); F.ghostLit = await cls('#bl-rail [data-bl-rrow="opt:side"]');
      await tab('elements');
      await pg.click('#bl-rail [data-bl-opt=side][data-v=r]'); await pg.waitForTimeout(80); F.ghostFlash = await flash();
      /* the pointer crossed to the rail: the light it left on the ghost comes back once the redraw has laid the ghosts again */
      F.ghostLitAfter = await cls('#bl-rail [data-bl-rrow="opt:side"]');
      F.whenShown = await pg.evaluate(() => !!document.querySelector('#bl-rail [data-bl-rrow="opt:extra"]'));
      await pg.waitForTimeout(400); F.ghostFlashKept = await flash();
      await go('ghost.html', '#view=parts');
      /* a corner of the cell, off the word it marks: only the cell's own light (the part's reads) can light the option */
      const corner = await pg.evaluate(() => { const c = document.querySelector('#bl-stage .bl-pcell'); if (!c) return null; c.scrollIntoView({ block: 'center' }); const r = c.getBoundingClientRect(); return { x: r.left + 3, y: r.top + 3 }; });
      await hover(corner); F.partsCase = await cls('#bl-rail [data-bl-rrow="opt:case"]');
      F.partsHere = await pg.evaluate(() => { const c = document.querySelector('#bl-stage .bl-pcell'), r = c.getBoundingClientRect(), e = document.elementFromPoint(r.left + 3, r.top + 3); return !!(e && e.closest('[data-bl-f]')); });
    } finally { F.errs = errs; await pg.close(); }
    return F;
  };
  const has = (c, k) => new RegExp('(^| )' + k + '( |$)').test(c || '');
  const none = (c) => !/\bbl-dep/.test(c || '');
  try {
    const G = await facts(lab);
    ok(G.errs.length === 0, 'SILENT: no page error on the list and ghost pages', G.errs.join(' | '));
    ok(G.dom.band && !G.dom.outside && G.dom.n === 3 && G.dom.svg && G.dom.text === '' && G.dom.labels === 'Lines,Zebra,None', 'L9: the Elements card holds a band for rows; the option is there and nowhere else; its values are glyphs with their word only in aria-label and the hover card', JSON.stringify(G.dom));
    ok(has(G.focusTitle.opt, 'bl-dep') && !has(G.focusTitle.opt, 'bl-dep-here') && has(G.focusTitle.band, 'bl-dep-all'), 'L1: in Focus a field inside the rows box lights the option that declares the box (fainter) and its band', JSON.stringify(G.focusTitle));
    ok(has(G.matrixTitle.opt, 'bl-dep') && has(G.matrixTitle.band, 'bl-dep-all'), 'L2: the same in the Matrix, where the cells are inert', JSON.stringify(G.matrixTitle));
    ok(G.gapFound && has(G.focusGap.opt, 'bl-dep-here'), 'L3: the rows box itself under the pointer lights its option strongest', JSON.stringify(G.focusGap));
    ok(none(G.focusOther.opt) && none(G.focusOther.band), 'L4: a field outside the rows box lights nothing of it (on is honoured, not everything the drawing read)', JSON.stringify(G.focusOther));
    ok(G.railHover.length >= 1 && G.railHover.every((f) => f === 'rows') && G.railAway.length === 0, 'L5: a rail option under the pointer outlines the box it changes; moving away clears it', JSON.stringify([G.railHover, G.railAway]));
    ok(G.kbFocus.length >= 1 && G.kbFocus.every((f) => f === 'rows') && G.kbBlur.length === 0, 'L6: the same from the keyboard focus, cleared when the focus leaves the rail', JSON.stringify([G.kbFocus, G.kbBlur]));
    ok(G.flashOn.length >= 1 && G.flashOn.every((x) => x.f === 'rows' && x.anim === 'bl-flash') && G.flashOff.length === 0, 'L7: a pick flashes the box it changed, animated, and the flash is gone after 1.5 s', JSON.stringify([G.flashOn, G.flashOff]));
    ok(G.flashOn.some((x) => x.hl) && G.flashOn.every((x) => x.w === '3px'), 'L12: with the pointer still on the control (its hover ring on the box) the flash is what paints', JSON.stringify(G.flashOn));
    ok(G.flashDensity.length === 0, 'L8: a density pick (it changes everything) flashes nothing', JSON.stringify(G.flashDensity));
    ok(G.ghosts === 1 && has(G.ghostLit, 'bl-dep-here') && G.ghostFlash.length >= 1 && G.ghostFlash.every((x) => x.f === 'edge') && G.ghostFlashKept.length >= 1,
      'L11: LAB.ghosts lays a box over a shadow root\'s element; hovering it lights its option; a pick flashes it, and a relay keeps the flash', JSON.stringify([G.ghosts, G.ghostLit, G.ghostFlash, G.ghostFlashKept]));
    ok(G.ghostLitAfter && has(G.ghostLitAfter, 'bl-dep-here'), 'L13: the light on a ghost box survives the redraw a pick makes (lit again after the hooks lay the ghosts)', G.ghostLitAfter);
    ok(has(G.knobLit, 'bl-dep-here'), 'L14: a ghost inside a real marked box is the box under the pointer when it is the smaller', G.knobLit);
    ok(!G.partsHere && has(G.partsCase, 'bl-dep'), 'L15: in Components an option lights for a part that declares (reads) the field it names, the pointer off any marked box', JSON.stringify([G.partsHere, G.partsCase]));
    ok(G.whenHidden && G.whenShown, 'L16: an option with when shows only under the value it names', JSON.stringify([G.whenHidden, G.whenShown]));
    const Rm = await facts(lab, true);
    ok(Rm.flashOn.length >= 1 && Rm.flashOn.every((x) => x.anim === 'none' && x.w === '3px') && Rm.flashOff.length === 0, 'L7: under reduced motion the flash is a steady ring (no animation), gone after the same time', JSON.stringify([Rm.flashOn, Rm.flashOff]));

    /* each mutant: a copy whose vendored kit lost one piece, and the fact that must flip */
    const mutant = (name, file, from, to) => {
      const m = tmp('kl-' + name); copyDir(base, m);
      const f = path.join(m, 'lab', 'kit', file), src = read(f);
      if (!src.includes(from)) throw new Error('mutant ' + name + ': the text to break is gone from ' + file + ' - update the case');
      write(f, src.split(from).join(to));
      return path.join(m, 'lab');
    };
    let M = await facts(mutant('opt', 'lab-rail.js', 'if (hit.length) lit(', 'if (false) lit('));
    ok(!has(M.focusTitle.opt, 'bl-dep') && !has(M.focusGap.opt, 'bl-dep-here') && !has(M.matrixTitle.opt, 'bl-dep'), 'FIRES: without the declared option light, L1 L2 L3 fail', JSON.stringify([M.focusTitle, M.focusGap, M.matrixTitle]));
    M = await facts(mutant('hover', 'lab-rail.js', 'hlApply(R.targetsOf(e.target));', 'hlApply([]);'));
    ok(M.railHover.length === 0, 'FIRES: without the rail hover, L5 fails', JSON.stringify(M.railHover));
    M = await facts(mutant('focus', 'lab-rail.js', 'if (e.target.closest && e.target.closest("#bl-rail, #bl-side")) hlApply(', 'if (false) hlApply('));
    ok(M.kbFocus.length === 0, 'FIRES: without the focus hook, L6 fails', JSON.stringify(M.kbFocus));
    M = await facts(mutant('flash', 'lab-stage.js', 'R.flashNow();', ''));
    ok(M.flashOn.length === 0 && M.ghostFlash.length === 0, 'FIRES: without the flash after the redraw, L7 and L11 fail', JSON.stringify([M.flashOn, M.ghostFlash]));
    M = await facts(mutant('timer', 'lab-rail.js', '}, 1200);', '}, 99999);'));
    ok(M.flashOn.length >= 1 && M.flashOff.length >= 1, 'FIRES: a flash whose timer never clears it fails L7', JSON.stringify(M.flashOff));
    M = await facts(mutant('head', 'lab-rail-cards.js', 'return !o.card && !o.on && !o.part && !o.noLine === !shown', 'return !o.card && !o.part && !o.noLine === !shown'));
    ok(M.dom.outside, 'FIRES: an option with on also drawn in the block band fails L9', JSON.stringify(M.dom));
    M = await facts(mutant('rect', 'lab-rail.js', '$$(here ? ".bl-ghost[data-bl-f]" : "[data-bl-f]", box)', '$$(".bl-none", box)'));
    ok(!has(M.matrixTitle.opt, 'bl-dep') && none(M.ghostLit), 'FIRES: without the boxes under the pointer by their rectangles, L2 and L11 fail', JSON.stringify([M.matrixTitle, M.ghostLit]));
    M = await facts(mutant('nest', 'lab-rail.js', 'here ? ".bl-ghost[data-bl-f]" : "[data-bl-f]"', 'here ? ".bl-none" : "[data-bl-f]"'));
    ok(none(M.knobLit) && has(M.ghostLit, 'bl-dep-here'), 'FIRES: with ghosts tested only when no real box holds the pointer, L14 fails (and L11 still passes)', JSON.stringify([M.knobLit, M.ghostLit]));
    M = await facts(mutant('order', 'lab-stage.js', 'S.runAfter();\n    /* the rail\'s scroll once more after the hooks: one that reshapes the rail moved what the scroll above put back */\n    R.railKeep(r, keep);\n    /* after the hooks, so a box one lays (a ghost over a shadow root) is there to light again and to flash */\n    R.depsAgain();', 'R.depsAgain();\n    S.runAfter();\n    R.railKeep(r, keep);'));
    ok(none(M.ghostLitAfter), 'FIRES: the light relit before the hooks lay the ghosts is dropped (L13)', M.ghostLitAfter);
    M = await facts(mutant('reads', 'lab-rail.js', 'Array.isArray(pp.reads) ? pp.reads.slice() : dp.f.slice()', 'dp.f.slice()'));
    ok(none(M.partsCase), 'FIRES: a Components light that ignores reads fails L15', M.partsCase);
    M = await facts(mutant('ring', 'lab.css', '#bl-stage .bl-hl:not(.bl-flash) {', '#bl-stage .bl-hl {'));
    ok(M.flashOn.length >= 1 && M.flashOn.some((x) => x.w !== '3px'), 'FIRES: a hover ring that does not yield hides the flash (L12)', JSON.stringify(M.flashOn));
    M = await facts(mutant('when', 'lab-rail-cards.js', 'return !o.when || Object.keys(o.when)', 'return true || Object.keys(o.when)'));
    ok(!M.whenHidden, 'FIRES: a when the rail ignores fails L16', String(M.whenHidden));
    M = await facts(mutant('keep', 'lab-capture.js', 'kept[f + " " + c] = 1;', 'kept[f + " " + c] = 0;'));
    /* the first relay comes a frame after the boxes are laid (ResizeObserver's first call), so the flash is gone at once */
    ok(M.ghostFlashKept.length === 0 && M.ghostFlash.length === 0, 'FIRES: ghosts relaid without the light they had lose the flash at the first relay (L11)', JSON.stringify([M.ghostFlash, M.ghostFlashKept]));
  } finally { await browser.close(); }
  finish();
}


/* ---------------------------------------------------------------------------------------------------------------- */
/* the tabbed rail (kit 0.3.0), over the demo's three blocks: list has five tabs (Elements too), topbar four, card three.
   Every fact is read on a good kit, then on a copy whose vendored kit lost one piece, where that fact must flip */
if (which === 'rail-tabs') {
  console.log('the tabbed rail: tabs, the open tab, keys, the stage hover, the top bar picker, the hidden pill');
  const { chromium } = await import(pathToFileURL(path.join(TOOLS, '_playwright.mjs')).href);
  const { root: base, lab } = demoCopy('rail-tabs');
  const { lab: one } = demoCopy('rail-single');
  setModes(one);
  ok(tool('scaffold.mjs', [one, '--update']).code === 0, '(setup) a single-mode copy is scaffolded');
  const browser = await chromium.launch();
  const facts = async (dir, single = false) => {
    const F = {}, errs = [];
    const pg = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    pg.on('pageerror', (e) => errs.push(String(e.message || e)));
    pg.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
    /* by way of a blank page: a goto that changes only the hash would not reload the lab */
    const go = async (page, hash = '') => { await pg.goto('about:blank'); await pg.goto(pathToFileURL(path.join(dir, page)).href + hash); await pg.waitForSelector('#bl-stage > *', { timeout: 10000 }); await pg.waitForTimeout(300); };
    const tabs = () => pg.$$eval('#bl-rail .bl-rtab', (xs) => xs.map((x) => x.getAttribute('data-bl-rtab')));
    const open = () => pg.evaluate(() => { const t = document.querySelector('#bl-rail .bl-rtab.on'); return t ? t.getAttribute('data-bl-rtab') : null; });
    const stored = () => pg.evaluate(() => { try { return localStorage.getItem(LAB.store.labKey('railTab')); } catch (e) { return 'unreadable'; } });
    const click = async (sel) => { await pg.click(sel, { timeout: 5000 }); await pg.waitForTimeout(80); };
    const tab = (id) => click('#bl-rail [data-bl-rtab="' + id + '"]');
    const act = () => pg.evaluate(() => { const a = document.activeElement; return a && a.getAttribute ? a.getAttribute('data-bl-rtab') : null; });
    const key = async (k) => { await pg.keyboard.press(k); await pg.waitForTimeout(60); };
    const vis = (sel) => pg.evaluate((q) => Array.prototype.filter.call(document.querySelectorAll(q), (e) => e.offsetParent !== null).length, sel);
    try {
      /* D1: the set of tabs, in order */
      for (const b of ['topbar', 'list', 'card']) { await go(b + '.html'); F['tabs_' + b] = (await tabs()).join(); }
      F.firstOpen = await open();
      F.panes = await pg.evaluate(() => ({ n: document.querySelectorAll('#bl-rail [data-bl-rpane]').length, shown: document.querySelectorAll('#bl-rail [data-bl-rpane]:not([hidden])').length }));
      F.roving = await pg.evaluate(() => Array.prototype.filter.call(document.querySelectorAll('#bl-rail .bl-rtab'), (t) => t.tabIndex === 0).length);

      /* D3: the open tab is kept; a page without it falls back and leaves the store alone */
      await go('list.html'); await tab('elements');
      await go('list.html'); F.reload = await open();
      await tab('look'); await go('card.html'); F.otherBlock = await open(); await go('topbar.html'); F.otherBlock2 = await open();
      await go('list.html'); await tab('elements'); await go('topbar.html');
      F.fallback = await open(); F.fallbackStore = await stored();
      await go('list.html'); F.cameBack = await open();
      await tab('shape');

      /* D4: a tab click is a class flip: the stage nodes stay and a half-pasted Load text stays */
      await go('list.html', '#view=focus');
      await pg.fill('#bl-rail .bl-paste', 'half a pasted line');
      await pg.evaluate(() => { window.__stageNode = document.querySelector('#bl-stage > *'); window.__live = document.querySelector('.bl-live'); });
      await tab('look'); await tab('fields');
      F.flip = await pg.evaluate(() => ({ paste: document.querySelector('#bl-rail .bl-paste').value, sameStage: window.__stageNode === document.querySelector('#bl-stage > *'), sameLive: window.__live === document.querySelector('.bl-live'), view: LAB.view().view }));
      await pg.fill('#bl-rail .bl-paste', ''); await tab('shape');

      /* D5: the keys */
      await pg.focus('#bl-rail [data-bl-rtab="shape"]');
      const seq = [], step = async (k) => { await key(k); seq.push(k + '>' + (await act()) + '/' + (await open())); };
      await step('ArrowLeft'); await step('ArrowRight'); await step('ArrowRight'); await step('End'); await step('ArrowRight'); await step('Home');
      F.keys = seq.join(' ');
      await tab('shape');

      /* D6: a hover on the stage badges the tabs that hold lit controls and opens none; the rail does not scroll */
      await go('list.html', '#view=focus');
      const target = await pg.evaluate(() => { const e = document.querySelector('#bl-stage .bl-live [data-bl-f="title"]'); if (!e) return null; e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
      F.hasTarget = !!target;
      const scroll0 = await pg.evaluate(() => document.getElementById('bl-rail').scrollTop);
      if (target) { await pg.mouse.move(target.x - 3, target.y - 3); await pg.mouse.move(target.x, target.y, { steps: 3 }); await pg.waitForTimeout(800); }
      F.hover = await pg.evaluate(() => ({ open: (document.querySelector('#bl-rail .bl-rtab.on') || {}).dataset.blRtab, badges: Array.prototype.filter.call(document.querySelectorAll('#bl-rail .bl-rtab[data-deps]'), (t) => /^\d+$/.test(t.getAttribute('data-deps'))).map((t) => t.dataset.blRtab + '=' + t.getAttribute('data-deps')), scroll: document.getElementById('bl-rail').scrollTop }));
      F.hover.scroll0 = scroll0;
      await pg.mouse.move(700, 890); await pg.waitForTimeout(150);
      F.hoverStays = await pg.evaluate(() => document.querySelectorAll('#bl-rail [data-deps]').length);
      await pg.keyboard.press('Escape'); await pg.waitForTimeout(150);
      F.hoverGone = await pg.evaluate(() => document.querySelectorAll('#bl-rail [data-deps]').length);

      /* D7: the layout picker in the top bar */
      await go('list.html');
      F.picker = await pg.evaluate(() => ({ vis: Array.prototype.filter.call(document.querySelectorAll('[data-bl-set=mode]'), (b) => b.offsetParent !== null).map((b) => b.getAttribute('data-v')), inTop: !!document.querySelector('#bl-top .bl-topin > .bl-modepick:last-child[role=group] .bl-seg'), card: (function () { var c = document.querySelector('#bl-rail .bl-c-layout'); return c ? getComputedStyle(c).display : 'none'; })(), chip: document.querySelectorAll('#bl-top .bl-other .bl-gly').length }));
      const modes = F.picker.vis;
      if (modes.length > 1) {
        const other = await pg.evaluate(() => { const b = Array.prototype.filter.call(document.querySelectorAll('[data-bl-set=mode]'), (x) => x.offsetParent !== null && !x.classList.contains('on'))[0]; return b ? b.getAttribute('data-v') : null; });
        await click('[data-bl-set=mode][data-v="' + other + '"]:visible');
        F.pick = await pg.evaluate((o) => ({ other: o, mode: LAB.labMode(), hash: location.hash }), other);
      }
      for (const page of ['index.html', 'screen.html']) { await go(page); F['pickerOn_' + page] = await pg.evaluate(() => document.querySelectorAll('.bl-modepick, [data-bl-set=mode]').length); }

      /* D10: the hidden - show pill */
      await go('list.html', '#view=focus');
      await pg.evaluate(() => LAB.set('density', 1)); await pg.waitForTimeout(100);
      await tab('look');
      F.pill = await pg.evaluate(() => { const b = document.querySelector('#bl-rail .bl-part-hid .bl-hid[data-bl-act=field-show]'); return b ? { f: b.getAttribute('data-f'), text: b.textContent.trim(), tip: b.getAttribute('data-tip'), dim: !!b.closest('.bl-part-hid .bl-part, .bl-part-hid') } : null; });
      if (F.pill) {
        await click('#bl-rail .bl-part-hid .bl-hid[data-bl-act=field-show]');
        F.pillClick = await pg.evaluate((f) => ({ pin: LAB.view().fields[f], left: document.querySelectorAll('#bl-rail .bl-hid').length, tab: (document.querySelector('#bl-rail .bl-rtab.on') || {}).dataset.blRtab }), F.pill.f);
      }

      /* the drawer at 390px: the Layout card is the picker, the bar's is hidden, a tab opens its pane */
      await pg.setViewportSize({ width: 390, height: 844 });
      await go('list.html');
      await click('#bl-rail .bl-rail-toggle');
      F.drawer = await pg.evaluate(() => ({ bar: Array.prototype.filter.call(document.querySelectorAll('#bl-top .bl-modepick'), (e) => e.offsetParent !== null).length, card: Array.prototype.filter.call(document.querySelectorAll('#bl-rail .bl-c-layout [data-bl-set=mode]'), (e) => e.offsetParent !== null).length, side: document.documentElement.scrollWidth <= document.documentElement.clientWidth }));
      await tab('fields');
      F.drawerPane = await pg.evaluate(() => { const p = document.querySelector('#bl-rail [data-bl-rpane=fields]'); return !p.hidden && p.offsetParent !== null; });
    } finally { F.errs = errs; await pg.close(); }
    return F;
  };
  const mutant = (name, file, from, to) => {
    const m = tmp('rt-' + name); copyDir(base, m);
    const f = path.join(m, 'lab', 'kit', file), src = read(f);
    if (!src.includes(from)) throw new Error('mutant ' + name + ': the text to break is gone from ' + file + ' - update the case');
    write(f, src.split(from).join(to));
    return path.join(m, 'lab');
  };
  try {
    const G = await facts(lab);
    ok(G.errs.length === 0, 'SILENT: no page error or console error across the whole run', G.errs.join(' | '));
    ok(G.tabs_topbar === 'shape,order,look,fields' && G.tabs_list === 'shape,elements,order,look,fields' && G.tabs_card === 'shape,look,fields', 'D1: the tabs are Shape, Elements (only with option bands), Order (only with regions), Look, Fields, in that order', JSON.stringify([G.tabs_topbar, G.tabs_list, G.tabs_card]));
    ok(G.firstOpen === 'shape' && G.panes.n === 3 && G.panes.shown === 1 && G.roving === 1, 'D2: every pane is in the page, one shows (Shape first) and the tab bar is one Tab stop', JSON.stringify([G.firstOpen, G.panes, G.roving]));
    ok(G.reload === 'elements', 'D3: the open tab survives a reload', G.reload);
    ok(G.otherBlock === 'look' && G.otherBlock2 === 'look', 'D3: ...and holds on every block page (it is the viewer\'s, not the block\'s)', JSON.stringify([G.otherBlock, G.otherBlock2]));
    ok(G.fallback === 'shape' && G.fallbackStore === 'elements' && G.cameBack === 'elements', 'D3: a page without the stored tab opens its first pane, leaves the stored tab alone, and the next page that has it reopens it', JSON.stringify([G.fallback, G.fallbackStore, G.cameBack]));
    ok(G.flip.paste === 'half a pasted line' && G.flip.sameStage && G.flip.sameLive && G.flip.view === 'focus', 'D4: a tab click is a class flip: the typed Load text, the stage and the Focus view stay', JSON.stringify(G.flip));
    ok(G.keys === 'ArrowLeft>shape/shape ArrowRight>elements/elements ArrowRight>order/order End>fields/fields ArrowRight>fields/fields Home>shape/shape', 'D5: Left / Right move and focus the tab, no wrap at either end, Home and End go to the ends', G.keys);
    ok(G.hasTarget && G.hover.open === 'shape' && G.hover.badges.length >= 1 && G.hover.scroll === G.hover.scroll0 && G.hoverStays > 0 && G.hoverGone === 0, 'D6: a field under the pointer badges the tabs that hold lit controls, opens none, scrolls nothing, stay across a gap in Focus and go with Escape', JSON.stringify(G.hover) + ' stays=' + G.hoverStays + ' gone=' + G.hoverGone);
    ok(G.picker.vis.length === 2 && G.picker.inTop && G.picker.card === 'none' && G.picker.chip === 2, 'D7: the layout picker is the top bar\'s last item (a button per layout, a chip of two glyphs); the rail\'s Layout card is hidden on a wide screen', JSON.stringify(G.picker));
    ok(G.pick && G.pick.mode === G.pick.other && new RegExp('m=' + G.pick.other).test(G.pick.hash), 'D7: a click on the picker switches the mode (the hash names it)', JSON.stringify(G.pick));
    ok(G['pickerOn_index.html'] === 0 && G['pickerOn_screen.html'] === 0, 'D7: index.html and screen.html have no picker', JSON.stringify([G['pickerOn_index.html'], G['pickerOn_screen.html']]));
    ok(G.pill && G.pill.f === 'tags' && /hidden/.test(G.pill.text) && G.pill.tip === 'Hidden in this layout' && G.pillClick && G.pillClick.pin === 'show' && G.pillClick.left === 0 && G.pillClick.tab === 'look', 'D10: a part whose field the density hides wears "hidden - show"; a click pins the field to show and the tab stays Look', JSON.stringify([G.pill, G.pillClick]));
    ok(G.drawer.bar === 0 && G.drawer.card === 2 && G.drawer.side && G.drawerPane, 'D7: at 390px the bar\'s picker is hidden and the drawer\'s Layout card is the one, the drawer does not scroll sideways, a tab opens its pane', JSON.stringify([G.drawer, G.drawerPane]));
    const S = await facts(one);
    ok(S.errs.length === 0 && S.picker.vis.length === 0 && S['pickerOn_index.html'] === 0 && S.tabs_list === 'shape,elements,order,look,fields', 'D7: a single-mode lab draws no picker (no space reserved, no buttons) and keeps its tabs, with 0 errors', JSON.stringify([S.picker, S.errs]));
    ok(S.drawer.bar === 0 && S.drawer.card === 0, 'D7: ...and no Layout card in its drawer either', JSON.stringify(S.drawer));

    let M = await facts(mutant('fallback', 'lab-rail-cards.js', 'return ids.indexOf(want) >= 0 ? want : ids[0]; };', 'if (ids.indexOf(want) < 0) R.setTab(ids[0]); return ids.indexOf(want) >= 0 ? want : ids[0]; };'));
    ok(M.fallbackStore !== 'elements' || M.cameBack !== 'elements', 'FIRES: a fallback that overwrites the stored tab fails D3', JSON.stringify([M.fallbackStore, M.cameBack]));
    M = await facts(mutant('nostore', 'lab-core.js', 'setRailTab: function (id) { wr(lkey("railTab"), String(id)); }', 'setRailTab: function (id) { }'));
    ok(M.reload !== 'elements', 'FIRES: a tab that is never stored does not survive a reload (D3)', M.reload);
    M = await facts(mutant('render', 'lab-rail.js', '    tipHide();\n    if (!p) return;', '    tipHide(); LAB.render();\n    if (!p) return;'));
    ok(M.flip.paste !== 'half a pasted line' || !M.flip.sameStage, 'FIRES: a tab click that redraws loses the typed Load text and the stage (D4)', JSON.stringify(M.flip));
    M = await facts(mutant('wrap', 'lab-rail.js', 'if (ts[to]) { railTab(', 'to = (to + ts.length) % ts.length; if (ts[to]) { railTab('));
    ok(M.keys !== G.keys && /ArrowLeft>(?!shape)/.test(M.keys), 'FIRES: arrows that wrap around fail D5', M.keys);
    M = await facts(mutant('opens', 'lab-rail.js', 'if (n && tb) tb.setAttribute("data-deps", String(n));', 'if (n && tb) { tb.setAttribute("data-deps", String(n)); if (id !== "shape") railTab(id); }'));
    ok(M.hover.open !== 'shape', 'FIRES: a hover that opens a tab fails D6', JSON.stringify(M.hover));
    M = await facts(mutant('nobadge', 'lab-rail.js', 'if (n && tb) tb.setAttribute("data-deps", String(n));', ''));
    ok(M.hover.badges.length === 0, 'FIRES: without the counts on the tabs the hover shows nothing (D6)', JSON.stringify(M.hover));
    M = await facts(mutant('nopicker', 'lab-stage.js', 'onBlock ? R.modePick(def, V) : null', 'null'));
    ok(M.picker.vis.length === 0 && !M.picker.inTop && !M.pick, 'FIRES: without the top bar picker no mode can be set on a wide screen (D7)', JSON.stringify(M.picker));
    M = await facts(mutant('bothpick', 'lab-rail.css', '@media (min-width: 901px) { #bl-rail .bl-c-layout { display: none; } }', ''));
    ok(M.picker.card !== 'none' && M.picker.vis.length > 2, 'FIRES: with the Layout card left in the rail two pickers show on a wide screen (D7)', JSON.stringify(M.picker));
    M = await facts(mutant('nopill', 'lab-stage.js', 'else if (a === "field-show" && find(', 'else if (false && find('));
    ok(M.pill && M.pillClick && M.pillClick.pin !== 'show', 'FIRES: a pill that does nothing fails D10', JSON.stringify(M.pillClick));
    M = await facts(mutant('pilltab', 'lab-stage.js', '        pin(b.getAttribute("data-f"), "show");\n', '        pin(b.getAttribute("data-f"), "show"); R.railTab("fields");\n'));
    ok(M.pillClick && M.pillClick.tab !== 'look', 'FIRES: a pill that moves the rail to another tab fails D10', JSON.stringify(M.pillClick));
  } finally { await browser.close(); }
  finish();
}

/* ---------------------------------------------------------------------------------------------------------------- */
if (which === 'check-guards') {
  console.log('check.mjs fires on the mistakes it names');
  const quick = (lab, block) => tool('check.mjs', [lab, '--quick', '--block', block, '--out', tmp('cg')], { timeout: 300000 });

  const { lab: stale } = demoCopy('cg-stale');
  write(path.join(stale, 'list.html'), read(path.join(stale, 'list.html')).replace('<title>', '<title>edited '));
  let r = quick(stale, 'list');
  ok(r.code === 1 && /pages are stale — run scaffold --update: list\.html/.test(r.out), 'FIRES: a generated page that no longer matches scaffold fails, naming the page and the fix', r.out.slice(-400));
  ok(tool('scaffold.mjs', [stale, '--update']).code === 0 && quick(stale, 'list').code === 0, '...and scaffold --update clears it');

  const { lab: attr } = demoCopy('cg-attr');
  write(path.join(attr, 'lab.config.js'), read(path.join(attr, 'lab.config.js')).replace('capture: {}', 'capture: { attr: "data-testid" }'));
  r = quick(attr, 'topbar');
  ok(r.code === 1 && /capture\.attr agrees/.test(r.out) && /data-qa/.test(r.out) && /data-testid/.test(r.out), 'FIRES: lab.config.js naming a different capture.attr than the capture used fails, naming both', r.out.slice(-500));
  ok(/\[empty\]|\[missing\]/.test(r.out) || /drew nothing/.test(r.out), '...and the cells that drew nothing say which kind of nothing', r.out.slice(-500));

  const { lab: undecl } = demoCopy('cg-undecl');
  write(path.join(undecl, 'topbar.js'), read(path.join(undecl, 'topbar.js')).replace('ctx.f("brand-name"', 'ctx.f("brand-nam"'));
  r = quick(undecl, 'topbar');
  ok(r.code === 1 && /field 'brand-nam' is drawn but not declared in fields/.test(r.out), 'FIRES: ctx.f on a field the block does not declare fails check, naming block and field', r.out.slice(-400));

  const { lab: full } = demoCopy('cg-full');
  write(path.join(full, 'topbar.js'), read(path.join(full, 'topbar.js')).replace('key: "busy"', 'key: "busyy"').replace('ctx.ic("check-circle"', 'ctx.ic("zzz-nope"'));
  r = tool('check.mjs', [full, '--block', 'topbar', '--out', tmp('cg')], { timeout: 580000 });
  ok(r.code === 1 && /state key busyy is not in the capture \(captured: /.test(r.out), 'FIRES: a state key the capture lacks fails by name, listing what was captured', r.out.slice(-600));
  ok(/missing icon: zzz-nope \(block topbar\)/.test(r.out) && /LAB\.icons\(\{ "zzz-nope"/.test(r.out) && /icons\.mjs/.test(r.out), 'FIRES: a missing icon fails by name with how to add it and the tool that lists the names', r.out.slice(-800));

  /* a block that follows the documented defaults (no fields, parts or options; one variant; no rec) is not blamed for it */
  const { lab: mini } = demoCopy('cg-mini');
  ok(tool('scaffold.mjs', [mini, '--new-block', 'mini', 'Mini']).code === 0, '(setup) a block "mini" is added');
  write(path.join(mini, 'mini.js'), 'LAB.block({ id: "mini", title: "Mini", what: "The smallest block.", icon: "list",\n  states: [{ key: "typical", label: "Typical" }],\n  extract: function (doc) { return { t: LAB.t(doc.body.firstElementChild).slice(0, 40) || "x" }; },\n  variants: [{ id: "only", name: "Only", summary: "one layout", render: function (d) { return LAB.h("p", d.t); } }]\n});\n');
  ok(tool('scaffold.mjs', [mini, '--update']).code === 0, '(setup) pages regenerated');
  r = tool('check.mjs', [mini, '--block', 'mini', '--out', tmp('cg-mini')], { timeout: 580000 });
  ok(r.code === 0 && /check: PASS/.test(r.out), 'SILENT: a minimal block (one variant, no fields, parts, options or rec) passes the full check', r.out.slice(-600));
  const recd = JSON.parse(read(path.join(r.out.match(/check: output in (.*)/)[1], 'record.json')));
  ok(recd.rows.some((x) => /skipped: the block declares no fields/.test(x.detail)), '...and the assertions that do not apply are recorded as "skipped: <why>"', JSON.stringify(recd.rows.filter((x) => /skipped/.test(x.detail)).map((x) => x.name)));

  /* a capture older than capture.config.json is a note, not a failure */
  const { lab: old } = demoCopy('cg-old');
  const oc = JSON.parse(read(path.join(old, 'capture.config.json'))); oc.viewport = { width: 1100, height: 800 };
  write(path.join(old, 'capture.config.json'), JSON.stringify(oc, null, 1));
  r = quick(old, 'card');
  ok(r.code === 0 && /note: capture is older than capture\.config\.json/.test(r.out), 'a capture older than capture.config.json prints a note (check still passes)', r.out.slice(-300));

  /* the starred variant lays itself out (no ctx.arrange) while another variant has Order chips: the Order test still runs */
  const { lab: laid } = demoCopy('cg-laid');
  const tj = read(path.join(laid, 'topbar.js'));
  const moved = tj.replace('id: "compact", name: "Compact", rec: true,', 'id: "compact", name: "Compact",').replace('id: "stack", name: "Stack",', 'id: "stack", name: "Stack", rec: true,');
  ok(moved !== tj && tool('scaffold.mjs', [laid, '--update']).code === 0, '(setup) the star moves to the variant that does not call ctx.arrange');
  write(path.join(laid, 'topbar.js'), moved);
  r = tool('check.mjs', [laid, '--block', 'topbar', '--out', tmp('cg-laid')], { timeout: 580000 });
  ok(r.code === 0 && /check: PASS/.test(r.out), 'SILENT: a starred variant with no Order chips does not fail the Order card test', r.out.slice(-500));

  const { lab: shared } = demoCopy('cg-storage');
  write(path.join(shared, 'lab.config.js'), read(path.join(shared, 'lab.config.js')).replace('storage: "tidy-lab"', 'storage: "my-app-lab"'));
  r = quick(shared, 'card');
  ok(r.code === 0 && /note: storage "my-app-lab" is a key the skill ships/.test(r.out), 'a storage key the skill ships (my-app-lab, gabe-lab) prints a note: labs opened from disk share one localStorage', r.out.slice(-300));

  const { lab: quirky } = demoCopy('cg-quirks');
  const qs = path.join(quirky, 'capture', 'snapshot.js');
  write(qs, read(qs).replace(' "viewport": {', ' "mode": "BackCompat",\n "viewport": {'));
  r = quick(quirky, 'card');
  ok(r.code === 0 && /note: the app renders in quirks mode \(its page has no <!doctype html>\)/.test(r.out), 'FIRES: a capture of a quirks-mode app prints a note (check still passes): Today and the variants draw in standards mode', r.out.slice(-400));

  /* the declared light: a kit that no longer lights a declared option, or no longer outlines its box, fails check by name */
  const { lab: dark } = demoCopy('cg-dark');
  const dk = path.join(dark, 'kit', 'lab-rail.js');
  write(dk, read(dk).replace('if (hit.length) lit(', 'if (false) lit('));
  r = tool('check.mjs', [dark, '--block', 'list', '--out', tmp('cg-dark')], { timeout: 580000 });
  ok(r.code === 1 && /declared light/.test(r.out) && /rows does not light separators/.test(r.out), 'FIRES: a box an option declares that lights nothing fails check, naming box and option', r.out.slice(-500));
  const { lab: blind } = demoCopy('cg-blind');
  const bk = path.join(blind, 'kit', 'lab-rail.js');
  write(bk, read(bk).replace('hlApply(R.targetsOf(e.target));', 'hlApply([]);'));
  r = tool('check.mjs', [blind, '--block', 'list', '--out', tmp('cg-blind')], { timeout: 580000 });
  ok(r.code === 1 && /option separators does not outline rows/.test(r.out), 'FIRES: an option that does not outline its box fails check, naming both', r.out.slice(-500));
  const { lab: gone } = demoCopy('cg-gone');
  const gl = path.join(gone, 'list.js');
  write(gl, read(gl).replace('"data-bl-f": "rows"', '"data-x": "rows"'));
  r = tool('check.mjs', [gone, '--block', 'list', '--out', tmp('cg-gone')], { timeout: 580000 });
  ok(r.code === 1 && /no box an option names is drawn with its option shown/.test(r.out), 'FIRES: a block whose declared boxes are never drawn fails the declared light (nothing reached proves nothing)', r.out.slice(-500));

  /* the tabbed rail: a kit whose tabs are mis-wired, whose arrows wrap, whose hover opens a tab or whose top bar lost its picker fails check by name */
  const railFault = (name, file, from, to, want, why) => {
    const { lab: l } = demoCopy('cg-' + name);
    const f = path.join(l, 'kit', file), src = read(f);
    if (!src.includes(from)) throw new Error('fault ' + name + ': the text to break is gone from ' + file + ' - update the case');
    write(f, src.split(from).join(to));
    const o = tool('check.mjs', [l, '--block', 'topbar', '--out', tmp('cg-' + name)], { timeout: 580000 });
    ok(o.code === 1 && want.test(o.out), 'FIRES: ' + why, o.out.split('\n').filter((x) => /^FAIL/.test(x)).map((x) => x.slice(0, 160)).join(' | ') || o.out.slice(-300));
  };
  railFault('tabaria', 'lab-rail-cards.js', '"aria-controls": "bl-rpane-" + p.id', '"aria-controls": "bl-rpane-x"', /FAIL \[topbar\] rail tabs: roles, ids and aria wired tab to pane.*aria-controls/, 'a tab that does not name its pane (aria-controls) fails the rail tabs check');
  railFault('tabwrap', 'lab-rail.js', 'if (ts[to]) { railTab(', 'to = (to + ts.length) % ts.length; if (ts[to]) { railTab(', /FAIL \[topbar\] rail tabs: arrows move and focus without wrapping.*Left on the first tab/, 'arrows that wrap around fail the rail tabs keys check');
  railFault('tabhover', 'lab-rail.js', 'if (n && tb) tb.setAttribute("data-deps", String(n));', 'if (n && tb) { tb.setAttribute("data-deps", String(n)); if (id !== "shape") railTab(id); }', /FAIL \[topbar\] hover deps.*the hover opened tab/, 'a stage hover that opens a tab fails hover deps, naming the tab');
  railFault('tabbadge', 'lab-rail.js', 'if (n && tb) tb.setAttribute("data-deps", String(n));', '', /FAIL \[topbar\] hover deps.*tab says null/, 'tabs that carry no count while their pane holds lit controls fail hover deps');
  railFault('nopicker', 'lab-stage.js', 'onBlock ? R.modePick(def, V) : null', 'null', /FAIL \[topbar\] layout picker: one visible set of 2 modes, in the top bar/, 'a top bar with no layout picker fails the picker check');

  /* go to it, Go back, Undo and Copy: a kit that jumps nowhere, keeps no Undo, ignores Ctrl+Z, drops Copy's icon or leaves a pill behind fails check by name */
  const goFault = (name, file, from, to, want, why) => {
    const { lab: l } = demoCopy('cg-' + name);
    const f = path.join(l, 'kit', file), src = read(f);
    if (!src.includes(from)) throw new Error('fault ' + name + ': the text to break is gone from ' + file + ' - update the case');
    write(f, src.split(from).join(to));
    const o = tool('check.mjs', [l, '--block', 'card', '--out', tmp('cg-' + name)], { timeout: 580000 });
    ok(o.code === 1 && want.test(o.out), 'FIRES: ' + why, o.out.split('\n').filter((x) => /^FAIL/.test(x)).map((x) => x.slice(0, 200)).join(' | ') || o.out.slice(-300));
  };
  goFault('gonoring', 'lab-go.js', 'els.forEach(function (x) { x.classList.add("bl-jump"); });', '', /FAIL \[card\] go to it \(Focus\)/, 'a kit whose go-to rings nothing on the stage fails the go-to guard');
  goFault('gonoback', 'lab-go.js', 'o.variant = x[1];', '', /FAIL \[card\] go to it \(Focus\).*Go back/, 'a kit whose Go back leaves the variant it switched fails the go-to guard');
  goFault('gostay', 'lab-go.js', 'if (V.view !== "focus") backClear();', '', /FAIL \[card\] go to it: leaving Focus clears the Go back pill/, 'a kit whose Go back pill outlives Focus fails check');
  goFault('gonopush', 'lab-go.js', 'UNDO.push(LAST); if', 'if', /FAIL \[card\] Undo: disabled on a fresh load, enabled after a pick/, 'a kit whose Undo records nothing fails the Undo guard');
  goFault('goctrlz', 'lab-stage.js', 'if (_.go && (e.ctrlKey || e.metaKey)', 'if (false && (e.ctrlKey || e.metaKey)', /FAIL \[card\] Undo: Ctrl\+Z outside a text box/, 'a kit whose Ctrl+Z does nothing fails the Undo guard');
  goFault('gocopy', 'lab-stage.js', 'if (!btn.textContent.trim()) { btn.classList.add("bl-done");', 'if (false) { btn.classList.add("bl-done");', /FAIL \[card\] Copy is an icon in the head bar/, 'a kit whose Copy swaps its icon for a word fails the Copy guard');
  /* screens and the Look tab in sections (0.4.0): Shape with a screen's own variant, a Show that stays put, a named row left unlit */
  goFault('scrshape', 'lab-rail-cards.js', 'h("div.bl-vars.bl-vars-i", { "data-bl-rrow": "variant" }, _.layoutsOf(def).map(', 'h("div.bl-vars.bl-vars-i", { "data-bl-rrow": "variant" }, def.variants.map(', /FAIL \[card\] screens: each.*Shape lists \d+ \(want the \d+ layouts\)/, "a kit whose Shape lists a screen's own variant among the layouts fails the screens guard");
  goFault('shownoop', 'lab-stage.js', 'if (sh) return set("screen", sh.getAttribute("data-bl-show"));', 'if (sh) return;', /FAIL \[card\] Look sections: .*Show \w+: the stage is on/, 'a kit whose Show leaves the stage where it was fails the Look sections guard');
  goFault('gounlit', 'lab-rail.js', 'row.classList.remove("bl-rgo"); void row.offsetWidth; row.classList.add("bl-rgo");', '', /FAIL \[card\] Look sections: .*lit=false/, "a kit that does not light a named part's row fails the Look sections guard");

  const good = tool('check.mjs', [DEMO_LAB, '--quick', '--block', 'topbar', '--out', tmp('cg-ok')], { timeout: 300000 });
  ok(good.code === 0 && !/note:/.test(good.out), 'SILENT: the untouched demo passes with no note', good.out.slice(-300));
  finish();
}

if (!['capture', 'capture-fire', 'check-demo', 'check-single', 'check-fire', 'capture-guards', 'kit-capture', 'kit-light', 'rail-tabs', 'check-guards'].includes(which)) { console.log('  FAIL: unknown browser case ' + which); process.exit(1); }
