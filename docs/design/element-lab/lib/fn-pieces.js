/* The console's pieces, any of them side by side. The operator, 2026-10-23: "in the shape section, we can have more than one shape
 * open so I can put it side by side (like they should be displayed later on in the Gabe universe)". The kit's Shape tab picks one
 * variant; the console's four pieces are fields (function.js, lib/fn-command.js), so a piece on or off is that field's pin, the one
 * the Fields tab sets. Under the shapes this draws a toggle per piece, in the console's order: pressed, the piece shows (its pin back
 * to auto); released, it hides. The last piece shown stays. The buttons carry the Fields tab's attributes, so the kit's own click
 * pins them, lights the piece on hover, and the line keeps the pick. A piece that is off takes its options out of the rail with it.
 * Browser file: ES5. */
(function () {
  if (typeof document === "undefined" || !window.LAB || !LAB.after) return;
  var h = LAB.h, PIECES = [
    ["minimap", "globe", "The world at the console's left, the camera on this endpoint."],
    ["middle", "fnxmband", "The endpoint's elements by kind: its tabs, roles and cards in bands by stage. A function's card pressed opens its portrait."],
    ["portrait", "panel-right", "The picked function's portrait, in the view the command or its tabs pick."],
    ["command", "cmdgrid", "The six views and the eight parts, then a view's sections: the half you act with."]];
  var IDS = PIECES.map(function (p) { return p[0]; });
  /* the pieces an option tunes: the ones it names, the minimap's own, else by the shapes it shows in (in the console the cards are
     the middle's); none, and it tunes the whole block */
  function owners(o) {
    var on = o.on || [], only = o.only || [], s = IDS.filter(function (p) { return on.indexOf(p) >= 0; });
    if (/^mm-/.test(o.id)) s.push("minimap");
    if (!s.length && only.indexOf("card") >= 0) s.push("middle");
    if (!s.length && only.indexOf("portrait") >= 0) s.push("portrait");
    return s;
  }
  function hide(n, off) { if (off) n.setAttribute("data-fnx-off", ""); else n.removeAttribute("data-fnx-off"); }
  function draw() {
    var st = LAB._st, def = st && st.def, V = LAB.view(), rail = document.getElementById("bl-rail");
    if (!def || def.id !== "function" || !V || !rail || V.variant !== "console") return;
    var vars = rail.querySelector('[data-bl-rrow="variant"]');
    if (!vars || rail.querySelector('[data-bl-rrow="pieces"]')) return;
    var on = {}, n = 0;
    IDS.forEach(function (p) { on[p] = LAB.fieldState("function", V, p) !== "hide"; if (on[p]) n++; });
    var row = h("div.bl-kv-row.fnx-pieces", { "data-bl-rrow": "pieces" },
      h("span.bl-kv-i", { role: "img", "aria-label": "the console's pieces", "data-tip": "the console's pieces",
        "data-tip-b": "Any of the four side by side, left to right as the console lays them: press one to show it, again to hide it. The last one shown stays. The same switch as the piece's row in Fields." }, LAB.svg("columns-3", 15)),
      h("div.bl-seg.bl-fill", { role: "group", "aria-label": "the console's pieces: " + n + " of 4 shown" }, PIECES.map(function (p) {
        var f = (def.fields || []).filter(function (x) { return x.id === p[0]; })[0] || { label: p[0] }, last = on[p[0]] && n === 1;
        return h("button", { type: "button", class: on[p[0]] ? "on" : "", "aria-pressed": on[p[0]] ? "true" : "false", disabled: last,
          "data-bl-field": p[0], "data-v": on[p[0]] ? "hide" : "auto", "data-bl-row": p[0], "aria-label": f.label + (on[p[0]] ? ", shown" : ", hidden"),
          "data-tip": f.label + (on[p[0]] ? " · shown" : " · hidden"), "data-tip-b": p[2] + "\n" + (last ? "The last piece shown: turn another on first." : on[p[0]] ? "Press to hide it." : "Press to show it, in its place.") },
          LAB.svg(p[1], 16));
      })));
    vars.insertAdjacentHTML("afterend", String(row));
    /* the options of a piece that is off, out of the rail; a band, then a group, left with none goes too */
    (def.options || []).forEach(function (o) {
      var r = rail.querySelector('[data-bl-rrow="opt:' + o.id + '"]'), s = owners(o);
      if (r) hide(r, s.length > 0 && !s.some(function (p) { return on[p]; }));
    });
    [].forEach.call(rail.querySelectorAll(".bl-band"), function (b) { hide(b, !b.querySelector('[data-bl-rrow^="opt:"]:not([data-fnx-off])')); });
    [].forEach.call(rail.querySelectorAll(".bl-egroup"), function (g) { hide(g, !g.querySelector(".bl-band:not([data-fnx-off])")); });
  }
  LAB.after.push(draw);
})();
