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
 *   check-guards   check.mjs FIRES on a stale page, an attr mismatch, a state key the capture lacks, an undeclared field, a
 *                  missing icon; SILENT on the untouched demo
 * Screenshots and records go under the system temp dir, never into a repo. */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { ok, eq, note, finish, tool, tmp, read, write, demoCopy, setModes, setOneChoice, tree, changed, DEMO_LAB, TOOLS } from './lib.mjs';
import { pathToFileURL } from 'node:url';
import { setList } from './lib.mjs';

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

  const good = tool('check.mjs', [DEMO_LAB, '--quick', '--block', 'topbar', '--out', tmp('cg-ok')], { timeout: 300000 });
  ok(good.code === 0 && !/note:/.test(good.out), 'SILENT: the untouched demo passes with no note', good.out.slice(-300));
  finish();
}

if (!['capture', 'capture-fire', 'check-demo', 'check-single', 'check-fire', 'capture-guards', 'kit-capture', 'check-guards'].includes(which)) { console.log('  FAIL: unknown browser case ' + which); process.exit(1); }
