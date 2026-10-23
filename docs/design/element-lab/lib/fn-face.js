/* The skin's one face on everything the stage draws, and the guard that says when a text is not in it.
 * The operator, 2026-10-22: the portrait's one-line section "doesn't follow the convention about the font of the theme that we
 * are using... probably in other screens as well. Let's check that that doesn't happen." A sweep of every view found the frozen
 * page drawing a few texts off its skin's face: under Apple the minimap's words, the portrait's paths, file chips and field types
 * and the page card's role pill in mono; under the page's own skin the portrait's hints, three lines of the page's card and all of
 * the dashboard's card in the system sans. And the one line was the page's lede, 13 to 14px, beside 12px rows.
 * So the face is set here, not fixed one class at a time: under Apple every text on an island is the page's Apple face (its
 * --ap-ui), under the page's skin the page's mono (#sec-ex --font-mono). A chip face picked on the rail (lib/fn-chips.js) still
 * wins: its rules are more specific. The one line takes its row's type. Today stays as it ships.
 * The guard: under automation (navigator.webdriver: the kit's check, the probes) every text on the stage, the minimap and the
 * hover card is read after each draw, and one off its skin's face is a console error, which fails the check. Browser file: ES5. */
(function () {
  var A = ".lab-app-root";
  var STACK = { ap: '-apple-system,BlinkMacSystemFont,"SF Pro Text","Segoe UI Variable Text","Segoe UI",system-ui,sans-serif',
    mono: "Menlo,Consolas,ui-monospace,monospace" };
  function rules(at) {
    return Object.keys(STACK).map(function (f) { return at + '[data-fnx-sf="' + f + '"], ' + at + '[data-fnx-sf="' + f + '"] *{font-family:' + STACK[f] + "!important}"; });
  }
  var LINE = A + '[data-fnx-sf] #sec-ex .expf .exptsec[data-ps="plain"] > .rcrow.fxline > .v';
  var CSS = rules(A).concat([LINE + "{font-size:inherit!important;font-weight:inherit!important;line-height:inherit!important;letter-spacing:inherit!important}"]).join("\n");
  var SHEET = null;
  function set(n, k, v) { if (v) n.setAttribute(k, v); else n.removeAttribute(k); }
  /* the face a text should be in: the skin's, or none for Today (as it ships) */
  function of(V, today) { return today ? "" : V && V.skin === "apple" ? "ap" : "mono"; }
  function kind(f) {
    return /Segoe UI Variable|SF Pro/.test(f) ? "ap" : /^\s*"?(Menlo|Consolas|ui-monospace|monospace)/i.test(f) || /mono/i.test(f.split(",")[0]) ? "mono" : f.split(",")[0].replace(/"/g, "").trim();
  }
  function flat(f) { return String(f).replace(/["'\s]/g, "").toLowerCase(); }

  /* ---------- the guard ---------- */
  var SEEN = {}, TIMER = 0;
  function walk(root, sf, pick, off) {
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), chip = pick && window.FNX_CHIPS && FNX_CHIPS.FACE ? flat(FNX_CHIPS.FACE[pick] || "") : "";
    for (var t = w.nextNode(); t; t = w.nextNode()) {
      var el = t.parentElement, x = t.textContent.trim();
      if (!el || !x || el.closest("style,script,.bl-sr")) continue;
      var b = el.getBoundingClientRect(), c = getComputedStyle(el);
      if (!b.width || !b.height || c.visibility === "hidden") continue;
      if (chip && flat(c.fontFamily) === chip) continue;   /* a chip in the face picked for it */
      var k = kind(c.fontFamily);
      if (k !== sf) off.push(k + " for " + sf + ": " + el.tagName.toLowerCase() + (el.className && el.className.baseVal === undefined ? "." + String(el.className).trim().split(/\s+/).join(".") : "") + " “" + x.slice(0, 24) + "”");
    }
  }
  function scan() {
    var off = [];
    [].forEach.call(document.querySelectorAll("#bl-stage .bl-island"), function (h) {
      var app = h.shadowRoot && h.shadowRoot.querySelector(A + "[data-fnx-sf]");
      if (app) walk(h.shadowRoot, app.getAttribute("data-fnx-sf"), app.getAttribute("data-fnx-face"), off);
    });
    [].forEach.call(document.querySelectorAll("#bl-stage .fnx-mm[data-fnx-sf]"), function (m) { walk(m, m.getAttribute("data-fnx-sf"), null, off); });
    var th = document.querySelector(".fnx-tiphost"), r = th && th.shadowRoot, wr = r && r.querySelector(A + "[data-fnx-sf]"), tip = r && r.getElementById("tip");
    if (wr && tip && tip.getAttribute("data-show") === "true") walk(tip, wr.getAttribute("data-fnx-sf"), tip.getAttribute("data-fnx-face"), off);
    var fresh = off.filter(function (s) { if (SEEN[s]) return false; SEEN[s] = 1; return true; });
    if (fresh.length) console.error("function block: " + fresh.length + " text(s) off the skin's face (lib/fn-face.js): " + fresh.slice(0, 6).join(" | "));
  }
  function guard() { if (typeof navigator === "undefined" || !navigator.webdriver) return; clearTimeout(TIMER); TIMER = setTimeout(scan, 80); }

  window.FNX_FACE = {
    of: of,
    /* the minimap's face (lib/fn-minimap.js): { k, f } or null for Today */
    stack: function (V, today) { var k = of(V, today); return k ? { k: k, f: STACK[k] } : null; },
    tipCss: rules(A).join("\n"),
    /* an island's root (function.js themed()): its face, the sheet adopted once */
    island: function (root, app, today, V) {
      set(app, "data-fnx-sf", of(V, today));
      if (!root.adoptedStyleSheets || typeof CSSStyleSheet === "undefined") return;
      if (!SHEET) { SHEET = new CSSStyleSheet(); SHEET.replaceSync(CSS); }
      if (root.adoptedStyleSheets.indexOf(SHEET) < 0) root.adoptedStyleSheets = root.adoptedStyleSheets.concat([SHEET]);
    },
    /* the hover card's wrapper (lib/fn-hover.js show()): the dashboard's card takes the skin's face too; Today's as it ships */
    tip: function (wrap, today, V) { set(wrap, "data-fnx-sf", of(V, today)); guard(); },
    guard: guard
  };
  if (typeof document !== "undefined" && window.LAB && LAB.after) LAB.after.push(guard);
})();
