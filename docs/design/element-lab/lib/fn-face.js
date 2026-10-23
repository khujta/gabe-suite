/* The skin's one face on everything the stage draws, and the guard that says when a text is not in it.
 * The operator, 2026-10-22: the portrait's one-line section "doesn't follow the convention about the font of the theme that we
 * are using... probably in other screens as well. Let's check that that doesn't happen." A sweep of every view found the frozen
 * page drawing a few texts off its skin's face: under Apple the minimap's words, the portrait's paths, file chips and field types
 * and the page card's role pill in mono; under the page's own skin the portrait's hints, three lines of the page's card and all of
 * the dashboard's card in the system sans. And the one line was the page's lede, 13 to 14px, beside 12px rows.
 * So the face is set here, not fixed one class at a time: under Apple every text on an island is the page's Apple face (its
 * --ap-ui), under the page's skin the page's mono (#sec-ex --font-mono). A chip face picked on the rail (lib/fn-chips.js) still
 * wins: its rules are more specific. The one line takes its row's type. Today stays as it ships.
 * The one line's own type (rail > Elements, its row's band). The operator, 2026-10-23: "since it's a definition ... allow me to
 * modify the font and also use italic, and maybe use a bigger font". Its face, italic, size, and whether its own words (the row
 * under it) take them too. A face picked there sets the line off the skin's face on purpose: the guard reads it against the pick.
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
  /* the one line's picks: on the line, or on the section's rows when its own words take them too */
  var PLF = { sans: STACK.ap, mono: STACK.mono, serif: 'Georgia,"Times New Roman",serif', narrow: '"Bahnschrift","DIN Alternate","Roboto Condensed","Arial Narrow",sans-serif' };
  var PLS0 = "12", ONE = '.exptsec[data-ps="plain"] > .rcrow.fxline > .v', SEC = '.exptsec[data-ps="plain"] > .rcrow > .v';
  function pl(cond, decl) {
    var a = A + "[data-fnx-sf]" + cond + " #sec-ex .expf ", b = A + "[data-fnx-sf]" + cond + '[data-fnx-plr="section"] #sec-ex .expf ';
    return [a + ONE, a + ONE + " *", b + SEC, b + SEC + " *"].join(", ") + "{" + decl + "}";
  }
  var PICKS = Object.keys(PLF).map(function (f) { return pl('[data-fnx-plf="' + f + '"]', "font-family:" + PLF[f] + "!important"); })
    .concat([pl("[data-fnx-pli]", "font-style:italic!important"), pl("[data-fnx-pls]", "font-size:var(--fnx-pls)!important")]);
  var CSS = rules(A).concat([LINE + "{font-size:inherit!important;font-weight:inherit!important;line-height:inherit!important;letter-spacing:inherit!important}"], PICKS).join("\n");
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
  function walk(root, sf, pick, off, line) {
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), chip = pick && window.FNX_CHIPS && FNX_CHIPS.FACE ? flat(FNX_CHIPS.FACE[pick] || "") : "";
    for (var t = w.nextNode(); t; t = w.nextNode()) {
      var el = t.parentElement, x = t.textContent.trim();
      if (!el || !x || el.closest("style,script,.bl-sr")) continue;
      var b = el.getBoundingClientRect(), c = getComputedStyle(el);
      if (!b.width || !b.height || c.visibility === "hidden") continue;
      if (chip && flat(c.fontFamily) === chip) continue;   /* a chip in the face picked for it */
      if (line && flat(c.fontFamily) === line.f && el.closest(line.sel)) continue;   /* the one line in the face picked for it */
      var k = kind(c.fontFamily);
      if (k !== sf) off.push(k + " for " + sf + ": " + el.tagName.toLowerCase() + (el.className && el.className.baseVal === undefined ? "." + String(el.className).trim().split(/\s+/).join(".") : "") + " “" + x.slice(0, 24) + "”");
    }
  }
  function scan() {
    var off = [];
    [].forEach.call(document.querySelectorAll("#bl-stage .bl-island"), function (h) {
      var app = h.shadowRoot && h.shadowRoot.querySelector(A + "[data-fnx-sf]");
      var f = app && PLF[app.getAttribute("data-fnx-plf")];
      if (app) walk(h.shadowRoot, app.getAttribute("data-fnx-sf"), app.getAttribute("data-fnx-face"), off, f ? { f: flat(f), sel: app.hasAttribute("data-fnx-plr") ? SEC : ONE } : null);
    });
    [].forEach.call(document.querySelectorAll("#bl-stage .fnx-mm[data-fnx-sf]"), function (m) { walk(m, m.getAttribute("data-fnx-sf"), null, off); });
    var th = document.querySelector(".fnx-tiphost"), r = th && th.shadowRoot, wr = r && r.querySelector(A + "[data-fnx-sf]"), tip = r && r.getElementById("tip");
    if (wr && tip && tip.getAttribute("data-show") === "true") walk(tip, wr.getAttribute("data-fnx-sf"), tip.getAttribute("data-fnx-face"), off);
    var fresh = off.filter(function (s) { if (SEEN[s]) return false; SEEN[s] = 1; return true; });
    if (fresh.length) console.error("function block: " + fresh.length + " text(s) off the skin's face (lib/fn-face.js): " + fresh.slice(0, 6).join(" | "));
  }
  /* the size slider's value on the stage while the thumb moves (lib/opt-slider.js), Today's as it ships */
  function live(v) {
    [].forEach.call(document.querySelectorAll("#bl-stage .bl-island"), function (h) {
      var app = !h.closest(".bl-today-frame") && h.shadowRoot && h.shadowRoot.querySelector(A + "[data-fnx-sf]");
      if (app) { app.setAttribute("data-fnx-pls", String(v)); app.style.setProperty("--fnx-pls", v + "px"); }
    });
  }
  /* "ab" in a face, upright or italic: a value's glyph */
  function ab(f, it) {
    return '<text x="12" y="16.5" text-anchor="middle" font-size="13" font-weight="700" stroke="none" fill="currentColor"' + (it ? ' font-style="italic"' : "") + " font-family='" + (f || "inherit") + "'>ab</text>";
  }
  function guard() { if (typeof navigator === "undefined" || !navigator.webdriver) return; clearTimeout(TIMER); TIMER = setTimeout(scan, 80); }

  window.FNX_FACE = {
    of: of,
    /* the minimap's face (lib/fn-minimap.js): { k, f } or null for Today */
    stack: function (V, today) { var k = of(V, today); return k ? { k: k, f: STACK[k] } : null; },
    tipCss: rules(A).join("\n"),
    /* an island's root (function.js themed()): its face, the sheet adopted once */
    island: function (root, app, today, V) {
      var o = (!today && V && V.opts) || {}, sz = o["plain-size"] && String(o["plain-size"]) !== PLS0 ? String(o["plain-size"]) : "";
      set(app, "data-fnx-sf", of(V, today));
      set(app, "data-fnx-plf", PLF[o["plain-face"]] ? o["plain-face"] : "");
      set(app, "data-fnx-pli", o["plain-italic"] === "italic" ? "italic" : "");
      set(app, "data-fnx-plr", o["plain-rows"] === "section" ? "section" : "");
      set(app, "data-fnx-pls", sz);
      if (sz) app.style.setProperty("--fnx-pls", sz + "px"); else app.style.removeProperty("--fnx-pls");
      if (!root.adoptedStyleSheets || typeof CSSStyleSheet === "undefined") return;
      if (!SHEET) { SHEET = new CSSStyleSheet(); SHEET.replaceSync(CSS); }
      if (root.adoptedStyleSheets.indexOf(SHEET) < 0) root.adoptedStyleSheets = root.adoptedStyleSheets.concat([SHEET]);
    },
    /* the hover card's wrapper (lib/fn-hover.js show()): the dashboard's card takes the skin's face too; Today's as it ships */
    tip: function (wrap, today, V) { set(wrap, "data-fnx-sf", of(V, today)); guard(); },
    guard: guard,
    /* the one line's options, in its row's band (function.js splices them in after the row's form): vals and steps are its helpers */
    options: function (vals, steps) {
      LAB.icons({ italic: '<line x1="19" x2="10" y1="4" y2="4"/><line x1="14" x2="5" y1="20" y2="20"/><line x1="15" x2="9" y1="4" y2="20"/>' });
      function at(o) { o.on = ["over.plain", "over.plain.plain"]; o.when = { view: ["over", "all"] }; o.only = ["console", "portrait"]; return o; }
      var also = " Its own words, the row under it, take it too when that is picked. Today stays as it ships.";
      return [
        at({ id: "plain-face", name: "the one line: face", icon: "type", def: "skin",
          about: "The face of the Overview's one line, a definition (lib/fn-face.js). The skin's is the face every other text wears: the Apple face under Apple, the page's mono under its own skin. Any other is picked for this line alone." + also,
          values: vals([["skin", "the skin's", "The skin's face, as every other text.", "@type"], ["sans", "system", "The system face: SF on a Mac, Segoe UI on Windows.", ab(PLF.sans)],
            ["mono", "mono", "A fixed-width face: Menlo or Consolas.", ab(PLF.mono)], ["serif", "serif", "Georgia: a serif, the face a dictionary sets a definition in.", ab(PLF.serif)],
            ["narrow", "condensed", "A condensed face: Bahnschrift on Windows, DIN Alternate on a Mac.", ab(PLF.narrow)]]) }),
        at({ id: "plain-italic", name: "the one line: italic", icon: "italic", def: "upright", about: "The one line upright, as its row, or in italic, as a definition is often set." + also,
          values: vals([["upright", "upright", "Upright, as every row.", ab(null)], ["italic", "italic", "In italic.", ab(null, true)]]) }),
        at({ id: "plain-size", name: "the one line: size", icon: "ruler", def: PLS0, slide: { unit: "px", live: live }, values: steps(12, 20, 1, "px"),
          about: "The one line's size: 12px is its row's, as every row of the portrait; up to 20px, a lede over the rows." + also }),
        at({ id: "plain-rows", name: "the one line: its own words too", icon: "rows-3", def: "line",
          about: "Whether the line's face, italic and size reach its own words too: the row under it, the function's own docstring.",
          values: vals([["line", "the one line", "The one line alone; its own words keep their row's type.", "@minus"], ["section", "and its own words", "The row under it takes the same face, italic and size.", "@rows-3"]]) })
      ];
    }
  };
  if (typeof document !== "undefined" && window.LAB && LAB.after) LAB.after.push(guard);
})();
