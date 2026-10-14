  /* ══ D-120 · THE MACHINE (his: "check this file … we use Anatomy, a tool that creates this kind of visualization. I would like to see if we can create this kind of visualization for the portrait
     section on the overview as a replacement or something to the side in the elements for the diagram section"). Archie's explainers draw a block as a small machine in perspective, its requests
     riding it; here the ENDPOINT is the machine and the ending its stop. The caller at the left, a belt through the stages — EDGE a door, GATE a barrier, INPUT a hood, HANDLER a turntable, ANSWER
     the out tray, UNCAUGHT a pit behind the handler when anything falls there — the request riding it to the stage that ends it; that stage lit in the status colour, the stages after it pale (the
     request never reaches them), the answer arcing back to the caller. Its words are the portrait's rows like every style's: each stage's name under it with its other endings, the ending
     above its stage (its check and its place left to the facts, as the rail and the lanes leave them), what comes in at the top, what it hands out and who proves it below. The drawing is fitted once to a box of fixed proportions and placed in percent, so it lays out with the page and needs no
     measuring; the projection is our own few lines (mcP), not Anatomy's kit. ══ */
  var MCX = [9, 19, 29.5, 40, 51], MCW = 390, MCPAD = 12, MCCAM = (function (az, ev) { var a = az * Math.PI / 180, e = ev * Math.PI / 180; return { sa: Math.sin(a), ca: Math.cos(a), se: Math.sin(e), ce: Math.cos(e) }; })(76, 27);
  /* x runs along the way, y across it (+ toward the viewer), z up: a point on the page, before it is fitted */
  function mcP(p) { var C = MCCAM; return [p[0] * C.sa - p[1] * C.ca, (p[0] * C.ca + p[1] * C.sa) * C.se - p[2] * C.ce]; }
  function mcRing(x, y, r, z, a0, a1, n) { var o = []; for (var i = 0; i <= n; i++) { var t = (a0 + (a1 - a0) * i / n) * Math.PI / 180; o.push([x + r * Math.cos(t), y + r * Math.sin(t), z]); } return o; }
  function mcArc(a, b, lift, n) { var o = []; for (var i = 0; i <= n; i++) { var t = i / n; o.push([0, 1, 2].map(function (j) { return a[j] + (b[j] - a[j]) * t + (j === 2 ? 4 * lift * t * (1 - t) : 0); })); } return o; }
  /* the faces a solid shows this camera: a box its top, its front (+y) and its right (+x); a cylinder its top and the half of its side that faces us */
  function mcFaces(s) { var az = Math.atan2(MCCAM.sa, MCCAM.ca) * 180 / Math.PI;
    if (s.k === "c") { var lo = mcRing(s.x, s.y, s.r, s.z, az - 90, az + 90, 18), hi = mcRing(s.x, s.y, s.r, s.z + s.h, az + 90, az - 90, 18);
      return [["mcf", lo.concat(hi)], ["mct", mcRing(s.x, s.y, s.r, s.z + s.h, 0, 360, 36)]]; }
    var x = s.x, y = s.y, z = s.z, X = x + s.w, Y = y + s.d, Z = z + s.h;
    return [["mcr", [[X, y, z], [X, Y, z], [X, Y, Z], [X, y, Z]]], ["mcf", [[x, Y, z], [X, Y, z], [X, Y, Z], [x, Y, Z]]], ["mct", [[x, y, Z], [X, y, Z], [X, Y, Z], [x, Y, Z]]]]; }
  /* the scene for an ending at stage bi (DGSTG's index; 5 = UNCAUGHT): the solids, the way in, the request where it stopped, the answer going back */
  function mcScene(bi, bay) { var S = [], q = -1, ls = bi === 5 ? 3 : Math.min(bi, 4), on = function (i) { q = i; return "mcs" + (i === bi ? " mcon" : "") + (i > ls && i < 5 ? " mcoff" : ""); };
    var box = function (x, y, z, w, d, h, c) { S.push({ k: "b", x: x, y: y, z: z, w: w, d: d, h: h, c: c, q: q, o: (x + w / 2) * MCCAM.ca + (y + d / 2) * MCCAM.sa }); },
      cyl = function (x, y, z, r, h, c) { S.push({ k: "c", x: x, y: y, z: z, r: r, h: h, c: c, q: q, o: x * MCCAM.ca + y * MCCAM.sa }); };
    [-2.6, 0, 2.6].forEach(function (y) { cyl(0, y, 0, 1, 1.2, "mcs mccl"); });   /* the caller */
    var stop = ls === 4 ? 48.6 : MCX[ls]; box(2, -1.2, 0, stop - 2, 2.4, 0.8, "mcs mcbelt"); if (stop < 48.6) box(stop, -1.2, 0, 48.6 - stop, 2.4, 0.8, "mcs mcbelt mcoff");
    var c0 = on(0); box(8.4, -2.8, 0, 1.2, 1.2, 4.2, c0); box(8.4, 1.6, 0, 1.2, 1.2, 4.2, c0); box(8.4, -2.8, 4.2, 1.2, 5.6, 0.9, c0);   /* EDGE · a door */
    var c1 = on(1); cyl(19, -2.6, 0, 0.7, 3.4, c1); box(18.6, -2.6, 2.8, 0.8, 5.4, 0.6, c1);   /* GATE · a barrier across the belt */
    var c2 = on(2); [[27, -2.6], [31.4, -2.6], [27, 2], [31.4, 2]].forEach(function (q) { box(q[0], q[1], 0, 0.6, 0.6, 2.4, c2); }); box(27, -2.6, 2.4, 5, 5.2, 1.3, c2);   /* INPUT · a hood */
    var c3 = on(3); cyl(40, 0, 0, 3.8, 1.3, c3); cyl(40, 0, 1.3, 1, 0.8, c3);   /* HANDLER · a turntable */
    var c4 = on(4); box(48.6, -2.6, 0, 4.8, 5.2, 1.2, c4); [1.2, 1.55, 1.9].forEach(function (z) { cyl(51, 0, z, 1.5, 0.3, c4); });   /* ANSWER · the out tray */
    if (bay) box(37.5, -12, 0, 5, 5, 0.5, on(5) + " mcbay");   /* UNCAUGHT · the pit behind the handler */
    S.sort(function (a, b) { return a.o - b.o || a.z - b.z; });
    var P = bi === 4 ? [51, 0, 2.2] : bi === 5 ? [40, -9.5, 0.5] : bi === 3 ? [38.2, 0.8, 1.3] : [MCX[ls] - 2.6, 0, 0.8], way = [[1.2, 0, 1], [bi === 5 ? 40 : P[0], 0, 1]];
    if (bi === 5) way.push([40, -3.8, 1.3], [P[0], P[1], 1]); else way.push([P[0], P[1], P[2] + 0.35]);
    S.push({ k: "c", x: P[0], y: P[1], z: P[2], r: 0.9, h: 0.7, c: "mcs mcreq", q: -1 });
    var a0 = [P[0], P[1], P[2] + 1.2], a1 = [1.2, 0, 1.8], len = Math.hypot(a0[0] - a1[0], a0[1] - a1[1]);
    return { S: S, way: way, ans: mcArc(a0, a1, 1.5 + len * 0.09, 28), chute: bay ? [[40, -3.8, 1.3], [40, -7, 0.5]] : null, top: [[9, 0, 5.1], [19, -2.6, 3.6], [29.5, 0, 3.7], [40, 0, 2.1], [51, 0, 2.2], [40, -9.5, 0.5]][bi] }; }
  /* the box every ending is fitted in: the same scale for all, so the stations stand in the same places from one ending to the next */
  var MCFIT = (function () { var E = [[-1.2, -3.8, 0], [-1.2, 3.8, 0], [54, -3, 0], [54, 3, 0], [37.5, -12.5, 0], [43, -12.5, 0.5], [9, -2.8, 5.1], [9, 2.8, 5.1], [6, 0, 5.4]].map(mcP),
      x0 = Math.min.apply(null, E.map(function (q) { return q[0]; })), x1 = Math.max.apply(null, E.map(function (q) { return q[0]; })), y0 = Math.min.apply(null, E.map(function (q) { return q[1]; })), y1 = Math.max.apply(null, E.map(function (q) { return q[1]; })),
      s = (MCW - 2 * MCPAD) / (x1 - x0);
    return { h: Math.round((y1 - y0) * s + 2 * MCPAD), at: function (p) { var q = mcP(p); return [MCPAD + (q[0] - x0) * s, MCPAD + (q[1] - y0) * s]; } }; })();
  function mcD(pts, shut) { return "M" + pts.map(function (p) { var q = MCFIT.at(p); return Math.round(q[0] * 10) / 10 + " " + Math.round(q[1] * 10) / 10; }).join("L") + (shut ? "Z" : ""); }
  function mcSvg(sc, h, t0, ld) { var o = [], ln = function (c, pts) { o.push('<path class="' + c + '" d="' + mcD(pts) + '"/>'); };
    var put = function (s) { o.push('<g class="' + s.c + '"' + (s.q >= 0 ? ' data-s="' + s.q + '"' : "") + ">" + mcFaces(s).map(function (f) { return '<path class="' + f[0] + '" d="' + mcD(f[1], true) + '"/>'; }).join("") + "</g>"); };
    sc.S.filter(function (s) { return / mcbelt/.test(s.c); }).forEach(put); ln("mcthr", sc.way);   /* the way in rides the belt, under the stations it passes */
    sc.S.filter(function (s) { return !/ mcbelt| mcreq/.test(s.c); }).forEach(put); if (sc.chute) ln("mcch", sc.chute);
    sc.S.filter(function (s) { return / mcreq/.test(s.c); }).forEach(put);
    ln("mcans", sc.ans); var e = MCFIT.at(sc.ans[sc.ans.length - 1]), d = MCFIT.at(sc.ans[sc.ans.length - 3]), ux = e[0] - d[0], uy = e[1] - d[1], L = Math.hypot(ux, uy) || 1; ux /= L; uy /= L;
    o.push('<path class="mcarr" d="M' + e[0].toFixed(1) + " " + e[1].toFixed(1) + "L" + (e[0] - 6 * ux - 3.5 * uy).toFixed(1) + " " + (e[1] - 6 * uy + 3.5 * ux).toFixed(1) + "L" + (e[0] - 6 * ux + 3.5 * uy).toFixed(1) + " " + (e[1] - 6 * uy - 3.5 * ux).toFixed(1) + 'Z"/>');
    var t = MCFIT.at(sc.top); o.push('<path class="mcld" d="M' + t[0].toFixed(1) + " " + (-t0) + "V" + Math.max(-t0, ld == null ? t[1] - 4 : ld).toFixed(1) + '"/>');   /* from the ending above down to its stage (to its name, for the pit) */
    return '<svg class="mciso" viewBox="0 ' + (-t0) + " " + MCW + " " + h + '" preserveAspectRatio="xMidYMin meet" aria-hidden="true">' + o.join("") + "</svg>"; }
  function dgMachine(cv, c, it, S0, L, ch) { var r = BYID[c.ep], by = {}, bi = Math.max(0, DGSTG.indexOf(c.sg)); DGSTG.forEach(function (q) { by[q] = []; });
    ((r && r.ex.end) || []).forEach(function (e) { var x = EX.cat[e[0]]; if (x && by[x.sg] && e[0] !== it.id) by[x.sg].push(x); });
    var hd = dgZone(cv, "hd"); dgCause(hd, S0);
    if (ch.length > 1) { dgNode(hd, "ways", "journey", dgN(PF.dg.ways, ch.length), PF.way.ways); dgNode(hd, "steps", "layers", dgSteps(ch), PF.way.steps); } else dgRuns(hd, c, it, L, ch);
    var bay = bi === 5 || by.UNCAUGHT.length > 0, sc = mcScene(bi, bay), x0 = MCFIT.at(sc.top)[0] / MCW;
    var al = x0 < 0.34 ? "l" : x0 > 0.66 ? "r" : "c", en = dgZone(cv, "en"); en.setAttribute("data-al", al); dgEndNode(en, c, it, L);
    /* the pit's name hangs over the pit, its pills on its line (one beside the name, three a line after); under an ending drawn on the right a taller one would reach the ending's row,
       so the drawing steps down by what it would overlap */
    var n = DGPILLS, nb = by.UNCAUGHT.length, ay = Math.round(MCFIT.at([40, -12.2, 0.5])[1] - 4), zb = 21 * (1 + Math.ceil(Math.max(0, Math.min(nb, n) - 1) / 3)) + (nb > n ? 15 : 0),
      t0 = bay && al === "r" ? Math.max(0, zb + 2 - ay) : 0, st = el("div", "mcst"), h = MCFIT.h + t0; cv.appendChild(st);
    DGSTG.forEach(function (q, i) { if (i === 5 && !bay) return; var lit = i === bi, z = dgZone(cv, "s" + i, "mcz" + (lit ? " on" : "") + (i === 5 ? " mcup" : ""), st);
      var a = MCFIT.at(i === 5 ? [40, -12.2, 0.5] : [MCX[i], 3.2, 0]); z.style.left = (a[0] / MCW * 100).toFixed(2) + "%"; z.setAttribute("data-y", String(Math.round(a[1] + t0 + (i === 5 ? -4 : 4))));
      var hr = pfRow(z, "lane", el("span"), q, PF.dg.r.lane); hr.classList.add("dgn", "dgst"); hr.setAttribute("data-pf0", "iv"); if (W.stages[q]) hr.setAttribute("data-dgw", W.stages[q]);
      by[q].slice(0, n).forEach(function (x) { var sr = pfRow(z, "sibling", el("span"), cdStatusPill(x.st), PF.dg.r.sibling); sr.classList.add("dgn", "dgsib"); sr.setAttribute("data-pf0", "iv"); sr.setAttribute("data-dgw", x.st + " · " + xEndWords(x)); });
      dgMore(z, by[q].length - n, null, "sibling"); if (i < 5) h = Math.max(h, Math.round(a[1] + t0 + 4 + 18 + Math.ceil(Math.min(by[q].length, n) / 2) * 21 + (by[q].length > n ? 15 : 0) + 1)); });   /* the box holds each column under its stage: a name, two pills a line, the cut's caption */
    st.style.aspectRatio = MCW + " / " + h; st.insertAdjacentHTML("afterbegin", mcSvg(sc, h, t0, bi === 5 ? ay - zb - 2 : null));
    [].forEach.call(st.querySelectorAll(":scope > .dgz"), function (z) { z.style.top = (+z.getAttribute("data-y") / h * 100).toFixed(2) + "%"; });
    var ft = dgZone(cv, "ft"); dgAnswer(ft, c, null, 18); dgTests(ft, c); dgScreens(ft, c, S0); cv._dg = []; }
  DGF.machine = dgMachine;
