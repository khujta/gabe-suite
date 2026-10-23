/* The light theme's own looks (rail > Options: "the portrait in light", "the minimap in light", "the card's name in light").
 * The operator, 2026-10-22: in light "the name is too dark, and the mini map and the portrait are still on dark mode".
 * The frozen page has no light portrait: it draws it "a dark panel in the light theme too" (all-endpoints.html, #sec-ex .expf),
 * and the minimap's disc is the station's, dark in either theme (lib/fn-minimap.js draws its light disc). Light gives the
 * portrait the page's own light set, the one its dark set mirrors (.ust: panel, ink, line, muted, edge, red, chip); the four
 * flow colours (in, out, a dependency, a binding) have no light value on the page and keep their hues a step darker, so they
 * hold on white. The name: the page's ink at 900, its soft ink, or the soft ink at 700.
 * Each pick acts in the light theme only; the dark theme and Today stay as they ship. Browser file: ES5. */
(function () {
  var A = ".lab-app-root", DAY = ':not([data-theme="dark"])';
  var PF = A + '[data-fnx-pf="light"]' + DAY + " #sec-ex .expf{" + [
    "--panel:#ffffff", "--card:#ffffff", "--ink:#182031", "--ink-soft:#3d4756", "--muted:#67718a", "--line:#d5dbe8", "--rule:#d5dbe8",
    "--raised:#f6f7f9", "--chip-bg:#eef1f6", "--ground:#f6f7f9", "--nav-bg:#f6f7f9", "--accent:#4f46e5", "--alert:#a3470a",
    "--cd-panel:#ffffff", "--cd-ink:#182031", "--cd-muted:#67718a", "--cd-line:#d5dbe8", "--cd-edge:#9aa3ad", "--cd-chip:#eef1f6", "--cd-red:#c53030",
    "--klit:#d97706", "--fn-in:#0d9488", "--fn-out:#9333ea", "--fn-dep:#db2777", "--fn-bind:#a16207"].join(";") + "}";
  var NAME = { soft: "color:var(--ink-soft)!important", softer: "color:var(--ink-soft)!important;font-weight:700!important" };
  var CSS = [PF].concat(Object.keys(NAME).map(function (k) {
    return A + '[data-fnx-name="' + k + '"]' + DAY + ' .exw .bkhd b[data-part="name"]{' + NAME[k] + "}"; })).join("\n");
  var SHEET = null;
  function set(n, k, v) { if (v) n.setAttribute(k, v); else n.removeAttribute(k); }
  window.FNX_DAY = {
    /* an island's root (function.js themed()): the picks on every island but Today's, the sheet adopted once */
    island: function (root, app, today, V) {
      var o = (V && V.opts) || {};
      set(app, "data-fnx-pf", !today && o["pf-light"] === "light" ? "light" : "");
      set(app, "data-fnx-name", !today && NAME[o["name-ink"]] ? o["name-ink"] : "");
      if (!root.adoptedStyleSheets || typeof CSSStyleSheet === "undefined") return;
      if (!SHEET) { SHEET = new CSSStyleSheet(); SHEET.replaceSync(CSS); }
      if (root.adoptedStyleSheets.indexOf(SHEET) < 0) root.adoptedStyleSheets = root.adoptedStyleSheets.concat([SHEET]);
    }
  };
})();
