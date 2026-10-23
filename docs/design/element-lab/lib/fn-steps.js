/* The run, told: the step's number in a column as narrow as the number. The operator, 2026-10-23, on the Call chain: "the
 * layout for the run, told, steps had the spacing in columns like in icon value layout, which puts the columns closer, the one
 * we choose with icon label value, puts the value too far away and leaves a big gap between the number and the step definition".
 * The page gives every row's label an 86px column (_ae-port.css), wide enough for a word; a step's label is its number, so
 * "1" sat alone in it. As narrow as the number: as wide as the section's widest number, set right so 9 and 10 (and 99 and 100)
 * line up, the step's words close behind,
 * as the icon · value form spaces them (the page's own rule for L-numbers, _ae-fn.css fnlv, takes 3ch). Laid beside or in two
 * columns only: above and in cells the label already takes its own width. Today stays as it ships. Browser file: ES5. */
(function () {
  var A = ".lab-app-root";
  var AT = A + '[data-fnx-stn="tight"] #sec-ex .expf .exptsec[data-ps="story"]:is([data-lay="beside"], [data-lay="col2"])';
  /* as wide as the section's widest number: a digit, two from the 10th step, three from the 100th (the commit's run numbers 103) */
  var CSS = [AT + " > .rcrow > .k{width:auto;min-width:1ch;text-align:right;white-space:nowrap;overflow-wrap:normal}"]
    .concat([10, 100, 1000].map(function (n, i) { return AT + ":has(> .rcrow:nth-child(" + n + " of .rcrow)) > .rcrow > .k{min-width:" + (i + 2) + "ch}"; })).join("\n");
  var SHEET = null;
  /* "1" and the step's words: their distance */
  function g(x) {
    return '<text x="4.5" y="16.5" text-anchor="middle" font-size="12" font-weight="700" stroke="none" fill="currentColor">1</text><path d="M' + x + ' 12h' + (21 - x) + '"/>';
  }
  window.FNX_STEPS = {
    sec: "calls.story",
    /* an island's root (function.js themed()): the pick, the sheet adopted once */
    island: function (root, app, today, V) {
      var t = !today && V && V.opts && V.opts["story-num"] === "tight";
      if (t) app.setAttribute("data-fnx-stn", "tight"); else app.removeAttribute("data-fnx-stn");
      if (!root.adoptedStyleSheets || typeof CSSStyleSheet === "undefined") return;
      if (!SHEET) { SHEET = new CSSStyleSheet(); SHEET.replaceSync(CSS); }
      if (root.adoptedStyleSheets.indexOf(SHEET) < 0) root.adoptedStyleSheets = root.adoptedStyleSheets.concat([SHEET]);
    },
    /* in the run, told's band, after its row's form (function.js) */
    options: function (vals) {
      return [{ id: "story-num", name: "the run, told: the number's column", icon: "list-todo", def: "label",
        on: ["calls.story", "calls.story.step"], when: { view: ["calls", "all"] }, only: ["console", "portrait"],
        about: "How wide the column of a step's number is, when the steps are laid beside their numbers (or in two columns). Today stays as it ships.",
        values: vals([["label", "as a label", "The column a word label takes (86px), as the page draws it: a gap between the number and the step.", g(14)],
          ["tight", "as narrow as the number", "As wide as the widest number, set right so 9 and 10 line up; the step's words close behind it, as the icon · value form spaces them.", g(9)]]) }];
    }
  };
})();
