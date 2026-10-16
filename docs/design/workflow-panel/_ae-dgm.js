  /* ══ D-114 · THE OVERVIEW'S DIAGRAM (his: "We are missing some kind of diagram, a little explanatory diagram with the ending in the middle, the ways, the paths, and all that, so we can
     quickly grasp everything linked to this ending. I would like different options for the diagram to be included in the overview section"). A section of the Overview, drawn first,
     its nodes the portrait's rows (an eye, a hover switch, one card each), in four styles his to pick in LAYOUT — FLOW (my pick): the ways in from the left as the strip's own marks,
     the ending in the middle, what it hands out and who relies on it at the right; HUB: the ending in the middle, each kind of thing tied to it around it, a gap a dashed slot;
     OUTLINE: a short tree, the ending first; LANES: the request's stages side by side, the endpoint's other endings in theirs, this one lit, the way in a track to its stage.
     One law for every edge: solid, a request travels it; dashed, it only relates. A node's words are cut here, never by CSS, the whole on its card (data-dgw). ══ */
  var DGSTG = ["EDGE", "GATE", "INPUT", "HANDLER", "ANSWER", "UNCAUGHT"], DGTESTS = 8, DGPILLS = 4, DGRUN = 22, DGWAYS = 3;

  /* ══ D-118 · his: "options to remove fields from the diagram, for example the context that by line 99, or other elements inside the diagrams". A KIND is what one eye takes away: the ways' steps together, the tests together, any other node by its own key; every node says its kind (data-dgk) once a style has drawn it (dgKinds), so a style that comes later needs nothing. The ending itself is no kind: no edge without it. ══ */
  var DGK = { ways: "dgWays", steps: "dgWays", stop: "dgWays", call: "dgWays", branch: "dgWays", "switch": "dgWays", exit: "dgWays", pass: "dgPass", fields: "dgFields", body: "dgFields", tests: "dgTests", tpass: "dgTests", tfail: "dgTests", tnone: "dgTests" },
    DGORD = ["cause", "check", "where", "lane", "dgWays", "dgPass", "sibling", "status", "media", "dgFields", "headers", "decl", "dgTests", "screens"],   /* the order every list of kinds keeps, in every style; a kind not named here follows them */
    DGICO = { cause: "link", check: "shield", where: "file", lane: "layers", dgWays: "journey", dgPass: "shield", sibling: "target", status: "bubble", media: "doc", dgFields: "schema", headers: "info", decl: "info", dgTests: "test", screens: "up" };
  var DGKF = {};   /* D-133: a kind of element's own table of row → kind, by its diagram's data-dgfor — read instead of the ending's, so a row key the two share (a way's call, a function's call) keeps each its own kind */
  function dgKind(q, f) { var T = f && DGKF[f]; return (T ? T[q] : DGK[q]) || (/^pat-/.test(q) ? "pat" : q); }   /* D-133: a pattern's node is keyed by its pattern (its card the pattern's), its kind one for all */
  function dgCut(s, n) { s = String(s == null ? "" : s).replace(/\s+/g, " ").trim(); return s.length > n ? s.slice(0, n - 1).replace(/[\s·,;:]+$/, "") + "…" : s; }
  /* a node: a row of the portrait in a zone of the canvas — its icon, its name (shown in the outline, else on its card), its value cut to n */
  function dgNode(z, key, icon, value, label, n, cls, pf) { var str = typeof value === "string", cut = str ? dgCut(value, n || 26) : value, r = pfRow(z, key, icon, cut, label); if (!r) return null;
    r.classList.add("dgn"); (cls || "").split(" ").forEach(function (q) { if (q) r.classList.add(q); }); r.setAttribute("data-pf0", pf || "iv");
    if (str && cut !== value.replace(/\s+/g, " ").trim()) r.setAttribute("data-dgw", value); return r; }
  function dgBare(z, key, mark, label, cls, dgw) { var r = el("div", "rcrow dgn " + cls), i = el("span", "rci"); r.setAttribute("data-row", key); r.setAttribute("data-pf0", "iv"); i.appendChild(mark); r.appendChild(i);
    r.appendChild(el("span", "k", label)); r.appendChild(el("span", "v")); if (dgw) r.setAttribute("data-dgw", dgw); z.appendChild(r); return r; }   /* a mark or a dot: its glyph alone, its name and words on its card */
  function dgZone(cv, name, cls, par) { var z = el("div", "dgz" + (cls ? " " + cls : "")); z.setAttribute("data-z", name); (par || cv).appendChild(z); return z; }
  function dgCap(z, name) { z.appendChild(el("span", "dgcap", name)); }   /* the outline's line name, where a line holds several nodes */
  function dgN(Q, n, v) { return fill(n === 1 ? Q.one : Q.many, { n: v == null ? n : v }); }   /* "{n} way" · "{n} ways" */
  function dgSteps(ch) { var n = ch.map(function (x) { return x.length; }); return dgN(PF.dg.steps, n.length === 1 ? n[0] : 2, n.join(" · ")); }
  function dgMore(z, n, w, kd) { if (n > 0) { var m = el("span", "dgmore", fill(w || PF.dg.more, { n: n })); if (kd) m.setAttribute("data-of", kd); z.appendChild(m); } }   /* D-118: data-of — the kind whose overflow it counts; it goes with the kind (dgSettle) */

  /* ── the nodes every style draws from ── */
  function dgEndNode(z, c, it, L) { var g = XPART.end("icon", c, it, L, 18), r = pfRow(z, "dgEnd", g ? g.firstChild : "target", [cdStatusPill(c.st), el("span", "cdv", c.sg)], PF.dg.r.dgEnd);
    r.classList.add("dgn", "dgc"); r.setAttribute("data-pf0", "iv"); r.setAttribute("data-pf", "iv"); return r; }   /* D-118: the ending is no row of PARTS, so pfTailor never sets its form: its label stays hidden as the form says */
  function dgWays(c) { return c.paths.map(function (pid) { return pfWayCh(c, pid); }); }
  /* the ways as runs of the strip's own marks; with more than one way, the steps every way meets are paled, so where they part stands out */
  function dgRuns(z, c, it, L, ch) { var sg = function (q) { return JSON.stringify(q); }, many = ch.length > 1, R = XW.region, T = W.terms.gate, enc = L.sqEnc === "symbol" || L.sqEnc === "char" ? L.sqEnc : "colour";
    var sh = many ? ch[0].map(sg).filter(function (s0) { return ch.every(function (x) { return x.some(function (y) { return sg(y) === s0; }); }); }) : [];
    if (!ch.length) { dgNode(z, "ways", "journey", PF.way.none, PF.way.ways, 40, "dgnone"); return; }
    ch.slice(0, DGWAYS).forEach(function (x, i) { var run = el("div", "dgrun"); run.setAttribute("data-i", String(i)); if (many) run.appendChild(el("span", "dgri", String(i + 1)));
      var js = x.map(function (q, j) { return j; }); if (x.length > DGRUN) js = js.slice(0, 9).concat([-1], js.slice(-2));
      js.forEach(function (j) { if (j < 0) { dgMore(run, x.length - 11, null, "dgWays dgPass"); return; } var q = x[j], w = xWay(c, q), at = pfPlace(xT(q[4]));
        var r = dgBare(run, w.mk.replace("way-", ""), xMark("e-" + enc + (w.cls ? " " + w.cls : ""), w.col, w.sym, w.ch, null, null), fill(R.way[w.mk], { "switch": T["switch"], check: T.check, fork: T.fork }),
          "dgm" + (sh.indexOf(sg(q)) >= 0 ? " dgsh" : ""), i === 0 ? null : (pfStepWhat(c, it, q) || W.unknown) + (at ? " · " + at : ""));
        if (i === 0) r.setAttribute("data-mark", String(j)); });   /* the first way is the strip's: its marks hover their marks' cards (D-105), which say the step */
      z.appendChild(run); });
    dgMore(z, ch.length - DGWAYS, PF.dg.moreWays, "dgWays"); }
  function dgCause(z, S0, pf) { var rs = S0 && S0.P ? pfLnRows(S0.P, "b") : [], r0 = rs[0]; if (!r0) return null;
    var T = function (x) { return x ? x.textContent.replace(/\s+/g, " ").trim() : ""; }, l = r0.querySelector(".cdwl"), m = r0.querySelector(".cdwm"), t = r0.querySelector(".cdwt"), k = r0.getAttribute("data-k") || "@s";
    var s = [T(l), T(m)].filter(Boolean).join(" ") || r0.getAttribute("data-line") || ""; return dgNode(z, "cause", CDLEAD[k] || "link", s + (T(t) ? " · " + T(t) : ""), PF.dg.r.cause, 30, null, pf); }
  function dgAnswer(z, c, pf, n) { var F = PW.f, sw = cdStatusWords(c.st), q = n || 22;
    pfVoc(dgNode(z, "status", "bubble", sw.name, PF.ans.status, q, null, pf), "status", String(c.st));   /* D-127 */ dgNode(z, "media", "doc", c.media, F.media, q, null, pf);
    if ((c.fl || []).length) dgNode(z, "fields", "schema", c.fl.join(" · "), F.fields, q, null, pf); else dgNode(z, "body", "doc", (c.body || []).join(" · "), F.body, q, null, pf);
    if ((c.hd || []).length) dgNode(z, "headers", "info", pfHdrs(c), F.headers, q, null, pf);
    var d = pfVoc(pfRow(z, "decl", "info", pfChip.apply(null, xDecl(c)), F.decl), "decl", pfDeclKey(c)); if (d) { d.classList.add("dgn"); d.setAttribute("data-pf0", pf || "iv"); } }
  function dgTests(z, c, pf) { var ids = (c.tests || []).filter(function (q, i, a) { return a.indexOf(q) === i; });
    if (!ids.length) { dgNode(z, "tests", "test", PW.noTest, PF.proof.tests, 30, "dgnone", pf); return; }
    ids.slice(0, DGTESTS).forEach(function (cid) { var q = EX.cat["case:" + cid] || {}, s = q.state ? (q.state === "pass" ? "tpass" : "tfail") : "tnone", col = s === "tpass" ? EX.col.opc.read : s === "tfail" ? "#d64545" : "var(--muted)";
      dgBare(z, s, xSvg("test", 13, col), cid, "dgdot", [q.n, q.file ? pfPlace(q.file) + (q.line ? ":" + q.line : "") : null].filter(Boolean).join(" · ") || null); });
    dgMore(z, ids.length - DGTESTS, null, "dgTests"); }
  function dgScreens(z, c, S0, pf) { if (c.kd === "success" || !(S0 && S0.P)) return 0;   /* nobody looks for a success's readers: absent is not none */
    var rs = pfLnRows(S0.P, "g").filter(function (r) { return /^(screenReads|screenRest|noScreen)$/.test(r.getAttribute("data-k")); });
    rs.forEach(function (r) { var k = r.getAttribute("data-k"), m = r.querySelector(".cdwm"); dgNode(z, "screens", CDLEAD[k] || "up", (m ? m.textContent : r.getAttribute("data-line") || "").replace(/\s+/g, " ").trim(), PF.dg.r.screens, 28, k === "noScreen" ? "dgnone" : null, pf); });
    return rs.length; }

  /* ── the four styles: each fills its zones; the edges are named by what they join and drawn after the layout (dgDraw) ── */
  function dgFlow(cv, c, it, S0, L, ch) { var zi = dgZone(cv, "in"), zm = dgZone(cv, "mid"), zo = dgZone(cv, "out"), zr = dgZone(cv, "rd");
    cv._ar = [["in", "mid", "out"], ["in", "mid", "rd"]]; cv._ac = ["minmax(0, 1fr)", "auto", "minmax(0, 1.4fr)"];   /* D-118: the CSS's own areas and tracks (dgGrid closes what a kind leaves empty) */
    dgCause(zi, S0); dgRuns(zi, c, it, L, ch); dgEndNode(zm, c, it, L); dgAnswer(zo, c); dgTests(zr, c); dgScreens(zr, c, S0);
    cv._dg = [].concat(ch.slice(0, DGWAYS).map(function (x, i) { return [dgQ(cv, '.dgrun[data-i="' + i + '"] > .rcrow:last-of-type'), dgQ(cv, ".dgc"), "f", "h", true]; }),
      [[dgQ(cv, '[data-z="in"] > .rcrow[data-row="cause"]'), dgQ(cv, ".dgc"), "r", "h"], [dgQ(cv, ".dgc"), dgQA(cv, '[data-z="out"] > .rcrow'), "f", "h"], [dgQ(cv, ".dgc"), dgQ(cv, '[data-z="rd"]', true), "r", "d"]]); }
  function dgHub(cv, c, it, S0, L, ch) { var F = PW.f, Z = {}; ["ca", "ck", "wh", "wy", "en", "an", "ts", "sc"].forEach(function (q) { Z[q] = dgZone(cv, q); }); cv._ar = [["ca", "ck", "wh"], ["wy", "en", "an"], ["ts", "ts", "sc"]]; cv._ac = ["minmax(0, 1fr)", "minmax(min-content, .8fr)", "minmax(0, 1.25fr)"];   /* D-118: as the CSS */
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
      dgMore(p, by[q].length - n, null, "sibling"); });
    var tk = dgZone(cv, "trk"); tk.style.gridColumn = "1 / " + (bi + 2);
    if (ch.length) dgNode(tk, "steps", "layers", dgSteps(ch), PF.way.steps); else dgRuns(tk, c, it, L, ch);
    var ft = dgZone(cv, "ft"); dgAnswer(ft, c); dgTests(ft, c); dgScreens(ft, c, S0); cv._dg = []; }
  /* D-119 (his: "more layouts for the diagram, including one that goes from the top to the bottom … two more options that might accommodate better on this layout"): the portrait is about 390px wide
     and the diagram may be 360px tall, so each of the three reads DOWN. TOP TO BOTTOM: the ways in, the ending, what it hands out, who relies on it, each under the last. SPINE: the ending
     at the top, a line down from it; what comes in meets the line from the left, what it hands out leaves it to the right. RAIL: a track down the left through the stages the request passes
     before this ending, the endpoint's other endings in theirs, this one lit, its answer under it. Zones that his eye emptied collapse (CSS) and their edges are skipped (the lookups). */
  function dgDown(cv, c, it, S0, L, ch) { var zc = dgZone(cv, "ca"), zi = dgZone(cv, "in"), zm = dgZone(cv, "mid"), zo = dgZone(cv, "out"), zr = dgZone(cv, "rd");
    dgCause(zc, S0); dgRuns(zi, c, it, L, ch); dgEndNode(zm, c, it, L); dgAnswer(zo, c, null, 20); dgTests(zr, c); dgScreens(zr, c, S0);
    var en = dgQ(cv, ".dgc"), z = function (q) { return dgQ(cv, '[data-z="' + q + '"]', true); };
    cv._dg = [[dgQ(cv, '[data-z="in"] > .rcrow.dgnone'), en, "r", "v"], [z("ca"), en, "r", "w"], [dgQ1(z("out"), en), z("rd"), "r", "v"]].concat(
      ch.slice(0, DGWAYS).map(function (x, i) { return [dgQ(cv, '.dgrun[data-i="' + i + '"]', true), en, "f", "v", true]; }), [[en, z("out"), "f", "v", true]]); }
  function dgSpine(cv, c, it, S0, L, ch) { var F = PW.f, zm = dgZone(cv, "mid"), sp = el("div", "dgsp"), cl = el("div", "dgcol dgcl"), cr = el("div", "dgcol dgcr"); cv.appendChild(sp); sp.appendChild(cl); sp.appendChild(cr);
    var wy = dgZone(cv, "wy", "", cl), ca = dgZone(cv, "ca", "", cl), ck = dgZone(cv, "ck", "", cl), wh = dgZone(cv, "wh", "", cl), an = dgZone(cv, "an", "", cr), ts = dgZone(cv, "ts", "", cr), sc = dgZone(cv, "sc", "", cr);
    dgEndNode(zm, c, it, L); if (ch.length > 1) { dgNode(wy, "ways", "journey", dgN(PF.dg.ways, ch.length), PF.way.ways); dgNode(wy, "steps", "layers", dgSteps(ch), PF.way.steps); } else dgRuns(wy, c, it, L, ch);
    dgCause(ca, S0); dgNode(ck, "check", "shield", c.pred, F.check, 32); dgNode(wh, "where", "file", pfPlace(c.at), F.where, 28); dgAnswer(an, c, null, 18); dgTests(ts, c); dgScreens(sc, c, S0);
    var en = dgQ(cv, ".dgc"), z = function (q) { return dgQ(cv, '[data-z="' + q + '"]', true); };   /* what relates is drawn first, what a request travels last, on top of it */
    cv._dg = [[z("ca"), en, "r", "u"], [z("ck"), en, "r", "u"], [z("wh"), en, "r", "u"], [en, z("ts"), "r", "e"], [en, z("sc"), "r", "e"],
      [z("wy"), en, ch.length ? "f" : "r", "u", ch.length ? true : undefined], [en, dgQA(cv, '[data-z="an"] > .rcrow'), "f", "e", true]]; }
  function dgRail(cv, c, it, S0, L, ch) { var r = BYID[c.ep], by = {}, bi = Math.max(0, DGSTG.indexOf(c.sg)), at = function (n, a, b) { n.style.gridRow = String(a); n.style.gridColumn = b; return n; };
    DGSTG.forEach(function (q) { by[q] = []; }); ((r && r.ex.end) || []).forEach(function (e) { var x = EX.cat[e[0]]; if (x && by[x.sg] && e[0] !== it.id) by[x.sg].push(x); });
    var hd = at(dgZone(cv, "hd"), 1, "1 / -1"); dgCause(hd, S0);
    if (ch.length > 1) { dgNode(hd, "ways", "journey", dgN(PF.dg.ways, ch.length), PF.way.ways); dgNode(hd, "steps", "layers", dgSteps(ch), PF.way.steps); } else dgRuns(hd, c, it, L, ch);
    DGSTG.slice(0, bi + 1).forEach(function (q, i) { var on = i === bi, dot = el("span", "dgrl" + (on ? " on" : "")); dot.setAttribute("data-s", String(i)); cv.appendChild(dot);
      var h = dgZone(cv, "h" + i, "dgrh" + (on ? " on" : "")), p = dgZone(cv, "p" + i, "dgrp" + (on ? " on" : "")); at(dot, i + 2, "1"); at(h, i + 2, "2"); at(p, i + 2, "3");
      var hr = pfRow(h, "lane", el("span"), q, PF.dg.r.lane); hr.classList.add("dgn", "dgst"); hr.setAttribute("data-pf0", "iv"); if (W.stages[q]) hr.setAttribute("data-dgw", W.stages[q]);
      var n = DGPILLS; if (on) { dgEndNode(p, c, it, L); n--; }
      by[q].slice(0, n).forEach(function (x) { var sr = pfRow(p, "sibling", el("span"), cdStatusPill(x.st), PF.dg.r.sibling); sr.classList.add("dgn", "dgsib"); sr.setAttribute("data-pf0", "iv"); sr.setAttribute("data-dgw", x.st + " · " + xEndWords(x)); });
      dgMore(p, by[q].length - n, null, "sibling"); });
    var an = at(dgZone(cv, "an"), bi + 3, "2 / -1"), rd = at(dgZone(cv, "rd"), bi + 4, "2 / -1"); dgAnswer(an, c, null, 18); dgTests(rd, c); dgScreens(rd, c, S0);
    var en = dgQ(cv, ".dgc"), z = function (q) { return dgQ(cv, '[data-z="' + q + '"]', true); }, dt = function (i) { return dgQ(cv, '.dgrl[data-s="' + i + '"]:not(.dgx)'); }, nx = function (i) { return function () { for (var j = i + 1; j <= bi; j++) { var d = dt(j)(); if (d) return d; } return null; }; };   /* a stage his eye emptied gives up its dot: the track runs on to the next dot drawn */
    cv._dg = [[dgQ1(z("an"), en), z("rd"), "r", "v"], [z("hd"), nx(-1), "t", "v", true, "l"]].concat(DGSTG.slice(1, bi + 1).map(function (q, i) { return [dt(i), nx(i), "t", "v", true]; }), [[en, z("an"), "f", "v", true]]); }
  var DGF = { flow: dgFlow, hub: dgHub, outline: dgOutline, lane: dgLane, down: dgDown, spine: dgSpine, rail: dgRail };

  function pfDiagram(b, c, it, S0, L) { var st = pfLook("end", "exit").lay.diagram; st = DGF[st] ? st : "machine";   /* D-130, his: "the default one will be the last one, the machine one" */
    var s = pfSec(b, "diagram", PW.sec.diagram); s.classList.add("ptdiag"); s.setAttribute("data-seq", ""); s.setAttribute("data-lay0", "machine");   /* his order moves the diagram, never a node */
    var cv = xLookOn(el("div", "exw dgcv"), L); cv.setAttribute("data-dgm", st); cv.style.setProperty("--dg-c", xStatusCol(c.st)); s.appendChild(cv);
    var sv = document.createElementNS("http://www.w3.org/2000/svg", "svg"); sv.setAttribute("class", "dge"); sv.setAttribute("aria-hidden", "true"); cv.appendChild(sv);
    DGF[st](cv, c, it, S0, L, dgWays(c)); dgKinds(cv); dgWatch(cv); }
  /* ── D-118 · the kinds: his eye takes a kind away (pfTailor removes its nodes); dgSettle then closes what it leaves behind, in whatever style is drawn ── */
  function dgKinds(cv) { [].forEach.call(cv.querySelectorAll(".rcrow"), function (r) { r.setAttribute("data-dgk", dgKind(r.getAttribute("data-row") || "row", cv.getAttribute("data-dgfor"))); }); }
  function dgOrder(ks) { var o = ks.slice(); return ks.sort(function (a, b) { var x = DGORD.indexOf(a), y = DGORD.indexOf(b); return (x < 0 ? 99 : x) - (y < 0 ? 99 : y) || o.indexOf(a) - o.indexOf(b); }); }
  function dgIcon(q) { return DGICO[q] ? xSvg(DGICO[q], 14, "currentColor") : null; }
  function dgHas(n) { return !!n.querySelector(".rcrow"); }
  /* a zone, a run, an overflow caption with nothing left to caption is not drawn (class dgx); a zone that is the grid's own structure (the lane's stage columns, or data-keep) keeps its place; the outline's last drawn line ends the trunk */
  function dgSettle(cv) { [].forEach.call(cv.querySelectorAll(".dgrun"), function (n) { n.classList.toggle("dgx", !dgHas(n)); });
    [].forEach.call(cv.querySelectorAll(".dgz"), function (z) { if (!z.hasAttribute("data-keep") && !z.classList.contains("dgbh") && !z.classList.contains("dgbp")) z.classList.toggle("dgx", !dgHas(z)); });
    [].forEach.call(cv.querySelectorAll(".dgmore[data-of]"), function (m) { m.classList.toggle("dgx", !m.getAttribute("data-of").split(" ").some(function (q) { return cv.querySelector('.rcrow[data-dgk="' + q + '"]'); })); });   /* a run's cut holds two kinds: its caption stays while either is drawn */
    [].forEach.call(cv.querySelectorAll(":scope > .dgrl"), function (d) { var s = d.getAttribute("data-s"), gone = function (q) { var z = cv.querySelector(':scope > [data-z="' + q + s + '"]'); return !z || z.classList.contains("dgx"); }; d.classList.toggle("dgx", gone("h") && gone("p")); });   /* the rail's dot goes with its stage, once nothing of it is drawn */
    var ol = [].filter.call(cv.querySelectorAll(":scope > .dgol"), dgHas); [].forEach.call(cv.querySelectorAll(":scope > .dgol"), function (z) { z.classList.toggle("dglast", z === ol[ol.length - 1]); });
    dgRows(cv); dgGrid(cv); }
  /* a style that places its items on numbered rows (the rail) numbers them again by what is drawn: a row with nothing left gives up its track and its gutter; data-r0 keeps the row asked for, so a second settle starts from it */
  function dgRows(cv) { var it = [].filter.call(cv.children, function (n) { if (n.style && n.style.gridRow && !n.hasAttribute("data-r0")) n.setAttribute("data-r0", n.style.gridRow); return n.hasAttribute("data-r0"); }), on = it.filter(function (n) { return !n.classList.contains("dgx"); }),
      u = on.map(function (n) { return +n.getAttribute("data-r0"); }).filter(function (x, i, a) { return a.indexOf(x) === i; }).sort(function (a, b) { return a - b; });
    on.forEach(function (n) { n.style.gridRow = String(u.indexOf(+n.getAttribute("data-r0")) + 1); }); }
  /* a style on named areas (cv._ar: rows of area names, cv._ac: its column tracks) closes the rows and columns whose zones are all hidden; with nothing hidden its own CSS stands untouched */
  function dgGrid(cv) { var A = cv._ar, C = cv._ac; if (!A || !C) return;
    var hid = function (a) { var z = cv.querySelector(':scope > [data-z="' + a + '"]'); return !z || z.classList.contains("dgx"); };
    if (!A.some(function (r) { return r.some(hid); })) { cv.style.gridTemplateAreas = ""; cv.style.gridTemplateColumns = ""; return; }
    var cols = C.map(function (t, j) { return j; }).filter(function (j) { return !A.every(function (r) { return hid(r[j]); }); }),
      rows = A.filter(function (r) { return !r.every(hid); }).map(function (r) { return cols.map(function (j) { return hid(r[j]) ? "." : r[j]; }).join(" "); }).filter(function (s, i, a) { return !i || s !== a[i - 1]; });   /* two rows alike are one zone spanning both */
    cv.style.gridTemplateAreas = rows.map(function (s) { return '"' + s + '"'; }).join(" "); cv.style.gridTemplateColumns = cols.map(function (j) { return C[j]; }).join(" "); }
  /* LAYOUT, under the diagram's styles: a glyph for each kind of node, pressed = drawn — the PARTS rows' own eyes, writing the same look, so each side shows the other */
  function dgShow(d, k, v, blk) { var C = PF.ctl, r = el("div", "ptdgk"), h = el("span", "exprn"), o = el("div", "opts exforms ptdgl"); r.setAttribute("data-ps", d.key);
    h.appendChild(xIco(XICON.eye.on, 14)); h.appendChild(el("span", null, C.dgShow)); r.appendChild(h); o.setAttribute("role", "group"); o.setAttribute("aria-label", C.dgShow);
    d.rows.forEach(function (rw) { var b = xAct("opt exo exi expon ptdgb", XICON.eye.on, rw.off ? "ptShow" : "ptHide", { name: rw.name }, function () {
        pfPut(k, v, blk, function (T) { var q = T.roff[d.key] || []; T.rows[d.key] = d.rows.map(function (x) { return x.key; }); T.roff[d.key] = rw.off ? q.filter(function (y) { return y !== rw.key; }) : q.concat([rw.key]); }); });
      if (rw.icon) b.replaceChild(rw.icon.cloneNode(true), b.firstChild);
      b.setAttribute("aria-pressed", rw.off ? "false" : "true"); b.setAttribute("data-ps", d.key); b.setAttribute("data-row", rw.key); o.appendChild(b); });
    r.appendChild(o); return r; }
  /* ── the edges: named by a lookup, so a node his eye took away takes its edge with it; drawn once the canvas is laid out, again when it is resized ── */
  function dgQ(cv, sel, rows) { return function () { var n = cv.querySelector(sel); return n && (!rows || n.querySelector(".rcrow")) ? n : null; }; }
  function dgQA(cv, sel) { return function () { return [].slice.call(cv.querySelectorAll(sel)); }; }   /* one edge to each node drawn there */
  function dgQ1() { var a = arguments; return function () { for (var i = 0; i < a.length; i++) { var n = a[i](); if (n) return n; } return null; }; }   /* a zone his eye emptied: the edge starts from what is left */
  function dgWatch(cv) { if (!cv._dg || !cv._dg.length) { cv.setAttribute("data-dgd", "0"); return; }   /* data-dgd: drawn, its count of paths */ if (window.ResizeObserver) new ResizeObserver(function () { dgDraw(cv); }).observe(cv); requestAnimationFrame(function () { dgDraw(cv); }); }
  function dgDraw(cv) { var sv = cv.querySelector(":scope > svg.dge"); if (!sv || !cv.isConnected || !cv.offsetWidth) return; var R0 = cv.getBoundingClientRect(), out = [], f = function (x) { return Math.round(x * 10) / 10; };
    var box = function (x) { if (!x || !x.isConnected) return null; var r = x.getBoundingClientRect(); return r.width || r.height ? { l: r.left - R0.left, t: r.top - R0.top, r: r.right - R0.left, b: r.bottom - R0.top, x: (r.left + r.right) / 2 - R0.left, y: (r.top + r.bottom) / 2 - R0.top } : null; };
    var clip = function (B, x, y) { var dx = x - B.x, dy = y - B.y, hw = (B.r - B.l) / 2 + 3, hh = (B.b - B.t) / 2 + 3, s = Math.min(dx ? hw / Math.abs(dx) : 1e9, dy ? hh / Math.abs(dy) : 1e9); return [B.x + dx * Math.min(s, 1), B.y + dy * Math.min(s, 1)]; };
    var col = getComputedStyle(cv).getPropertyValue("--dg-c").trim() || "currentColor";
    var one = function (E, a, b) { if (!a || !b) return; var p, x1, y1, x2, y2, ux = 1, uy = 0;
      if (E[3] === "h") { x1 = a.r + 3; y1 = a.y; x2 = b.l - 3; y2 = b.y; var dx = Math.max(8, (x2 - x1) / 2); p = "M" + f(x1) + " " + f(y1) + "C" + f(x1 + dx) + " " + f(y1) + " " + f(x2 - dx) + " " + f(y2) + " " + f(x2) + " " + f(y2); }
      else if (E[3] === "d") { x1 = a.x; y1 = a.b + 3; x2 = b.l - 3; y2 = b.y; p = "M" + f(x1) + " " + f(y1) + "C" + f(x1) + " " + f(y2) + " " + f(x1) + " " + f(y2) + " " + f(x2) + " " + f(y2); }
      else if (E[3] === "v") { x1 = E[5] === "l" ? a.l + 7 : a.x; y1 = a.b + 3; x2 = (b.l <= x1 && x1 <= b.r) ? x1 : b.x; y2 = b.t - 3; if (y2 - y1 < 2) return; var dv = (y2 - y1) / 2; ux = 0; uy = 1;
        p = "M" + f(x1) + " " + f(y1) + "C" + f(x1) + " " + f(y1 + dv) + " " + f(x2) + " " + f(y2 - dv) + " " + f(x2) + " " + f(y2); }
      else if (E[3] === "e") { var se = b.x > a.x ? 1 : -1; x1 = a.x + 7 * se; y1 = a.b + 3; x2 = se > 0 ? b.l - 3 : b.r + 3; y2 = b.y; if (y2 - y1 < 1) return; var re = Math.max(0, Math.min(5, Math.abs(x2 - x1) - 2, y2 - y1 - 1)); ux = se;
        p = "M" + f(x1) + " " + f(y1) + "L" + f(x1) + " " + f(y2 - re) + "Q" + f(x1) + " " + f(y2) + " " + f(x1 + se * re) + " " + f(y2) + "L" + f(x2) + " " + f(y2); }
      else if (E[3] === "u") { var su = a.x < b.x ? 1 : -1; x1 = su > 0 ? a.r + 3 : a.l - 3; y1 = a.y; x2 = b.x - 7 * su; y2 = b.b + 3; if (y1 - y2 < 1 || su * (x2 - x1) < 1) return; var ru = Math.max(0, Math.min(5, su * (x2 - x1) - 1, y1 - y2 - 1)); ux = 0; uy = -1;
        p = "M" + f(x1) + " " + f(y1) + "L" + f(x2 - su * ru) + " " + f(y1) + "Q" + f(x2) + " " + f(y1) + " " + f(x2) + " " + f(y1 - ru) + "L" + f(x2) + " " + f(y2); }
      else if (E[3] === "w") { var xm = cv.offsetWidth - 5; x1 = a.r + 3; y1 = a.y; x2 = b.r + 3; y2 = b.y; if (y2 - y1 < 4 || xm - x1 < 2 || xm - x2 < 2) return; var rw = Math.max(0, Math.min(5, xm - x1 - 1, xm - x2 - 1, (y2 - y1) / 2 - 1)); ux = -1;
        p = "M" + f(x1) + " " + f(y1) + "L" + f(xm - rw) + " " + f(y1) + "Q" + f(xm) + " " + f(y1) + " " + f(xm) + " " + f(y1 + rw) + "L" + f(xm) + " " + f(y2 - rw) + "Q" + f(xm) + " " + f(y2) + " " + f(xm - rw) + " " + f(y2) + "L" + f(x2) + " " + f(y2); }
      else { var A = clip(a, b.x, b.y), Bp = clip(b, a.x, a.y); x1 = A[0]; y1 = A[1]; x2 = Bp[0]; y2 = Bp[1]; var L0 = Math.hypot(x2 - x1, y2 - y1) || 1; ux = (x2 - x1) / L0; uy = (y2 - y1) / L0; p = "M" + f(x1) + " " + f(y1) + "L" + f(x2) + " " + f(y2); }
      var flow = E[2] === "f" || E[2] === "t", st = E[4] ? col : "var(--muted)";
      out.push('<path class="' + (flow ? "dgf" : "dgr") + '" d="' + p + '" style="stroke:' + st + '"/>');
      if (E[2] === "f") out.push('<path class="dga" d="M' + f(x2) + " " + f(y2) + "L" + f(x2 - 6 * ux - 3.5 * uy) + " " + f(y2 - 6 * uy + 3.5 * ux) + "L" + f(x2 - 6 * ux + 3.5 * uy) + " " + f(y2 - 6 * uy - 3.5 * ux) + 'Z" style="fill:' + st + '"/>'); };
    (cv._dg || []).forEach(function (E) { var A = [].concat(E[0]() || []), B = [].concat(E[1]() || []); A.forEach(function (a) { B.forEach(function (b) { one(E, box(a), box(b)); }); }); });
    sv.setAttribute("viewBox", "0 0 " + cv.offsetWidth + " " + cv.offsetHeight); sv.innerHTML = out.join(""); cv.setAttribute("data-dgd", String(out.length)); }
