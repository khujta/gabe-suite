/* The rail's head holds the block's name, its story, Copy and Undo, and nothing under it before the tabs. The operator, 2026-10-24:
 * "Nothing should be above that except for the function title with the information copy button and undo button. Everything above it
 * should be absorbed by some of those options." The moments the stage previews go to the use-case panel (lib/fn-side.js); the
 * options the kit draws in the head (those with no card, no on and no part) take card "look" in this block, a card the kit draws
 * nowhere, and are drawn here in the Look tab under the skin: the four light-or-dark switches gathered in one row (lib/fn-day.js,
 * function.css .fnx-lights; the minimap's shows in the console only, so the row holds three elsewhere), then the card's name, then the
 * hover card. Each is the kit's own option row, so its clicks, its lights, its line and the kit's
 * check reach it as before; one that names what it changes (on) lights with it on the stage.
 * The kit puts the keyboard's focus back on the control used before the block's hooks run, and these rows are drawn by a hook: the
 * focus is put back here once they are, all in place (a focused button moved after would lose it).
 * Browser file: ES5. */
(function () {
  if (typeof document === "undefined" || !window.LAB || !LAB.after) return;
  var h = LAB.h, KEY = null, LIGHTS = ["theme", "pf-light", "mm-light", "tip-light"];
  function keyOf(b) { return b && b.getAttribute && b.getAttribute("data-bl-opt") ? '[data-bl-opt="' + b.getAttribute("data-bl-opt") + '"][data-v="' + b.getAttribute("data-v") + '"]' : null; }
  document.addEventListener("focusin", function (e) { KEY = e.target.closest && e.target.closest('#bl-rail [data-bl-rrow="looks"]') ? keyOf(e.target) : null; });
  document.addEventListener("pointerdown", function (e) { if (!(e.target.closest && e.target.closest('#bl-rail [data-bl-rrow="looks"]'))) KEY = null; }, true);
  function draw() {
    var st = LAB._st, def = st && st.def, V = LAB.view(), rail = document.getElementById("bl-rail"), R = LAB._ && LAB._.rail;
    if (!def || def.id !== "function" || !V || !rail || !R || !R.optRow) return;
    var pane = rail.querySelector('[data-bl-rpane="look"]');
    if (!pane || pane.querySelector('[data-bl-rrow="looks"]')) return;
    var shown = (def.options || []).filter(function (o) { return o.card === "look" && R.optShown(o, V, def); }), row = function (o) { return R.optRow(def, V, o); };
    var lit = shown.filter(function (o) { return LIGHTS.indexOf(o.id) >= 0; }), rest = shown.filter(function (o) { return LIGHTS.indexOf(o.id) < 0; });
    var rows = (lit.length > 1 ? [h("div.fnx-lights", { role: "group", "aria-label": "light or dark, one switch per section" }, lit.map(row))] : lit.map(row)).concat(rest.map(row));
    if (!rows.length) return;
    var at = pane.querySelector('[data-bl-rrow="skin"]') || pane.querySelector('[data-bl-rrow="icons"]'), html = String(h("div.bl-opts.fnx-looks", { "data-bl-rrow": "looks" }, rows));
    if (at) at.insertAdjacentHTML("afterend", html); else pane.insertAdjacentHTML("beforeend", html);
    [].forEach.call(pane.querySelectorAll('[data-bl-rrow="looks"] .bl-seg button'), function (b) { b.setAttribute("aria-pressed", b.classList.contains("on") ? "true" : "false"); });
    var a = document.activeElement, back = KEY && (!a || a === document.body) ? pane.querySelector('[data-bl-rrow="looks"] ' + KEY) : null;
    if (back) back.focus({ preventScroll: true });
  }
  LAB.after.push(draw);
})();
