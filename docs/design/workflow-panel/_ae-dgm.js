  /* ══ D-114 · THE OVERVIEW'S DIAGRAM (his: "We are missing some kind of diagram, a little explanatory diagram with the ending in the middle, the ways, the paths, and all that, so we can
     quickly grasp everything linked to this ending. I would like different options for the diagram to be included in the overview section"). A section of the Overview, drawn first,
     its nodes the portrait's rows (an eye, a hover switch, one card each), in four styles his to pick in LAYOUT — FLOW (my pick): the ways in from the left as the strip's own marks,
     the ending in the middle, what it hands out and who relies on it at the right; HUB: the ending in the middle, each kind of thing tied to it around it, a gap a dashed slot;
     OUTLINE: a short tree, the ending first; LANES: the request's stages side by side, the endpoint's other endings in theirs, this one lit, the way in a track to its stage.
     One law for every edge: solid, a request travels it; dashed, it only relates. A node's words are cut here, never by CSS, the whole on its card (data-dgw). ══ */
  var DGSTG = ["EDGE", "GATE", "INPUT", "HANDLER", "ANSWER", "UNCAUGHT"], DGTESTS = 8, DGPILLS = 4, DGRUN = 22, DGWAYS = 3;
  function dgCut(s, n) { s = String(s == null ? "" : s).replace(/\s+/g, " ").trim(); return s.length > n ? s.slice(0, n - 1).replace(/[\s·,;:]+$/, "") + "…" : s; }
  /* a node: a row of the portrait in a zone of the canvas — its icon, its name (shown in the outline, else on its card), its value cut to n */
  function dgNode(z, key, icon, value, label, n, cls, pf) { var str = typeof value === "string", cut = str ? dgCut(value, n || 26) : value, r = pfRow(z, key, icon, cut, label); if (!r) return null;
    r.classList.add("dgn"); (cls || "").split(" ").forEach(function (q) { if (q) r.classList.add(q); }); r.setAttribute("data-pf0", pf || "iv");
    if (str && cut !== value.replace(/\s+/g, " ").trim()) r.setAttribute("data-dgw", value); return r; }
  function dgBare(z, key, mark, label, cls, dgw) { var r = el("div", "rcrow dgn " + cls), i = el("span", "rci"); r.setAttribute("data-row", key); r.setAttribute("data-pf0", "iv"); i.appendChild(mark); r.appendChild(i);
    r.appendChild(el("span", "k", label)); r.appendChild(el("span", "v")); if (dgw) r.setAttribute("data-dgw", dgw); z.appendChild(r); return r; }   /* a mark or a dot: its glyph alone, its name and words on its card */
  function dgZone(cv, name, cls) { var z = el("div", "dgz" + (cls ? " " + cls : "")); z.setAttribute("data-z", name); cv.appendChild(z); return z; }
  function dgCap(z, name) { z.appendChild(el("span", "dgcap", name)); }   /* the outline's line name, where a line holds several nodes */
  function dgN(Q, n, v) { return fill(n === 1 ? Q.one : Q.many, { n: v == null ? n : v }); }   /* "{n} way" · "{n} ways" */
  function dgSteps(ch) { var n = ch.map(function (x) { return x.length; }); return dgN(PF.dg.steps, n.length === 1 ? n[0] : 2, n.join(" · ")); }
  function dgMore(z, n, w) { if (n > 0) z.appendChild(el("span", "dgmore", fill(w || PF.dg.more, { n: n }))); }

  /* ── the nodes every style draws from ── */
  function dgEndNode(z, c, it, L) { var g = XPART.end("icon", c, it, L, 18), r = pfRow(z, "dgEnd", g ? g.firstChild : "target", [cdStatusPill(c.st), el("span", "cdv", c.sg)], PF.dg.r.dgEnd);
    r.classList.add("dgn", "dgc"); r.setAttribute("data-pf0", "iv"); return r; }
  function dgWays(c) { return c.paths.map(function (pid) { return pfWayCh(c, pid); }); }
  /* the ways as runs of the strip's own marks; with more than one way, the steps every way meets are paled, so where they part stands out */
  function dgRuns(z, c, it, L, ch) { var sg = function (q) { return JSON.stringify(q); }, many = ch.length > 1, R = XW.region, T = W.terms.gate, enc = L.sqEnc === "symbol" || L.sqEnc === "char" ? L.sqEnc : "colour";
    var sh = many ? ch[0].map(sg).filter(function (s0) { return ch.every(function (x) { return x.some(function (y) { return sg(y) === s0; }); }); }) : [];
    if (!ch.length) { dgNode(z, "ways", "journey", PF.way.none, PF.way.ways, 40, "dgnone"); return; }
    ch.slice(0, DGWAYS).forEach(function (x, i) { var run = el("div", "dgrun"); run.setAttribute("data-i", String(i)); if (many) run.appendChild(el("span", "dgri", String(i + 1)));
      var js = x.map(function (q, j) { return j; }); if (x.length > DGRUN) js = js.slice(0, 9).concat([-1], js.slice(-2));
      js.forEach(function (j) { if (j < 0) { dgMore(run, x.length - 11); return; } var q = x[j], w = xWay(c, q), at = pfPlace(xT(q[4]));
        var r = dgBare(run, w.mk.replace("way-", ""), xMark("e-" + enc + (w.cls ? " " + w.cls : ""), w.col, w.sym, w.ch, null, null), fill(R.way[w.mk], { "switch": T["switch"], check: T.check, fork: T.fork }),
          "dgm" + (sh.indexOf(sg(q)) >= 0 ? " dgsh" : ""), i === 0 ? null : (pfStepWhat(c, it, q) || W.unknown) + (at ? " · " + at : ""));
        if (i === 0) r.setAttribute("data-mark", String(j)); });   /* the first way is the strip's: its marks hover their marks' cards (D-105), which say the step */
      z.appendChild(run); });
    dgMore(z, ch.length - DGWAYS, PF.dg.moreWays); }
  function dgCause(z, S0, pf) { var rs = S0 && S0.P ? pfLnRows(S0.P, "b") : [], r0 = rs[0]; if (!r0) return null;
    var T = function (x) { return x ? x.textContent.replace(/\s+/g, " ").trim() : ""; }, l = r0.querySelector(".cdwl"), m = r0.querySelector(".cdwm"), t = r0.querySelector(".cdwt"), k = r0.getAttribute("data-k") || "@s";
    var s = [T(l), T(m)].filter(Boolean).join(" ") || r0.getAttribute("data-line") || ""; return dgNode(z, "cause", CDLEAD[k] || "link", s + (T(t) ? " · " + T(t) : ""), PF.dg.r.cause, 30, null, pf); }
  function dgAnswer(z, c, pf) { var F = PW.f, sw = cdStatusWords(c.st);
    dgNode(z, "status", "bubble", sw.name, PF.ans.status, 22, null, pf); dgNode(z, "media", "doc", c.media, F.media, 22, null, pf);
    if ((c.fl || []).length) dgNode(z, "fields", "schema", c.fl.join(" · "), F.fields, 22, null, pf); else dgNode(z, "body", "doc", (c.body || []).join(" · "), F.body, 22, null, pf);
    if ((c.hd || []).length) dgNode(z, "headers", "info", pfHdrs(c), F.headers, 22, null, pf);
    var d = pfRow(z, "decl", "info", pfChip.apply(null, xDecl(c)), F.decl); if (d) { d.classList.add("dgn"); d.setAttribute("data-pf0", pf || "iv"); } }
  function dgTests(z, c, pf) { var ids = (c.tests || []).filter(function (q, i, a) { return a.indexOf(q) === i; });
    if (!ids.length) { dgNode(z, "tests", "test", PW.noTest, PF.proof.tests, 30, "dgnone", pf); return; }
    ids.slice(0, DGTESTS).forEach(function (cid) { var q = EX.cat["case:" + cid] || {}, s = q.state ? (q.state === "pass" ? "tpass" : "tfail") : "tnone", col = s === "tpass" ? EX.col.opc.read : s === "tfail" ? "#d64545" : "var(--muted)";
      dgBare(z, s, xSvg("test", 13, col), cid, "dgdot", [q.n, q.file ? pfPlace(q.file) + (q.line ? ":" + q.line : "") : null].filter(Boolean).join(" · ") || null); });
    dgMore(z, ids.length - DGTESTS); }
  function dgScreens(z, c, S0, pf) { if (c.kd === "success" || !(S0 && S0.P)) return 0;   /* nobody looks for a success's readers: absent is not none */
    var rs = pfLnRows(S0.P, "g").filter(function (r) { return /^(screenReads|screenRest|noScreen)$/.test(r.getAttribute("data-k")); });
    rs.forEach(function (r) { var k = r.getAttribute("data-k"), m = r.querySelector(".cdwm"); dgNode(z, "screens", CDLEAD[k] || "up", (m ? m.textContent : r.getAttribute("data-line") || "").replace(/\s+/g, " ").trim(), PF.dg.r.screens, 28, k === "noScreen" ? "dgnone" : null, pf); });
    return rs.length; }

  /* ── the four styles: each fills its zones; the edges are named by what they join and drawn after the layout (dgDraw) ── */
  function dgFlow(cv, c, it, S0, L, ch) { var zi = dgZone(cv, "in"), zm = dgZone(cv, "mid"), zo = dgZone(cv, "out"), zr = dgZone(cv, "rd");
    dgCause(zi, S0); dgRuns(zi, c, it, L, ch); dgEndNode(zm, c, it, L); dgAnswer(zo, c); dgTests(zr, c); dgScreens(zr, c, S0);
    cv._dg = [].concat(ch.slice(0, DGWAYS).map(function (x, i) { return [dgQ(cv, '.dgrun[data-i="' + i + '"] > .rcrow:last-of-type'), dgQ(cv, ".dgc"), "f", "h", true]; }),
      [[dgQ(cv, '[data-z="in"] > .rcrow[data-row="cause"]'), dgQ(cv, ".dgc"), "r", "h"], [dgQ(cv, ".dgc"), dgQA(cv, '[data-z="out"] > .rcrow'), "f", "h"], [dgQ(cv, ".dgc"), dgQ(cv, '[data-z="rd"]', true), "r", "d"]]); }
  function dgHub(cv, c, it, S0, L, ch) { var F = PW.f, Z = {}; ["ca", "ck", "wh", "wy", "en", "an", "ts", "sc"].forEach(function (q) { Z[q] = dgZone(cv, q); });
    dgCause(Z.ca, S0); dgNode(Z.ck, "check", "shield", c.pred, F.check, 24); dgNode(Z.wh, "where", "file", pfPlace(c.at), F.where, 24);
    if (ch.length) { dgNode(Z.wy, "ways", "journey", dgN(PF.dg.ways, ch.length), PF.way.ways); dgNode(Z.wy, "steps", "layers", dgSteps(ch), PF.way.steps); } else dgRuns(Z.wy, c, it, L, ch);
    dgEndNode(Z.en, c, it, L); dgAnswer(Z.an, c); dgTests(Z.ts, c); dgScreens(Z.sc, c, S0);
    var to = dgQ(cv, ".dgc"), z = function (q) { return dgQ(cv, '[data-z="' + q + '"]', true); };
    cv._dg = [[z("ca"), to, "f", "s", true], [z("ck"), to, "f", "s", true], [z("wy"), to, "f", "s", true], [to, z("an"), "f", "s"], [z("wh"), to, "r", "s"], [z("ts"), to, "r", "s"], [z("sc"), to, "r", "s"]]; }
  function dgOutline(cv, c, it, S0, L, ch) { var F = PW.f, O = PF.dg.ol, line = function (q, rel) { var z = dgZone(cv, q, "dgol"); if (rel) z.setAttribute("data-rel", ""); return z; };
    dgEndNode(dgZone(cv, "root"), c, it, L); dgCause(line("ca"), S0, "ilv");
    var w = line("wy"); dgCap(w, O.ways); dgRuns(w, c, it, L, ch);
    dgNode(line("ck"), "check", "shield", c.pred, F.check, 40, null, "ilv"); dgNode(line("wh"), "where", "file", pfPlace(c.at), F.where, 40, null, "ilv");
    var a = line("an"); dgCap(a, O.answer); dgAnswer(a, c); var t = line("ts", true); dgCap(t, O.tests); dgTests(t, c);
    var s = line("sc", true); dgCap(s, O.screens); dgScreens(s, c, S0);
    [].forEach.call(cv.querySelectorAll(".dgol"), function (z) { if (!z.querySelector(".rcrow")) z.remove(); }); }   /* a line with nothing to say is not drawn */
  function dgLane(cv, c, it, S0, L, ch) { var r = BYID[c.ep], by = {}, bi = Math.max(0, DGSTG.indexOf(c.sg)); DGSTG.forEach(function (q) { by[q] = []; });
    ((r && r.ex.end) || []).forEach(function (e) { var x = EX.cat[e[0]]; if (x && by[x.sg] && e[0] !== it.id) by[x.sg].push(x); });
    DGSTG.forEach(function (q, i) { var h = dgZone(cv, "h" + i, "dgbh" + (i === bi ? " on" : "")), p = dgZone(cv, "p" + i, "dgbp" + (i === bi ? " on" : "")); h.style.gridColumn = p.style.gridColumn = String(i + 1);
      var hr = pfRow(h, "lane", el("span"), q, PF.dg.r.lane); hr.classList.add("dgn", "dgst"); hr.setAttribute("data-pf0", "iv"); if (W.stages[q]) hr.setAttribute("data-dgw", W.stages[q]);
      var n = DGPILLS; if (i === bi) { dgEndNode(p, c, it, L); n--; }
      by[q].slice(0, n).forEach(function (x) { var sr = pfRow(p, "sibling", el("span"), cdStatusPill(x.st), PF.dg.r.sibling); sr.classList.add("dgn", "dgsib"); sr.setAttribute("data-pf0", "iv"); sr.setAttribute("data-dgw", x.st + " · " + xEndWords(x)); });
      dgMore(p, by[q].length - n); });
    var tk = dgZone(cv, "trk"); tk.style.gridColumn = "1 / " + (bi + 2);
    if (ch.length) dgNode(tk, "steps", "layers", dgSteps(ch), PF.way.steps); else dgRuns(tk, c, it, L, ch);
    var ft = dgZone(cv, "ft"); dgAnswer(ft, c); dgTests(ft, c); dgScreens(ft, c, S0); cv._dg = []; }
  var DGF = { flow: dgFlow, hub: dgHub, outline: dgOutline, lane: dgLane };

  function pfDiagram(b, c, it, S0, L) { var st = pfLook("end", "exit").lay.diagram; st = DGF[st] ? st : PDIAG[0];
    var s = pfSec(b, "diagram", PW.sec.diagram); s.classList.add("ptdiag"); s.setAttribute("data-seq", ""); s.setAttribute("data-lay0", PDIAG[0]);   /* his order moves the diagram, never a node */
    var cv = xLookOn(el("div", "exw dgcv"), L); cv.setAttribute("data-dgm", st); cv.style.setProperty("--dg-c", xStatusCol(c.st)); s.appendChild(cv);
    var sv = document.createElementNS("http://www.w3.org/2000/svg", "svg"); sv.setAttribute("class", "dge"); sv.setAttribute("aria-hidden", "true"); cv.appendChild(sv);
    DGF[st](cv, c, it, S0, L, dgWays(c)); dgWatch(cv); }
  /* ── the edges: named by a lookup, so a node his eye took away takes its edge with it; drawn once the canvas is laid out, again when it is resized ── */
  function dgQ(cv, sel, rows) { return function () { var n = cv.querySelector(sel); return n && (!rows || n.querySelector(".rcrow")) ? n : null; }; }
  function dgQA(cv, sel) { return function () { return [].slice.call(cv.querySelectorAll(sel)); }; }   /* one edge to each node drawn there */
  function dgWatch(cv) { if (!cv._dg || !cv._dg.length) { cv.setAttribute("data-dgd", "0"); return; }   /* data-dgd: drawn, its count of paths */ if (window.ResizeObserver) new ResizeObserver(function () { dgDraw(cv); }).observe(cv); requestAnimationFrame(function () { dgDraw(cv); }); }
  function dgDraw(cv) { var sv = cv.querySelector(":scope > svg.dge"); if (!sv || !cv.isConnected || !cv.offsetWidth) return; var R0 = cv.getBoundingClientRect(), out = [], f = function (x) { return Math.round(x * 10) / 10; };
    var box = function (x) { if (!x || !x.isConnected) return null; var r = x.getBoundingClientRect(); return r.width || r.height ? { l: r.left - R0.left, t: r.top - R0.top, r: r.right - R0.left, b: r.bottom - R0.top, x: (r.left + r.right) / 2 - R0.left, y: (r.top + r.bottom) / 2 - R0.top } : null; };
    var clip = function (B, x, y) { var dx = x - B.x, dy = y - B.y, hw = (B.r - B.l) / 2 + 3, hh = (B.b - B.t) / 2 + 3, s = Math.min(dx ? hw / Math.abs(dx) : 1e9, dy ? hh / Math.abs(dy) : 1e9); return [B.x + dx * Math.min(s, 1), B.y + dy * Math.min(s, 1)]; };
    var col = getComputedStyle(cv).getPropertyValue("--dg-c").trim() || "currentColor";
    var one = function (E, a, b) { if (!a || !b) return; var p, x1, y1, x2, y2, ux = 1, uy = 0;
      if (E[3] === "h") { x1 = a.r + 3; y1 = a.y; x2 = b.l - 3; y2 = b.y; var dx = Math.max(8, (x2 - x1) / 2); p = "M" + f(x1) + " " + f(y1) + "C" + f(x1 + dx) + " " + f(y1) + " " + f(x2 - dx) + " " + f(y2) + " " + f(x2) + " " + f(y2); }
      else if (E[3] === "d") { x1 = a.x; y1 = a.b + 3; x2 = b.l - 3; y2 = b.y; p = "M" + f(x1) + " " + f(y1) + "C" + f(x1) + " " + f(y2) + " " + f(x1) + " " + f(y2) + " " + f(x2) + " " + f(y2); }
      else { var A = clip(a, b.x, b.y), Bp = clip(b, a.x, a.y); x1 = A[0]; y1 = A[1]; x2 = Bp[0]; y2 = Bp[1]; var L0 = Math.hypot(x2 - x1, y2 - y1) || 1; ux = (x2 - x1) / L0; uy = (y2 - y1) / L0; p = "M" + f(x1) + " " + f(y1) + "L" + f(x2) + " " + f(y2); }
      var flow = E[2] === "f", st = E[4] ? col : "var(--muted)";
      out.push('<path class="' + (flow ? "dgf" : "dgr") + '" d="' + p + '" style="stroke:' + st + '"/>');
      if (flow) out.push('<path class="dga" d="M' + f(x2) + " " + f(y2) + "L" + f(x2 - 6 * ux - 3.5 * uy) + " " + f(y2 - 6 * uy + 3.5 * ux) + "L" + f(x2 - 6 * ux + 3.5 * uy) + " " + f(y2 - 6 * uy - 3.5 * ux) + 'Z" style="fill:' + st + '"/>'); };
    (cv._dg || []).forEach(function (E) { var A = [].concat(E[0]() || []), B = [].concat(E[1]() || []); A.forEach(function (a) { B.forEach(function (b) { one(E, box(a), box(b)); }); }); });
    sv.setAttribute("viewBox", "0 0 " + cv.offsetWidth + " " + cv.offsetHeight); sv.innerHTML = out.join(""); cv.setAttribute("data-dgd", String(out.length)); }
