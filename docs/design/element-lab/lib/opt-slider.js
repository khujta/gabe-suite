/* A slider for an option whose values are steps along one scale (a fill, a width). The operator, 2026-10-22: "whenever we have this kind
 * of option, I prefer a slider". The kit draws an option's values as buttons; an option that carries `slide` is drawn here as one
 * range input in their place, its value beside it, the buttons kept under it as its tick marks: a click on one picks that step,
 * and the kit's lights, lines and check read and click the row as before (hidden, every check click timed out).
 * slide: { unit: "%" | "px", live: function (v) } — live, when given, shows a value on the stage while the thumb moves.
 * The kit draws the rail again on every pick (its innerHTML), so the input picks on release (change), as the page's own sliders
 * do (_ae-bench.js xRange), and the arrow keys keep their focus across the redraw. Browser file: ES5. */
(function () {
  if (typeof document === "undefined" || !window.LAB || !LAB.after) return;
  var FOCUS = null, MANY = 21;
  function draw() {
    var st = LAB._st, def = st && st.def, V = st && st.V, rail = document.getElementById("bl-rail");
    if (!def || !V || !rail) return;
    (def.options || []).forEach(function (o) {
      var row = o.slide && rail.querySelector('[data-bl-rrow="opt:' + o.id + '"]'), seg = row && row.querySelector(".bl-seg");
      if (!seg || row.querySelector(".lab-slide")) return;
      var vs = o.values.map(function (x) { return String(x[0]); }), unit = o.slide.unit || "", at = vs.indexOf(String(V.opts[o.id]));
      if (at < 0) at = Math.max(0, vs.indexOf(String(o.def)));
      var wrap = document.createElement("div"), track = document.createElement("div"), i = document.createElement("input"), out = document.createElement("output");
      wrap.className = "lab-slide"; track.className = "lab-track";
      i.type = "range"; i.min = "0"; i.max = String(vs.length - 1); i.step = "1"; i.value = String(at);
      i.setAttribute("aria-label", o.name); i.setAttribute("aria-valuetext", vs[at] + unit);
      out.textContent = vs[at] + unit;
      i.addEventListener("input", function () {
        var v = vs[+i.value]; out.textContent = v + unit; i.setAttribute("aria-valuetext", v + unit);
        if (o.slide.live) { try { o.slide.live(+v); } catch (e) { /* the pick on release still draws it */ } }
      });
      i.addEventListener("change", function () { FOCUS = document.activeElement === i ? o.id : null; LAB.setOpt(o.id, vs[+i.value]); });
      seg.parentNode.insertBefore(wrap, seg);
      seg.classList.add("lab-ticks"); seg.style.setProperty("--n", String(vs.length));   /* the ticks sit under the thumb's stops */
      /* a fine scale's buttons in K staggered rows, each K stops wide on its own stop, so a click lands on the stop it aims at
         (51 in a row are 1.3px each, and a click on one lands on its neighbour) */
      var K = vs.length > 40 ? 3 : vs.length > MANY ? 2 : 1;
      if (K > 1) { seg.classList.add("lab-rows"); seg.style.setProperty("--k", String(K)); }
      [].forEach.call(seg.querySelectorAll("button"), function (b, n) {
        b.tabIndex = -1;   /* the keys belong to the slider */
        if (vs.length > MANY && n % 5) b.classList.add("lab-minor");   /* a fine scale marks every fifth stop (function.css) */
        if (K > 1) { b.style.setProperty("--i", String(n)); b.style.setProperty("--row", String(n % K)); }
        [].slice.call(b.childNodes).forEach(function (t) { if (t.nodeType === 3 && t.textContent.trim()) { var s = document.createElement("span"); b.replaceChild(s, t); s.appendChild(t); } });
        if (!b.getAttribute("aria-label")) b.setAttribute("aria-label", b.textContent.trim());   /* its words, hidden with its glyph */
      });
      track.appendChild(i); track.appendChild(seg); wrap.appendChild(track); wrap.appendChild(out);
      if (FOCUS === o.id) { FOCUS = null; i.focus({ preventScroll: true }); }
    });
  }
  LAB.after.push(draw);
})();
