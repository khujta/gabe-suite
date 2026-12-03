/* gabe-skill-guide 0.8: the moving parts of a guide's page, on gabe-artifact's narrated contract.
   - Light and dark: a Mode row in the cog (Auto follows the system, Light, Dark), kept in this browser. The blackboard
     stage is the dark theme's; the stylesheet swaps each still for its light twin. Inside a host's frame (an Artifact)
     the host's toggle owns the theme, so the row is left out.
   - At a glance: five rows the voice steps through; the steps come in one by one and the cost bars grow, again on a replay.
   - What it can do: a segmented control, one capability at a time. The voice's cue k selects tab k; a click, the arrow
     keys, Home and End select any. "Try it live" swaps the stills for the build's own page, loaded from its <template>
     only on a click, so the page rests on finished frames; a tab change or Motion: Paused puts the stills back. The
     live page fits its frame: the frame takes the figure's height, so nothing scrolls inside it and the wheel moves the
     page. The figure's legend sits behind the ⓘ beside the action, a card on hover, on focus or with a tap.
   - How to use it: the slanted words in an ask are slots to type over; Copy puts the ask on the clipboard with your
     words, and <brackets> round a slot left as it was; "See it" opens its capability above.
   - How it works inside: one card on <body> shows the hovered or keyboard-focused item's own card, fixed beside it
     (under it, over it when there is no room below, 8px off every edge) and kept there through a scroll; moving away,
     a blur or Escape closes it. The types bar filters the floors: a click on a type, a group's label or a role
     shows that one alone, a second click shows all again.
   - Waiting on you: Copy answers writes one line per question, the checked option and the note, to paste back in chat. */
(function () {
  "use strict";
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function still() { return reduced || document.documentElement.getAttribute("data-motion") === "off"; }
  window.FXREPLAY = window.FXREPLAY || {};

  /* ── light and dark ── */
  var root = document.documentElement, MKEY = "gabe:skill-guide:mode", dark = window.matchMedia("(prefers-color-scheme: dark)");
  var framed = (function () { try { return window.self !== window.top; } catch (err) { return true; } })();
  function tone() {
    var t = root.getAttribute("data-theme");
    return t === "light" || t === "dark" ? t : (dark.matches ? "dark" : "light");
  }
  /* an anatomy figure carries its theme on .iso: a live page opens, and stays, in the theme on show */
  function toneDoc(doc) { return doc.replace(/(class="iso"\s+data-theme=")(?:dark|light)"/g, "$1" + tone() + '"'); }
  function toneFrames() {
    document.querySelectorAll(".g-view iframe").forEach(function (f) {
      try { f.contentDocument.querySelectorAll(".iso[data-theme]").forEach(function (n) { n.setAttribute("data-theme", tone()); }); } catch (err) { /* not ours to reach */ }
    });
  }
  if (dark.addEventListener) dark.addEventListener("change", toneFrames);
  var skins = document.getElementById("af-skins");
  if (!framed && skins) {
    var MODES = [{ id: "auto", label: "Auto", tip: "Follow the system" }, { id: "light", label: "Light", tip: "Light theme" },
                 { id: "dark", label: "Dark", tip: "Dark theme, the blackboard stage" }];
    var group = document.createElement("div"), seg = document.createElement("div"), legend = document.createElement("p");
    group.className = "af-group"; group.setAttribute("aria-label", "Mode");
    legend.className = "af-legend"; legend.textContent = "Mode";
    seg.className = "af-seg"; seg.id = "g-mode"; seg.setAttribute("role", "radiogroup"); seg.setAttribute("aria-label", "Mode");
    var setMode = function (id) {
      if (id === "light" || id === "dark") root.setAttribute("data-theme", id); else root.removeAttribute("data-theme");
      seg.querySelectorAll(".af-opt").forEach(function (o) { o.setAttribute("aria-checked", String(o.getAttribute("data-id") === id)); });
      toneFrames();
    };
    MODES.forEach(function (m) {
      var b = document.createElement("button"), n = document.createElement("span");
      b.type = "button"; b.className = "af-opt"; b.title = m.tip;
      b.setAttribute("role", "radio"); b.setAttribute("data-id", m.id); b.setAttribute("aria-checked", "false");
      n.className = "af-name"; n.textContent = m.label;
      b.appendChild(n);
      b.addEventListener("click", function () { try { window.localStorage.setItem(MKEY, m.id); } catch (err) { /* private window */ } setMode(m.id); });
      seg.appendChild(b);
    });
    group.appendChild(legend); group.appendChild(seg);
    var before = skins.previousElementSibling;
    skins.parentNode.insertBefore(group, before && before.classList.contains("af-divider") ? before : skins);
    var kept = null;
    try { kept = window.localStorage.getItem(MKEY); } catch (err) { /* private window */ }
    if (kept === "light" || kept === "dark") setMode(kept);
    else seg.querySelector('[data-id="auto"]').setAttribute("aria-checked", "true");
  }

  function flash(btn, word) {
    if (!btn.dataset.label) btn.dataset.label = btn.textContent;
    btn.textContent = word;
    clearTimeout(btn._t);
    btn._t = setTimeout(function () { btn.textContent = btn.dataset.label; }, 1600);
  }
  function copyText(text, btn) {
    function fallback() {
      var ta = document.createElement("textarea"), done = false;
      ta.value = text; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      try { done = document.execCommand("copy"); } catch (err) { done = false; }
      ta.remove();
      flash(btn, done ? "Copied" : "Select and copy");
    }
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { flash(btn, "Copied"); }, fallback);
        return;
      }
    } catch (err) { /* falls through */ }
    fallback();
  }

  /* ── at a glance: the steps come in one by one, then the bars grow; still under reduced motion and Motion: Paused ── */
  var gl = document.querySelector('[data-fx="glance"]');
  if (gl) {
    window.FXREPLAY.glance = function () {
      gl.classList.remove("gl-play");
      void gl.offsetWidth;
      if (still()) return;
      gl.classList.add("gl-play");
      clearTimeout(gl._t);
      gl._t = setTimeout(function () { gl.classList.remove("gl-play"); }, 3200);
    };
  }

  /* ── how to ask for it: the slanted words take your own; Copy takes what you typed, a slot left as it was keeps its
     <brackets>, and an emptied slot puts its words back ── */
  document.querySelectorAll(".gl-uses .g-ask p[data-ask]").forEach(function (p) {
    var sync = function () {
      var out = "";
      p.childNodes.forEach(function (n) {
        if (n.nodeType === 3) { out += n.textContent; return; }
        var t = n.textContent.replace(/\s+/g, " ").trim();
        out += n.classList && n.classList.contains("g-ph") && !n.classList.contains("g-mine") ? "<" + t + ">" : t;
      });
      p.setAttribute("data-ask", out);
    };
    p.querySelectorAll(".g-ph").forEach(function (s) {
      var was = s.getAttribute("data-was");
      s.addEventListener("focus", function () {
        if (s.classList.contains("g-mine")) return;
        var r = document.createRange(); r.selectNodeContents(s);
        var sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(r);
      });
      s.addEventListener("keydown", function (ev) { if (ev.key === "Enter" || ev.key === "Escape") { ev.preventDefault(); s.blur(); } });
      s.addEventListener("input", function () {
        var t = s.textContent.replace(/\s+/g, " ").trim();
        s.classList.toggle("g-mine", t !== "" && t !== was);
        sync();
      });
      s.addEventListener("blur", function () {
        if (!s.textContent.replace(/\s+/g, " ").trim()) { s.textContent = was; s.classList.remove("g-mine"); sync(); }
      });
    });
  });

  /* ── what it can do ── */
  var caps = document.querySelector('[data-fx="caps"]');
  if (caps) {
    var tabs = [].slice.call(caps.querySelectorAll('[role="tab"]'));
    var fig = caps.closest(".fig") || caps;
    var current = Math.max(0, tabs.findIndex(function (t) { return t.getAttribute("aria-selected") === "true"; }));
    var panelOf = function (tab) { return document.getElementById(tab.getAttribute("aria-controls")); };
    var toStill = function (panel) {
      var view = panel.querySelector(".g-view"), btn = panel.querySelector(".g-open"), frame = view && view.querySelector("iframe");
      if (frame) frame.remove();
      if (view) view.querySelectorAll(".g-zoom").forEach(function (im) { im.hidden = false; });
      if (btn) btn.textContent = "Try it live";
    };
    var rise = function () {   /* the class goes once the rise ends: a finished fill computes an identity matrix, not the rest frame's none */
      caps.classList.remove("g-rise");
      clearTimeout(caps._t);
      void caps.offsetWidth;
      if (still()) return;
      caps.classList.add("g-rise");
      caps._t = setTimeout(function () { caps.classList.remove("g-rise"); }, 1000);
    };
    var select = function (i, focus) {
      i = Math.max(0, Math.min(tabs.length - 1, i));
      if (i !== current) {
        tabs.forEach(function (t, j) {
          var on = j === i, p = panelOf(t);
          t.setAttribute("aria-selected", String(on));
          t.tabIndex = on ? 0 : -1;
          if (p) { if (!on) toStill(p); p.hidden = !on; }
        });
        current = i;
        rise();
      }
      if (focus) tabs[i].focus({ preventScroll: true });
    };
    window.FXREPLAY.caps = rise;

    /* the live page fits its frame: its wrapper's margins go, an anatomy legend stays out (it is behind the ⓘ), and the
       frame takes the height of what is left. An anatomy figure keeps the width it was drawn for (its .iso-page rule),
       scaled to the frame as its still is, so its corner labels never run into each other; a change of width rescales it
       and the frame follows */
    var FIT = "html,body{overflow:hidden!important;background:transparent!important;height:auto!important;min-height:0!important}" +
              ".iso-page{width:auto!important;max-width:none!important;margin:0 auto!important;padding:0!important}" +
              ".iso-figure{margin:0!important}.iso-legend{display:none!important}";
    var FLOOR = 0.5;
    var drawnAt = function (doc) { var m = /\.iso-page\{width:min\((\d+)px/.exec(doc); return m ? +m[1] : 0; };
    var size = function (f, d) {
      var pg = f._w && d.querySelector(".iso-page");
      if (pg) {
        pg.style.setProperty("width", f._w + "px", "important");
        pg.style.zoom = String(Math.min(1, f.clientWidth / f._w));
      } else {   /* any other page wider than its frame scales to fit, as its still does: its widest sideways scroller is
                    measured at its natural width, again each time the page resizes and once its fonts are in, so nothing
                    scrolls inside the frame. The scale stops at FLOOR: past it the page's own scroller keeps its scroll,
                    since one very wide block would otherwise shrink the whole page past reading */
        d.documentElement.style.zoom = "1";
        var over = 0;
        d.querySelectorAll("*").forEach(function (n) {
          var ox = d.defaultView.getComputedStyle(n).overflowX;
          if ((ox === "auto" || ox === "scroll") && n.scrollWidth > n.clientWidth + 1) over = Math.max(over, n.scrollWidth - n.clientWidth);
        });
        f._n = d.documentElement.clientWidth + over;
        d.documentElement.style.zoom = String(Math.max(FLOOR, Math.min(1, f.clientWidth / (f._n + 4))));
      }
      var h = Math.ceil(d.body.getBoundingClientRect().height);
      if (h > 40) { f.style.aspectRatio = "auto"; f.style.height = h + "px"; }
    };
    var fit = function (f) {
      var d = null;
      try { d = f.contentDocument; } catch (err) { /* not ours to reach */ }
      if (!d || !d.body) return;
      if (!d.getElementById("g-fit")) {
        var st = d.createElement("style");
        st.id = "g-fit"; st.textContent = FIT;
        (d.head || d.documentElement).appendChild(st);
        var RO = f.contentWindow && f.contentWindow.ResizeObserver;
        if (RO) new RO(function () { size(f, d); }).observe(d.body);
        if (d.fonts && d.fonts.ready) d.fonts.ready.then(function () { size(f, d); });
      }
      size(f, d);
    };

    /* ⓘ: the figure's legend in a card, open while the pointer or the focus is on the icon or the card; a tap pins it,
       a second tap, a tap elsewhere or Escape closes it. It opens upward when there is no room below. */
    caps.querySelectorAll(".g-info").forEach(function (b) {
      var card = document.getElementById(b.getAttribute("aria-controls")), pinned = false, t = 0;
      if (!card) return;
      var show = function () {
        clearTimeout(t);
        if (!card.hidden) return;
        card.hidden = false; card.classList.remove("g-up");
        b.setAttribute("aria-expanded", "true");
        var r = card.getBoundingClientRect();
        if (r.bottom > window.innerHeight - 8 && b.getBoundingClientRect().top > r.height + 16) card.classList.add("g-up");
      };
      var hide = function (now) {
        clearTimeout(t);
        var go = function () { if (pinned) return; card.hidden = true; b.setAttribute("aria-expanded", "false"); };
        if (now) go(); else t = setTimeout(go, 160);
      };
      [b, card].forEach(function (n) {
        n.addEventListener("mouseenter", show);
        n.addEventListener("mouseleave", function () { hide(); });
      });
      b.addEventListener("focus", show);
      b.addEventListener("blur", function () { hide(); });
      b.addEventListener("click", function () { pinned = !pinned; if (pinned) show(); else hide(true); });
      document.addEventListener("keydown", function (ev) { if (ev.key === "Escape" && !card.hidden) { pinned = false; hide(true); } });
      document.addEventListener("click", function (ev) {
        if (pinned && !b.contains(ev.target) && !card.contains(ev.target)) { pinned = false; hide(true); }
      });
    });

    caps.addEventListener("click", function (ev) {
      var tab = ev.target.closest('[role="tab"]');
      if (tab) { caps.classList.add("g-picked"); return select(tabs.indexOf(tab)); }
      var open = ev.target.closest(".g-open");
      if (!open) return;
      var panel = open.closest(".g-cap"), view = panel.querySelector(".g-view"), tpl = view.querySelector("template");
      if (view.querySelector("iframe")) return toStill(panel);
      if (!tpl) return;
      var live = tpl.content.cloneNode(true), lf = live.querySelector("iframe");
      if (lf) {
        lf.srcdoc = toneDoc(lf.srcdoc);
        lf._w = drawnAt(lf.srcdoc);
        var shown = [].filter.call(view.querySelectorAll("img"), function (im) { return im.offsetHeight > 0; })[0];
        if (shown) lf.style.height = shown.offsetHeight + "px";   // the still's height until the figure is measured: the page holds still
        lf.addEventListener("load", function () { fit(lf); });
      }
      view.appendChild(live);
      view.querySelectorAll(".g-zoom").forEach(function (im) { im.hidden = true; });
      open.textContent = "Back to the still";
    });
    caps.querySelector('[role="tablist"]').addEventListener("keydown", function (ev) {
      var go = { ArrowRight: current + 1, ArrowLeft: current - 1, Home: 0, End: tabs.length - 1 }[ev.key];
      if (go === undefined) return;
      ev.preventDefault();
      if (go < 0) go = tabs.length - 1;
      if (go >= tabs.length) go = 0;
      caps.classList.add("g-picked");
      select(go, true);
    });
    /* the voice: the engine sets data-step on the figure; cue k (from 1) selects tab k. When the voice leaves the
       section (another clip, Stop, the end) the engine takes data-step away and the figure goes back to its rest
       frame, tab 1, unless the reader picked a tab (0.8.1, 2026-11-07: Stop left the last cued tab up, and a still in
       tab 1 stayed hidden) */
    if (window.MutationObserver) new MutationObserver(function () {
      var s = fig.getAttribute("data-step");
      if (s === null) { if (!caps.classList.contains("g-picked")) select(0); return; }
      caps.classList.remove("g-picked");
      select(Math.max(1, +s) - 1);
    }).observe(fig, { attributes: true, attributeFilter: ["data-step"] });

    document.querySelectorAll(".g-see").forEach(function (see) {
      see.addEventListener("click", function () {
        caps.classList.add("g-picked");
        select(+see.getAttribute("data-cap") - 1, true);
        fig.scrollIntoView({ behavior: still() ? "auto" : "smooth", block: "start" });
      });
    });
  }

  window.__rebuildMotion = function () {   /* the cog's Motion toggle: replay every stage; Paused puts the stills back */
    for (var k in window.FXREPLAY) window.FXREPLAY[k]();
    if (document.documentElement.getAttribute("data-motion") === "off")
      document.querySelectorAll(".g-cap").forEach(function (p) {
        var f = p.querySelector(".g-view iframe"), b = p.querySelector(".g-open");
        if (f) f.remove();
        p.querySelectorAll(".g-view .g-zoom").forEach(function (im) { im.hidden = false; });
        if (b) b.textContent = "Try it live";
      });
  };

  /* ── how it works inside ── */
  /* One card for the whole page, hung on <body> and filled from the hovered (or keyboard-focused) item's own card. It sits
     below the item or above it and follows it on scroll. Out of the figure, a cue never dims it (the engine fades a part
     to .32 and a child cannot undo that), and a click leaves nothing pinned. */
  var pop = null, cur = null, tick = 0;
  function hostOf(el) { return el && el.closest ? el.closest(".tpc-has") : null; }
  function cardOf(host) {
    for (var i = 0; i < host.children.length; i++) if (host.children[i].classList.contains("tpc")) return host.children[i];
    return null;
  }
  function hide() { if (cur) cur.removeAttribute("aria-describedby"); cur = null; if (pop) pop.classList.remove("tpc-open"); }
  function place() {
    if (!cur) return;
    var r = cur.getBoundingClientRect(), W = window.innerWidth, H = window.innerHeight;
    if (r.bottom < 0 || r.top > H) return hide();
    var cw = pop.offsetWidth, ch = pop.offsetHeight, y = r.bottom + 8;
    if (y + ch > H - 8 && r.top - ch - 8 > 8) y = r.top - ch - 8;
    pop.style.left = Math.max(8, Math.min(r.left, W - cw - 8)) + "px";
    pop.style.top = Math.max(8, Math.min(y, H - ch - 8)) + "px";
  }
  function show(host) {
    var c = cardOf(host);
    if (!c) return;
    if (!pop) { pop = document.createElement("div"); pop.className = "tpc tpc-pop"; pop.id = "tpc-pop"; pop.setAttribute("role", "tooltip"); document.body.appendChild(pop); }
    if (cur !== host) { if (cur) cur.removeAttribute("aria-describedby"); cur = host; pop.innerHTML = c.innerHTML; host.setAttribute("aria-describedby", "tpc-pop"); }
    pop.classList.add("tpc-open"); place();
  }
  document.addEventListener("mouseover", function (ev) { var t = hostOf(ev.target); if (t) show(t); else if (cur && !cur.matches(":focus-visible")) hide(); }, true);
  document.addEventListener("focusin", function (ev) { var t = hostOf(ev.target); if (t && t.matches(":focus-visible")) show(t); }, true);
  document.addEventListener("focusout", function (ev) { if (cur && ev.target === cur && !cur.matches(":hover")) hide(); }, true);
  document.addEventListener("keydown", function (ev) { if (ev.key === "Escape" && cur) hide(); });
  window.addEventListener("scroll", function () {
    if (!cur || tick) return;
    tick = requestAnimationFrame(function () { tick = 0; if (cur && (cur.matches(":hover") || cur.matches(":focus-visible"))) place(); else hide(); });
  }, { passive: true, capture: true });
  window.addEventListener("resize", function () { if (cur) place(); });
  function each(el, sel, fn) { Array.prototype.forEach.call(el.querySelectorAll(sel), fn); }
  document.querySelectorAll(".g-in .tp").forEach(function (tp) {
    var F = "all";
    function apply() {
      tp.setAttribute("data-tp-on", F);
      each(tp, "[data-tk]", function (el) { el.classList.toggle("tp-off", F !== "all" && (" " + el.getAttribute("data-tk") + " ").indexOf(" " + F + " ") < 0); });
      each(tp, "[data-tp-f][aria-pressed]", function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-tp-f") === F ? "true" : "false"); });
      each(tp, ".tp-grp", function (g) { g.classList.toggle("tp-off", F !== "all" && !g.querySelector("[data-tk]:not(.tp-off)")); });
      each(tp, ".tp-floor", function (fl) { fl.classList.toggle("tp-none", F !== "all" && !fl.querySelector(".tp-band-b [data-tk]:not(.tp-off)")); });
    }
    tp.addEventListener("click", function (ev) {
      var b = ev.target.closest("[data-tp-f]");
      if (!b) return;
      ev.preventDefault();
      var f = b.getAttribute("data-tp-f");
      F = F === f ? "all" : f;
      apply();
    });
  });

  /* ── how to use it ── */
  document.querySelectorAll(".g-copy-ask").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var p = btn.parentNode.querySelector("[data-ask]");
      if (p) copyText(p.getAttribute("data-ask"), btn);
    });
  });

  /* ── waiting on you ── */
  var copy = document.querySelector(".g-copy");
  if (copy) copy.addEventListener("click", function () {
    var lines = [];
    document.querySelectorAll(".g-asks > li").forEach(function (li, i) {
      var q = li.querySelector(".q"), on = li.querySelector("input:checked"), note = li.querySelector(".g-note-in");
      var line = (i + 1) + ". " + (q ? q.textContent : "") + " → " + (on ? on.value : "(none)");
      if (note && note.value.trim()) line += " — note: " + note.value.trim();
      lines.push(line);
    });
    var text = lines.join("\n"), out = document.querySelector(".g-copied");
    if (out) { out.textContent = text; out.hidden = false; }
    copyText(text, copy);
  });
})();
