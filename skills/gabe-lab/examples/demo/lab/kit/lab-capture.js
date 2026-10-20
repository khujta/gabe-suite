/* gabe-lab kit - lab-capture.js: how blocks reach the captured app.
 *
 * Reads window.LAB_SNAP (written by tools/capture.mjs). LAB.doc(key) parses one captured state (or fragment, or a state
 * derived from another) into a detached document; LAB.q / qa / t / tq / leaves / num read it by the attribute the config
 * names (capture.attr); LAB.island / LAB.hydrate draw captured markup in the app's own CSS inside a shadow root, so the
 * app's element-level styles never touch the lab; LAB.extract runs a block's extract safely. Needs lab-core.js first.
 * DOM-bound on purpose (DOMParser, shadow roots); every function degrades to null / "" where there is no DOM. ES5. */
(function () {
  "use strict";
  var W = typeof window !== "undefined" ? window : globalThis;
  var LAB = W.LAB, _ = LAB && LAB._;
  if (!_ || !_.makeCtx) throw new Error("lab-capture.js needs lab-core.js loaded before it");
  var has = _.has, esc = _.esc, h = LAB.h;
  var snap = function () { return W.LAB_SNAP || null; };
  var hasDom = function () { return typeof DOMParser !== "undefined"; };
  LAB.snap = snap;
  /* the capture's stamp: app, captured_at, sha, dirty, spec_hash, viewport (null without a capture) */
  LAB.captured = function () {
    var s = snap();
    return s ? { app: s.app || "", captured_at: s.captured_at || "", sha: s.sha || null, dirty: !!s.dirty, spec_hash: s.spec_hash || "", viewport: s.viewport || null } : null;
  };
  LAB.stateKeys = function () { var s = snap(); return s && s.states ? Object.keys(s.states) : []; };
  LAB.fragKeys = function () { var s = snap(); return s && s.frags ? Object.keys(s.frags) : []; };
  LAB.hasState = function (key) {
    var s = snap();
    return !!(s && ((s.states && has(s.states, key)) || (s.frags && has(s.frags, key)))) || has(_.DERIVED, key);
  };

  /* ---------- the capture, parsed on demand ---------- */
  var DOCS = {};
  /* asset refs in captured html are "assets/<name>-<hash>.<ext>" relative to capture/: point them at the configured base,
     in src / href / poster attributes, srcset lists, and style url() (inline styles and <style> text) */
  function relink(s) {
    var base = LAB.config().capture.base;
    return String(s)
      .replace(/\b(src|href|poster|data-src|xlink:href)="assets\//g, function (m, a) { return a + '="' + base + "assets/"; })
      .replace(/\bsrcset="([^"]*)"/g, function (m, list) { return 'srcset="' + list.replace(/(^|[\s,])assets\//g, function (x, p) { return p + base + "assets/"; }) + '"'; })
      .replace(/url\((&quot;|["']?)assets\//g, function (m, q) { return "url(" + q + base + "assets/"; });
  }
  LAB.relink = relink;
  var srcOf = function (s, key) {
    if (!s) return null;
    if (s.states && has(s.states, key) && s.states[key]) return s.states[key].html;
    if (s.frags && has(s.frags, key) && s.frags[key]) return s.frags[key].html;
    return null;
  };
  /* Captured markup is the app's, not the lab's: nothing in it may run here (a shadow root isolates styles, not script, and
     a file:// lab shares its storage with every other lab opened from disk). The capture tool strips these too; this is the
     second line. Removed: script, noscript, iframe, frame, object, embed, base, meta refresh, every on* attribute, and
     javascript: / vbscript: values in href, src, action, formaction and xlink:href */
  var DROP = "script,noscript,iframe,frame,frameset,object,embed,applet,base";
  var URL_ATTR = /^(href|src|action|formaction|xlink:href)$/i, BAD_URL = /^(javascript|vbscript):/i, CTRL = /[\u0000-\u0020\u007f-\u009f]/g;
  function sanitize(doc) {
    var all, i, j, el, at, name;
    Array.prototype.slice.call(doc.querySelectorAll(DROP)).forEach(function (n) { if (n.parentNode) n.parentNode.removeChild(n); });
    Array.prototype.slice.call(doc.querySelectorAll("meta[http-equiv]")).forEach(function (n) {
      if (/^refresh$/i.test(n.getAttribute("http-equiv")) && n.parentNode) n.parentNode.removeChild(n);
    });
    all = doc.querySelectorAll("*");
    for (i = 0; i < all.length; i++) {
      el = all[i];
      for (j = el.attributes.length - 1; j >= 0; j--) {
        at = el.attributes[j]; name = at.name;
        if (/^on/i.test(name) || (URL_ATTR.test(name) && BAD_URL.test(String(at.value).replace(CTRL, "")))) el.removeAttribute(name);
      }
    }
    return doc;
  }
  var parse = function (src) { return sanitize(new DOMParser().parseFromString("<body>" + relink(src) + "</body>", "text/html")); };
  LAB.sanitize = sanitize;
  /* a state the capture lacks, built from one it has (a state with base and derive): the base parsed afresh, then changed the
     way the app draws that case - so the block, its Today and its lines all read the one state. A state, then a
     fragment, then a derived one; null where the key is none of them */
  LAB.doc = function (key) {
    if (has(DOCS, key)) return DOCS[key];
    if (!hasDom()) return null;
    var s = snap(), dv = !srcOf(s, key) && has(_.DERIVED, key) ? _.DERIVED[key] : null, src = srcOf(s, dv ? dv.base : key), doc = null;
    if (src != null) {
      doc = parse(src);
      if (dv) { try { dv.derive(doc); } catch (e) { _.once("derive:" + key, "LAB: state " + key + " derive threw: " + (e && e.message ? e.message : e)); } }
    }
    DOCS[key] = doc;
    return doc;
  };
  LAB.docReset = function () { DOCS = {}; };
  /* a state with a fragment applied, as the app shows it open: an overlay is appended to the body, a swap replaces its
     region (the element carrying the region's capture attribute). A fresh document each call */
  LAB.docWith = function (stateKey, fragKey) {
    var s = snap(), f = s && s.frags && has(s.frags, fragKey) ? s.frags[fragKey] : null, base = srcOf(s, stateKey);
    if (!hasDom() || base == null || !f) return null;
    var doc = parse(base);
    if (f.kind === "swap" && f.region) {
      var at = LAB.q(doc, f.region);
      if (at) { var tmp = parse(f.html), nu = tmp.body.firstElementChild; if (nu) at.parentNode.replaceChild(doc.importNode(nu, true), at); }
    } else if (f.kind === "overlay") {
      var add = parse(f.html);
      while (add.body.firstChild) { var node = add.body.firstChild; add.body.removeChild(node); doc.body.appendChild(doc.importNode(node, true)); }
    }
    return doc;
  };

  /* ---------- reading a captured document ---------- */
  var quote = function (v) { return String(v).replace(/\\/g, "\\\\").replace(/"/g, '\\"'); };
  /* the selector for one capture id: [attr="id"], or [attr^="prefix"] when it ends in * */
  LAB.sel = function (tid) {
    var attr = LAB.captureAttr(), t = String(tid);
    return t.slice(-1) === "*" ? "[" + attr + '^="' + quote(t.slice(0, -1)) + '"]' : "[" + attr + '="' + quote(t) + '"]';
  };
  LAB.q = function (root, tid) { return root ? root.querySelector(LAB.sel(tid)) : null; };
  LAB.qa = function (root, tid) { return root ? Array.prototype.slice.call(root.querySelectorAll(LAB.sel(tid))) : []; };
  LAB.t = function (el) { return el ? el.textContent.replace(/\s+/g, " ").trim() : ""; };
  LAB.tq = function (root, tid) { return LAB.t(LAB.q(root, tid)); };
  /* the words an element shows: one entry per element holding its own text, in document order */
  LAB.leaves = function (el) {
    var out = [];
    if (!el) return out;
    (function walk(e) {
      var own = "";
      for (var n = e.firstChild; n; n = n.nextSibling) if (n.nodeType === 3) own += n.textContent;
      own = own.replace(/\s+/g, " ").trim();
      if (own) out.push(own);
      for (var c = e.firstElementChild; c; c = c.nextElementSibling) if (!/^(svg|style|script)$/i.test(c.tagName)) walk(c);
    })(el);
    return out;
  };
  /* the first number in a string ("5,092ms" -> 5092, "<1%" -> 1, "2.4k" -> 2400, "1.5M" -> 1500000, "3 Months" -> 3): a k or M is
     a multiplier only when no letter follows it */
  LAB.num = function (s) {
    var m = String(s == null ? "" : s).replace(/,/g, "").match(/(-?\d+(?:\.\d+)?)\s*(?:([kKM])(?![A-Za-z]))?/);
    if (!m) return null;
    return parseFloat(m[1]) * (m[2] && /k/i.test(m[2]) ? 1e3 : m[2] === "M" ? 1e6 : 1);
  };

  /* ---------- extract + today: a block's own code, run where a throw cannot break the page ---------- */
  var defOf = function (id) { return LAB.def(id); };
  /* the block's data from one captured state: null when the state is missing or the extract found nothing or threw (logged once) */
  LAB.extract = function (id, v, key) {
    var def = defOf(id), doc = def && LAB.doc(key);
    if (!def || !doc || typeof def.extract !== "function") return null;
    try { var x = def.extract(doc, v, key); return x && !x.__error ? x : null; } catch (e) {
      _.once("extract:" + id + ":" + key, "LAB: block " + id + " extract threw on state " + key + ": " + (e && e.message ? e.message : e));
      return null;
    }
  };
  /* the same, for the stage: a throw comes back as { __error } so the cell can say so, and rec (when given) collects the
     options the extract read - they change everything drawn from its data */
  LAB.extractWith = function (id, v, key, rec) {
    var def = defOf(id), doc = def && LAB.doc(key);
    if (!def || !doc || typeof def.extract !== "function") return null;
    var w = v;
    if (rec) {
      var spy = {}, opts = v.opts || {};
      Object.keys(opts).forEach(function (k) { Object.defineProperty(spy, k, { enumerable: true, get: function () { rec[k] = 1; return opts[k]; } }); });
      w = Object.create(v); w.opts = spy;
    }
    try { return def.extract(doc, w, key); } catch (e) {
      _.once("extract:" + id + ":" + key, "LAB: block " + id + " extract threw on state " + key + ": " + (e && e.message ? e.message : e));
      return { __error: String(e && e.message ? e.message : e) };
    }
  };
  /* what Today shows for a view: { el, chain } - the block's today(doc, v), else the first element of the captured state.
     today may return the element, or { el, chain: false } to draw it without its ancestors (see LAB.chainHtml) */
  LAB.todayOf = function (id, v, key) {
    var def = defOf(id), doc = def && LAB.doc(key || (v && v.state) || (def.states[0] && def.states[0].key)), r, chain = true;
    if (!doc) return null;
    try { r = typeof def.today === "function" ? def.today(doc, v) : doc.body.firstElementChild; } catch (e) {
      _.once("today:" + id, "LAB: block " + id + " today threw: " + (e && e.message ? e.message : e));
      return null;
    }
    if (r && typeof r === "object" && r.nodeType !== 1 && r.el) { chain = r.chain !== false; r = r.el; }
    return r && r.nodeType === 1 ? { el: r, chain: chain } : null;
  };
  /* the element Today shows */
  LAB.today = function (id, v, key) { var t = LAB.todayOf(id, v, key); return t ? t.el : null; };

  /* ---------- islands: captured markup in the app's own CSS, inside a shadow root ---------- */
  _.islands = _.islands || {};
  LAB._islands = _.islands;
  var islandN = 0;
  var KEEP = /^(class|style|id|data-.+)$/;
  /* an ancestor clone carries data-lab-chain: the island stylesheet takes its box away (see ISLAND_CSS) */
  var openTag = function (el) {
    var a = "", i, at;
    for (i = 0; i < el.attributes.length; i++) { at = el.attributes[i]; if (KEEP.test(at.name)) a += " " + at.name + '="' + esc(at.value) + '"'; }
    return "<" + el.tagName.toLowerCase() + a + " data-lab-chain>";
  };
  /* the element's markup, marked data-lab-root: the captured piece itself, whose own positioning ISLAND_CSS undoes */
  var outerOf = function (el) {
    var had = el.hasAttribute("data-lab-root"), out;
    el.setAttribute("data-lab-root", "");
    out = el.outerHTML;
    if (!had) el.removeAttribute("data-lab-root");
    return out;
  };
  /* the element wrapped in shallow clones of its ancestors up to (not including) body - tag, class, style, id and data-*
     attributes only, no siblings - so app CSS written as descendant selectors still matches inside the island */
  LAB.chainHtml = function (el) {
    var open = "", close = "", p = el.parentElement;
    while (p && !/^(body|html)$/i.test(p.tagName)) { open = openTag(p) + open; close += "</" + p.tagName.toLowerCase() + ">"; p = p.parentElement; }
    return open + outerOf(el) + close;
  };
  /* what a string island is cleaned of when it holds anything runnable (elements come from LAB.doc, already clean) */
  var RUNNABLE = /<\s*(script|noscript|iframe|frame|object|embed|applet|base|meta)\b|\bon[a-z]+\s*=|(javascript|vbscript)\s*:/i;
  var cleanString = function (html) {
    if (!hasDom() || !RUNNABLE.test(html)) return html;
    return sanitize(new DOMParser().parseFromString("<body>" + html + "</body>", "text/html")).body.innerHTML;
  };
  /* LAB.island(htmlOrElement, opts) -> a placeholder to put in markup; LAB.hydrate fills it after the render. opts:
     chain (default true for an Element: wrap in its ancestors), cls (extra class on the placeholder), style, w (width px) */
  LAB.island = function (x, opts) {
    opts = opts || {};
    var html;
    if (x && typeof x === "object" && x.nodeType === 1) html = cleanString(opts.chain === false ? outerOf(x) : LAB.chainHtml(x));
    else html = cleanString(x == null ? "" : String(x));
    var n = ++islandN;
    _.islands[n] = { html: html };
    return h("div.bl-island", { class: opts.cls || "", "data-bl-island": String(n), style: (opts.w ? "width:" + opts.w + "px;" : "") + (opts.style || "") || null });
  };
  /* forget the islands of the last render (the stage calls it before it draws again) */
  LAB.clearIslands = function () { var k; for (k in _.islands) if (has(_.islands, k)) delete _.islands[k]; };
  /* the capture's other <html> / <body> attributes (lang, data-state, data-density ...), which the app's CSS may select on,
     land on the two wrappers; class and style are written separately, and id and event attributes never are */
  var attrsOf = function (o) {
    var out = "", a = o && o.attrs;
    if (a && typeof a === "object") Object.keys(a).forEach(function (k) { if (/^[a-zA-Z][\w:.-]*$/.test(k) && !/^(class|style|id|on)/i.test(k)) out += " " + k + '="' + esc(a[k]) + '"'; });
    return out;
  };
  /* what the lab adds inside every island, over the app's own CSS. An ancestor clone (data-lab-chain) keeps its colours and
     background but loses its box - its padding, margin, border, size and gap are the page's, not the piece's, and showed as
     dead space around a block deep in the page. The captured piece (data-lab-root) loses any positioning that took it out
     of flow (an overlay, an anchored menu), so it draws where it is placed instead of at the page's coordinates */
  var ISLAND_CSS = "[data-lab-chain]{position:relative!important;inset:auto!important;transform:none!important;translate:none!important;display:block!important;" +
    "width:auto!important;height:auto!important;min-height:0!important;max-height:none!important;margin:0!important;padding:0!important;border:0!important;" +
    "gap:0!important;box-shadow:none!important;overflow:visible!important}" +
    "[data-lab-root]{position:relative!important;inset:auto!important;transform:none!important;translate:none!important;margin:0!important;z-index:auto!important}" +
    /* the app's colour scheme and language, not the lab's: the root would inherit both from the lab page, so a native control
       or a scroll bar in Today drew in the lab's dark scheme. :where() keeps this under any rule of the app's own */
    ":where(.lab-app-root){color-scheme:normal}";
  LAB.islandHtml = function (html) {
    var s = snap() || {}, ht = s.html || {}, bd = s.body || {}, base = LAB.config().capture.base;
    var lang = ht.attrs && Object.prototype.hasOwnProperty.call(ht.attrs, "lang") ? "" : ' lang=""';   /* a page with no lang has none here either */
    return '<link rel="stylesheet" href="' + esc(base + "snapshot.css") + '"><style>' + ISLAND_CSS + '</style><div class="lab-app-root ' + esc(ht.cls || "") + '" style="' + esc(ht.style || "") + '"' + attrsOf(ht) + lang +
      '><div class="lab-app-body ' + esc(bd.cls || "") + '" style="' + esc(bd.style || "") + '"' + attrsOf(bd) + ">" + relink(html) + "</div></div>";
  };
  /* attach a shadow root to every unhydrated .bl-island under rootEl and fill it; returns how many it filled */
  LAB.hydrate = function (rootEl) {
    if (!rootEl || !rootEl.querySelectorAll) return 0;
    var hosts = Array.prototype.slice.call(rootEl.querySelectorAll(".bl-island:not([data-bl-hyd])")), done = 0;
    if (rootEl.matches && rootEl.matches(".bl-island:not([data-bl-hyd])")) hosts.unshift(rootEl);
    hosts.forEach(function (host) {
      var rec = _.islands[host.getAttribute("data-bl-island")];
      if (!rec) return;
      var html = LAB.islandHtml(rec.html), root = host;
      try { root = host.shadowRoot || host.attachShadow({ mode: "open" }); } catch (e) { root = host; }
      root.innerHTML = html;
      host.setAttribute("data-bl-hyd", "1");
      done++;
    });
    return done;
  };
  /* LAB.ghosts(wrap, root) lays an empty light-DOM box over each marked box ([data-bl-f]) a shadow root draws, inside wrap
     (the island's parent), so the rail's light finds the field or element under the pointer: the page's selectors cannot see
     into the root. The boxes are laid again when the root's drawing resizes, keeping the light they had (bl-hl, bl-flash)
     and a jump's ring (bl-jump).
     For a block whose drawing comes from foreign code it moves into the island after hydrate (a LAB.after hook). */
  var GHOSTKEEP = ["bl-hl", "bl-flash", "bl-jump"];
  LAB.ghosts = function (wrap, root) {
    if (!wrap || !root || !hasDom()) return;
    if (getComputedStyle(wrap).position === "static") wrap.style.position = "relative";
    var lay = function () {
      var kept = {};
      Array.prototype.slice.call(wrap.children).forEach(function (g) {
        if (!g.classList.contains("bl-ghost")) return;
        var f = g.getAttribute("data-bl-f");
        GHOSTKEEP.forEach(function (c) { if (g.classList.contains(c)) kept[f + " " + c] = 1; });
        wrap.removeChild(g);
      });
      var W = wrap.getBoundingClientRect(), s = wrap.offsetWidth ? W.width / wrap.offsetWidth : 1;
      Array.prototype.forEach.call(root.querySelectorAll("[data-bl-f]"), function (n) {
        var r = n.getBoundingClientRect(), f = n.getAttribute("data-bl-f");
        if (r.width < 1 || r.height < 1) return;
        var g = document.createElement("span");
        g.className = "bl-ghost" + GHOSTKEEP.filter(function (c) { return kept[f + " " + c]; }).map(function (c) { return " " + c; }).join("");
        g.setAttribute("data-bl-f", f); g.setAttribute("aria-hidden", "true");
        g.style.left = (r.left - W.left) / s + "px"; g.style.top = (r.top - W.top) / s + "px";
        g.style.width = r.width / s + "px"; g.style.height = r.height / s + "px";
        wrap.appendChild(g);
      });
    };
    lay();
    var app = root.querySelector(".lab-app-root");
    if (app && typeof ResizeObserver !== "undefined") new ResizeObserver(lay).observe(app);
  };

  /* ---------- section folds a variant draws (the header carries data-bl-fold, the box data-bl-foldbox) ---------- */
  var cssEsc = function (s) { return typeof CSS !== "undefined" && CSS.escape ? CSS.escape(s) : String(s).replace(/["\\\]]/g, "\\$&"); };
  LAB.toggleFold = function (btn) {
    var key = btn.getAttribute("data-bl-fold"), fold = !_.folds[key], k = cssEsc(key), d = btn.ownerDocument || document;
    if (fold) _.folds[key] = true; else delete _.folds[key];
    Array.prototype.slice.call(d.querySelectorAll('[data-bl-foldbox="' + k + '"]')).forEach(function (b) { b.classList.toggle("bl-folded", fold); });
    Array.prototype.slice.call(d.querySelectorAll('[data-bl-fold="' + k + '"]')).forEach(function (b) { b.setAttribute("aria-expanded", fold ? "false" : "true"); });
  };
})();
