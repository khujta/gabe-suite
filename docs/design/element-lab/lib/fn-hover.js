/* The function block's hover (his, 2026-10-21: "I need the hover action to work just like they do in all endpoints"). The page's
 * hover card is its own: _ae-card.js builds it (window.__allepCard: the subject under the pointer, then the card), and the page's
 * inline script shows it on its one #tip. The lab loads _ae-card.js but not that script, and a document listener sees only an
 * island's host, never what is under the pointer inside it. So this file reads the true target (the event's composed path), asks
 * the page's card builder for the card and shows it on a #tip of its own: a light-DOM host whose shadow root holds the page's
 * CSS (the capture's, every .tip.cd rule included) in the same wrapper an island has. Placed as the page places it (under the
 * item, above it when there is no room), quiet bands kept (t._quiet, D-092). A hover the page has no card for says its own
 * label, as the page's plain tips do. A card builder that throws is a console error, once per kind, which fails the check.
 * Every move asks again: as the pointer goes from item to item inside one island the document hears no mouseover (the browser
 * stops one at the shadow root when the pointer leaves and enters nodes of the same root), so only a move says where it is.
 * A Matrix or Components cell draws inert (the kit's cell takes the click that opens Focus, so the pointer passes through the
 * drawing and no event reaches an item): there the item is the smallest hover box under the pointer, found by where the pointer
 * is, as the kit finds the field it lights. Browser file: ES5. */
(function () {
  var TIP = null, WRAP = null, AT = null, AT0 = null, QUIET = null, SAID = {};
  var INERT = "#bl-stage .bl-cell, #bl-stage [data-bl-deps]";
  function mine() { var s = LAB._st; return !!(s && s.def && s.def.id === "function"); }
  function box() {
    if (TIP) return TIP;
    var host = document.createElement("div");
    host.className = "fnx-tiphost";
    document.body.appendChild(host);
    var root = host.attachShadow({ mode: "open" });
    /* the wrapper's own boxes (the page's html and body) would paint its ground at the window's edge: only the tip is seen */
    root.innerHTML = "<style>.lab-app-root,.lab-app-body{visibility:hidden!important}#tip{visibility:visible!important}</style>" +
      LAB.islandHtml('<div class="tip" id="tip" role="tooltip"></div>');
    var c = window.ELAB_SNAPCSS, l = root.querySelector('link[rel="stylesheet"]');
    if (c && c.at === (window.LAB_SNAP || {}).captured_at && root.adoptedStyleSheets && l) {   /* the shared copy; a stale one keeps the link */
      var s = new CSSStyleSheet(); s.replaceSync(c.css); root.adoptedStyleSheets = [s]; l.remove();
    }
    WRAP = root.querySelector(".lab-app-root");
    TIP = root.getElementById("tip");
    return TIP;
  }
  /* a card shows exactly while AT is set, so a move over nothing writes nothing */
  function off() { var was = AT; AT = null; AT0 = null; QUIET = null; if (TIP && was) { TIP.setAttribute("data-show", "false"); TIP.classList.remove("cd"); } }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (ch) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]; }); }
  function cardOf(t) {
    var C = window.__allepCard, k = t.getAttribute("data-tip"), S0 = null;
    if (!C) return null;
    try { S0 = C.subject(t); return S0 ? C.make(S0.ck, S0) : null; }
    catch (e) { if (!SAID[k]) { SAID[k] = 1; console.error("function block: the page's hover card for " + k + " threw: " + (e && e.message)); } return null; }
  }
  function show(t) {
    var tip = box(), h = cardOf(t), plain = h ? null : t.getAttribute("aria-label") || t.getAttribute("data-w");
    if (!h && !plain) return off();
    var V = LAB.view(), host = t.getRootNode().host, cap = (((window.LAB_SNAP || {}).html || {}).attrs || {})["data-skin"] || "";
    if (V && V.opts && V.opts.theme === "dark") WRAP.setAttribute("data-theme", "dark"); else WRAP.removeAttribute("data-theme");
    /* the skin as function.js themed() sets it on the item's island: Apple's material on the card, Today's card as it ships */
    var skin = V && V.skin === "apple" && host && !host.closest(".bl-today-frame") ? "apple" : cap;
    if (skin) WRAP.setAttribute("data-skin", skin); else WRAP.removeAttribute("data-skin");
    tip.classList.toggle("cd", !!h);
    tip.innerHTML = h || esc(plain);
    var bx = t.getBoundingClientRect(), tw = tip.offsetWidth, th = tip.offsetHeight;
    var x = Math.min(window.innerWidth - tw - 8, Math.max(8, bx.left)), y = bx.bottom + 6;
    if (y + th > window.innerHeight - 4) y = Math.max(4, bx.top - th - 6);
    tip.style.left = x + "px"; tip.style.top = y + "px";
    tip.setAttribute("data-show", "true");
    AT = t; AT0 = [bx.left, bx.top];
  }
  /* what is under the pointer, inside an island on the stage: the item that hovers, or null. The search by place runs here, in
     the handler: once an event is dispatched its composed path is empty */
  function itemOf(e) {
    var p = e.composedPath ? e.composedPath() : [e.target], t0 = p[0], r = t0 && t0.getRootNode ? t0.getRootNode() : null;
    if (r && r.host && r.host.closest && r.host.closest("#bl-stage .bl-island") && t0.closest) return t0.closest("[data-tip]");
    var c = e.target && e.target.closest ? e.target.closest(INERT) : null, best = null, ba = Infinity, x = e.clientX, y = e.clientY;
    if (c) [].forEach.call(c.querySelectorAll(".bl-island"), function (h) {
      if (h.shadowRoot) [].forEach.call(h.shadowRoot.querySelectorAll("[data-tip]"), function (n) {
        var b = n.getBoundingClientRect(), a = b.width * b.height;
        if (a > 0 && a < ba && x >= b.left && x <= b.right && y >= b.top && y <= b.bottom) { best = n; ba = a; }
      });
    });
    return best;
  }
  /* the pointer is at e: the card of the item under it, none, or none while it rests in the item's quiet band */
  function at(e) {
    var t = itemOf(e);
    if (QUIET && t === QUIET && QUIET._quiet(e)) return;
    QUIET = null;
    if (!t) return off();
    if (t._quiet && t._quiet(e)) { off(); QUIET = t; return; }
    if (t !== AT) show(t);
  }
  document.addEventListener("mouseover", function (e) { if (mine()) at(e); });
  /* no mouseover reaches the document as the pointer goes from item to item inside one island, crosses an inert cell's drawing,
     or leaves a quiet band over the same item: the moves do */
  document.addEventListener("mousemove", function (e) { if (mine()) at(e); });
  /* a scroll that moves the item (the stage's own) takes its card away; one that leaves it where it was (the kit rolling the rail
     to a lit control) does not. Capture: a scroll anywhere */
  document.addEventListener("scroll", function () {
    if (!AT) return;
    var b = AT.getBoundingClientRect();
    if (!AT.isConnected || Math.abs(b.left - AT0[0]) > 1 || Math.abs(b.top - AT0[1]) > 1) off();
  }, true);
  if (LAB.after) LAB.after.push(off);   /* a redraw takes the item away: its card goes with it */
})();
