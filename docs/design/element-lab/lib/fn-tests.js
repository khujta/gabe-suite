/* Tests through it: a test's file on its id's line, at the far right. The operator, 2026-10-23, on the Tests view's last
 * section: "I would like the file location to be in the same row as the test identifier, on the same right side. For example,
 * for the first one, the first row will be the checkmark, then C10A7, all of that on the left side. On the far right side, we
 * will say test_skill.py: 215". The page (_ae-port.js pfProofOf) draws the file last in the row's value, at its right; when the
 * id has a line of its own (laid above, or the value under it) the file sits on the line under, after the test's name and
 * pills. On the id's line: the value's box steps aside (display: contents) so the file joins the id's line at its right end,
 * and a break puts the name and pills on the line under, indented as the page indents them. Rows keyed by the lab's field
 * (data-bl-f), so Record's own "tests through it" keeps the page's. Today stays as it ships. Browser file: ES5. */
(function () {
  var A = '.lab-app-root[data-fnx-tat="right"] #sec-ex .expf .exptsec', T = ' > .rcrow[data-bl-f^="tests.tests."]';
  /* the rows whose id has a line of its own: label · value laid above (or in two columns, wrapped), or the value under it */
  var OWN = [A + ':is([data-lay="above"], [data-lay="col2a"])' + T + ':is([data-pf="ilv"], [data-pf="lv"])', A + ':not([data-lay="cells"])' + T + '[data-pf="under"]'];
  /* where the page sets the value 26px in, past the icon */
  var IND = [A + '[data-lay="above"]' + T + '[data-pf="ilv"]', A + ':not([data-lay="cells"])' + T + '[data-pf="under"]'];
  function each(L, tail) { return L.map(function (s) { return s + ":has(> .v > .pfat)" + tail; }).join(", "); }
  var CSS = [each(OWN, "") + "{row-gap:1px}",   /* two gaps around the break: the page's 2px between the lines */
    each(OWN, " > .v") + "{display:contents}",
    each(OWN, " > .v > .pfat") + "{order:1;margin-left:auto}",
    each(OWN, "::after") + '{content:"";order:2;flex:1 0 100%;height:0}',
    each(OWN, " > .v > :not(.pfat)") + "{order:3}",
    each(IND, " > .v > :first-child:not(.pfat)") + "{margin-left:26px}"].join("\n");
  var SHEET = null;
  /* the id's line and the line under; the file a short thick mark at the right of one of them */
  function g(y) {
    return '<path d="M3 8h7"/><path d="M3 16h9"/><path d="M15.5 ' + y + 'h5.5" stroke-width="3.5"/>';
  }
  window.FNX_TESTS = {
    sec: "tests.tests",
    /* an island's root (function.js themed()): the pick, the sheet adopted once */
    island: function (root, app, today, V) {
      var t = !today && V && V.opts && V.opts["tests-at"] === "right";
      if (t) app.setAttribute("data-fnx-tat", "right"); else app.removeAttribute("data-fnx-tat");
      if (!root.adoptedStyleSheets || typeof CSSStyleSheet === "undefined") return;
      if (!SHEET) { SHEET = new CSSStyleSheet(); SHEET.replaceSync(CSS); }
      if (root.adoptedStyleSheets.indexOf(SHEET) < 0) root.adoptedStyleSheets = root.adoptedStyleSheets.concat([SHEET]);
    },
    /* in tests through it's band, after its rows' forms (function.js) */
    options: function (vals) {
      return [{ id: "tests-at", name: "tests through it: the file", icon: "file", def: "under",
        on: ["tests.tests", "tests.tests.tpass"], when: { view: ["tests", "all"] }, only: ["console", "portrait"],
        about: "Where a test's file and line sit when the test's id has a line of its own (laid above, or the value under it). Today stays as it ships.",
        values: vals([["under", "on the line under", "The file at the right of the line under the id, after the test's name and pills, as the page draws it.", g(16)],
          ["right", "on the id's line, at the right", "The checkmark and the id on the left, the file and its line at the far right; the test's name and pills on the line under.", g(8)]]) }];
    }
  };
})();
