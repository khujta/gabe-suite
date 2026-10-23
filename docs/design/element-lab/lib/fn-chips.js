/* The function block's chips, lab-side: the role chip's face and where its letters sit (rail > the role: "the chip's face", "the
 * letters in a chip"), and the hover card's chips (rail > Options > "the hover card's chips"). The operator, 2026-10-22: the words
 * in the role pills "look not centered in the pill, a little bit below the center", and the flags (R, W, a 404) are "too strong",
 * the 404 "in a container that doesn't follow the format of the rest".
 * Off-centre: under the Apple skin a chip takes the system face (Segoe UI on Windows), whose ascent is tall, and a box centred on
 * the font's line puts lowercase letters low (1.2px measured at 12px). "On the small letters" trims the chip's box to a word's
 * x-height and "on the capitals" to its cap height (text-box; digits and R/W always to their cap height), each padded back to
 * the page's height, so the letters sit in the middle whatever the face. A browser that cannot trim (no text-box) draws the chip
 * as the page does.
 * The chips on the hover card: the page draws the flags, the status code and the role's pill solid; their fill is a slider, with
 * the role chip's own rule below half (the letters take the colour, the box a tint), and the status code is the portrait's pill
 * (D-140), not a square.
 * The card's count (rail > the count: "the count's colour"). The operator, 2026-10-22: the count box and fill did "nothing".
 * The page fills the count from --panel, the card's own white, so every fill was white on white; grey and ink fill it
 * from the page's --muted or --ink. Its letters take the card's colour or the ink, whichever has the higher contrast on the box
 * as drawn over the card: a fixed flip at half put white letters on a light grey (Apple's grey is translucent).
 * Then "still nothing" in the words form ("lines: 50"): the page boxes only the badge, so the words form wears the badge's
 * box once a box is picked (the bare box keeps the words as the page draws them); the bare form is the number alone, and
 * the count's rows dim and say so.
 * Today's chips and Today's card stay as they ship. Browser file: ES5. */
(function () {
  var FACE = {
    mono: 'ui-monospace,"Cascadia Mono","SF Mono",Menlo,Consolas,monospace',
    sans: '-apple-system,BlinkMacSystemFont,"Segoe UI Variable Text","Segoe UI",system-ui,Roboto,sans-serif',
    narrow: '"Bahnschrift","DIN Alternate","Roboto Condensed","Arial Narrow",sans-serif'
  };
  var CAN = typeof CSS !== "undefined" && !!CSS.supports && CSS.supports("text-box", "trim-both ex alphabetic");
  /* a chip's box trimmed to its letters (lowercase to ex, digits and capitals to cap), padded back to the height h it had */
  function mid(sel, edge, h) {
    var u = edge === "ex" ? "1ex" : "1cap";
    return sel + "{display:inline-block!important;text-box:trim-both " + edge + " alphabetic;padding-block:calc((" + h + " - " + u + ") / 2)!important}";
  }
  function faces(at, sel) { return Object.keys(FACE).map(function (f) { return at + '[data-fnx-face="' + f + '"] :is(' + sel + "){font-family:" + FACE[f] + "!important}"; }); }

  /* in an island: the card's role chip (.bkrw .jdrw, 1.35em of line), the portrait's pills (1em and 3px each side; a status two
     to a line under a stage, 15px and 1px) and its R/W flags. A word trims to the pick (its small letters, ex, or its capitals,
     cap), a number or R/W to its capitals; a chip that holds a glyph keeps the page's box */
  var A = ".lab-app-root", I = A + "[data-fnx-mid] ", ROLE = ".exw .bkhd .bkrw .jdrw, .expf .cdpill:not(.cdst)";
  function words(e) { var w = A + '[data-fnx-mid="' + e + '"] ';
    return [mid(w + ".exw .bkhd .bkrw .jdrw:not(:has(*))", e, "1.35em"), mid(w + ".expf .cdpill:not(.cdst):not(:has(*))", e, "1em + 6px")]; }
  var ISLAND = faces(A, ROLE).concat(CAN ? words("ex").concat(words("cap"), [
    mid(I + ".expf .cdpill.cdst", "cap", "1em + 6px"),
    mid(I + ".expf .mcst > .mcz .rcrow.dgsib .cdpill.cdst", "cap", "17px"),
    mid(I + ".expf .cdrw", "cap", "1.35em")
  ]) : []).concat(counts()).join("\n");

  /* the count's box filled from a colour the card is not (a filled box: pill, tag, square; an outline takes the colour's line) */
  function counts() {
    var C = A + "[data-fnx-cnt] .exw", FILLED = ":is(.cntbox-pill, .cntbox-tag, .cntbox-square)", N = " .bkhd .bkn.badge";
    return [A + '[data-fnx-cnt="grey"]{--fnx-cnt:var(--muted)}', A + '[data-fnx-cnt="ink"]{--fnx-cnt:var(--ink)}',
      C + FILLED + N + "{background:color-mix(in srgb, var(--fnx-cnt) calc(var(--cnt-a, 100) * 1%), transparent)!important;border-color:color-mix(in srgb, var(--fnx-cnt) 40%, transparent)!important}",
      C + FILLED + N + "[data-fnx-light]{color:var(--panel)!important}",
      C + ".cntbox-outline" + N + "{border-color:var(--fnx-cnt)!important}"];
  }

  /* on the hover card (#tip): the role's pill, the status pill and the R/W flags; the dashboard's card sets its pills on 16px lines.
     The fill: the flags, the status and every pill the page fills from a colour (a role, an op), not an outline or a bare one */
  var T = "#tip[data-fnx-mid] ", F = "#tip[data-fnx-flag] ";
  function tipWords(e) { return mid('#tip[data-fnx-mid="' + e + '"] .cdpill:not(.cdst):not(:has(*))', e, "var(--fnx-ph, 1em) + 6px"); }
  var TIP = faces("#tip", ".cdpill:not(.cdst)").concat(CAN ? [
    '#tip[data-look="board"] .cdpill{--fnx-ph:16px}', tipWords("ex"), tipWords("cap"),
    mid(T + ".cdpill.cdst", "cap", "var(--fnx-ph, 1em) + 6px"),
    mid(T + ".cdrw", "cap", "1.35em")
  ] : []).concat([
    F + ":is(.cdrw, .cdst, [data-fnx-fill]){background:color-mix(in srgb, var(--rwc) calc(var(--fnx-flag) * 1%), transparent)!important;box-shadow:inset 0 0 0 1px color-mix(in srgb, var(--rwc) 50%, transparent)}",
    "#tip[data-fnx-flag][data-fnx-thin] :is(.cdrw, .cdst, [data-fnx-fill]){color:var(--rwc)!important}",
    F + ".cdst{border-radius:999px!important;padding-inline:9px!important}"
  ]).join("\n");

  /* the count's letters by WCAG contrast: the box composited over the first painted ground behind it, against the ink and the card */
  function rgb(c) {
    var m = /color\(srgb ([\d.e-]+) ([\d.e-]+) ([\d.e-]+)(?: \/ ([\d.]+))?\)/.exec(c);
    if (m) return [m[1] * 255, m[2] * 255, m[3] * 255, m[4] == null ? 1 : +m[4]];
    m = /rgba?\(([\d.]+), ([\d.]+), ([\d.]+)(?:, ([\d.]+))?\)/.exec(c || "");
    return m ? [+m[1], +m[2], +m[3], m[4] == null ? 1 : +m[4]] : null;
  }
  function over(top, under) { return [0, 1, 2].map(function (i) { return top[i] * top[3] + under[i] * (1 - top[3]); }).concat(1); }
  function lum(c) { return [0.2126, 0.7152, 0.0722].reduce(function (s, k, i) { var v = c[i] / 255; return s + k * (v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)); }, 0); }
  function ratio(a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
  function ground(n) {
    for (var e = n.parentElement; e; e = e.parentElement) { var c = rgb(getComputedStyle(e).backgroundColor); if (c && c[3] > 0) return over(c, [255, 255, 255, 1]); }
    return [255, 255, 255, 1];
  }
  /* the words form ("lines: 10") takes the badge's box when a box is picked, so the box, colour and fill act on it */
  function boxWords(root, today, V) {
    var on = !today && ((V && V.parts) || {}).count === "words" && ((V && V.opts) || {})["count-box"] !== "bare";
    [].forEach.call(root.querySelectorAll(".exw .bkhd .bkn"), function (n) {
      if (on && !n.classList.contains("badge")) { n.classList.add("badge"); n.setAttribute("data-fnx-boxw", "1"); }
      else if (!on && n.hasAttribute("data-fnx-boxw")) { n.classList.remove("badge"); n.removeAttribute("data-fnx-boxw"); }
    });
  }
  /* the count's rows when the count is the bare number: nothing to box, dimmed, the reason under them */
  function moot() {
    var V = LAB.view(), band = document.querySelector('#bl-rail [data-bl-rrow="el:count"] .bl-band-b');
    if (!band || !V || (V.parts || {}).count !== "bare" || band.querySelector(".fnx-why")) return;
    band.classList.add("fnx-moot");
    var p = document.createElement("p"); p.className = "fnx-why";
    p.textContent = "The bare form is the number alone, with no box: the badge, number or words form takes one (rail > Look > Lines).";
    band.appendChild(p);
  }
  if (typeof document !== "undefined" && window.LAB && LAB.after) LAB.after.push(moot);
  function inks(root) {
    var app = root.querySelector(".lab-app-root"), on = !!(app && app.hasAttribute("data-fnx-cnt"));
    [].forEach.call(root.querySelectorAll(".exw .bkhd .bkn.badge"), function (n) {
      n.removeAttribute("data-fnx-light"); if (!on) return;
      var cs = getComputedStyle(n), box = rgb(cs.backgroundColor), ink = rgb(cs.color), card = ground(n);
      if (!box || !ink) return;
      var drawn = over(box, card);
      if (ratio(card, drawn) > ratio(ink, drawn)) n.setAttribute("data-fnx-light", "1");
    });
  }

  var SHEET = null, EDGE = { letters: "ex", caps: "cap" };
  function set(n, k, v) { if (v) n.setAttribute(k, v); else n.removeAttribute(k); }
  window.FNX_CHIPS = {
    FACE: FACE, tipCss: TIP,   /* inks(root): the count's letters again while the fill slider moves (function.js) */
    /* an island's root (function.js themed()): the picks on every island but Today's, the sheet adopted once */
    island: function (root, app, today, V) {
      var o = (V && V.opts) || {};
      set(app, "data-fnx-face", !today && FACE[o["chip-font"]] ? o["chip-font"] : "");
      set(app, "data-fnx-mid", !today && CAN ? EDGE[o["chip-mid"]] : "");
      set(app, "data-fnx-cnt", !today && /^(grey|ink)$/.test(o["count-tint"]) ? o["count-tint"] : "");
      boxWords(root, today, V);
      if (!root.adoptedStyleSheets || typeof CSSStyleSheet === "undefined") return;
      if (!SHEET) { SHEET = new CSSStyleSheet(); SHEET.replaceSync(ISLAND); }
      if (root.adoptedStyleSheets.indexOf(SHEET) < 0) root.adoptedStyleSheets = root.adoptedStyleSheets.concat([SHEET]);
      inks(root);
    },
    inks: inks,
    /* the hover card once it holds its card (lib/fn-hover.js show()): each R/W flag gets its colour as --rwc, as the status pill has;
       a pill the page filled from its --rwc is marked to follow the slider */
    tip: function (tip, today, V) {
      var o = (V && V.opts) || {}, a = today || o["hover-chips"] == null ? null : +o["hover-chips"];
      set(tip, "data-fnx-face", !today && FACE[o["chip-font"]] ? o["chip-font"] : "");
      set(tip, "data-fnx-mid", !today && CAN ? EDGE[o["chip-mid"]] : "");
      set(tip, "data-fnx-flag", a == null ? "" : "1");
      set(tip, "data-fnx-thin", a != null && a < 50 ? "1" : "");
      if (a == null) return tip.style.removeProperty("--fnx-flag");
      tip.style.setProperty("--fnx-flag", String(a));
      [].forEach.call(tip.querySelectorAll(".cdrw"), function (n) { if (n.style.backgroundColor) n.style.setProperty("--rwc", n.style.backgroundColor); });
      [].forEach.call(tip.querySelectorAll(".cdpill:not(.cdst)"), function (n) { set(n, "data-fnx-fill", n.style.getPropertyValue("--rwc") && n.style.backgroundColor !== "transparent" ? "1" : ""); });
    }
  };
})();
