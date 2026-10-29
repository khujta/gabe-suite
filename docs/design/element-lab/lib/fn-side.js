/* The use case, in a panel at the stage's right. The operator, 2026-10-24: "We put everything related to the UI case we are showing
 * in a right section that is toggleable and minimizable. I want to move all the controls for what case we are showing to the right
 * section here", after Archie's block lab ("right panel: anything related to the use case shown on the components to be modified").
 * The use case is the captured moment the stage draws: the function's role and its case, the rail's Preview row, which leaves the
 * rail (function.css). Open, the panel holds them in the kit's own row, each button the kit's state switch, the moment's name and the
 * capture under them. The operator, 2026-10-29: "When minimized, it should go into the header, not the right side ... placed in the
 * header's far-right section ... Instead of a bar, let's show just a square". Folded, the panel leaves the page and the stage takes
 * its room: one square at the top bar's right end opens it again (the kit draws the bar again each render, so each draw puts the
 * square back). Folded or open holds across the lab's pages (this browser only), and a window under 1600px opens it folded. Under
 * 900px the panel is a band between the rail's drawer and the stage, open, with no square.
 * Browser file: ES5. */
(function () {
  if (typeof document === "undefined" || !window.LAB || !LAB.after) return;
  var h = LAB.h, SHUT = null;
  LAB.icons({ "panel-right-open": '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M15 3v18"/><path d="m10 15-3-3 3-3"/>',
    "panel-right-close": '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M15 3v18"/><path d="m8 9 3 3-3 3"/>',
    "scan-eye": '<path d="M3 7V5a2 2 0 0 1 2-2h2"/><path d="M17 3h2a2 2 0 0 1 2 2v2"/><path d="M21 17v2a2 2 0 0 1-2 2h-2"/><path d="M7 21H5a2 2 0 0 1-2-2v-2"/><circle cx="12" cy="12" r="1"/><path d="M18.944 12.33a1 1 0 0 0 0-.66 7.5 7.5 0 0 0-13.888 0 1 1 0 0 0 0 .66 7.5 7.5 0 0 0 13.888 0"/>' });
  function tip(a, t, b) { a["data-tip"] = t; if (b) a["data-tip-b"] = b; return a; }
  /* a window under WIDE opens it folded, so the matrix keeps the console's room, until it is opened there */
  var WIDE = 1600;
  function shut() { var s; if (SHUT === null) { s = LAB.store.getLab("side"); SHUT = s === "shut" || (s !== "open" && innerWidth < WIDE); } return SHUT; }
  function gl(s, n) { return LAB.glyph({ glyph: s.glyph || (s.icon ? "@" + s.icon : null), name: s.label }, n); }
  var SAY = "Preview the block as the app drew it here. It changes nothing in your lines.";
  function panel(def, V) {
    var states = def.states.filter(function (s) { return LAB.doc(s.key); }), groups = LAB._.rail.stateGroups(states);
    var cur = states.filter(function (s) { return s.key === V.state; })[0], snap = window.LAB_SNAP || {}, cap = snap.captured_at ? String(snap.captured_at).slice(0, 10) : "";
    var open = h("div.fnx-side-open", { id: "fnx-side-open" },
      h("div.fnx-side-bar", LAB.svg("scan-eye", 15), h("span.fnx-side-t", "Use case"),
        h("button.fnx-side-fold", tip({ type: "button", "data-fnx-side": "shut", "aria-expanded": "true", "aria-controls": "fnx-side-open", "aria-label": "Fold the use case to the top bar" },
          "Fold to the top bar", "Folds this panel to a square at the top bar's right end, and the stage takes the room. Every page of the lab keeps it folded or open (this browser only)."),
          LAB.svg("panel-right-close", 16))),
      h("header.bl-head",
        h("div.bl-preview", { "data-fnx-row": "state", class: groups.length > 1 ? "bl-preview-g" : null },
          h("span.bl-preview-k", tip({}, "Preview", "Which captured moment of the app the stage draws. It changes nothing in your lines."), LAB.svg("eye", 13)),
          groups.map(function (g) {
            var seg = h("div.bl-seg.bl-iseg", { role: "group", "aria-label": g.name || "State" }, g.states.map(function (s) {
              var on = s.key === V.state;
              return h("button", tip({ type: "button", class: on ? "on" : "", "aria-pressed": on ? "true" : "false", "data-bl-set": "state", "data-v": s.key, "aria-label": s.label }, s.label, SAY), gl(s, 14));
            }));
            return g.name ? h("div.bl-pgroup", h("span.bl-pgroup-k", g.name), seg) : seg;
          }),
          h("span.bl-preview-l", cur ? cur.label : "")),
        cap ? h("p.fnx-side-cap", "captured " + cap + (snap.sha ? " · " + snap.sha : "")) : null));
    return open;
  }
  function sel(n) {
    if (!n || !n.getAttribute) return null;
    var k = ["data-fnx-side", "data-bl-set"].filter(function (a) { return n.hasAttribute(a); })[0];
    return k ? "[" + k + '="' + n.getAttribute(k) + '"]' + (n.hasAttribute("data-v") ? '[data-v="' + n.getAttribute("data-v") + '"]' : "") : null;
  }
  function draw() {
    var st = LAB._st, def = st && st.def, V = LAB.view(), stage = document.getElementById("bl-stage");
    if (!def || def.id !== "function" || !V || !stage || !LAB._ || !LAB._.rail) return;
    var side = document.getElementById("fnx-side"), first = !side;
    if (first) {
      side = document.createElement("aside"); side.id = "fnx-side"; side.setAttribute("aria-label", "the use case");
      stage.parentNode.insertBefore(side, stage);
      /* the panel's fold, and the top bar's square (outside the panel) */
      document.addEventListener("click", function (e) {
        var b = e.target.closest && e.target.closest("#fnx-side [data-fnx-side], #bl-top [data-fnx-side]");
        if (b) fold(b.getAttribute("data-fnx-side") === "shut");
      });
    }
    document.body.classList.add("fnx-sided"); document.body.classList.toggle("fnx-side-shut", shut());
    square();
    var a = document.activeElement, back = a && side.contains(a) ? sel(a) : null, keep = side.scrollTop;
    side.innerHTML = LAB._.kids([panel(def, V)], []).join("");
    side.scrollTop = keep;
    var again = back ? [].filter.call(side.querySelectorAll(back), function (x) { return x.offsetParent; })[0] : null;
    if (again) again.focus({ preventScroll: true });
    if (first) window.dispatchEvent(new Event("resize"));   /* the stage gave the panel its room: each piece fits again */
  }
  /* folded, the square at the top bar's right end, after the capture's stamp; open, none */
  function square() {
    var bar = document.querySelector("#bl-top .bl-topin"), q = bar && bar.querySelector(".fnx-side-sq");
    if (!bar || !shut()) { if (q) q.remove(); return; }
    if (q) return;
    bar.insertAdjacentHTML("beforeend", String(h("button.fnx-side-sq", tip({ type: "button", "data-fnx-side": "open", "aria-expanded": "false", "aria-controls": "fnx-side-open",
      "aria-label": "Open the use case" }, "Open the use case", "The moment the stage draws, in a panel at the page's right: the function's role and its case, with their names and the capture."),
      LAB.svg("panel-right-open", 16))));
  }
  /* folded or opened: the stage takes or gives the room, and the focus goes to the button that undoes it */
  function fold(closed) {
    SHUT = closed;
    LAB.store.setLab("side", closed ? "shut" : "open");
    document.body.classList.toggle("fnx-side-shut", closed);
    if (LAB._.rail.tipHide) LAB._.rail.tipHide();
    square();
    window.dispatchEvent(new Event("resize"));
    var f = document.querySelector(closed ? "#bl-top .fnx-side-sq" : "#fnx-side .fnx-side-open [data-fnx-side]");
    if (f) f.focus({ preventScroll: true });
  }
  LAB.after.push(draw);
})();
