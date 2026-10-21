/* The function block's light, once per section (his, 2026-10-21: "If I go and hover or change anything in the role section,
 * then we can highlight again, once more"). The kit outlines what a rail control changes for as long as the pointer rests on it
 * (bl-hl) and flashes it again after every pick (bl-flash): trying left, right, top in a row kept the cards ringed, and the ring
 * hid what the pick changed. Here a control lights its boxes once, a fade of about a second, when the pointer or the focus
 * comes to a section other than the last one lit: an Elements band (the card's edge, pattern and width are one band), else the
 * control's own row. Moves and picks inside that section light nothing; a control that changes everything (the variant, the
 * density) neither lights nor ends the section.
 *
 * The kit still sets its classes (the check reads them); function.css hides them on this block's stage while html[data-fnx-light]
 * is set. A kit without rail.targetsOf says so as a console error, which fails the check. Browser file: ES5. */
(function () {
  var MS = 1200, LAST = "", IDS = [], T0 = 0, TIMER = 0, WARNED = false;
  function mine() { var s = LAB._st; return !!(s && s.def && s.def.id === "function"); }
  function targets(c) {
    var R = LAB._ && LAB._.rail;
    if (R && R.targetsOf) return R.targetsOf(c);
    if (!WARNED) { WARNED = true; console.error("function block: the kit has no rail.targetsOf, so lib/fn-light.js lights nothing"); }
    return [];
  }
  function sectionOf(c, ids) { var b = c.closest('#bl-rail [data-bl-rrow^="el:"]'); return b ? b.getAttribute("data-bl-rrow") : ids.slice().sort().join(","); }
  function clear() { [].forEach.call(document.querySelectorAll("#bl-stage .fnx-once"), function (x) { x.classList.remove("fnx-once"); x.style.animationDelay = ""; }); }
  /* past: the ms the fade has run, so a redraw mid-fade carries it on where it was */
  function light(past) {
    var stage = document.getElementById("bl-stage");
    clear();
    if (stage) IDS.forEach(function (id) {
      [].forEach.call(stage.querySelectorAll('[data-bl-f="' + CSS.escape(id) + '"]'), function (x) { x.style.animationDelay = past ? -past + "ms" : ""; x.classList.add("fnx-once"); });
    });
  }
  function come(e) {
    var c = e.target;
    if (!c || !c.closest || !c.closest("#bl-rail") || !mine()) return;
    var ids = targets(c), k;
    if (!ids.length || (k = sectionOf(c, ids)) === LAST) return;
    LAST = k; IDS = ids; T0 = Date.now();
    clearTimeout(TIMER);
    light(0);
    TIMER = setTimeout(function () { clear(); IDS = []; }, MS);
  }
  document.addEventListener("mouseover", come);
  document.addEventListener("focusin", come);
  /* after a draw: the hooks run in turn and the ghosts are laid by the block's own (swapAll), so this waits for the draw to end */
  function drawn() {
    document.documentElement.toggleAttribute("data-fnx-light", mine());
    var past = Date.now() - T0;
    if (IDS.length && past < MS) light(past);
  }
  if (LAB.after) LAB.after.push(function () { Promise.resolve().then(drawn); });
})();
