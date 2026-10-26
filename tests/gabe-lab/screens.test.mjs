/* gabe-lab battery - screens.test.mjs: a block's screens, the Look tab in sections, what the rail leaves out, a part's own
 * options and ctx.take (kit 0.4.0) under node, no browser.
 *   - the model: the layouts Shape picks among vs a screen's own variant, the variant the stage draws, the variant a line
 *     reads a part in, the screen a part is drawn on, the parts the screen on show lists
 *   - the lines: a screen is no line token; a line keeps its layout on every screen and names the looks of every screen's
 *     parts; the hash carries sc=; an old hash or line that named a screen's variant opens that screen
 *   - the rail and the Use case panel (kit 0.6.0): the Screen row in the panel, Shape lists layouts only, the Look tab in
 *     sections (Show, a part named under another), a part's options under its looks, an option another screen draws listed
 *     dimmed with its Go to (what def.unlisted or only leave out of this screen), Look and Fields
 *   - ctx.take / ctx.more(word, taken): a variant places a head's folds itself; ctx.screen and ctx.layout
 *   - LAB.block names a bad screens / lookGroups / option.part / part.screen / unlisted
 *   - kit/lab-rail.css styles the Screen row, the sections, a part's options and the go-to flash
 * Each rule runs on the real kit (it must be SILENT) and on a temp copy with the fault planted (it must FIRE). */
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { ok, finish, SK, tmp, copyDir, read, write } from './lib.mjs';

const KIT = path.join(SK, 'kit');
const DRIVER = path.join(tmp('screens-driver'), 'driver.mjs');
write(DRIVER, `import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
globalThis.window = globalThis;
const K = process.argv[2];
for (const f of ['lab-icons.js', 'lab-glyphs.js', 'lab-core.js', 'lab-core-lines.js', 'lab-capture.js', 'lab-rail-cards.js', 'lab-rail.js', 'lab-side.js']) await import(pathToFileURL(join(K, f)).href);
const _ = LAB._, R = _.rail, h = LAB.h;
/* the block's own options as the rail lists them (every tab's band): each row, an away one with its Go to */
const optsOf = (def, v) => R.blockOpts(def, v, false).map((o) => R.optRow(def, v, o, R.awayOf(def, v, o)));
const html = (n) => n == null || n === false ? '' : Array.isArray(n) ? n.map(html).join('') : n.__html != null ? n.__html : String(n);
LAB.env({ storage: null, hash: null });
LAB.config({ storage: 'sc', densities: ['Lean', 'Standard', 'Rich'] });
/* a block on two screens: a list (main) that draws the layout picked, and a reply box (reply) that draws its own variant */
function mk(extra) {
  const draw = (pid, fid) => (d, ctx) => ctx.f(fid, h('p', { class: pid + '-' + ctx.c(pid) }, d.title));
  const def = {
    id: 'sb', title: 'Screens', what: 'a block on two screens', icon: 'list', width: 300,
    states: [{ key: 'typical', label: 'Typical' }],
    extract: () => ({ title: 'T' }),
    fields: [
      { id: 'title', label: 'Title', group: 'Core', prio: 1 },
      { id: 'body', label: 'Body', group: 'Core', prio: 2 },
      { id: 'draft', label: 'Draft', group: 'Core', prio: 2 },
      { id: 'meta', label: 'Meta', group: 'Extra', prio: 3 }
    ],
    parts: [
      { id: 'head', name: 'Heading', field: 'title', draw: draw('head', 'title'), styles: [{ id: 'plain', name: 'Plain', rec: true }, { id: 'chip', name: 'Chip' }] },
      { id: 'send', name: 'Send', field: 'draft', only: ['box'], draw: draw('send', 'draft'), styles: [{ id: 'button', name: 'Button', rec: true }, { id: 'icon', name: 'Icon' }] },
      { id: 'pane', name: 'Pane', field: 'body', only: ['wide'], draw: draw('pane', 'body'), styles: [{ id: 'flat', name: 'Flat', rec: true }, { id: 'boxed', name: 'Boxed' }] }
    ],
    variants: [
      { id: 'card', name: 'Card', rec: true, render: (d, ctx) => h('div', ctx.part('head'), ctx.f('meta', h('i', 'm')), ctx.more()) },
      { id: 'wide', name: 'Wide', render: (d, ctx) => h('div', ctx.part('head'), ctx.part('pane'), ctx.more()) },
      { id: 'box', name: 'Box', parts: { head: 'chip' }, render: (d, ctx) => {
        const head = [ctx.f('title', h('b', d.title)), ctx.f('meta', h('i', 'm'))], taken = ctx.take();
        return h('div', h('header', head, ctx.more('about', taken)), ctx.part('send'), ctx.f('body', h('p', 'b')), ctx.more('details'));
      } }
    ],
    screens: [
      { id: 'main', name: 'Main', icon: 'list', step: true, what: 'The list.', how: 'Open the app.' },
      { id: 'reply', name: 'Reply', step: true, variant: 'box', how: 'Click Reply on a row.' }
    ],
    options: [
      { id: 'tone', name: 'Tone', def: 'calm', values: [['calm', 'Calm'], ['loud', 'Loud']] },
      { id: 'word', name: 'Send says', part: 'send', def: 'send', values: [['send', 'Send'], ['post', 'Post']] },
      { id: 'wideonly', name: 'Wide only', only: ['wide'], def: 'a', values: [['a', 'A'], ['b', 'B']] },
      { id: 'hush', name: 'Hush', def: 'no', values: [['no', 'No'], ['yes', 'Yes']] }
    ],
    unlisted: (kind, id, layout, screen) => screen === 'reply' && ((kind === 'field' && id === 'meta') || (kind === 'option' && id === 'hush')),
    lookGroups: [
      { id: 'top', name: 'Top', icon: 'list', screen: 'main', parts: ['head', 'pane'], kids: [{ id: 'deep', name: 'Deep', parts: ['head'] }] },
      { id: 'rbox', name: 'Reply box', icon: 'pencil', screen: 'reply', parts: ['head', 'send'] }
    ]
  };
  Object.keys(extra || {}).forEach((k) => { if (extra[k] === undefined) delete def[k]; else def[k] = extra[k]; });
  return def;
}
const errsOf = (extra) => {
  const msgs = [], old = console.error;
  console.error = (m) => msgs.push(String(m));
  try { LAB.unregister('sb'); LAB.block(mk(extra)); } finally { console.error = old; }
  LAB.unregister('sb');
  return msgs;
};
const out = { errs: {} };
out.errs.good = errsOf();
out.errs.screenVariant = errsOf({ screens: [{ id: 'main', name: 'Main' }, { id: 'reply', name: 'Reply', variant: 'nope' }] });
out.errs.allScreens = errsOf({ screens: [{ id: 'a', variant: 'card' }, { id: 'b', variant: 'wide' }, { id: 'c', variant: 'box' }], lookGroups: undefined });
out.errs.optionPart = errsOf({ options: [{ id: 'word', name: 'Send says', part: 'ghost', def: 'send', values: [['send', 'Send']] }] });
out.errs.groupPart = errsOf({ lookGroups: [{ id: 'top', parts: ['head', 'pane', 'send', 'ghost'] }] });
out.errs.inNoGroup = errsOf({ lookGroups: [{ id: 'top', parts: ['head', 'pane'] }] });
out.errs.groupTwice = errsOf({ lookGroups: [{ id: 'top', parts: ['head', 'pane'] }, { id: 'top', parts: ['send'] }] });
out.errs.groupScreen = errsOf({ lookGroups: [{ id: 'top', screen: 'ghost', parts: ['head', 'pane', 'send'] }] });
out.errs.unlistedKind = errsOf({ unlisted: 'meta' });
const badPart = mk();
badPart.parts[0].screen = 'ghost';
out.errs.partScreen = (function () { const msgs = [], old = console.error; console.error = (m) => msgs.push(String(m)); try { LAB.block(badPart); } finally { console.error = old; } LAB.unregister('sb'); return msgs; })();

const def = LAB.block(mk());
const at = (screen, variant, more) => { const v = LAB.baseDefaults(def); v.screen = screen; v.variant = variant; Object.assign(v, more || {}); LAB.stash(v); return v; };
const part = (id) => def.parts.filter((p) => p.id === id)[0];
const vr = (id) => def.variants.filter((x) => x.id === id)[0];
/* the model */
out.model = {
  layouts: _.layoutsOf(def).map((x) => x.id).join(),
  shownMain: _.shown(def, at('main', 'wide')).id,
  shownReply: _.shown(def, at('reply', 'wide')).id,
  layoutOfBox: _.layoutOf(def, { variant: 'box' }).id,
  firstScreen: LAB.baseDefaults(def).screen,
  drawerSend: (_.drawer(def, vr('card'), ['box']) || {}).id || null,
  drawerNone: _.drawer(def, vr('card'), ['zzz']),
  screenAtBox: (_.screenAt(def, 'box') || {}).id || null,
  sendOn: _.screenFor(def, part('send'), at('main', 'card')).id,
  paneOn: _.screenFor(def, part('pane'), at('reply', 'card')).id,
  listedMain: def.parts.filter((p) => _.partListed(def, at('main', 'card'), p)).map((p) => p.id).join(),
  listedReply: def.parts.filter((p) => _.partListed(def, at('reply', 'card'), p)).map((p) => p.id).join()
};
/* the lines and the hash */
const vR = at('reply', 'wide', { parts: { send: 'icon', pane: 'boxed' } });
const mode = LAB.config().modeIds[0];
const lineR = LAB.line('sb', vR, mode), back = LAB.parseLine(lineR);
const vC = at('main', 'card');
out.lines = {
  reply: lineR,
  card: LAB.line('sb', vC, mode),
  backVariant: back && back.v.variant, backSend: back && back.v.parts.send, backScreen: back && back.v.screen,
  roundTrip: back ? LAB.line('sb', LAB.modeView(back.v, mode), mode) === lineR : false,
  parsed: !!LAB.parseBlock(lineR, 'sb'),
  hashReply: LAB.hashOf(vR), hashMain: LAB.hashOf(vC)
};
const hr = LAB.readHash('sb', LAB.baseDefaults(def), out.lines.hashReply);
out.lines.readScreen = hr.screen; out.lines.readVariant = hr.variant;
const old = LAB.readHash('sb', LAB.baseDefaults(def), '#v=box');
out.lines.oldScreen = old.screen; out.lines.oldVariant = old.variant;
const oldLine = LAB.parseLine('block:sb mode=' + mode + ' variant=box density=2 icons=line skin=today');
out.lines.oldLineScreen = oldLine && oldLine.v.screen; out.lines.oldLineVariant = oldLine && oldLine.v.variant;
/* ctx.take / ctx.more(word, taken), ctx.screen / ctx.layout */
const drawn = (screen, variant, d) => {
  const v = at(screen, variant, { density: d }), vv = _.shown(def, v), ctx = _.makeCtx(def, vv, d, v, null, { title: 'T' });
  const body = html(vv.render({ title: 'T' }, ctx));
  return { html: body + html(ctx.more()), screen: ctx.screen, layout: ctx.layout };
};
out.ctx = { box2: drawn('reply', 'wide', 2), box1: drawn('reply', 'wide', 1), card: drawn('main', 'card', 2) };
/* the rail */
out.rail = {
  screenRowMain: html(R.screenRow(def, at('main', 'card'))),
  screenRowReply: html(R.screenRow(def, at('reply', 'card'))),
  headWith: html(R.sidePanel(def, at('main', 'card'))),
  optsMainCard: html(optsOf(def, at('main', 'card'))),
  optsMainWide: html(optsOf(def, at('main', 'wide'))),
  optsReply: html(optsOf(def, at('reply', 'wide'))),
  partOpts: html(R.partOpts(def, at('reply', 'card'), part('send'), vr('box'))),
  groupsMain: html(R.lookGroups(def, at('main', 'card'))),
  groupsReply: html(R.lookGroups(def, at('reply', 'card'))),
  shapeReply: html(R.shapeCard(def, at('reply', 'card'), vr('box')).body),
  shapeMain: html(R.shapeCard(def, at('main', 'wide'), vr('wide')).body),
  fieldsReply: html(R.fieldsCard(def, at('reply', 'card'), vr('box')).body),
  fieldsMain: html(R.fieldsCard(def, at('main', 'card'), vr('card')).body)
};
LAB.unregister('sb');
const flat = LAB.block(mk({ lookGroups: undefined }));
const lookAt = (screen) => { const v = LAB.baseDefaults(flat); v.screen = screen; v.variant = 'card'; LAB.stash(v); return html(R.lookCard(flat, v, _.shown(flat, v)).body); };
out.rail.lookMain = lookAt('main'); out.rail.lookReply = lookAt('reply');
LAB.unregister('sb');
const plain = LAB.block(mk({ screens: undefined, lookGroups: undefined, unlisted: undefined }));
const vp = LAB.baseDefaults(plain); vp.variant = 'box'; LAB.stash(vp);
out.plain = { head: html(R.sidePanel(plain, vp)), shown: _.shown(plain, vp).id, layouts: _.layoutsOf(plain).map((x) => x.id).join(), screen: vp.screen === undefined ? 'none' : String(vp.screen), hash: LAB.hashOf(vp) };
process.stdout.write(JSON.stringify(out));
`);

/* run the driver over a kit folder -> its facts */
function facts(kitDir) {
  const r = spawnSync(process.execPath, [DRIVER, kitDir], { encoding: 'utf8', timeout: 60000 });
  if (r.status !== 0) return { crashed: (r.stderr || '').split('\n').find((l) => /Error/.test(l)) || 'exit ' + r.status };
  return JSON.parse(r.stdout);
}
/* a copy of the kit with one piece of text changed (the text must still be there: a refactor must update the case) */
function mutant(name, file, from, to) {
  const dir = path.join(tmp('screens-' + name.replace(/[^a-z0-9]+/gi, '-').slice(0, 30)), 'kit');
  copyDir(KIT, dir);
  const f = path.join(dir, file), src = read(f);
  if (!src.includes(from)) throw new Error('mutant ' + name + ': the text to break is gone from ' + file + ' - update the case');
  write(f, src.split(from).join(to));
  return dir;
}
const GOOD = facts(KIT);
ok(!GOOD.crashed, 'the driver runs on the real kit', GOOD.crashed);
/* each rule: a function from facts to its problems; SILENT on the real kit, FIRES on each mutant named */
function rule(title, problems, fires) {
  const p = GOOD.crashed ? ['the kit did not load: ' + GOOD.crashed] : problems(GOOD);
  ok(p.length === 0, 'SILENT: ' + title, p.join(' | '));
  fires.forEach(([name, file, from, to]) => {
    const F = facts(mutant(name, file, from, to)), pr = F.crashed ? ['crashed: ' + F.crashed] : problems(F);
    ok(pr.length > 0, 'FIRES: ' + name, 'nothing reported');
  });
}

console.log('the model: layouts, the variant shown, the variant a part is read in');
rule('Shape picks among the layouts; the screen on show draws its own variant or the layout; a part is read in the variant that draws it', (F) => {
  const m = F.model, bad = [];
  if (m.layouts !== 'card,wide') bad.push('layouts ' + m.layouts + ' (a screen\'s own variant is no layout)');
  if (m.shownMain !== 'wide' || m.shownReply !== 'box') bad.push('shown ' + m.shownMain + '/' + m.shownReply + ' (want wide/box)');
  if (m.layoutOfBox !== 'card') bad.push('a line naming the screen variant keeps layout ' + m.layoutOfBox + ' (want the recommended card)');
  if (m.firstScreen !== 'main') bad.push('the stage opens on ' + m.firstScreen + ' (want the first screen)');
  if (m.drawerSend !== 'box' || m.drawerNone !== null) bad.push('drawer ' + m.drawerSend + '/' + m.drawerNone);
  if (m.screenAtBox !== 'reply') bad.push('screenAt box = ' + m.screenAtBox);
  if (m.sendOn !== 'reply' || m.paneOn !== 'main') bad.push('screenFor send/pane = ' + m.sendOn + '/' + m.paneOn);
  if (m.listedMain !== 'head,pane' || m.listedReply !== 'head,send') bad.push('listed main ' + m.listedMain + ', reply ' + m.listedReply);
  return bad;
}, [
  ['layouts that keep the screen\'s own variant', 'lab-core-lines.js', 'return def.variants.filter(function (x) { return sv.indexOf(x.id) < 0; });', 'return def.variants.slice();'],
  ['a stage that ignores the screen\'s own variant', 'lab-core-lines.js', 'return (s && s.variant && find(def.variants, s.variant)) || layoutOf(def, v);', 'return layoutOf(def, v);'],
  ['a part listed on a screen that never draws it', 'lab-core-lines.js', 'if (!p.only || !def.screens) return true;', 'return true;'],
  ['a part read only in the layout (never in a screen\'s own variant)', 'lab-core-lines.js', 'return [layout].concat(screenVars(def).map(function (id) { return find(def.variants, id); }))', 'return [layout]']
]);

console.log('the lines and the hash');
rule('a screen is no line token; the layout and every screen\'s looks round-trip; sc= in the hash; an old v=<screen variant> opens that screen', (F) => {
  const l = F.lines, bad = [];
  if (!/ variant=wide /.test(l.reply) || / variant=box /.test(l.reply)) bad.push('the reply line names ' + (/variant=(\S+)/.exec(l.reply) || [])[1] + ' (want the layout, wide)');
  if (/\b(screen|sc)=/.test(l.reply)) bad.push('the line names the screen');
  if (!/ send\.style=icon/.test(l.reply) || !/ pane\.style=boxed/.test(l.reply) || !/ head\.style=/.test(l.reply)) bad.push('the line leaves out a screen\'s look: ' + l.reply);
  if (/ pane\.style=/.test(l.card)) bad.push('the card line names pane, which no variant of its draws');
  if (!/ send\.style=button/.test(l.card)) bad.push('the card line leaves out the reply box\'s send look');
  if (l.backVariant !== 'wide' || l.backSend !== 'icon' || !l.roundTrip || !l.parsed) bad.push('round trip: ' + [l.backVariant, l.backSend, l.roundTrip, l.parsed].join('/'));
  if (!/&sc=reply(&|$)/.test(l.hashReply)) bad.push('the hash leaves out sc=: ' + l.hashReply);
  if (l.readScreen !== 'reply' || l.readVariant !== 'wide') bad.push('readHash -> ' + l.readScreen + '/' + l.readVariant);
  if (l.oldScreen !== 'reply' || l.oldVariant !== 'card') bad.push('#v=box -> screen ' + l.oldScreen + ', variant ' + l.oldVariant);
  if (l.oldLineVariant !== 'card') bad.push('a line naming variant=box keeps variant ' + l.oldLineVariant);
  return bad;
}, [
  ['a hash without the screen', 'lab-core-lines.js', '(v.screen ? "&sc=" + v.screen : "")', '""'],
  ['a hash that never reads sc=', 'lab-core-lines.js', 'if (p.sc && def.screens && find(def.screens, p.sc)) v.screen = p.sc;', ''],
  ['an old v=<screen variant> taken as the layout', 'lab-core-lines.js', 'if (screenAt(def, p.v)) v.screen = screenAt(def, p.v).id; else v.variant = p.v;', 'v.variant = p.v;'],
  ['a line that reads parts only in the layout', 'lab-core-lines.js', 'by = function (only) { return drawer(def, variant, only); };', 'by = function (only) { return !only || only.indexOf(variant.id) >= 0 ? variant : null; };']
]);

console.log('ctx.take, ctx.more(word, taken), ctx.screen, ctx.layout');
rule('a head\'s folds are taken and drawn in the head; the rest fold at the foot; ctx.screen and ctx.layout name the screen and the layout', (F) => {
  const c = F.ctx, bad = [];
  const n = (s) => (s.match(/<details/g) || []).length;
  if (!/<header>[^]*<details[^]*about[^]*<\/details>[^]*<\/header>/.test(c.box2.html) || n(c.box2.html) !== 1) bad.push('density 2: the head\'s fold (meta) is not drawn in the head, once: ' + c.box2.html);
  if (/<header>[^]*<details[^]*<\/header>/.test(c.box1.html) || !/<\/header>[^]*<details[^]*details/.test(c.box1.html)) bad.push('density 1: the body\'s fold is not at the foot: ' + c.box1.html);
  if (c.box2.screen !== 'reply' || c.card.screen !== 'main') bad.push('ctx.screen ' + c.box2.screen + '/' + c.card.screen);
  if (c.box2.layout !== 'wide' || c.card.layout !== 'card') bad.push('ctx.layout ' + c.box2.layout + '/' + c.card.layout + ' (a screen\'s own variant names the layout picked)');
  return bad;
}, [
  ['ctx.take that hands over nothing', 'lab-core.js', 'take: function () { return folds.splice(0); },', 'take: function () { return []; },'],
  ['ctx.more that ignores what it is handed', 'lab-core.js', 'var items = taken ? taken.slice() : folds.splice(0);', 'var items = folds.splice(0);'],
  ['ctx.layout that names the screen\'s own variant', 'lab-core.js', 'return def.screens && _.screenAt && _.screenAt(def, variant.id) ? _.layoutOf(def, V).id : variant.id;', 'return variant.id;']
]);

console.log('the rail: the Screen row, Shape, options');
rule('the Screen row in the Use case panel presses the screen on show and says how to get there; Shape lists layouts and notes a screen\'s own; an option another screen draws stays listed, away, with its Go to', (F) => {
  const r = F.rail, bad = [];
  const btns = [...r.screenRowMain.matchAll(/<button[^>]*data-bl-set="screen"[^>]*>/g)].map((m) => m[0]);
  if (btns.length !== 2 || !/data-v="main"[^>]*|aria-pressed="true"[^>]*data-v="main"/.test(btns[0]) || !/aria-pressed="true"/.test(btns[0]) || !/aria-pressed="false"/.test(btns[1])) bad.push('screen buttons: ' + btns.join(' '));
  if (!/data-bl-rrow="screen"/.test(r.screenRowMain) || !/bl-screen-sep[^>]*>›</.test(r.screenRowMain)) bad.push('no screen row / step chevron');
  if (!/bl-screen-how[^>]*>Open the app\.</.test(r.screenRowMain) || !/bl-screen-how[^>]*>Click Reply on a row\.</.test(r.screenRowReply)) bad.push('the how line does not follow the screen on show');
  if (!/data-bl-rrow="screen"/.test(r.headWith)) bad.push('the Use case panel has no Screen row');
  if (/data-bl-rrow="screen"/.test(F.plain.head)) bad.push('a block without screens draws a Screen row');
  const vars = (s) => [...s.matchAll(/data-bl-set="variant" data-v="([a-z]+)"/g)].map((m) => m[1]).join();
  if (vars(r.shapeReply) !== 'card,wide') bad.push('Shape on the reply screen lists ' + vars(r.shapeReply));
  if (!/data-bl-rrow="screen-note"/.test(r.shapeReply) || /screen-note/.test(r.shapeMain)) bad.push('the Shape note is missing on a screen\'s own variant, or drawn on a layout');
  const opts = (s) => [...s.matchAll(/data-bl-rrow="opt:([a-z]+)"/g)].map((m) => m[1]).join();
  if (opts(r.optsMainCard) !== 'tone,hush') bad.push('options on main/card: ' + opts(r.optsMainCard));
  if (opts(r.optsMainWide) !== 'tone,wideonly,hush') bad.push('options on main/wide: ' + opts(r.optsMainWide));
  if (opts(r.optsReply) !== 'tone,wideonly,hush') bad.push('options on reply: ' + opts(r.optsReply) + ' (hush, unlisted there, and wideonly, not drawn there, are listed away)');
  const away = (s) => [...s.matchAll(/data-bl-rrow="opt:([a-z]+)" data-bl-away="([a-z]+)"/g)].map((m) => m[1] + ':' + m[2]).join();
  if (away(r.optsReply) !== 'wideonly:main,hush:main') bad.push('away on reply: ' + (away(r.optsReply) || 'none') + ' (want wideonly:main,hush:main)');
  if (away(r.optsMainCard) || away(r.optsMainWide)) bad.push('an option the stage draws marked away on main');
  if ((r.optsReply.match(/data-bl-go="main" data-bl-go-opt="(wideonly|hush)"/g) || []).length !== 2) bad.push('an away row without its Go to main');
  if (!/data-bl-popts="send"[^]*data-bl-opt="word"/.test(r.partOpts)) bad.push('the send part has no row of its own option');
  return bad;
}, [
  ['a Screen row that presses nothing', 'lab-side.js', '"aria-pressed": s.id === scr.id ? "true" : "false"', '"aria-pressed": "false"'],
  ['no Screen row in the Use case panel', 'lab-side.js', 'def.screens ? R.screenRow(def, V) : null,', 'null,'],
  ['Shape listing every variant', 'lab-rail-cards.js', 'h("div.bl-vars.bl-vars-i", { "data-bl-rrow": "variant" }, _.layoutsOf(def).map(', 'h("div.bl-vars.bl-vars-i", { "data-bl-rrow": "variant" }, def.variants.map('],
  ['options that ignore def.unlisted', 'lab-rail-cards.js', 'if (def && _.unlisted(def, "option", o.id, V)) return false;', ''],
  ['a part\'s option drawn in the block\'s band too', 'lab-rail-cards.js', 'return !o.card && !o.on && !o.part && !o.noLine === !shown', 'return !o.card && !o.on && !o.noLine === !shown'],
  ['an option another screen draws dropped from the rail', 'lab-rail-cards.js', 'return def.screens.filter(function (s) {', 'return [].filter(function (s) {'],
  ['an away row with no Go to', 'lab-rail-cards.js', 'go = away ? R.goTo(o, away) : null;', 'go = null;']
]);

console.log('the rail: the Look tab in sections, Fields');
rule('every section is listed, the one on show marked, Show on the others; a part two sections draw has its looks in one and the other names it; Fields and Look follow the screen', (F) => {
  const r = F.rail, bad = [];
  const sec = (s, id) => { const m = new RegExp('<div class="bl-lg ([^"]*)" data-bl-lgroup="' + id + '">').exec(s); return m ? m[1] : null; };
  if (sec(r.groupsMain, 'top') !== 'bl-lg-top bl-lg-on' || sec(r.groupsMain, 'rbox') !== 'bl-lg-top' || sec(r.groupsMain, 'deep') !== 'bl-lg-sub bl-lg-on') bad.push('sections on main: ' + ['top', 'rbox', 'deep'].map((g) => g + '=' + sec(r.groupsMain, g)).join(', '));
  if (sec(r.groupsReply, 'rbox') !== 'bl-lg-top bl-lg-on' || sec(r.groupsReply, 'top') !== 'bl-lg-top') bad.push('sections on reply: top=' + sec(r.groupsReply, 'top') + ', rbox=' + sec(r.groupsReply, 'rbox'));
  if (!/data-bl-show="reply"/.test(r.groupsMain) || /data-bl-show="main"/.test(r.groupsMain) || !/data-bl-show="main"/.test(r.groupsReply)) bad.push('Show: not on the sections off show, or on the one on show');
  if (!/bl-lg-now/.test(r.groupsMain)) bad.push('the section on show is not marked');
  const rows = (s) => [...s.matchAll(/data-bl-prow="([a-z]+)"/g)].map((m) => m[1]).join();
  if (rows(r.groupsMain) !== 'head,pane,send') bad.push('part rows ' + rows(r.groupsMain) + ' (each part once, in its first section that draws it)');
  if ((r.groupsMain.match(/data-bl-goto="head"/g) || []).length !== 2) bad.push('head is not named, a click away, in the two other sections that draw it');
  const fl = (s) => [...s.matchAll(/<div class="bl-field" data-bl-row="([a-z]+)"/g)].map((m) => m[1]).filter((id) => id !== 'more').join();
  if (fl(r.fieldsReply) !== 'title,body,draft' || fl(r.fieldsMain) !== 'title,body,draft,meta') bad.push('Fields on reply ' + fl(r.fieldsReply) + ', on main ' + fl(r.fieldsMain));
  if (rows(r.lookMain) !== 'head,pane' || rows(r.lookReply) !== 'head,send') bad.push('Look (no sections) on main ' + rows(r.lookMain) + ', on reply ' + rows(r.lookReply));
  return bad;
}, [
  ['sections that never mark the one on show', 'lab-rail-cards.js', 'on = !!scr && (g.on || [g.screen || up]).indexOf(scr.id) >= 0', 'on = false'],
  ['a sub-section that does not take its parent\'s screen', 'lab-rail-cards.js', '(g.on || [g.screen || up])', '(g.on || [g.screen])'],
  ['a part drawn with its looks in every section', 'lab-rail-cards.js', 'if (at.g === g.id) rows.push(R.partRow(def, V, p, r.variant));', 'rows.push(R.partRow(def, V, p, r.variant));'],
  ['Fields that ignore def.unlisted', 'lab-rail-cards.js', '&& !_.unlisted(def, "field", f.id, V); };', '; };'],
  ['a Look tab listing every screen\'s parts', 'lab-rail-cards.js', 'parts.filter(function (p) { return _.partListed(def, V, p); }).map(', 'parts.map(']
]);

console.log('a block without screens draws as before');
{
  const p = GOOD.plain || {};
  ok(p.shown === 'box' && p.layouts === 'card,wide,box' && p.screen === 'none' && !/sc=/.test(p.hash || ''), 'SILENT: without def.screens every variant is a layout, the stage draws the one picked, and neither V nor the hash carry a screen', JSON.stringify(p));
}

console.log('LAB.block names a bad screens / lookGroups / option.part / part.screen / unlisted');
{
  const E = GOOD.errs || {}, said = (k, re) => (E[k] || []).some((m) => re.test(m));
  ok((E.good || []).length === 0, 'SILENT: the good block registers with no error', (E.good || []).join(' | '));
  const want = [
    ['screenVariant', /screen "reply" variant "nope" is not a variant/, 'a screen naming an unknown variant'],
    ['allScreens', /every variant is a screen's own/, 'screens that leave Shape no layout'],
    ['optionPart', /option "word" part "ghost" is not a part/, 'an option on an unknown part'],
    ['groupPart', /look group "top" parts names unknown part "ghost"/, 'a section naming an unknown part'],
    ['inNoGroup', /part "send" is in no look group/, 'a part in no section'],
    ['groupTwice', /look group id "top" is used twice/, 'a section id used twice'],
    ['groupScreen', /look group "top" names screen "ghost"/, 'a section on an unknown screen'],
    ['unlistedKind', /unlisted must be a function/, 'an unlisted that is no function'],
    ['partScreen', /part "head" screen "ghost"/, 'a part on an unknown screen']
  ];
  want.forEach(([k, re, name]) => ok(said(k, re), 'FIRES: ' + name + ' is named', (E[k] || []).join(' | ') || 'nothing said'));
  const M = facts(mutant('no-group-check', 'lab-core-lines.js', 'o.parts.forEach(function (p) { if (!inGroup[p.id]) bad(', 'o.parts.forEach(function (p) { if (false) bad('));
  ok(!(M.errs && (M.errs.inNoGroup || []).some((m) => /is in no look group/.test(m))), 'FIRES: a kit that drops the "part in no section" check lets the part fall out of the Look tab unnamed');
}

console.log('kit/lab-rail.css: the Screen row, the sections, a part\'s options, the go-to flash');
{
  const css = read(path.join(KIT, 'lab-rail.css'));
  const RULES = [
    ['.bl-screens', /\.bl-screens\s*\{[^}]*flex-wrap:\s*wrap/],
    ['.bl-screen-how', /\.bl-screen-how\s*\{[^}]*flex-basis:\s*100%/],
    ['.bl-lg-top > .bl-lg-h', /\.bl-lg-top\s*>\s*\.bl-lg-h\s*\{[^}]*text-transform:\s*uppercase/],
    ['.bl-lg-sub', /\.bl-lg-sub\s*\{[^}]*border-left:/],
    ['.bl-lg-show', /\.bl-lg-show\s*\{[^}]*cursor:\s*pointer/],
    ['.bl-lg-ref', /\.bl-lg-ref\s*\{[^}]*cursor:\s*pointer/],
    ['.bl-popts', /\.bl-popts\s*\{[^}]*flex-basis:\s*100%/],
    ['the go-to flash', /#bl-rail \.bl-part\.bl-rgo\s*\{[^}]*box-shadow/],
    ['its animation, motion allowed', /@media \(prefers-reduced-motion: no-preference\)\s*\{\s*#bl-rail \.bl-part\.bl-rgo\s*\{[^}]*animation:\s*bl-rgo/],
    ['@keyframes bl-rgo', /@keyframes bl-rgo\s*\{/]
  ];
  const missing = (t) => RULES.filter(([, re]) => !re.test(t)).map(([n]) => n);
  ok(missing(css).length === 0, 'SILENT: lab-rail.css styles every new piece (' + RULES.length + ' rules)', missing(css).join(', '));
  ok(!/#fff\b|--acc\b/.test(css.slice(css.indexOf('.bl-screens'))), 'the ported rules use the kit\'s tokens, not the origin\'s --acc or #fff');
  ok(missing(css.replace(/@keyframes bl-rgo[^]*?\}\s*\}/, '')).indexOf('@keyframes bl-rgo') >= 0, 'FIRES: a flash with no keyframes is caught');
  ok(missing(css.replace(/\n\.bl-lg-show \{[^}]*\}/, '')).indexOf('.bl-lg-show') >= 0, 'FIRES: an unstyled Show button is caught');
}

console.log('the stage wires Show and the named part');
{
  const stage = read(path.join(KIT, 'lab-stage.js')), rail = read(path.join(KIT, 'lab-rail.js'));
  ok(/#bl-rail \[data-bl-show\]/.test(stage) && /set\("screen",/.test(stage), 'a section\'s Show sets the screen (lab-stage.js)');
  ok(/#bl-rail \[data-bl-goto\]/.test(stage) && /R\.railGo\(/.test(stage), 'a part named under another section goes to its row (lab-stage.js)');
  ok(/R\.railGo = function/.test(rail) && /"bl-rgo"/.test(rail) && /scrollIntoView/.test(rail), 'R.railGo brings the row into view and lights it (lab-rail.js)');
}
finish();
