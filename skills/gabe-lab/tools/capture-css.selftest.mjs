#!/usr/bin/env node
/* Unit cases for tools/capture-css.mjs. No browser. Exit 0 = all pass, 1 = a case failed.
 *   node tools/capture-css.selftest.mjs */
import { rewriteSelectorList, rewriteCss, collectUrls, rewriteUrls, remToPx, fontsCss } from './capture-css.mjs';

let pass = 0;
const fails = [];
function eq(name, got, want) {
  if (got === want) pass++;
  else fails.push(name + '\n   got:  ' + JSON.stringify(got) + '\n   want: ' + JSON.stringify(want));
}

const R = '.lab-app-root';
const B = '.lab-app-body';

/* ---- selectors: rewritten ---- */
eq(':root', rewriteSelectorList(':root'), R);
eq('html', rewriteSelectorList('html'), R);
eq('HTML (case)', rewriteSelectorList('HTML'), R);
eq('body', rewriteSelectorList('body'), B);
eq('html.x', rewriteSelectorList('html.dark'), R + '.dark');
eq('body.x', rewriteSelectorList('body.x'), B + '.x');
eq('html[attr]', rewriteSelectorList('html[data-theme="dark"]'), R + '[data-theme="dark"]');
eq(':root[data-x]', rewriteSelectorList(':root[data-density="tight"]'), R + '[data-density="tight"]');
eq('selector list', rewriteSelectorList('html, body'), R + ', ' + B);
eq('html body', rewriteSelectorList('html body'), R + ' ' + B);
eq('html.dark .card', rewriteSelectorList('html.dark .card'), R + '.dark .card');
eq('body > .app', rewriteSelectorList('body > .app'), B + ' > .app');
eq('body::after', rewriteSelectorList('body::after'), B + '::after');
eq(':root:not(.a)', rewriteSelectorList(':root:not(.a)'), R + ':not(.a)');
eq('html:not(.x) body', rewriteSelectorList('html:not(.x) body'), R + ':not(.x) ' + B);
eq('div:not(body)', rewriteSelectorList('div:not(body)'), 'div:not(' + B + ')');
eq('mixed list', rewriteSelectorList('html.dark .card, body.x a:hover'), R + '.dark .card, ' + B + '.x a:hover');
eq(':is(html, body) .x', rewriteSelectorList(':is(html, body) .x'), ':is(' + R + ', ' + B + ') .x');

/* ---- selectors: left alone ---- */
for (const s of ['tbody', 'tbody td', '.body', '#html', '.html', '.a-body', 'x-html', 'body-x', '[data-k=body]',
  "a[title='html body']", '[data-k="a,b"]', '*', 'div::before', '.card:hover', 'ul > li:nth-child(2n+1)', 'my-body', '\\.body']) {
  eq('unchanged ' + s, rewriteSelectorList(s), s);
}

/* ---- whole stylesheets ---- */
{
  const css = ':root{--a:1}\nhtml,body{margin:0}\n.body{x:y}\n@media (min-width:700px){body.x{color:red}tbody{a:b}}\n' +
    '@keyframes k{from{top:0}to{top:1px}}\n@layer base, ui;\n@layer ui{html{font-size:15px}}\n' +
    '/* html { c } */ .c::after{content:"}{ body"}\n@supports (display:grid){:root{--g:1}}';
  const r = rewriteCss(css);
  eq('css :root', r.css.includes(R + '{--a:1}'), true);
  eq('css html,body', r.css.includes(R + ',' + B + '{margin:0}'), true);
  eq('css .body untouched', r.css.includes('\n.body{x:y}'), true);
  eq('css media body.x', r.css.includes('@media (min-width:700px){' + B + '.x{color:red}tbody{a:b}}'), true);
  eq('css keyframes untouched', r.css.includes('@keyframes k{from{top:0}to{top:1px}}'), true);
  eq('css @layer statement', r.css.includes('@layer base, ui;'), true);
  eq('css @layer block', r.css.includes('@layer ui{' + R + '{font-size:15px}}'), true);
  eq('css string with braces', r.css.includes('.c::after{content:"}{ body"}'), true);
  eq('css comment kept', r.css.includes('/* html { c } */'), true);
  eq('css @supports', r.css.includes('@supports (display:grid){' + R + '{--g:1}}'), true);
}
{
  const css = '@font-face{font-family:"X";src:local("A"),url(f.woff2)}\n.a{color:red}\n@media (min-width:1px){@font-face{font-family:"Y";src:local("B")}}';
  const r = rewriteCss(css);
  eq('faces lifted', r.faces.length, 2);
  eq('face 0', r.faces[0], '@font-face{font-family:"X";src:local("A"),url(f.woff2)}');
  eq('css without faces', r.css.includes('@font-face'), false);
  eq('css keeps rules', r.css.includes('.a{color:red}'), true);
}

/* ---- url() ---- */
{
  const css = '.a{background:url(a.png)}.b{background:url("b.svg#x")}.c{background:url( \'c.gif\' )}.d{background:url(data:image/png;base64,AAA)}';
  eq('collectUrls', JSON.stringify(collectUrls(css)), JSON.stringify(['a.png', 'b.svg#x', 'c.gif', 'data:image/png;base64,AAA']));
  const out = rewriteUrls(css, { 'a.png': 'assets/a-1.png', 'c.gif': 'assets/c-2.gif' });
  eq('rewriteUrls a', out.includes('url("assets/a-1.png")'), true);
  eq('rewriteUrls c', out.includes('url("assets/c-2.gif")'), true);
  eq('rewriteUrls b untouched', out.includes('url("b.svg#x")'), true);
  eq('rewriteUrls data untouched', out.includes('url(data:image/png;base64,AAA)'), true);
}

/* ---- rem ---- */
eq('rem', remToPx('.a{width:2rem;margin:-.5rem 1.5rem;content:"2rem"}/* 3rem */', 15), '.a{width:30px;margin:-7.5px 22.5px;content:"2rem"}/* 3rem */');
eq('rem none', remToPx('.a{width:2rem}', 0), '.a{width:2rem}');

/* ---- fonts.css ---- */
{
  const f = fontsCss(['https://fonts.example/css?family=X'], ['@font-face{font-family:"X"}']);
  eq('fonts import first', f.split('\n')[1], '@import url("https://fonts.example/css?family=X");');
  eq('fonts face', f.includes('@font-face{font-family:"X"}'), true);
}

if (fails.length) {
  console.error('FAIL ' + fails.length + ' case(s), ' + pass + ' passed');
  for (const f of fails) console.error(' - ' + f);
  process.exit(1);
}
console.log('PASS ' + pass + ' cases (capture-css)');
