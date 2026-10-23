/* The rail stays where it was across a pick. The operator, 2026-10-23: "Whenever I change an option, especially in the section
 * for elements ... the left bar moves a lot. I have to be in a very specific position ... It kind of scrolls up or down depending
 * on what I press." The kit draws the rail again on every pick (its innerHTML) and puts its scroll back at once, before the
 * block's hooks reshape it: lib/fn-day.js gathers the light switches into one row, lib/opt-slider.js draws a slider in place of
 * a row of buttons. The browser's scroll anchoring then pulled the rail up by what the hooks took away above the view, some
 * hundreds of pixels a pick, until nothing reshaped sat above it. Here the anchoring is off, and once the hooks have run the
 * control the pointer or the keys used is put back where it was on the screen (else its row; else the scroll as it was).
 * A redraw that no rail control started keeps the kit's own scroll. Browser file: ES5. */
(function () {
  if (typeof document === "undefined" || !window.LAB || !LAB.after) return;
  var HOLD = null, MS = 1500;
  function rail() { return document.getElementById("bl-rail"); }
  function q(a, el) { return "[" + a + '="' + CSS.escape(el.getAttribute(a)) + '"]'; }
  /* the control and its row, each with its top on the screen, measured from the rail's top */
  function hold(e) {
    var r = rail(), t = e.target;
    if (!r || !t || !t.closest || !r.contains(t)) return;
    var top = r.getBoundingClientRect().top, at = [], b = t.closest("[data-bl-opt][data-v], [data-bl-set][data-v]"), row = t.closest("[data-bl-rrow]");
    if (b) at.push([q(b.hasAttribute("data-bl-opt") ? "data-bl-opt" : "data-bl-set", b) + q("data-v", b), b]);
    if (row) at.push([q("data-bl-rrow", row), row]);
    /* a press on no control (a tab, the scroll bar, a card's fold) draws nothing: it holds nothing either */
    HOLD = at.length ? { at: at.map(function (p) { return [p[0], p[1].getBoundingClientRect().top - top]; }), scroll: r.scrollTop, t: Date.now() } : null;
  }
  ["pointerdown", "keydown", "change"].forEach(function (k) { window.addEventListener(k, hold, true); });
  /* the operator scrolled since: their scroll stands (the kit's own scroll back arrives a frame after the hold is spent) */
  document.addEventListener("scroll", function (e) { if (e.target && e.target.id === "bl-rail") HOLD = null; }, true);
  function put() {
    var r = rail(), h = HOLD;
    HOLD = null;
    if (!r || !h || Date.now() - h.t > MS) return;
    var top = r.getBoundingClientRect().top;
    for (var i = 0; i < h.at.length; i++) {
      var el = r.querySelector(h.at[i][0]);
      if (el && el.getClientRects().length) { r.scrollTop += el.getBoundingClientRect().top - top - h.at[i][1]; return; }
    }
    r.scrollTop = h.scroll;
  }
  /* after every hook of the draw (a microtask: the hooks run in turn, the slider's among the last) */
  LAB.after.push(function () {
    var r = rail();
    if (r) r.style.overflowAnchor = "none";
    Promise.resolve().then(put);
  });
})();
