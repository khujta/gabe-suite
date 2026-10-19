/* gabe-lab capture: pure CSS text helpers (no browser, no I/O). Unit-checked by capture-css.selftest.mjs.
 *
 *   rewriteSelectorList(sel)  :root / html / body -> the isolation wrapper classes
 *   rewriteCss(css)           rewrites every style rule's selectors, lifts @font-face out
 *   collectUrls / rewriteUrls url(...) references in CSS text
 *   remToPx(css, rootPx)      rem lengths -> px (a shadow tree measures rem against the lab's root)
 *   fontsCss(imports, faces)  the fonts.css document
 *
 * The wrapper the kit renders is  <div class="lab-app-root {html.cls}"><div class="lab-app-body {body.cls}">…
 *   :root / html  ->  .lab-app-root        html.dark   ->  .lab-app-root.dark
 *   body          ->  .lab-app-body        body.x      ->  .lab-app-body.x
 * (.lab-app-body only exists inside .lab-app-root, so this matches exactly what ".lab-app-root .lab-app-body.x"
 * would, without raising specificity.)
 */

export const ROOT_CLASS = 'lab-app-root';
export const BODY_CLASS = 'lab-app-body';

const IDENT_RE = /[A-Za-z0-9_\-\u0080-￿]/;
const IDENT_START_RE = /[A-Za-z_\-\u0080-￿]/;

/** Read an identifier starting at i (escapes included). Returns the end index. */
function readIdent(s, i) {
  let j = i;
  while (j < s.length) {
    const c = s[j];
    if (c === '\\') { j += 2; continue; }
    if (IDENT_RE.test(c)) { j++; continue; }
    break;
  }
  return j;
}

/** Copy a quoted string starting at i (s[i] is the quote). Returns the end index (after the closing quote). */
function skipString(s, i) {
  const q = s[i];
  let j = i + 1;
  while (j < s.length) {
    if (s[j] === '\\') { j += 2; continue; }
    if (s[j] === q) return j + 1;
    j++;
  }
  return s.length;
}

/** Rewrite one complex selector (no top-level commas). */
function rewriteComplex(s) {
  let out = '';
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (c === '"' || c === "'") { const j = skipString(s, i); out += s.slice(i, j); i = j; continue; }
    if (c === '/' && s[i + 1] === '*') { const j = s.indexOf('*/', i + 2); const e = j < 0 ? s.length : j + 2; out += s.slice(i, e); i = e; continue; }
    if (c === '[') {
      // attribute selector: copy to the matching ] (strings inside may hold anything)
      let j = i + 1;
      while (j < s.length && s[j] !== ']') { j = (s[j] === '"' || s[j] === "'") ? skipString(s, j) : j + (s[j] === '\\' ? 2 : 1); }
      out += s.slice(i, j + 1); i = j + 1; continue;
    }
    if (c === '.' || c === '#') { const j = readIdent(s, i + 1); out += s.slice(i, j); i = j; continue; }
    if (c === ':') {
      if (s[i + 1] === ':') { const j = readIdent(s, i + 2); out += s.slice(i, j); i = j; continue; }
      const j = readIdent(s, i + 1);
      const name = s.slice(i + 1, j).toLowerCase();
      out += name === 'root' ? '.' + ROOT_CLASS : s.slice(i, j);
      i = j; continue;
    }
    if (c === '\\' || IDENT_START_RE.test(c)) {
      const j = readIdent(s, i);
      const word = s.slice(i, j);
      const lower = word.toLowerCase();
      // a type selector only: not followed by | (namespace) and not part of a longer word (readIdent took it whole)
      if (lower === 'html' && s[j] !== '|') out += '.' + ROOT_CLASS;
      else if (lower === 'body' && s[j] !== '|') out += '.' + BODY_CLASS;
      else out += word;
      i = j; continue;
    }
    out += c; i++;
  }
  return out;
}

/** Split a selector list at top-level commas (not inside (), [] or strings). */
function splitList(s) {
  const parts = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c === '"' || c === "'") { i = skipString(s, i) - 1; continue; }
    if (c === '\\') { i++; continue; }
    if (c === '(' || c === '[') depth++;
    else if (c === ')' || c === ']') depth--;
    else if (c === ',' && depth === 0) { parts.push(s.slice(start, i)); start = i + 1; }
  }
  parts.push(s.slice(start));
  return parts;
}

export function rewriteSelectorList(sel) {
  return splitList(sel).map(rewriteComplex).join(',');
}

/** Index just past the "}" that closes the block whose "{" is at openIdx. */
function blockEnd(css, openIdx) {
  let depth = 0;
  for (let i = openIdx; i < css.length; i++) {
    const c = css[i];
    if (c === '"' || c === "'") { i = skipString(css, i) - 1; continue; }
    if (c === '/' && css[i + 1] === '*') { const j = css.indexOf('*/', i + 2); if (j < 0) return css.length; i = j + 1; continue; }
    if (c === '\\') { i++; continue; }
    if (c === '{') depth++;
    else if (c === '}') { depth--; if (depth === 0) return i + 1; }
  }
  return css.length;
}

const GROUPING = { media: 1, supports: 1, layer: 1, container: 1, scope: 1, document: 1, 'starting-style': 1 };

/** Rewrite the selectors of every style rule; lift @font-face blocks out. Returns { css, faces }. */
export function rewriteCss(css) {
  const faces = [];
  function walk(start, nested) {
    let out = '';
    let i = start;
    let pre = i;
    while (i < css.length) {
      const c = css[i];
      if (c === '"' || c === "'") { i = skipString(css, i); continue; }
      if (c === '/' && css[i + 1] === '*') { const j = css.indexOf('*/', i + 2); i = j < 0 ? css.length : j + 2; continue; }
      if (c === '\\') { i += 2; continue; }
      if (c === ';') { out += css.slice(pre, i + 1); i++; pre = i; continue; }
      if (c === '}') {
        if (nested) { out += css.slice(pre, i); return { text: out, end: i + 1 }; }
        i++; continue; // stray close at top level: dropped
      }
      if (c === '{') {
        const prelude = css.slice(pre, i);
        const trimmed = prelude.replace(/\/\*[\s\S]*?\*\//g, '').trim();
        if (trimmed[0] === '@') {
          const name = (/^@([\w-]+)/.exec(trimmed) || [])[1] || '';
          const nm = name.toLowerCase();
          if (GROUPING[nm]) {
            const inner = walk(i + 1, true);
            out += prelude + '{' + inner.text + '}';
            i = inner.end; pre = i; continue;
          }
          const end = blockEnd(css, i);
          if (nm === 'font-face') faces.push(css.slice(pre, end).trim());
          else out += css.slice(pre, end);
          i = end; pre = i; continue;
        }
        const end = blockEnd(css, i);
        // keep leading whitespace/comments, rewrite the selector text
        const lead = /^(\s*(?:\/\*[\s\S]*?\*\/\s*)*)/.exec(prelude)[1];
        out += lead + rewriteSelectorList(prelude.slice(lead.length)) + css.slice(i, end);
        i = end; pre = i; continue;
      }
      i++;
    }
    out += css.slice(pre);
    return { text: out, end: css.length };
  }
  const r = walk(0, false);
  return { css: r.text, faces };
}

/* ---- url() ---------------------------------------------------------------------------------------------------- */

const URL_RE = /url\(\s*(?:"([^"]*)"|'([^']*)'|([^)\s]*))\s*\)/g;

/** Every url(...) reference in CSS text, in order, unique. */
export function collectUrls(css) {
  const seen = new Set();
  let m;
  URL_RE.lastIndex = 0;
  while ((m = URL_RE.exec(css))) {
    const ref = m[1] !== undefined ? m[1] : m[2] !== undefined ? m[2] : m[3];
    if (ref) seen.add(ref);
  }
  return [...seen];
}

/** Replace url() references; map: ref -> new reference (refs not in the map stay as they are). */
export function rewriteUrls(css, map) {
  return css.replace(URL_RE, (all, a, b, c) => {
    const ref = a !== undefined ? a : b !== undefined ? b : c;
    return ref && map[ref] ? 'url("' + map[ref] + '")' : all;
  });
}

/** rem lengths -> px. Skips strings and comments. */
export function remToPx(css, rootPx) {
  if (!rootPx) return css;
  return css.replace(/(\/\*[\s\S]*?\*\/)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|(-?\d*\.?\d+)rem\b/g, (all, comment, str, num) => {
    if (comment || str) return all;
    const px = Math.round(parseFloat(num) * rootPx * 1000) / 1000;
    return px + 'px';
  });
}

/* ---- fonts.css ------------------------------------------------------------------------------------------------ */

export function fontsCss(imports, faces) {
  const lines = ['/* Generated by gabe-lab capture — do not edit by hand; rerun tools/capture.mjs. Document-level: Chrome ignores @font-face inside shadow trees. */'];
  for (const href of imports) lines.push('@import url("' + href.replace(/"/g, '%22') + '");');
  for (const f of faces) lines.push(f);
  return lines.join('\n') + '\n';
}
