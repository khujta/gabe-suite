/* The function block's minimap: the console's WORLD region, the one region that never reads the pick (g-console-25: SC2's
 * MinimapPanel, left of the middle). Lab chrome, flagged "Needs code": the page draws no minimap today. Static: north-up,
 * no pan, no rotate, no click.
 *
 * Nothing on it is typed. A dot is an endpoint of the capture (AE_DATA.rows, each with its entity). An island is an entity
 * seated where the station seats it, read off the frozen _minimap.js (MM_ENTS: EX/EZ from the station's own force seed,
 * the colours _C4.colors verbatim) and sized by RENT (gabe-universe.html:1919). The square is the camera: the endpoint
 * whose functions the middle shows. The disc, rim and camera colours are _minimap.js's own; in either theme the rail can pick
 * a pale disc instead (rail > Options: "the minimap: light or dark", o.day), its rim, labels and camera from the page's light set.
 * Its words take the skin's face (o.face from lib/fn-face.js: the Apple face under Apple, the page's mono under its own skin).
 * Browser file: ES5. Read at render only, so the kit's node loader runs this file with no DOM. */
(function () {
  var GA = Math.PI * (3 - Math.sqrt(5));
  var NIGHT = { disc: "#070c16", rim: "#2b3650", cam: "#8b83f5", camFill: "rgba(139,131,245,.30)", ink: "rgba(231,235,243,.72)", dot: "rgba(8,13,24,.85)" },
    DAY = { disc: "#eef1f6", rim: "#d5dbe8", cam: "#4f46e5", camFill: "rgba(79,70,229,.18)", ink: "rgba(24,32,49,.78)", dot: "rgba(255,255,255,.9)" };
  function rent(n) { return (30 + 9 * Math.sqrt(n)) * 1.4; }
  function r1(x) { return Math.round(x * 10) / 10; }
  function name(slug) { return slug.replace(/^__|__$/g, ""); }

  /* the islands. "codebase" seats the station's whole roster, each sized by its pieces; "endpoints" seats only the entities
     that hold the app's endpoints, each sized by them. An endpoint whose entity has no seat is counted, never placed */
  function world(kind, rows) {
    var by = {}, seat = {}, isl = [], lost = 0, x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity, ext = 0;
    rows.forEach(function (r) { (by[r.ent] = by[r.ent] || []).push(r.id); });
    window.MM_ENTS.forEach(function (e) { seat[e.slug] = e; });
    Object.keys(by).forEach(function (k) { if (!seat[k]) lost += by[k].length; });
    var list = kind === "endpoints" ? Object.keys(by).filter(function (k) { return seat[k]; }).map(function (k) { return seat[k]; }) : window.MM_ENTS;
    list.forEach(function (e) {
      var eps = (by[e.slug] || []).slice().sort(), R = rent(kind === "endpoints" ? eps.length : e.n);
      isl.push({ slug: e.slug, col: e.col, n: e.n, x: e.EX, z: e.EZ, R: R, eps: eps });
      x0 = Math.min(x0, e.EX - R); x1 = Math.max(x1, e.EX + R); z0 = Math.min(z0, e.EZ - R); z1 = Math.max(z1, e.EZ + R);
    });
    /* fitted to the islands seen from above: the station's extent (__uniCamFit) counts the height a top-down map drops, and
       left most of the disc empty */
    var cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    isl.forEach(function (i) { i.x -= cx; i.z -= cz; ext = Math.max(ext, Math.hypot(i.x, i.z) + i.R); });
    return { isl: isl, maxR: ext || 1, lost: lost };
  }

  /* o: { rows, ep, kind, size, day, box } -> the region's markup (box: its frame's [width, height], the disc centred in it), or null
     when the station's seed did not load */
  window.ELAB_MINIMAP = function (o) {
    if (!window.MM_ENTS) return null;
    var h = LAB.h, W = world(o.kind, o.rows), S = o.size, c = S / 2, mapR = c - 3, sc = (mapR - 6) / W.maxR, P = o.day ? DAY : NIGHT;
    var halos = [], dots = [], labels = [], cam = null, home = null;
    var big = W.isl.slice().sort(function (a, b) { return b.eps.length - a.eps.length || b.n - a.n; }).slice(0, 3);
    W.isl.forEach(function (e) {
      var px = c + sc * e.x, py = c + sc * e.z, hr = Math.max(3, sc * e.R), m = e.eps.length;
      e.px = px; e.py = py; e.hr = hr;
      halos.push(h("circle", { cx: r1(px), cy: r1(py), r: r1(hr), fill: e.col, "fill-opacity": ".16", stroke: e.col, "stroke-opacity": ".5", "data-mm-ent": e.slug },
        h("title", name(e.slug) + " · " + (m ? m + " endpoints" : "no endpoints") + (o.kind === "endpoints" ? "" : " · " + e.n + " pieces"))));
      e.eps.forEach(function (id, k) {   /* a sunflower inside the island: even, and the same every draw */
        var rr = hr * 0.78 * Math.sqrt((k + 0.5) / m), a = k * GA, x = px + rr * Math.cos(a), y = py + rr * Math.sin(a);
        dots.push(h("circle", { cx: r1(x), cy: r1(y), r: "2.2", fill: e.col, stroke: P.dot, "stroke-width": ".8", "data-mm-ep": id }, h("title", id + " · " + name(e.slug))));
        if (id === o.ep) { cam = { x: x, y: y }; home = e; }
      });
    });
    big.concat(home && big.indexOf(home) < 0 ? [home] : []).forEach(function (e) {
      labels.push(h("text", { x: r1(e.px), y: r1(Math.max(10, e.py - e.hr - 3)), "text-anchor": "middle", fill: e === home ? P.cam : P.ink,
        "font-size": "9", "font-weight": "700" }, name(e.slug)));
    });
    var svg = h("svg", { viewBox: "0 0 " + S + " " + S, width: S, height: S, role: "img",
        "aria-label": "minimap: " + o.rows.length + " endpoints in " + W.isl.length + " islands" + (home ? ", the camera on " + o.ep : "") },
      h("circle", { cx: c, cy: c, r: mapR, fill: P.disc }), halos, dots, labels,
      cam ? h("rect", { x: r1(cam.x - 4.5), y: r1(cam.y - 4.5), width: 9, height: 9, fill: P.camFill, stroke: P.cam, "stroke-width": "1.4", "data-mm-cam": o.ep }) : null,
      h("circle", { cx: c, cy: c, r: mapR, fill: "none", stroke: P.rim }));
    var css = (o.box ? "width:" + o.box[0] + "px;height:" + o.box[1] + "px;" : "") + (o.face ? "font-family:" + o.face.f : "");
    return h("div.fnx-mm", { "data-mm-kind": o.kind, "data-mm-day": o.day ? "1" : null, "data-fnx-sf": o.face ? o.face.k : null, style: css || null },
      h("span.fnx-mmhd", "MINIMAP", home ? h("b", name(home.slug)) : null), svg,
      W.lost ? h("span.fnx-mmlost", W.lost + " endpoints have no seat on the map") : null);
  };
})();
