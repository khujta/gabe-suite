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
 * is, as the kit finds the field it lights.
 * The card's face is an option (rail > Options > the hover card): the page's, or the dashboard's (his, 2026-10-22: the claude-lab
 * panel's card "flows better and has a better layout"): that card's glass, its type a step larger (13 and 15px, 18px lines), 240 to
 * 400px wide, the kind a quiet word, the rows on the card with hairlines between groups instead of a grey inset, and the brief line
 * under the name in italics. The brief line is the card's own: a function's one line (the portrait's, D-139, its name cut since
 * the head says it) with its docstring as "in its own words", else the card's line on what the thing is, else its first sentence
 * row. The chips on either face follow the rail (lib/fn-chips.js): the role's face and letters, the flags' fill and the status
 * code's pill. In the light theme every face goes light by the rail (lib/fn-day.js: the page's light set, Apple's light material,
 * a light glass); the page's own card is dark in both themes (D-088). Browser file: ES5. */
(function () {
  var TIP = null, WRAP = null, AT = null, AT0 = null, QUIET = null, SAID = {}, S0 = null;
  var INERT = "#bl-stage .bl-cell, #bl-stage [data-bl-deps]";
  /* the dashboard's card (claude-lab/panel-setup.html: .tip.cd, tarjetaInfo, its dark tokens), dark as the page's card is (D-088),
     light in the light theme by lib/fn-day.js. An id in every selector: it outranks the page's card rules, none of which holds one */
  var B = '#tip[data-look="board"]', BOARD = [
    B + "{--cd-panel:rgb(28 28 30/.8);--cd-ink:#f2f2f7;--cd-muted:#c7c7cc;--cd-line:rgba(235,235,245,.14);--cd-edge:#98989d;--cd-chip:rgba(120,120,128,.18);" +
      '--cd-ui:-apple-system,BlinkMacSystemFont,"SF Pro Text",system-ui,"Segoe UI",sans-serif;--cd-mono:ui-monospace,"SF Mono","Cascadia Mono",Menlo,Consolas,monospace;' +
      "background:var(--cd-panel);-webkit-backdrop-filter:blur(20px) saturate(180%);backdrop-filter:blur(20px) saturate(180%);border:0;border-radius:16px;padding:12px 16px;" +
      "box-shadow:inset 0 0 0 1px rgba(255,255,255,.1),0 1px 1px rgba(0,0,0,.3),0 8px 24px rgba(0,0,0,.5);min-width:240px;max-width:min(400px,calc(100vw - 16px));" +
      "font:400 13px/18px var(--cd-ui);color:var(--cd-ink)}",
    B + " .cdh b{font:600 15px/20px var(--cd-ui);letter-spacing:-.01em}",
    B + " .cdh .cdv{padding:0 0 0 8px;background:none;border-radius:0;font:500 13px/20px var(--cd-ui);text-transform:none;letter-spacing:0;color:var(--cd-edge);align-self:center}",
    B + " :is(.cdl,.cdr){margin-top:8px;gap:4px 8px;font:400 13px/18px var(--cd-ui);color:var(--cd-ink)}",
    B + " .cdl{flex-wrap:nowrap;align-items:flex-start}",
    B + " .cdi{color:var(--cd-muted);min-height:18px}",
    B + " .cdt{color:var(--cd-ink)}",
    B + " .cdbrief .cdt{font-style:italic}",
    B + " .cdsep{border-top:1px solid var(--cd-line);margin:12px 0 0}",
    B + " .cdd{margin-top:10px;padding:8px 0 0;border:0;border-top:1px solid var(--cd-line);border-radius:0;background:none}",
    B + " .cdsep+.cdd{margin-top:8px;padding-top:0;border-top:0}",
    B + " .cdsep+.cdr{margin-top:10px}",
    B + " .cdd .io>i{font:600 13px/18px var(--cd-ui);text-transform:none;letter-spacing:0;color:var(--cd-muted);padding-top:0}",
    B + " .cdw{margin-top:6px;font:400 13px/18px var(--cd-ui);color:var(--cd-ink)}",
    B + " .cdwd{color:var(--cd-muted)}",
    B + " .cdwn{font:600 12px/18px var(--cd-mono)}",
    B + " :is(.cdwt,.cdlt,.cdcode){font:400 12px/18px var(--cd-mono);color:var(--cd-muted);opacity:1}",
    B + " .cdq{font:italic 400 13px/18px var(--cd-ui);color:var(--cd-ink)}",
    B + " :is(.cdpill,.cdfp){font-family:var(--cd-ui);font-size:13px;line-height:16px}",
    B + " .cdch{border-radius:6px;border-color:transparent;background:var(--cd-chip)}",
    B + " :is(.cdfoot,.cdabout){margin-top:12px;padding-top:8px;border-top:1px solid var(--cd-line)}",
    B + " .cdfoot{font:400 12px/16px var(--cd-ui);color:var(--cd-muted)}",
    B + " .cdabout .cdl{font:400 12px/16px var(--cd-ui);opacity:1}",
    B + " .cdabout .cdl .cdt{color:var(--cd-muted)}"
  ].join("\n");
  var SVG = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:block">';
  var G_SEARCH = SVG + '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>', G_INFO = SVG + '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></svg>';
  function mine() { var s = LAB._st; return !!(s && s.def && s.def.id === "function"); }
  function box() {
    if (TIP) return TIP;
    var host = document.createElement("div");
    host.className = "fnx-tiphost";
    document.body.appendChild(host);
    var root = host.attachShadow({ mode: "open" });
    /* the wrapper's own boxes (the page's html and body) would paint its ground at the window's edge: only the tip is seen */
    root.innerHTML = "<style>.lab-app-root,.lab-app-body{visibility:hidden!important}#tip{visibility:visible!important}\n" + BOARD +
      "\n" + (window.FNX_CHIPS ? FNX_CHIPS.tipCss : "") + "\n" + (window.FNX_DAY ? FNX_DAY.tipCss : "") + "\n" + (window.FNX_FACE ? FNX_FACE.tipCss : "") + "</style>" +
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
    var C = window.__allepCard, k = t.getAttribute("data-tip");
    S0 = null;
    if (!C) return null;
    try { S0 = C.subject(t); return S0 ? C.make(S0.ck, S0) : null; }
    catch (e) { if (!SAID[k]) { SAID[k] = 1; console.error("function block: the page's hover card for " + k + " threw: " + (e && e.message)); } return null; }
  }
  function line(cls, svg, text) {
    var d = document.createElement("div");
    d.className = "cdl " + cls; d.innerHTML = '<span class="cdi">' + svg + '</span><span class="cdt"></span>'; d.lastChild.textContent = text;
    return d;
  }
  /* the dashboard's anatomy on the page's card: the brief line under the head, in italics, and a function's docstring after it */
  function board(tip, S) {
    var c = tip.querySelector(".cdc"), hd = c && c.querySelector(".cdh"), say = "", own = "", gone = null;
    if (!hd) return;
    if (S && S.ck === "fn" && S.c && S.it && typeof fxPlain === "function") {
      try {
        var b = document.createElement("div"), r, nm = (hd.querySelector("b") || {}).textContent || "";
        fxPlain(b, S.c, S.it); r = b.querySelector(".fxline .v") || b.querySelector(".fxline");
        say = r ? r.textContent.replace(/\s+/g, " ").trim() : "";
        if (nm && say.indexOf(nm + " ") === 0) say = say.slice(nm.length + 1);
      } catch (e) { if (!SAID.fx) { SAID.fx = 1; console.error("function block: the one line for the dashboard's card threw: " + (e && e.message)); } }
      if (S.c.doc) own = String(S.c.doc).replace(/\s+/g, " ").trim();
    }
    if (!say && (gone = c.querySelector(".cdl[data-about]"))) say = gone.textContent.trim();
    if (!say) {
      var w = c.querySelector(".cdd > .cdw:not([hidden])");
      if (w && w.querySelector(".cdwv") && !w.querySelector(".cdwd, .cdch")) { say = w.textContent.trim(); gone = w; }
    }
    if (gone) {
      var p = gone.parentNode; gone.remove();
      if (p && p !== c && !p.querySelector(".cdl, .cdw:not([hidden]), .io:not([hidden])")) p.remove();
    }
    var at = hd;
    if (say) { at = line("cdbrief", G_SEARCH, say); hd.parentNode.insertBefore(at, hd.nextSibling); }
    if (own) hd.parentNode.insertBefore(line("cdown", G_INFO, "In its own words: “" + (own.length > 180 ? own.slice(0, 179) + "…" : own) + "”"), at.nextSibling);
  }
  function show(t) {
    var tip = box(), h = cardOf(t), plain = h ? null : t.getAttribute("aria-label") || t.getAttribute("data-w");
    if (!h && !plain) return off();
    var V = LAB.view(), host = t.getRootNode().host, cap = (((window.LAB_SNAP || {}).html || {}).attrs || {})["data-skin"] || "";
    if (V && V.opts && V.opts.theme === "dark") WRAP.setAttribute("data-theme", "dark"); else WRAP.removeAttribute("data-theme");
    /* the skin as function.js themed() sets it on the item's island: Apple's material on the card, Today's card as it ships. The
       dashboard's card brings its own face, so it takes none (Today's card stays as it ships) */
    var look = V && V.opts && V.opts["hover-card"] === "board" && h && host && !host.closest(".bl-today-frame") ? "board" : "";
    var skin = look ? "" : V && V.skin === "apple" && host && !host.closest(".bl-today-frame") ? "apple" : cap;
    if (skin) WRAP.setAttribute("data-skin", skin); else WRAP.removeAttribute("data-skin");
    if (look) tip.setAttribute("data-look", look); else tip.removeAttribute("data-look");
    if (window.FNX_DAY) FNX_DAY.tip(WRAP, !host || !!host.closest(".bl-today-frame"), V);   /* its own light or dark */
    if (window.FNX_FACE) FNX_FACE.tip(WRAP, !host || !!host.closest(".bl-today-frame"), V);   /* the skin's one face, the dashboard's card too */
    tip.classList.toggle("cd", !!h);
    tip.innerHTML = h || esc(plain);
    if (look) board(tip, S0);
    /* the chips as the rail sets them (lib/fn-chips.js): the role's face and letters, the flags' fill; Today's as it ships */
    if (window.FNX_CHIPS) FNX_CHIPS.tip(tip, !host || !!host.closest(".bl-today-frame"), V);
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
