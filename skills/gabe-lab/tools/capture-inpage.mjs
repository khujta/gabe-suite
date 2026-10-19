/* gabe-lab capture: functions that run INSIDE the app page (page.evaluate). Each one is self-contained: it is
 * serialised by Playwright, so it may not reference anything from this module's scope.
 *
 *   markBefore()          marks every current <body> child (what a fragment adds is "not marked")
 *   clearMarks()          removes the marks
 *   grab(a)               live DOM -> HTML string (+ the asset references found in it)
 *   collectCss(a)         the app's stylesheets as text (media frozen, @import followed)
 *   readTokens(a)         computed look tokens (font, heading, bg, fg, muted, surface, border, accent, accentFg, radius, mono)
 *                         and where each came from (_src)
 *   applyInject(rules)    sets the injected selector attribute now; installInject(rules) keeps doing it as the DOM changes
 */

/* rules = [{ selector, attr, value }] ({i} in value = the match's index). Self-contained: serialised by Playwright. */
export function applyInject(rules) {
  let n = 0;
  for (const rule of rules || []) {
    let hits = [];
    try { hits = document.querySelectorAll(rule.selector); } catch (e) { continue; }
    hits.forEach((el, i) => {
      const v = String(rule.value).replace('{i}', String(i));
      if (el.getAttribute(rule.attr) !== v) { el.setAttribute(rule.attr, v); n++; }
    });
  }
  return n;
}

/* an init script: apply the rules whenever the DOM changes (one animation frame after a burst), so a step that waits
 * for an injected @name sees it appear. The rule only sets an attribute that differs, so the change it causes ends the loop. */
export function installInject(rules) {
  if (!rules || !rules.length || window.__labInject) return;
  window.__labInject = true;
  const run = () => {
    for (const rule of rules) {
      let hits = [];
      try { hits = document.querySelectorAll(rule.selector); } catch (e) { continue; }
      hits.forEach((el, i) => {
        const v = String(rule.value).replace('{i}', String(i));
        if (el.getAttribute(rule.attr) !== v) el.setAttribute(rule.attr, v);
      });
    }
  };
  let queued = false;
  const later = () => { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; run(); }); };
  const start = () => { run(); new MutationObserver(later).observe(document.documentElement, { childList: true, subtree: true, attributes: true }); };
  if (document.documentElement) start(); else document.addEventListener('DOMContentLoaded', start);
}

export function markBefore() {
  for (const el of document.body.children) el.setAttribute('data-lab-before', '');
}

export function clearMarks() {
  document.querySelectorAll('[data-lab-before]').forEach((el) => el.removeAttribute('data-lab-before'));
}

/* a = { kind: 'state'|'frag', root, ignore[], redact[], anchored, regions[], shows, trigger, inject[], attr,
 *       anchoredForce: true|false|null, icons: {selector, nameFrom}|null }
 * -> { kind: 'state'|'overlay'|'swap'|'none', html, refs[], anchored, region, triggerRect, why,
 *      htmlInfo, bodyInfo, mode, icons }   mode: document.compatMode, 'CSS1Compat' (standards) or 'BackCompat' (quirks) */
export function grab(a) {
  const refs = [];
  const secrets = [];
  const tokenFor = (raw, tag, attr) => {
    if (!raw || /^(data:|blob:|about:|javascript:|mailto:|tel:|#)/i.test(raw.trim())) return null;
    let abs = raw;
    try { abs = new URL(raw, document.baseURI).href; } catch (e) { /* keep raw */ }
    refs.push({ raw, abs, tag, attr });
    return '__LABREF_' + (refs.length - 1) + '__';
  };
  const urlsInStyle = (css, tag) => css.replace(/url\(\s*(?:"([^"]*)"|'([^']*)'|([^)\s]*))\s*\)/g, (all, p, q, r) => {
    const raw = p !== undefined ? p : q !== undefined ? q : r;
    const t = tokenFor(raw, tag, 'style');
    return t ? 'url("' + t + '")' : all;
  });

  // clones live in an inert document: no image or stylesheet in the copy is ever fetched
  const inert = document.implementation.createHTMLDocument('');
  const redactRules = a.redact || [];
  const textAttrs = ['value', 'title', 'aria-label', 'placeholder', 'alt'];
  const redact = (copy) => {
    for (const rule of redactRules) {
      if (rule.selector) {
        const hits = [];
        if (copy.matches(rule.selector)) hits.push(copy);
        copy.querySelectorAll(rule.selector).forEach((n) => hits.push(n));
        for (const n of hits) {
          if (rule.attr) { if (n.hasAttribute(rule.attr)) n.setAttribute(rule.attr, rule['with'] == null ? '' : String(rule['with'])); }
          else n.textContent = rule['with'] == null ? '' : String(rule['with']);
        }
      } else if (rule.textRegex) {
        const re = new RegExp(rule.textRegex, rule.flags || 'g');
        const to = rule['with'] == null ? '' : String(rule['with']);
        const walker = inert.createTreeWalker(copy, NodeFilter.SHOW_TEXT);
        const nodes = [];
        while (walker.nextNode()) nodes.push(walker.currentNode);
        for (const t of nodes) t.nodeValue = t.nodeValue.replace(re, to);
        const attrs = rule.attrs || textAttrs;
        [copy].concat([...copy.querySelectorAll('*')]).forEach((n) => {
          for (const at of attrs) if (n.hasAttribute(at)) n.setAttribute(at, n.getAttribute(at).replace(re, to));
        });
      }
    }
  };

  // what a captured page must never run or carry: scripts, frames, inline handlers, javascript: URLs
  const URL_ATTRS = ['href', 'src', 'xlink:href', 'action', 'formaction', 'poster', 'data', 'srcdoc', 'background'];
  const sanitize = (copy) => {
    copy.querySelectorAll('script, noscript, iframe, frame, frameset, object, embed, base, meta[http-equiv]').forEach((n) => n.remove());
    [copy].concat([...copy.querySelectorAll('*')]).forEach((n) => {
      for (const at of [...n.attributes]) {
        const name = at.name.toLowerCase();
        if (name.indexOf('on') === 0) { n.removeAttribute(at.name); continue; }
        if (URL_ATTRS.indexOf(name) >= 0 && /^(javascript|vbscript):/i.test(at.value.replace(/[\u0000-\u0020]+/g, ''))) n.removeAttribute(at.name);
        else if (name === 'srcdoc') n.removeAttribute(at.name);
      }
    });
  };

  const ser = (live) => {
    const copy = inert.importNode(live, true);
    const L = [live].concat([...live.querySelectorAll('*')]);
    const C = [copy].concat([...copy.querySelectorAll('*')]);
    L.forEach((l, i) => {
      const c = C[i];
      if (l instanceof HTMLInputElement) {
        if (l.type === 'checkbox' || l.type === 'radio') { if (l.checked) c.setAttribute('checked', ''); else c.removeAttribute('checked'); }
        else if (l.type === 'password' || /(^|\s)cc-/.test(l.getAttribute('autocomplete') || '')) {
          // a secret never keeps its value; the field is still drawn (empty)
          c.setAttribute('value', '');
          if (l.type === 'password') secrets.push((l.name || l.id || l.getAttribute('autocomplete') || 'password input'));
        } else if (l.type !== 'file') c.setAttribute('value', l.value);
      } else if (l instanceof HTMLTextAreaElement) c.textContent = l.value;
      else if (l instanceof HTMLOptionElement) { if (l.selected) c.setAttribute('selected', ''); else c.removeAttribute('selected'); }
      else if (l instanceof HTMLCanvasElement) {
        try {
          const img = inert.createElement('img');
          const r = l.getBoundingClientRect();
          img.src = l.toDataURL('image/png');
          img.setAttribute('class', l.getAttribute('class') || '');
          img.setAttribute('style', ((l.getAttribute('style') || '').replace(/;?\s*$/, ';') + 'width:' + r.width + 'px;height:' + r.height + 'px').replace(/^;/, ''));
          c.replaceWith(img);
        } catch (e) { /* a tainted canvas stays blank */ }
      }
      if (l.scrollTop) c.setAttribute('data-lab-st', String(Math.round(l.scrollTop)));
      if (l.scrollLeft) c.setAttribute('data-lab-sl', String(Math.round(l.scrollLeft)));
    });
    sanitize(copy);
    if (a.ignore && a.ignore.length) copy.querySelectorAll(a.ignore.join(',')).forEach((n) => n.remove());
    copy.querySelectorAll('[data-lab-before]').forEach((n) => n.removeAttribute('data-lab-before'));
    copy.removeAttribute('data-lab-before');
    redact(copy);
    // asset references -> tokens the tool swaps for assets/<name> (or puts the original back)
    [copy].concat([...copy.querySelectorAll('*')]).forEach((n) => {
      const tag = n.tagName.toLowerCase();
      for (const at of ['src', 'poster', 'data-src']) {
        if (n.hasAttribute(at)) { const t = tokenFor(n.getAttribute(at), tag, at); if (t) n.setAttribute(at, t); }
      }
      for (const at of ['href', 'xlink:href']) {
        if (n.hasAttribute(at)) { const t = tokenFor(n.getAttribute(at), tag, at); if (t) n.setAttribute(at, t); }
      }
      if (n.hasAttribute('srcset')) {
        n.setAttribute('srcset', n.getAttribute('srcset').split(',').map((part) => {
          const bits = part.trim().split(/\s+/);
          const t = tokenFor(bits[0], tag, 'srcset');
          if (t) bits[0] = t;
          return bits.join(' ');
        }).join(', '));
      }
      if (n.hasAttribute('style')) n.setAttribute('style', urlsInStyle(n.getAttribute('style'), tag));
    });
    return copy.outerHTML;
  };

  const rectOf = (el) => {
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return [r.x, r.y, r.width, r.height].map(Math.round);
  };
  // <html> and <body> attributes are written back onto the lab's wrappers: the redact rules apply to them (every
  // attribute), and names that look like a session, token or secret are dropped
  const SECRET_NAME = /(token|secret|session|passw|csrf|xsrf|api[-_]?key|credential|bearer|jwt)/i;
  const info = (el) => {
    const attrs = {};
    let cls = typeof el.className === 'string' ? el.className : '', style = el.getAttribute('style') || '';
    for (const at of el.attributes) if (at.name !== 'class' && at.name !== 'style' && at.name.toLowerCase().indexOf('on') !== 0 && !SECRET_NAME.test(at.name)) attrs[at.name] = at.value;
    for (const rule of redactRules) {
      if (rule.selector && rule.attr) {
        let hit = false;
        try { hit = el.matches(rule.selector); } catch (e) { hit = false; }
        if (hit && rule.attr in attrs) attrs[rule.attr] = rule['with'] == null ? '' : String(rule['with']);
      } else if (rule.textRegex) {
        const re = new RegExp(rule.textRegex, rule.flags || 'g'), to = rule['with'] == null ? '' : String(rule['with']);
        for (const k of Object.keys(attrs)) attrs[k] = attrs[k].replace(re, to);
        cls = cls.replace(re, to); style = style.replace(re, to);
      }
    }
    return { cls, style, attrs };
  };

  // the live page may need ids before it is read (apps without a stable selector attribute)
  for (const rule of a.inject || []) {
    document.querySelectorAll(rule.selector).forEach((n, i) => n.setAttribute(rule.attr || a.attr, String(rule.value).replace('{i}', String(i))));
  }

  const harvestIcons = () => {
    const out = {};
    if (!a.icons || !a.icons.selector) return out;
    const from = a.icons.nameFrom || 'attr:data-icon';
    document.querySelectorAll(a.icons.selector).forEach((el) => {
      let name = null;
      if (from.indexOf('attr:') === 0) name = el.getAttribute(from.slice(5));
      else if (from.indexOf('class:') === 0) {
        const prefix = from.slice(6);
        for (const cls of el.classList) if (cls.indexOf(prefix) === 0 && cls.length > prefix.length) { name = cls.slice(prefix.length); break; }
      }
      if (!name || out[name] || !/^[a-z0-9][a-z0-9._-]*$/i.test(name)) return;
      const inner = el.innerHTML.trim();
      if (!inner) return;
      const vb = el.getAttribute('viewBox');
      out[name] = !vb || vb === '0 0 24 24' ? inner : { vb: vb, d: inner };
    });
    return out;
  };

  const icons = harvestIcons();

  if (a.kind === 'state') {
    let roots;
    if (a.root === 'body') {
      roots = [...document.body.children].filter((el) => el.tagName !== 'SCRIPT' && el.tagName !== 'NOSCRIPT' && !(a.ignore && a.ignore.length && el.matches(a.ignore.join(','))));
    } else roots = [...document.querySelectorAll(a.root)];
    if (!roots.length) return { kind: 'none', why: 'root "' + a.root + '" not found', refs: [], icons, secrets: [] };
    return {
      kind: 'state', html: roots.map(ser).join(''), refs, icons, secrets,
      htmlInfo: info(document.documentElement), bodyInfo: info(document.body), mode: document.compatMode,
    };
  }

  const trig = a.trigger ? document.querySelector(a.trigger) : null;
  const shows = a.shows ? document.querySelector(a.shows) : null;
  const ignoreSel = (a.ignore || []).join(',');
  const added = [...document.body.children].filter((el) =>
    !el.hasAttribute('data-lab-before') && el.tagName !== 'SCRIPT' && el.tagName !== 'STYLE' && !(ignoreSel && el.matches(ignoreSel)));
  if (added.length && (!shows || added.some((el) => el.contains(shows)))) {
    let anchored = !!a.anchored && added.some((el) => el.matches(a.anchored) || !!el.querySelector(a.anchored));
    if (a.anchoredForce === true || a.anchoredForce === false) anchored = a.anchoredForce;
    return { kind: 'overlay', html: added.map(ser).join(''), refs, icons, secrets, anchored, triggerRect: rectOf(trig) };
  }
  let region = null;
  if (shows) {
    for (const sel of a.regions || []) { const hit = shows.closest(sel); if (hit) { region = { sel, el: hit }; break; } }
  }
  if (!region) return { kind: 'none', why: shows ? 'no region root holds ' + a.shows : (a.shows || 'shows') + ' not on the page', refs: [], icons };
  return { kind: 'swap', html: ser(region.el), refs, icons, secrets, region: region.sel, anchored: false, triggerRect: rectOf(trig) };
}

/* a = { freeze: bool, exclude: [css selector] (a <style>/<link> matching one is left out), sources?: { href: text } }
 * -> { sheets: [{ id, css }], cross: [href], warn: [string], excluded: [string], need: [href], rootPx }
 * need = the sheets that hold a rule to rebuild (below) but whose text the page could not read; the caller reads those
 * files and calls again with sources. */
export function collectCss(a) {
  const cross = [];
  const warn = [];
  const sheets = [];
  const need = [];
  /* Chrome cannot serialise a shorthand that holds var() once a later longhand overrides part of it
   * ("border: 1px solid var(--line); border-left: 3px solid ..."): the rule's text comes out as empty longhands
   * ("border-top-color: ;") and the look is lost. Such a rule is rebuilt from the sheet's source text: the k-th rule
   * with that selector in the CSSOM is the k-th rule with that selector in the source. */
  const EMPTY = /(?:^|;)\s*[a-z][a-z-]*\s*:\s*;/i;
  const GROUP = /^(CSSMediaRule|CSSSupportsRule|CSSLayerBlockRule|CSSContainerRule)$/;
  const strEnd = (s, i) => { const q = s[i]; i++; while (i < s.length && s[i] !== q) { if (s[i] === '\\') i++; i++; } return i + 1; };
  const blockClose = (s, open) => {
    let d = 0;
    for (let i = open; i < s.length; i++) {
      const c = s[i];
      if (c === '"' || c === "'") { i = strEnd(s, i) - 1; continue; }
      if (c === '{') d++;
      else if (c === '}' && --d === 0) return i;
    }
    return s.length;
  };
  const sourceRules = (text) => {
    const s = text.replace(/\/\*[\s\S]*?\*\//g, ' ');
    const list = [];
    const scan = (i, end) => {
      while (i < end) {
        let j = i;
        while (j < end && s[j] !== '{' && s[j] !== ';' && s[j] !== '}') j = (s[j] === '"' || s[j] === "'") ? strEnd(s, j) : j + 1;
        if (j >= end) return;
        if (s[j] !== '{') { i = j + 1; continue; }
        const close = blockClose(s, j), pre = s.slice(i, j).trim();
        if (pre[0] === '@') { if (/^@(media|supports|layer|container)\b/i.test(pre)) scan(j + 1, close); }
        else list.push({ sel: pre, body: s.slice(j + 1, close) });
        i = close + 1;
      }
    };
    scan(0, s.length);
    const bySel = new Map();
    let norm;
    try { norm = new CSSStyleSheet(); norm.replaceSync(list.map((r, n) => r.sel + '{--lab-i:' + n + '}').join('\n')); } catch (e) { return null; }
    for (const r of norm.cssRules) {
      const n = parseInt(r.style && r.style.getPropertyValue('--lab-i'), 10);
      if (!(n >= 0) || !list[n]) continue;
      if (!bySel.has(r.selectorText)) bySel.set(r.selectorText, []);
      bySel.get(r.selectorText).push(list[n].body);
    }
    return bySel;
  };
  const textOf = (sheet) => {
    const node = sheet.ownerNode;
    if (node && node.tagName === 'STYLE') return node.textContent;
    if (!sheet.href) return null;
    if (a.sources && typeof a.sources[sheet.href] === 'string') return a.sources[sheet.href];
    try { const x = new XMLHttpRequest(); x.open('GET', sheet.href, false); x.send(); if (x.status === 200 || (x.status === 0 && x.responseText)) return x.responseText; } catch (e) { /* file:// or blocked */ }
    return null;
  };
  const repairs = new Map();
  const repairInfo = (sheet) => {
    if (repairs.has(sheet)) return repairs.get(sheet);
    const occ = new Map(), seen = new Map();
    const count = (rules) => {
      for (const r of rules) {
        const nm = r.constructor && r.constructor.name;
        if (nm === 'CSSStyleRule') { const k = seen.get(r.selectorText) || 0; occ.set(r, k); seen.set(r.selectorText, k + 1); }
        else if (GROUP.test(nm) && r.cssRules) count(r.cssRules);
      }
    };
    count(sheet.cssRules);
    const text = textOf(sheet);
    const info = { occ, bySel: text == null ? null : sourceRules(text) };
    repairs.set(sheet, info);
    return info;
  };
  const names = (style) => { const o = []; for (let i = 0; i < style.length; i++) o.push(style[i]); return o.sort().join(); };
  const rebuilt = (rule, sheet, label) => {
    const info = repairInfo(sheet);
    if (!info.bySel) {
      if (sheet.href && need.indexOf(sheet.href) < 0) need.push(sheet.href);
      warn.push(label + ': rule "' + rule.selectorText + '" lost a var() shorthand and the sheet text could not be read to rebuild it');
      return null;
    }
    const bodies = info.bySel.get(rule.selectorText), body = bodies && bodies[info.occ.get(rule)];
    let same = false;
    if (body != null) {
      try { const t = new CSSStyleSheet(); t.replaceSync('x{' + body + '}'); same = names(t.cssRules[0].style) === names(rule.style); } catch (e) { same = false; }
    }
    if (!same) { warn.push(label + ': rule "' + rule.selectorText + '" lost a var() shorthand and its source rule ' + (body == null ? 'was not found' : 'declares other properties') + '; kept as Chrome wrote it'); return null; }
    return rule.selectorText + ' {' + body + '}';
  };
  const isCross = (href) => {
    try {
      const u = new URL(href, document.baseURI);
      if (location.protocol === 'file:') return u.protocol !== 'file:';
      return u.origin !== location.origin;
    } catch (e) { return false; }
  };
  const mqOk = (text) => { try { return window.matchMedia(text).matches; } catch (e) { return true; } };
  const walk = (rules, sheet, label) => {
    let out = '';
    for (const rule of rules) {
      const name = rule.constructor && rule.constructor.name;
      if (name === 'CSSImportRule') {
        let inner = null;
        try { inner = rule.styleSheet && rule.styleSheet.cssRules; } catch (e) { inner = null; }
        if (inner && !isCross(rule.href)) out += walk(inner, rule.styleSheet, rule.styleSheet.href || label) + '\n';
        else if (rule.href) cross.push(new URL(rule.href, document.baseURI).href);
      } else if (name === 'CSSMediaRule') {
        if (!a.freeze) out += '@media ' + rule.media.mediaText + ' {\n' + walk(rule.cssRules, sheet, label) + '}\n';
        else if (mqOk(rule.media.mediaText)) out += walk(rule.cssRules, sheet, label) + '\n';
      } else if (GROUP.test(name) && rule.cssRules && name !== 'CSSMediaRule') {
        const head = rule.cssText.slice(0, rule.cssText.indexOf('{')).trim();
        out += head + ' {\n' + walk(rule.cssRules, sheet, label) + '}\n';
      } else if (name === 'CSSStyleRule' && rule.style && EMPTY.test(rule.style.cssText)) {
        out += (rebuilt(rule, sheet, label) || rule.cssText) + '\n';
      } else out += rule.cssText + '\n';
    }
    return out;
  };
  const skipped = [];
  const excluded = (sheet) => {
    const node = sheet.ownerNode;
    if (!node || !(a.exclude && a.exclude.length)) return false;
    return a.exclude.some((q) => { try { return node.matches(q); } catch (e) { return false; } });
  };
  const all = [...document.styleSheets].concat([...(document.adoptedStyleSheets || [])]);
  all.forEach((sheet, idx) => {
    if (sheet.disabled) return;
    if (excluded(sheet)) { skipped.push(sheet.href || 'inline sheet ' + idx); return; }
    if (sheet.href && isCross(sheet.href)) { cross.push(sheet.href); return; }
    if (a.freeze && sheet.media && sheet.media.mediaText && !mqOk(sheet.media.mediaText)) return;
    let rules;
    try { rules = sheet.cssRules; } catch (e) { warn.push((sheet.href || 'inline sheet ' + idx) + ': css rules not readable (' + e.name + ')'); return; }
    const id = sheet.href || ('inline:' + idx);
    sheets.push({ id, css: walk(rules, sheet, sheet.href || 'inline sheet ' + idx) });
  });
  return { sheets, cross, warn, excluded: skipped, need, rootPx: parseFloat(getComputedStyle(document.documentElement).fontSize) || 16 };
}

/* a = { sel: { font, heading, bg, fg, muted, surface, border, accent, accentFg, radius, mono } (css selectors, may be absent) }
 * -> { font, heading, bg, fg, muted, surface, border, accent, accentFg, radius, mono, _src } (strings; null = not found).
 * _src[k] says where each came from: a short description of the element, or "fallback: why" when nothing matched. */
export function readTokens(a) {
  const sel = a.sel || {};
  const gcs = (el) => getComputedStyle(el);
  const rgb = (c) => {
    const m = /^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,\s/]+([\d.]+%?))?\s*\)$/.exec(c || '');
    if (!m) return null;
    let al = m[4] === undefined ? 1 : m[4].indexOf('%') > 0 ? parseFloat(m[4]) / 100 : parseFloat(m[4]);
    return { r: +m[1], g: +m[2], b: +m[3], a: al };
  };
  const clear = (c) => { const p = rgb(c); return !c || c === 'transparent' || (p && p.a === 0); };
  const lum = (c) => { const p = rgb(c); return p ? (0.2126 * p.r + 0.7152 * p.g + 0.0722 * p.b) / 255 : null; };
  const visible = (el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  const one = (s) => { try { return s ? document.querySelector(s) : null; } catch (e) { return null; } };
  const body = document.body;
  const bs = gcs(body);
  const t = { font: null, heading: null, bg: null, fg: null, muted: null, surface: null, border: null, accent: null, accentFg: null, radius: null, mono: null };
  const src = {};
  const what = (el) => {
    if (!el) return '';
    let d = el.tagName.toLowerCase();
    if (el.id) d += '#' + el.id;
    const cl = typeof el.className === 'string' ? el.className.trim().split(/\s+/).filter(Boolean).slice(0, 2) : [];
    if (cl.length) d += '.' + cl.join('.');
    const txt = (el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 24);
    return d + (txt ? ' "' + txt + '"' : '');
  };
  const from = (k, el, how) => { src[k] = (how ? how + ': ' : '') + what(el); };

  t.font = bs.fontFamily; src.font = 'body';
  t.fg = bs.color; src.fg = 'body';
  if (!clear(bs.backgroundColor)) { t.bg = bs.backgroundColor; src.bg = 'body'; }
  else if (!clear(gcs(document.documentElement).backgroundColor)) { t.bg = gcs(document.documentElement).backgroundColor; src.bg = 'html'; }
  else { t.bg = 'rgb(255, 255, 255)'; src.bg = 'fallback: no background set on body or html'; }

  const els = [...body.querySelectorAll('*')].slice(0, 1500).filter(visible);

  // heading: the first visible h1-h3 (or the chosen element); else the body face
  const headEl = one(sel.heading) || els.find((el) => /^H[123]$/.test(el.tagName));
  if (headEl) { t.heading = gcs(headEl).fontFamily; from('heading', headEl); }
  else { t.heading = t.font; src.heading = 'fallback: no visible h1/h2/h3, using the body font'; }

  // muted: a secondary text colour
  const mutedEl = one(sel.muted) || els.find((el) => /muted|secondary|subtle|caption|hint|meta|dim|help|placeholder/i.test(String(el.className) + ' ' + (el.getAttribute('data-qa') || '')) && !clear(gcs(el).color) && gcs(el).color !== t.fg && [...el.childNodes].some((n) => n.nodeType === 3 && n.nodeValue.trim()));
  if (mutedEl) { t.muted = gcs(mutedEl).color; from('muted', mutedEl); }
  else {
    const lb = lum(t.bg), lf = lum(t.fg);
    const hit = els.find((el) => {
      if (/^(A|BUTTON|SVG|PATH|H1|H2|H3)$/i.test(el.tagName) || el.closest('a, button')) return false;
      if (![...el.childNodes].some((n) => n.nodeType === 3 && n.nodeValue.trim())) return false;
      const c = gcs(el).color, l = lum(c), p = rgb(c);
      if (!p || p.a < 1) return false;
      const sat = (Math.max(p.r, p.g, p.b) - Math.min(p.r, p.g, p.b)) / (Math.max(p.r, p.g, p.b) || 1);
      return l !== null && lb !== null && lf !== null && c !== t.fg && sat < 0.3 && Math.abs(l - lb) < Math.abs(lf - lb);
    });
    if (hit) { t.muted = gcs(hit).color; from('muted', hit, 'guess'); }
  }
  if (!t.muted) { const p = rgb(t.fg); t.muted = p ? 'rgba(' + p.r + ', ' + p.g + ', ' + p.b + ', 0.6)' : t.fg; src.muted = 'fallback: no secondary text found, the text colour at 60%'; }

  // surface: the first card-like element's background
  const cardEl = one(sel.surface) || els.find((el) => /card|panel|surface|popover|menu|dialog|sheet/i.test(String(el.className) + ' ' + (el.getAttribute('role') || '')) && !clear(gcs(el).backgroundColor));
  t.surface = cardEl && !clear(gcs(cardEl).backgroundColor) ? gcs(cardEl).backgroundColor : t.bg;
  if (cardEl && !clear(gcs(cardEl).backgroundColor)) from('surface', cardEl, sel.surface ? '' : 'guess'); else src.surface = 'fallback: no card-like element with a background, using the page background';

  // border: the first visible border colour
  const borderEl = one(sel.border);
  const borderOf = (el) => {
    const s = gcs(el);
    for (const side of ['Top', 'Right', 'Bottom', 'Left']) {
      if (parseFloat(s['border' + side + 'Width']) > 0 && s['border' + side + 'Style'] !== 'none' && !clear(s['border' + side + 'Color'])) return s['border' + side + 'Color'];
    }
    return null;
  };
  if (borderEl) { t.border = borderOf(borderEl); if (t.border) from('border', borderEl); }
  if (!t.border) for (const el of els) { const c = borderOf(el); if (c) { t.border = c; from('border', el, 'guess'); break; } }
  if (!t.border) { const p = rgb(t.fg); t.border = p ? 'rgba(' + p.r + ', ' + p.g + ', ' + p.b + ', 0.15)' : t.fg; src.border = 'fallback: no visible border found, the text colour at 15%'; }

  // accent: the chosen element, else the first button with a real background
  let accentEl = one(sel.accent), accentHow = '';
  if (!accentEl) { accentEl = els.find((el) => /^(BUTTON)$/i.test(el.tagName) || el.getAttribute('role') === 'button' ? !clear(gcs(el).backgroundColor) : false) || null; accentHow = 'guess'; }
  if (accentEl) {
    const s = gcs(accentEl);
    t.accent = !clear(s.backgroundColor) ? s.backgroundColor : s.color;
    t.accentFg = s.color;
    t.radius = s.borderTopLeftRadius;
    from('accent', accentEl, accentHow); src.accentFg = src.accent; src.radius = src.accent;
  }
  if (!t.accent) { t.accent = '#2563eb'; t.accentFg = '#ffffff'; src.accent = 'fallback: no button with a filled background, a default blue'; src.accentFg = src.accent; }
  if (!t.radius) { t.radius = '8px'; src.radius = 'fallback: 8px'; }
  const radiusEl = one(sel.radius);
  if (radiusEl) { t.radius = gcs(radiusEl).borderTopLeftRadius; from('radius', radiusEl); }
  const fgEl = one(sel.accentFg);
  if (fgEl) { t.accentFg = gcs(fgEl).color; from('accentFg', fgEl); }
  for (const k of ['font', 'bg', 'fg']) {
    const el = one(sel[k]);
    if (el) { t[k] = k === 'font' ? gcs(el).fontFamily : k === 'bg' ? gcs(el).backgroundColor : gcs(el).color; from(k, el); }
  }

  // mono: the first code-like element
  const monoEl = one(sel.mono) || body.querySelector('code, pre, kbd, samp, tt');
  if (monoEl) { t.mono = gcs(monoEl).fontFamily; from('mono', monoEl); }
  else { t.mono = 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace'; src.mono = 'fallback: no code-like element, the system monospace'; }
  t._src = src;
  return t;
}
