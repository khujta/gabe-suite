/* Function Console Journeys: the ghost cursor of each console sketch, on the narrated page's motion contract.
   It follows its figure's data-step: none, the last point (a figure at rest shows whole); 0, the start; k, a glide to step k.
   Replay (FXREPLAY) tours every target from the start; Paused in the cog and reduced motion jump to the last point. */
(function () {
  "use strict";
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function still() { return reduced || document.documentElement.getAttribute("data-motion") === "off"; }
  window.FXREPLAY = window.FXREPLAY || {};
  [].forEach.call(document.querySelectorAll(".cur[data-fx]"), function (cur) {
    var fig = cur.closest(".fig"), timers = [];
    var pts = cur.getAttribute("data-pts").split(" ").map(function (p) { var a = p.split(","); return [+a[0], +a[1]]; });
    var last = pts.length - 1;
    function clear() { timers.forEach(clearTimeout); timers = []; }
    function to(i, animate) {
      var p = pts[Math.max(0, Math.min(last, i))];
      cur.style.transition = animate && !still() ? "transform .7s cubic-bezier(.2,.7,.2,1)" : "none";
      cur.style.transform = "translate(" + p[0] + "px," + p[1] + "px)";
    }
    function rest() { clear(); to(last, false); }
    function sync() {
      clear();
      var s = fig && fig.getAttribute("data-step");
      if (s === null || s === undefined) rest(); else to(+s, +s > 0);
    }
    function tour() {
      clear();
      if (still()) { rest(); return; }
      to(0, false);
      void cur.getBoundingClientRect();
      for (var i = 1; i <= last; i++) {
        (function (k) { timers.push(setTimeout(function () { to(k, true); }, 120 + (k - 1) * 850)); })(i);
      }
    }
    window.FXREPLAY[cur.getAttribute("data-fx")] = function () { if (fig && fig.hasAttribute("data-step")) sync(); else tour(); };
    if (fig && window.MutationObserver) new MutationObserver(sync).observe(fig, { attributes: true, attributeFilter: ["data-step"] });
    rest();
  });
  window.__rebuildMotion = function () { for (var k in window.FXREPLAY) window.FXREPLAY[k](); };
})();
