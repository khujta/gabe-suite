/* gabe-lab - check-lib.mjs: the small shared pieces of the check tool (recorder, page opening, error collection).
 * Used by check.mjs, check-block.mjs and check-pages.mjs. Node >= 18, no dependencies. */
import path from 'node:path';
import { pathToFileURL } from 'node:url';

export const fileUrl = (labDir, file, hash = '') => pathToFileURL(path.join(labDir, file)).href + hash;
export const clip = (s, n = 260) => { s = String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1) + '…' : s; };

/* the record: every assertion is { block, name, ok, detail } */
export function makeRecorder() {
  const rows = [];
  const rec = (block, name, ok, detail = '') => { rows.push({ block, name, ok: !!ok, detail: ok ? clip(detail, 160) : clip(detail, 400) }); return !!ok; };
  /* run an assertion body; a throw is a failure named after the assertion, never a crash of the tool */
  const guard = async (block, name, fn) => {
    try { const r = await fn(); if (r && typeof r === 'object' && 'ok' in r) rec(block, name, r.ok, r.detail); else if (r !== undefined) rec(block, name, r); }
    catch (e) { rec(block, name, false, 'threw: ' + (e && e.message ? e.message : e)); }
  };
  return { rows, rec, guard };
}

/* an open page with its error collector. take() returns (and clears) the errors seen so far:
 *   pageerror (an uncaught exception), console.error, and a request that failed for a file on disk.
 * A failed http(s) request (a web font in an offline run) is not the lab's error: it is ignored. */
export async function openPage(ctx, url, ready = '#bl-stage > *') {
  const page = await ctx.newPage();
  let errs = [];
  const local = (u) => !/^https?:/i.test(u || '');
  page.on('pageerror', (e) => errs.push('pageerror: ' + (e && e.message ? e.message : e)));
  page.on('console', (m) => {
    if (m.type() !== 'error') return;
    const loc = m.location && m.location();
    if (/Failed to load resource/i.test(m.text()) && loc && loc.url && !local(loc.url)) return;
    errs.push('console: ' + m.text());
  });
  page.on('requestfailed', (r) => { if (local(r.url())) errs.push('requestfailed: ' + r.url()); });
  const take = () => { const e = errs; errs = []; return e; };
  const go = async (u) => {
    await page.goto(u, { waitUntil: 'load' });
    try { await page.waitForSelector(ready, { timeout: 8000 }); } catch (e) { /* the caller's assertions name what is missing */ }
    await page.waitForTimeout(150);
  };
  await go(url);
  return { page, take, go };
}

/* WCAG contrast of two "rgb(a)" strings, evaluated in the page; this source is injected as text */
export const CONTRAST_FN = `(function(){
  function parse(c){var k=/^color\\(srgb ([^)]+)\\)/.exec(c);if(k){var q=k[1].split(/[ \\/]+/).filter(Boolean).map(parseFloat);return {r:q[0]*255,g:q[1]*255,b:q[2]*255,a:q.length>3?q[3]:1};}var m=/rgba?\\(([^)]+)\\)/.exec(c);if(!m)return null;var p=m[1].split(/[ ,\\/]+/).filter(Boolean).map(parseFloat);return {r:p[0],g:p[1],b:p[2],a:p.length>3?p[3]:1};}
  function lum(c){function f(x){x/=255;return x<=0.03928?x/12.92:Math.pow((x+0.055)/1.055,2.4);}return 0.2126*f(c.r)+0.7152*f(c.g)+0.0722*f(c.b);}
  function bgOf(el){var layers=[];for(var e=el;e;e=e.parentElement){var c=parse(getComputedStyle(e).backgroundColor);if(c&&c.a>0){layers.push(c);if(c.a>=1)break;}}
    var base={r:255,g:255,b:255,a:1};if(!layers.length||layers[layers.length-1].a<1){base=parse(getComputedStyle(document.documentElement).backgroundColor);if(!base||base.a===0)base={r:255,g:255,b:255,a:1};}
    var out=base;for(var i=layers.length-1;i>=0;i--){var l=layers[i];out={r:l.r*l.a+out.r*(1-l.a),g:l.g*l.a+out.g*(1-l.a),b:l.b*l.a+out.b*(1-l.a),a:1};}return out;}
  return function(el){var fg=parse(getComputedStyle(el).color),bg=bgOf(el);if(!fg)return null;var a=fg.a;fg={r:fg.r*a+bg.r*(1-a),g:fg.g*a+bg.g*(1-a),b:fg.b*a+bg.b*(1-a)};
    var l1=lum(fg),l2=lum(bg),hi=Math.max(l1,l2),lo=Math.min(l1,l2);return (hi+0.05)/(lo+0.05);};
})()`;
