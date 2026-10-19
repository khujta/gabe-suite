  /* ══ D-141 · A GATE'S PORTRAIT IN VIEWS (his: "based on the modifications we have done on endings and functions let's do same kind of changes and enable options to customize the
     other elements"). Five views where the lab draws none: OVERVIEW — the gate in one line, then drawn in the middle (the hub my pick, the outline, the rail down the request's
     levels); ORDER — the gates a request meets on this endpoint before it and after it, the gate framed between; SHARED — the endpoints the same gate guards, by the part of the
     product (my pick) or each on its own; RECORD — the lab's approximation, as it was; TESTS — the tests that prove it, drawn as the ending's. No Decides: a gate IS a decision,
     and the Record's before · checks · gives already say what it decides. A request meets the gates by level — the app's middleware, the login dependency, another dependency,
     FastAPI's check of the input, the handler, a function it calls — a switch first in its level (it decides what runs), a catch last (it waits for an error from below), the
     handler's catches after every call's. Every value is the bench's: the gate's place on this endpoint (r.ex.gate) and its catalogue entry (EX.cat). Inlined after _ae-fnx.js ══ */
  var GT = PF.gt, GTLV = ["app", "login", "dep", "input", "own", "call"], GTNEAR = 3, GTCAP = 4, GTMARKS = 8, GTSH = null;
  PTV.gate = ["over", "order", "shared", "record", "tests"]; PDGONK.gate = ["hub", "outline", "rail"];
  Object.assign(PFV.gate, { over: gtOver, order: gtOrder, shared: gtSharedV, tests: gtProof });
  Object.assign(PSK.gate, { plain: "own", ahead: "in", next: "out", eps: "out", ents: "out" });
  Object.assign(PFMAP.gate, { dgGate: ["head", "role"], gself: ["head", "role"], gwhere: ["items", "fn"], gcond: ["part", "cond"], ggive: ["part", "effect"] });
  PTDEF["gate:tests"] = PTDEF["fn:tests"];   /* as a function's: test files not drawn, the corpus before the statuses */
  DGKF.gate = { gprev: "gtAhead", gwhere: "gtWhere", gcond: "gtCheck", ggive: "gtGives", gnext: "gtNext", gshare: "gtShared", tests: "gtTests", tpass: "gtTests", tfail: "gtTests", tnone: "gtTests", glvl: "gtLvl", gmark: "gtMark", file: "file" };
  DGORD.push("gtLvl", "gtMark", "gtAhead", "gtWhere", "gtCheck", "gtGives", "gtNext", "gtShared", "gtTests");
  Object.assign(DGICO, { gtLvl: "layers", gtMark: "shield", gtAhead: "down", gtWhere: "function", gtCheck: "shield", gtGives: "target", gtNext: "journey", gtShared: "endpoint", gtTests: "test" });
  PSW.gnear = ["near", "all"]; PSW.gwhich = ["all", "ends"]; PSW.gshare = ["ent", "all"]; PSWV["gate:order"] = ["gnear", "gwhich"]; PSWV["gate:shared"] = ["gshare"];
  var GSI = { gnear: { all: '<path d="M5 4h14M5 9h14M5 14h14M5 19h14"/>', near: '<path d="M8 3h8M8 21h8"/><rect x="4" y="8" width="16" height="8" rx="2"/>' },
    gwhich: { all: '<path d="M12 3 5 6v5c0 4.5 3 8 7 10 4-2 7-5.5 7-10V6z"/>', ends: '<path d="M12 3 5 6v5c0 4.5 3 8 7 10 4-2 7-5.5 7-10V6z"/><path d="m9.5 9.5 5 5M14.5 9.5l-5 5"/>' },
    gshare: { ent: '<rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="13" y="3" width="8" height="8" rx="1.5"/><path d="M3 15h18M3 19.5h18"/>', all: '<path d="M4 5h16M4 10h16M4 15h16M4 20h16"/>' } };

  /* ── what the bench knows of a gate: its entry on an endpoint, its level, its place in the order a request meets the endpoint's gates ── */
  function gtAll(ep) { return (((BYID[ep] || {}).ex || {}).gate) || []; }
  function gtIt(ep, e) { return { k: "gate", id: e[0], role: e[1], ep: ep, o: e[2] }; }
  function gtE(it) { return [it.id, it.role, it.o]; }
  function gtLv(e) { return e[2].gl || "input"; }   /* a field rule has no host level: FastAPI checks the input */
  function gtLvName(q) { return q === "input" ? GT.lv.input.name : ((XF.gdl.vals || {})[q] || {}).name || q; }
  function gtRank(e) { var q = gtLv(e), i = GTLV.indexOf(q); if (i < 0) i = GTLV.length; return e[1] === "catch" && q === "own" ? GTLV.length * 3 : i * 3 + (e[1] === "switch" ? 0 : e[1] === "catch" ? 2 : 1); }
  function gtF(it) { var all = gtAll(it.ep).map(function (e, i) { return [e, i]; }).sort(function (a, b) { return gtRank(a[0]) - gtRank(b[0]) || a[1] - b[1]; }).map(function (x) { return x[0]; }), i = -1;
    all.forEach(function (e, j) { if (e[0] === it.id) i = j; }); return { all: all, i: i, pre: i < 0 ? [] : all.slice(0, i), post: i < 0 ? [] : all.slice(i + 1) }; }   /* the bench's order breaks a tie */
  /* the same gate on every endpoint: its kind and what names it in the code (a limiter's key, a login function, a guard's place, a field rule) */
  function gtKey(e) { var c = EX.cat[e[0]] || {}; return e[1] + "|" + (c.key || c.raw || c.n || e[0]); }
  function gtShared(it) { if (!GTSH) { GTSH = {}; ROWS.forEach(function (r) { ((r.ex || {}).gate || []).forEach(function (e) { var L = GTSH[gtKey(e)] || (GTSH[gtKey(e)] = []); if (!L.length || L[L.length - 1][0] !== r) L.push([r, e]); }); }); }
    return GTSH[gtKey(gtE(it))] || []; }
  function gtEnds(ep, e) { return xGateEff(gtIt(ep, e)).sts.length > 0; }
  function gtTests(it) { return (it.o.tests || []).filter(function (q, i, a) { return a.indexOf(q) === i; }); }
  function gtWhere(it) { var o = it.o; return o.fn != null ? xFnName(xT(o.fn)) : o.place || null; }
  function gtGlyph(ep, e, z) { return xGateIco(gtIt(ep, e), z, EX.col.opc.gate) || xSvg("shield", z, EX.col.opc.gate); }
  function gtCp(v) { return pfLook("gate", v).cp || PCP[0]; }
  function gtRole(e) { return pfChip(xRoleName("gate", e[1]), EX.col.opc.gate); }

  /* ── OVERVIEW: the one line, then the diagram ── */
  function gtOver(b, c, it, S0, L) { b.classList.add("ptrec"); pfVt(b, "gate", "over"); gtPlain(b, c, it); gtDiagram(b, c, it, L); }
  /* IN ONE LINE: its name, its kind and level, where it runs, what it counts or catches or picks, what it gives, its place in the order, who else has it, its tests */
  function gtPlain(b, c, it) { var s = pfSec(b, "plain", GT.plain), Y = GT.l, o = it.o, p = [], F = gtF(it), x = xGateEff(it), nm = String(c.n || it.id), w = gtWhere(it), sh = gtShared(it).length, ts = gtTests(it);
    var rn = xRoleName("gate", it.role); p.push(fill(/^[aeiou]/i.test(rn) ? Y.isAn : Y.is, { role: rn, level: gtLvName(gtLv(gtE(it))) }));
    if (it.role === "rule") { if (o.place) p.push(fill(Y.body, { v: o.place })); } else if (w && nm.indexOf(w) < 0) p.push(fill(Y.runs, { v: w }));
    if (o.lim && nm.indexOf(String(o.lim[0])) < 0) p.push(fill(Y.lim, { n: o.lim[0], secs: o.lim[1] }));   /* a name that says it already is not said twice */
    if (o.types && nm.indexOf(o.types) < 0) p.push(fill(Y.types, { v: o.types }));
    if (it.role === "switch") { if ((o.impl || []).length) p.push(fill(Y.impl, { v: fxJoin(o.impl) })); else if ((o.refs || []).length) p.push(dgN(Y.refs, o.refs.length)); }
    if (x.sts.length) p.push(fill(o.gv === "translates" ? Y.translates : Y.refuses, { v: fxJoin(x.sts.map(String)) })); else if (Y[o.gv]) p.push(Y[o.gv]);
    if (F.i >= 0) p.push(fill(Y.order, { i: F.i + 1, n: F.all.length }));
    p.push(dgN(Y.eps, Math.max(1, sh))); p.push(ts.length ? dgN(Y.tests, ts.length) : Y.noTest);
    var r = pfRow(s, "plain", gtGlyph(it.ep, gtE(it), 14), nm + " " + fxJoin(p, 99) + FX.stop, ""); if (r) r.classList.add("fxline"); return s; }

  /* ── the diagram's nodes: the gate in the middle, the gate before and after it, where it runs, what it checks and gives, what only relates ── */
  function gdGate(z, c, it) { var nm = c.n || it.id, r = pfRow(z, "dgGate", gtGlyph(it.ep, gtE(it), 18), [xWrap(el("span", "dgfnn"), dgCut(nm, 40)), gtRole(gtE(it))], PF.dg.r.dgGate);
    r.classList.add("dgn", "dgc"); r.setAttribute("data-pf0", "iv"); r.setAttribute("data-pf", "iv"); if (nm.length > 40) r.setAttribute("data-dgw", nm); return r; }   /* no row of PARTS: no edge without it */
  /* the nearest gate before it (after it), a count of the rest on its far side; the first (last) gate a dashed slot */
  function gdNear(z, it, A, prev, pf, n) { var key = prev ? "gprev" : "gnext", kd = prev ? "gtAhead" : "gtNext";
    if (!A.length) { dgNode(z, key, prev ? "down" : "journey", prev ? GT.first0 : GT.last0, PF.dg.r[key], 30, "dgnone", pf); return; }
    var e = prev ? A[A.length - 1] : A[0], nm = (EX.cat[e[0]] || {}).n || e[0], x = xGateEff(gtIt(it.ep, e));
    if (prev) dgMore(z, A.length - 1, GT.dg.before, kd);
    fdN(pfRow(z, key, gtGlyph(it.ep, e, 14), [dgCut(nm, n || 22)].concat(fnPills(x.sts.slice(0, 2))), PF.dg.r[key]), pf, [nm, xRoleName("gate", e[1]), gtLvName(gtLv(e))].join(" · "));
    if (!prev) dgMore(z, A.length - 1, GT.dg.after, kd); }
  function gdWhere(z, it, pf, n, lc) { var o = it.o, w = gtWhere(it), lv = gtLvName(gtLv(gtE(it))), ic = o.fn != null ? fnGlyph(fnCat(xT(o.fn)), 14) : "function";
    fdN(pfRow(z, "gwhere", ic, [dgCut(w || lv, n || 22)].concat(w && lc ? [pfChip(lv, "var(--muted)")] : []), PF.dg.r.gwhere), pf, [w, lv].filter(Boolean).join(" · ")); }
  function gdCheck(z, c, it, pf, n) { var w = c.raw; if (w && w !== c.n && w !== it.o.place) dgNode(z, "gcond", "shield", w, PF.dg.r.gcond, n || 30, "", pf); }   /* only when the code's words say more than its name */
  /* what it gives: each ending it sends (its pill and its words); else the statuses or the word its effect has; a switch the versions it picks between, or the checks it turns on */
  function gdGive(z, c, it, pf, n) { var o = it.o, q = n || 22, R = PF.dg.r, ks = (o.effs || (o.eff ? [o.eff] : [])).filter(function (k0, i, a) { return a.indexOf(k0) === i && EX.cat[it.ep + "|" + k0]; });
    ks.slice(0, GTCAP).forEach(function (k0) { var ec = EX.cat[it.ep + "|" + k0], w = xEndWords(ec), r = fdN(pfRow(z, "ggive", xSvg("target", 14, xStatusCol(ec.st)), [cdStatusPill(ec.st), dgCut(w, q)], R.ggive), pf, w.length > q ? w : null); if (r) r.setAttribute("data-end", k0); });
    if (ks.length) { dgMore(z, ks.length - GTCAP, null, "gtGives"); return; }
    var x = xGateEff(it), rf = (o.refs || []).map(function (k0) { return (EX.cat[it.ep + "|" + k0] || {}).st; }).filter(function (m, i, a) { return m != null && a.indexOf(m) === i; });
    if (x.sts.length) fdN(pfRow(z, "ggive", "target", fnPills(x.sts), R.ggive), pf);
    else if (it.role === "switch" && (o.impl || []).length) fdN(pfRow(z, "ggive", "function", dgCut(o.impl.join(" · "), q + 8), R.ggive), pf, o.impl.join(" · "));
    else if (it.role === "switch" && (o.refs || []).length) fdN(pfRow(z, "ggive", "target", [dgN(GT.l.refs, o.refs.length)].concat(fnPills(rf)), R.ggive), pf);
    else if (x.word) fdN(pfRow(z, "ggive", "target", x.word, R.ggive), pf); }
  function gdShare(z, it, pf) { var n = gtShared(it).length; dgNode(z, "gshare", "endpoint", n > 1 ? dgN(GT.eps, n) : GT.alone0, PF.dg.r.gshare, 30, n > 1 ? "" : "dgnone", pf); }
  function gdTests(z, it, pf) { var ts = gtTests(it), g, nd, m; if (!ts.length) { dgNode(z, "tests", "test", PW.noTest, PF.proof.tests, 30, "dgnone", pf); return; }
    g = el("span", "fndots"); nd = Math.min(ts.length, DGTESTS); z.appendChild(g); dgTests(g, { tests: ts }, pf); g.style.gridTemplateColumns = "repeat(" + (nd > 5 ? Math.ceil(nd / 2) : nd) + ", auto)";
    m = g.querySelector(".dgmore"); if (m) m.setAttribute("data-of", "gtTests"); }   /* as a function's: a dot a test, more than five in two even rows */
  function gdFile(z, it, pf) { var at = it.o.at != null ? xT(it.o.at) : null; if (at) fdN(pfRow(z, "file", "file", pfPlace(at), PF.dg.r.file), pf, at); }
  function gdLvl(z, q) { var r = pfRow(z, "glvl", el("span"), gtLvName(q), PF.dg.r.glvl); r.classList.add("dgn", "dgst"); r.setAttribute("data-pf0", "iv"); return pfVoc(r, "glevel", q); }

  /* ── his three styles, as a function's (D-136): each fills the ending's zones; the edges are named by what they join (dgDraw) ── */
  /* HUB (my pick): the gate in the middle — the gate before it, what it checks and its file above; where it runs and what it gives beside it; the gate after it, who else has it and its tests under it */
  function gdHub(cv, c, it, F) { var Z = {}, z = fdZ(cv); ["ca", "ck", "wh", "wy", "en", "an", "ts", "sc"].forEach(function (q) { Z[q] = dgZone(cv, q); });
    cv._ar = [["ca", "ck", "wh"], ["wy", "en", "an"], ["ts", "ts", "sc"]]; cv._ac = ["minmax(0, 1fr)", "minmax(min-content, .8fr)", "minmax(0, 1.25fr)"];
    gdNear(Z.ca, it, F.pre, true, null, 18); gdCheck(Z.ck, c, it, null, 22); gdFile(Z.wh, it, null); gdWhere(Z.wy, it, null, 18);   /* its level on its card: the one line says it */ gdGate(Z.en, c, it); gdGive(Z.an, c, it, null, 18);
    gdNear(Z.ts, it, F.post, false, null, 22); gdShare(Z.sc, it, null); gdTests(Z.sc, it, null);
    var to = dgQ(cv, ".dgc"); cv._dg = [[z("ca"), to, "f", "s", true], [to, z("an"), "f", "s", true], [to, z("ts"), "f", "s", true], [z("ck"), to, "r", "s"], [z("wy"), to, "r", "s"], [z("wh"), to, "r", "s"], [z("sc"), to, "r", "s"]]; }
  /* OUTLINE: a short tree, the gate first; a line that only relates hangs from a dashed elbow */
  function gdOutline(cv, c, it, F) { var O = PF.dg.ol, line = function (q, cap, rel) { var z = dgZone(cv, q, "dgol"); if (rel) z.setAttribute("data-rel", ""); if (cap) dgCap(z, cap); return z; };
    gdGate(dgZone(cv, "root"), c, it);
    gdNear(line("pv", O.gprev), it, F.pre, true, "iv", 30); gdWhere(line("wy", O.gwhere), it, "iv", 30, true); gdCheck(line("ck", O.gcond), c, it, "iv", 44); gdGive(line("an", O.ggive), c, it, "iv", 30);
    gdNear(line("nx", O.gnext), it, F.post, false, "iv", 30); gdFile(line("fl", null, true), it, "ilv"); gdShare(line("sh", O.gshare, true), it, "iv"); gdTests(line("ts", O.gtests, true), it, "iv");
    [].forEach.call(cv.querySelectorAll(".dgol"), function (q) { if (!q.querySelector(".rcrow")) q.remove(); }); }   /* a line with nothing to say is not drawn */
  /* RAIL: a track down the request's levels from the route to the gate — each level a row, the gates before it there as marks, the gate lit on its own level, last; what it gives under it, what relates under that */
  function gdRail(cv, c, it, F) { var at = function (n, a, b) { n.style.gridRow = String(a); n.style.gridColumn = b; return n; }, z = fdZ(cv), me = gtLv(gtE(it)), by = {};
    F.pre.forEach(function (e) { var q = gtLv(e); (by[q] = by[q] || []).push(e); });
    var lvs = GTLV.filter(function (q) { return by[q] && q !== me; }).concat([me]), N = lvs.length;   /* the handler's catch waits for its calls: its level comes after theirs */
    fdRoute(at(dgZone(cv, "hd"), 1, "1 / -1"), it, null, 30);
    lvs.forEach(function (q, i) { var on = i === N - 1, A = by[q] || [], dot = el("span", "dgrl" + (on ? " on" : "")); dot.setAttribute("data-s", String(i)); cv.appendChild(dot);
      var h = dgZone(cv, "h" + i, "dgrh" + (on ? " on" : "")), p = dgZone(cv, "p" + i, "dgrp" + (on ? " on" : "")); at(dot, i + 2, "1"); at(h, i + 2, "2"); at(p, i + 2, "3"); gdLvl(h, q);
      dgMore(p, A.length - GTMARKS, GT.dg.before, "gtMark");
      A.slice(-GTMARKS).forEach(function (e) { var nm = (EX.cat[e[0]] || {}).n || e[0]; dgBare(p, "gmark", gtGlyph(it.ep, e, 13), nm, "dgdot", [nm, xRoleName("gate", e[1])].join(" · ")); });
      if (on) gdGate(p, c, it); });
    var an = at(dgZone(cv, "an"), N + 2, "2 / -1"), rd = at(dgZone(cv, "rd"), N + 3, "2 / -1"); gdGive(an, c, it, null, 26); gdNear(rd, it, F.post, false, null, 26); gdShare(rd, it, null); gdTests(rd, it, null); gdFile(rd, it, null);
    var en = dgQ(cv, ".dgc"), dt = function (i) { return dgQ(cv, '.dgrl[data-s="' + i + '"]:not(.dgx)'); }, nx = function (i) { return function () { for (var j = i + 1; j < N; j++) { var d = dt(j)(); if (d) return d; } return null; }; };
    cv._dg = [[dgQ1(z("an"), en), z("rd"), "r", "v"], [z("hd"), nx(-1), "t", "v", true, "l"]].concat(lvs.slice(1).map(function (x, i) { return [dt(i), nx(i), "t", "v", true]; }), [[en, z("an"), "f", "v", true]]); }
  var GDF = { hub: gdHub, outline: gdOutline, rail: gdRail }, GDSET = Object.keys(GDF);
  function gtDiagram(b, c, it, L) { var st = pfLook("gate", "over").lay.diagram; st = GDF[st] ? st : GDSET[0];
    var s = pfSec(b, "diagram", PW.sec.diagram); s.classList.add("ptdiag"); s.setAttribute("data-seq", ""); s.setAttribute("data-lay0", GDSET[0]); s.setAttribute("data-dgset", GDSET.join(" "));
    var cv = xLookOn(el("div", "exw dgcv"), L); cv.setAttribute("data-dgm", st); cv.setAttribute("data-dgfor", "gate"); cv.style.setProperty("--dg-c", EX.col.opc.gate); s.appendChild(cv);
    var sv = document.createElementNS("http://www.w3.org/2000/svg", "svg"); sv.setAttribute("class", "dge"); sv.setAttribute("aria-hidden", "true"); cv.appendChild(sv);
    GDF[st](cv, c, it, gtF(it)); dgKinds(cv); dgWatch(cv); }

  /* ── ORDER: the gates before it, the gate framed, the gates after — each its glyph, its name, its kind and the statuses it can end the request with, its level the label ── */
  function gtRow(s, key, ep, e, cp) { var x = xGateEff(gtIt(ep, e)), at = !x.sts.length && x.word ? el("span", "pfat", x.word) : null,
      r = pfRow(s, key, gtGlyph(ep, e, key === "gself" ? 16 : 14), fnV(cp, xWrap(el("span"), (EX.cat[e[0]] || {}).n || e[0]), [gtRole(e)].concat(fnPills(x.sts)), null, at), gtLvName(gtLv(e)));
    if (r) r.setAttribute("data-gid", e[0]); return r; }
  function gtOrder(b, c, it, S0, L) { b.classList.add("ptrec"); pfVt(b, "gate", "order"); b.setAttribute("data-gord", ""); var F = gtF(it), cp = gtCp("order"), near = pfSw("gate", "order", "gnear") === "near", ends = pfSw("gate", "order", "gwhich") === "ends";
    var keep = function (e) { return !ends || gtEnds(it.ep, e); }, pre = F.pre.filter(keep), post = F.post.filter(keep), pc = near ? Math.max(0, pre.length - GTNEAR) : 0, qc = near ? Math.max(0, post.length - GTNEAR) : 0;
    var s1 = fnSecCp(pfSec(b, "ahead", GT.sec.ahead, pre.length || null), cp), h = s1.querySelector(":scope > .ptsec"); pfSwBar(h, "gate", "order", "gnear", S0, GSI.gnear); pfSwBar(h, "gate", "order", "gwhich", S0, GSI.gwhich);
    if (pc) fnHint(s1, fill(GT.earlier, { n: pc })); pre.slice(pc).forEach(function (e) { gtRow(s1, "gprev", it.ep, e, cp); });
    if (!pre.length) fnHint(s1, F.pre.length ? GT.noEnds : GT.first);
    gtRow(fnSecCp(pfSec(b, "gself", GT.self, null, true), cp), "gself", it.ep, gtE(it), cp);
    var s2 = fnSecCp(pfSec(b, "next", GT.sec.next, post.length || null), cp); post.slice(0, post.length - qc).forEach(function (e) { gtRow(s2, "gnext", it.ep, e, cp); });
    if (qc) fnHint(s2, fill(GT.later, { n: qc })); if (!post.length) fnHint(s2, F.post.length ? GT.noEnds : GT.last); }

  /* ── SHARED: the endpoints the same gate guards — by the part of the product (my pick: its statuses, its endpoints under it) or each on its own (its statuses, its tests), this one first ── */
  function gtEpName(id) { var p = String(id).split(" "), m = p.shift(), s = el("span"); s.appendChild(el("b", "exmth", m)); s.appendChild(document.createTextNode(" ")); s.appendChild(xWrap(el("span"), p.join(" "))); return s; }
  function gtSharedV(b, c, it, S0, L) { b.classList.add("ptrec"); pfVt(b, "gate", "shared"); var cp = gtCp("shared"), here = function (x) { return x[0].id === it.ep ? 0 : 1; }, me = (BYID[it.ep] || {}).ent, E = function (x) { return x[0].ent === me ? "" : x[0].ent || "~"; },
      A = gtShared(it).map(function (x, i) { return [x, i]; }).sort(function (a, b) { return here(a[0]) - here(b[0]) || (E(a[0]) < E(b[0]) ? -1 : E(a[0]) > E(b[0]) ? 1 : a[1] - b[1]); }).map(function (x) { return x[0]; });   /* this one first, then its part of the product, then by part */
    var sts = function (L0) { var o = {}; L0.forEach(function (x) { xGateEff(gtIt(x[0].id, x[1])).sts.forEach(function (m) { o[m] = 1; }); }); return Object.keys(o).sort(); };
    if (pfSw("gate", "shared", "gshare") === "all") { var s = fnSecCp(pfSec(b, "eps", GT.sec.eps, A.length), cp); pfSwBar(s.querySelector(":scope > .ptsec"), "gate", "shared", "gshare", S0, GSI.gshare);
      A.forEach(function (x) { var ch = fnPills(sts([x])), nt = gtTests(gtIt(x[0].id, x[1])).length; if (!here(x)) ch.unshift(pfChip(GT.here, "var(--accent)"));
        var r = pfRow(s, "gep", "endpoint", fnV(cp, gtEpName(x[0].id), ch, null, nt ? el("span", "pfat", dgN(GT.tested, nt)) : null), x[0].ent || PF.none); if (r) r.setAttribute("data-ep", x[0].id); });
      if (A.length < 2) fnHint(s, GT.alone); return; }
    var G = {}, ord = []; A.forEach(function (x) { var q = x[0].ent || PF.none; if (!G[q]) { G[q] = []; ord.push(q); } G[q].push(x); });
    var s2 = fnSecCp(pfSec(b, "ents", GT.sec.ents, ord.length), cp); pfSwBar(s2.querySelector(":scope > .ptsec"), "gate", "shared", "gshare", S0, GSI.gshare);
    ord.forEach(function (q) { var L0 = G[q], ch = fnPills(sts(L0)); if (L0.some(function (x) { return !here(x); })) ch.unshift(pfChip(GT.here, "var(--accent)"));
      var r = pfRow(s2, "gent", "entity", fnV(cp, el("span", null, dgN(GT.eps, L0.length)), ch).concat(fnL2(fxJoin(L0.map(function (x) { return x[0].id; }), 6))), q); if (r) r.setAttribute("data-ent", q); });
    if (A.length < 2) fnHint(s2, GT.alone); }

  /* ── TESTS: the tests that prove it, drawn as the ending's Tests, laid as a function's (D-136: in cells, each row icon · label, value under) ── */
  function gtProof(b, c, it, S0, L) { b.classList.add("ptrec"); pfVt(b, "gate", "tests"); pfProofOf(b, gtTests(it), it.ep, {}, GT.noTests, GT.tests);
    [].forEach.call(b.querySelectorAll(':scope > .exptsec:is([data-ps="sum"], [data-ps="tests"])'), function (s) { s.setAttribute("data-lay0", "cells"); [].forEach.call(s.querySelectorAll(":scope > .rcrow"), function (r) { r.setAttribute("data-pf0", "under"); }); }); }
