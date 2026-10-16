  /* ══ D-133 · A FUNCTION'S PORTRAIT IN VIEWS, ITS OVERVIEW A DIAGRAM (his: "On function, when I selected it now, I still see many things that need to be reviewed. Among them,
     portrait doesn't have sections. It only has a record section … Make sure that we have functions from different kinds … I'm not sure if we could create different sections
     here, but at least we need diagrams, just like we did on the endings"). Four views beside the lab's Record, each drawn in sections of rows, so every control reaches them:
     OVERVIEW — a diagram with the function in the middle, then what it is; CALLS — who calls it, from the endpoint's own function down, and the functions it calls; DATA — the
     tables it touches in its own body, and the tables its calls reach; DECIDES — what it can end the request with: its own checks, the refusals its calls lead to, the errors it
     raises. The diagram keeps the ending's law (solid, a request travels it; dashed, it only relates) and the ending's zones, so _ae-dgm.css lays it out: top to bottom (my pick),
     flow, hub, outline, spine, and the lanes and the rail by level of calls where the ending's run by stage; the machine stays the ending's. Every value is the bench's: the
     function's place on this endpoint (r.ex.fn) and its catalogue entry (EX.cat). This file is inlined after _ae-mach.js, so it draws with the diagram's and the portrait's helpers. ══ */
  var FDCAP = 6, FDCHAIN = 3, FDLANE = 8;
  /* the function's kinds of node, added to the diagram's own (D-118): one eye each, in one order in every style */
  DGKF.fn = { route: "fnIn", caller: "fnIn", calledby: "fnIn", call: "fnCalls", table: "fnTables", refuse: "fnRefuse", raise: "fnRaise", lvl: "fnLvl" };
  DGORD.push("fnLvl", "fnIn", "fnCalls", "fnTables", "fnRefuse", "ret", "fnRaise", "file", "pat", "fsib");
  Object.assign(DGICO, { fnLvl: "layers", fnIn: "down", fnCalls: "function", fnTables: "model", fnRefuse: "shield", ret: "pg:reply", fnRaise: "alert", file: "file", pat: "pg:puzzle", fsib: "function" });

  /* ── what the bench knows of a function's place on this endpoint ── */
  function fnAll(it) { return (((BYID[it.ep] || {}).ex || {}).fn) || []; }
  function fnCat(K) { return EX.cat[K] || {}; }
  function fnCol(c) { return c.nokey ? "var(--muted)" : EX.col.role[c.role] || EX.col.kind["function"]; }
  function fnGlyph(c, z) { return xSvg("function", z || 14, fnCol(c)); }
  function fnRw(q) { return q === "w" ? "w" : q === "rw" || q === "wr" ? "rw" : "r"; }
  function fnTblIco(t, z) { var tc = EX.cat["table:" + t] || {}, col = tc.ec || EX.col.kind.model; return xStation("table:" + t, z || 14, col) || xSvg("model", z || 14, col); }
  function fnItem(it, K, lv) { var A = fnAll(it).filter(function (e) { return e[0] === K; }); return A.filter(function (e) { return e[2].lv === lv; })[0] || A[0] || null; }
  /* who calls it, from the endpoint's own function down to the one that calls it: each a level up, by the name the walk says called */
  function fnChain(it) { var A = fnAll(it), out = [], lv = it.o.lv, via = it.o.via;
    while (lv != null && lv > 0 && via && out.length < 9) { var p = A.filter(function (e) { return e[2].lv === lv - 1 && fnCat(e[0]).n === via; })[0]; if (!p) break; out.unshift(p); lv = p[2].lv; via = p[2].via; }
    return out; }
  function fnRoots(it, calls) { return (calls || it.o.calls || []).map(function (q) { return [xT(q[0]), it.o.lv == null ? null : it.o.lv + 1]; }); }
  /* every function below some calls on this endpoint, once each: the call's function, then its calls */
  function fnSub(it, roots) { var seen = {}, out = [], q = roots.slice(); seen[it.id] = 1;
    while (q.length) { var x = q.shift(), e = fnItem(it, x[0], x[1]); if (!e || seen[e[0]]) continue; seen[e[0]] = 1; out.push(e);
      (e[2].calls || []).forEach(function (c0) { q.push([xT(c0[0]), e[2].lv == null ? null : e[2].lv + 1]); }); }
    return out; }
  /* the statuses a call can end the request with: what the handler's chain says of it, and every check and every translated raise below it */
  function fnCallSt(it, c0) { var o = {}; (c0[1] || []).forEach(function (m) { if (m != null) o[m] = 1; });
    fnSub(it, fnRoots(it, [c0])).forEach(function (e) { (e[2].chk || []).forEach(function (g) { if (g[0] != null) o[g[0]] = 1; }); (e[2].rz || []).forEach(function (z) { (z || []).forEach(function (m) { if (m != null) o[m] = 1; }); }); });
    return Object.keys(o).sort(); }
  /* the tables its calls reach: each once, read and write merged, with the functions that touch it */
  function fnBelowOps(it) { var by = {}, ord = [];
    fnSub(it, fnRoots(it)).forEach(function (e) { (e[2].ops || []).forEach(function (q) { var t = q[1], n = fnCat(e[0]).n; if (!by[t]) { by[t] = { rw: {}, via: [] }; ord.push(t); }
      String(q[0] || "r").split("").forEach(function (x) { by[t].rw[x] = 1; }); if (n && by[t].via.indexOf(n) < 0) by[t].via.push(n); }); });
    return ord.map(function (t) { var B = by[t]; return { t: t, rw: (B.rw.r ? "r" : "") + (B.rw.w ? "w" : "") || "r", via: B.via }; }); }

  /* ── the rows: what it is (the Record's and the Overview's), the route, a caller, a call ── */
  function fnFacts(b, c, it, all) { var o = it.o, rc = fnCol(c);
    if (c.role) pfVoc(pfRow(b, "role", pfIco("role", 14, rc), pfChip(c.role, rc)), "fnrole", c.role);
    pfRow(b, "entity", "entity", c.ent);
    pfVoc(pfRow(b, "level", c.nokey ? "info" : o.h ? "target" : "link", c.nokey ? XW.face.noKey : o.h ? fill(PF.lvl0, { n: 0 }) : o.lv != null ? fill(PF.lvlN, { n: o.lv, via: o.via || PF.none }) : null), "level", c.nokey ? null : "L");   /* a function the map knows by name only says so, as its card and block do */
    pfRow(b, "file", "file", pfFile(c));
    pfRow(b, "size", "info", [c.lines != null ? fill(PF.lines, { n: c.lines }) : null, c.async ? PF.async : null, c.ret ? fill(PF.ret, { v: c.ret }) : null].filter(Boolean).join(" · "));
    if (c.commits) pfVoc(pfRow(b, "commits", pfIco("key", 14, EX.col.opc.write), PF.commits), "commits", "1");
    if (all && (c.raises || []).length) pfRow(b, "raises", "info", c.raises.map(function (r) { return r[0]; }).join(" · "));
    if (c.doc) pfRow(b, "doc", "doc", c.doc); }
  function fnRoute(s, it, n) { var p = String(it.ep).split(" "), m = p.shift(), w = p.join(" "); return pfRow(s, "route", "endpoint", [el("b", "exmth", m), n ? dgCut(w, n) : w], PF.r.route); }
  function fnCaller(s, e) { var c = fnCat(e[0]); return pfRow(s, "caller", fnGlyph(c), [xWrap(el("span"), c.n || PF.none)].concat(c.role ? [pfChip(c.role, fnCol(c))] : []), fill(PF.fn.lvl, { n: e[2].lv })); }
  function fnByRow(s, o) { return pfRow(s, "calledby", fnGlyph(fnCat(xKeyOf(xT(o.by[0])))), [xWrap(el("span"), xT(o.by[0])), el("span", "pfat", xT(o.by[1]))], PF.r.calledby); }
  function fnPills(st) { return st.map(function (m) { return cdStatusPill(+m); }); }
  function fnHint(s, t) { s.appendChild(el("p", "exhint", t)); }

  /* ── OVERVIEW: the diagram, then what it is (whether it commits among it; its raises the diagram draws) ── */
  function fnOver(b, c, it, S0, L) { b.classList.add("ptrec"); pfVt(b, "fn", "over"); fnDiagram(b, c, it, S0, L); fnFacts(b, c, it, false); }
  /* ── CALLS: who calls it — the route, for the endpoint's own function; else the chain from it down; else the one the handler's chain names — then what it calls ── */
  function fnCalls(b, c, it, S0, L) { b.classList.add("ptrec"); pfVt(b, "fn", "calls"); var o = it.o, Y = PF.fn, ch = fnChain(it), cs = o.calls || [];
    var s1 = pfSec(b, "callers", Y.callers, ch.length || null);
    if (o.h) fnRoute(s1, it); ch.forEach(function (e) { fnCaller(s1, e); }); if (!o.h && !ch.length && o.by) fnByRow(s1, o);
    if (!s1.querySelector(".rcrow")) fnHint(s1, Y.noIn);
    var s2 = pfSec(b, "calls", PF.sec.calls, cs.length || null);
    cs.forEach(function (q) { var K = xT(q[0]), cc = fnCat(K), v = [xWrap(el("span"), xFnName(K) || PF.none)]; if (cc.role) v.push(pfChip(cc.role, fnCol(cc)));
      var r = pfRow(s2, "call", fnGlyph(cc), v.concat(fnPills(fnCallSt(it, q))), PF.r.call); if (r) r.setAttribute("data-call", xFnName(K) || ""); });
    if (!cs.length) fnHint(s2, c.nokey ? XW.face.noKey : Y.noCalls); }
  /* ── DATA: whether it commits, the tables it reads or writes itself (each its mark on the strip), the tables its calls reach ── */
  function fnData(b, c, it, S0, L) { b.classList.add("ptrec"); pfVt(b, "fn", "data"); var o = it.o, Y = PF.fn, ops = o.ops || [];
    if (c.commits) pfVoc(pfRow(b, "commits", pfIco("key", 14, EX.col.opc.write), PF.commits), "commits", "1");
    var s1 = pfSec(b, "tables", PF.sec.tables, ops.length || null);
    ops.forEach(function (q, i) { var rw = fnRw(q[0]), v = [xWrap(el("span"), q[1]), pfChip(rw.toUpperCase(), EX.col.rw[rw])]; if (q[2] != null) v.push(el("span", "pfat", q[2] ? Y.saved : Y.unsaved));
      var r = pfVoc(pfRow(s1, "table", fnTblIco(q[1]), v, PF.chan[rw]), "chan", rw); if (r) r.setAttribute("data-mark", String(i)); });   /* the function's strip marks are its tables: each row hovers its mark's card */
    if (!ops.length) fnHint(s1, Y.noTables);
    var B = fnBelowOps(it), s2 = pfSec(b, "below", Y.below, B.length || null);
    B.forEach(function (x) { pfVoc(pfRow(s2, "below", fnTblIco(x.t), [xWrap(el("span"), x.t), pfChip(x.rw.toUpperCase(), EX.col.rw[x.rw]), el("span", "pfat", fill(Y.via, { v: x.via.join(" · ") }))], PF.chan[x.rw]), "chan", x.rw); });
    if (!B.length) fnHint(s2, (o.calls || []).length ? Y.noBelow : Y.noCalls); }
  /* ── DECIDES: its own checks (the status, the words the caller reads, the condition as written), the calls that can end the request and with what, the errors it raises and what each becomes here ── */
  function fnDecides(b, c, it, S0, L) { b.classList.add("ptrec"); pfVt(b, "fn", "decides"); var o = it.o, Y = PF.fn, ck = o.chk || [], rz = c.raises || [];
    var s1 = pfSec(b, "own", Y.own, ck.length || null);
    ck.forEach(function (g) { var v = [g[0] != null ? cdStatusPill(g[0]) : PF.none]; if (xT(g[1])) v.push(xWrap(el("span", "pfw"), xT(g[1]))); if (xT(g[2])) v.push(el("code", "pfif", fill(Y.asIf, { v: xT(g[2]) })));
      pfVoc(pfRow(s1, "refuse", xSvg("shield", 14, EX.col.opc.gate), v, PF.r.refuse), "status", g[0] != null ? String(g[0]) : null); });
    if (!ck.length) fnHint(s1, Y.noOwn);
    var cs = (o.calls || []).map(function (q) { return [q, fnCallSt(it, q)]; }).filter(function (x) { return x[1].length; }), s2 = pfSec(b, "through", Y.through, cs.length || null);
    cs.forEach(function (x) { var K = xT(x[0][0]); pfRow(s2, "callst", fnGlyph(fnCat(K)), [xWrap(el("span"), xFnName(K) || PF.none)].concat(fnPills(x[1])), PF.r.callst); });
    if (!cs.length) fnHint(s2, (o.calls || []).length ? Y.noThrough : Y.noCalls);
    var s3 = pfSec(b, "raises", Y.raises, rz.length || null);
    rz.forEach(function (z, i) { var to = (o.rz || [])[i] || [], at = [to.length ? null : Y.noStatus, z[1] ? pfPlace(z[1]) : null].filter(Boolean).join(" · "), v = [xWrap(el("span"), z[0])].concat(fnPills(to));
      if (at) v.push(el("span", "pfat", at));   /* its place always: two raises of one error are told apart by where they are */
      pfRow(s3, "raise", xSvg("alert", 14, to.length ? xStatusCol(to[0]) : "var(--muted)"), v, PF.r.raise); });
    if (!rz.length) fnHint(s3, Y.noRaise); }

  /* ── the diagram's nodes: the function in the middle, who calls it, what it hands out, what only relates ── */
  function fdN(r, pf, dgw) { if (!r) return null; r.classList.add("dgn"); r.setAttribute("data-pf0", pf || "iv"); if (dgw) r.setAttribute("data-dgw", dgw); return r; }
  function fdFn(z, c, it) { var v = [xWrap(el("span", "dgfnn"), c.n || PF.none)]; if (c.role) v.push(pfChip(c.role, fnCol(c)));
    var r = pfRow(z, "dgFn", fnGlyph(c, 18), v, PF.dg.r.dgFn); r.classList.add("dgn", "dgc"); r.setAttribute("data-pf0", "iv"); r.setAttribute("data-pf", "iv"); return r; }   /* no row of PARTS (D-118's ending): no edge without it */
  function fdRoute(z, it, pf, n) { var w = String(it.ep).split(" ").slice(1).join(" "); return fdN(fnRoute(z, it, n || 24), pf, w.length > (n || 24) ? it.ep : null); }
  /* who calls it: the route for the endpoint's own function; else its chain from the endpoint's own function down, past cap the first, a count, and the last (cap 1: the count and the last); else the caller the handler's chain names */
  function fdIn(z, c, it, F, pf, n, cap) { var o = it.o, ch = F.ch, k = cap || FDCHAIN, q = n || 22;
    if (o.h) { fdRoute(z, it, pf, q); return; }
    var js = ch.map(function (e, j) { return j; }); if (ch.length > k) js = (k < 2 ? [-1] : [0, -1]).concat(js.slice(-(k < 2 ? 1 : k - 1)));
    js.forEach(function (j) { if (j < 0) { dgMore(z, ch.length - k, PF.fn.between, "fnIn"); return; } var e = ch[j], cc = fnCat(e[0]), lv = fill(PF.fn.lvl, { n: e[2].lv });
      fdN(pfRow(z, "caller", fnGlyph(cc), dgCut(cc.n || PF.none, q), lv), pf, (cc.n || PF.none) + " · " + lv); });
    if (!ch.length && o.by) fdN(pfRow(z, "calledby", fnGlyph(fnCat(xKeyOf(xT(o.by[0])))), dgCut(xT(o.by[0]) || PF.none, q), PF.dg.r.calledby), pf, fill(XW.face.calledBy, { name: xT(o.by[0]), at: xT(o.by[1]) })); }
  /* what it hands out: its calls (each in its role's colour, with the statuses that call can end the request with), the tables it touches, its own refusals, what it returns */
  function fdOut(z, c, it, F, pf, n, only) { var o = it.o, R = PF.dg.r, q = n || 22, want = function (k) { return !only || only.indexOf(k) >= 0; }, cs = o.calls || [], ops = o.ops || [], ck = o.chk || [];
    if (want("call")) { cs.slice(0, FDCAP).forEach(function (c0) { var K = xT(c0[0]), cc = fnCat(K), st = fnCallSt(it, c0), nm = xFnName(K) || PF.none;
        fdN(pfRow(z, "call", fnGlyph(cc), [dgCut(nm, q)].concat(fnPills(st)), R.call), pf, [nm, cc.role].concat(st).filter(Boolean).join(" · ")); });
      dgMore(z, cs.length - FDCAP, null, "fnCalls"); }
    if (want("table")) { ops.slice(0, FDCAP).forEach(function (op, i) { var rw = fnRw(op[0]), r = fdN(pfRow(z, "table", fnTblIco(op[1]), [dgCut(op[1], q), pfChip(rw.toUpperCase(), EX.col.rw[rw])], R.table), pf, op[1].length > q ? op[1] : null);
        if (r) r.setAttribute("data-mark", String(i)); });
      dgMore(z, ops.length - FDCAP, null, "fnTables"); }
    if (want("refuse")) { ck.slice(0, FDCAP).forEach(function (g) { var d = xT(g[1]), p = xT(g[2]);
        fdN(pfRow(z, "refuse", xSvg("shield", 14, EX.col.opc.gate), [g[0] != null ? cdStatusPill(g[0]) : PF.none].concat(d ? [dgCut(d, Math.max(10, q - 6))] : []), R.refuse), pf, [d, p ? fill(PF.fn.asIf, { v: p }) : null].filter(Boolean).join(" · ") || null); });
      dgMore(z, ck.length - FDCAP, null, "fnRefuse"); }
    if (want("ret") && c.ret && c.ret !== "None") fdN(pfRow(z, "ret", "pg:reply", dgCut(c.ret, q), R.ret), pf, c.ret.length > q ? c.ret : null); }
  /* what only relates: its file, the errors it raises (the status each becomes here), the patterns it takes part in */
  function fdRel(z, c, it, F, pf, n, only) { var o = it.o, R = PF.dg.r, q = n || 22, want = function (k) { return !only || only.indexOf(k) >= 0; };
    if (want("file")) fdN(pfRow(z, "file", "file", pfPlace(pfFile(c)), R.file), pf, pfFile(c));
    if (want("raise")) { (c.raises || []).slice(0, FDCAP).forEach(function (x, i) { var to = (o.rz || [])[i] || [];
        fdN(pfRow(z, "raise", xSvg("alert", 14, to.length ? xStatusCol(to[0]) : "var(--muted)"), [dgCut(x[0], q)].concat(fnPills(to)), R.raise), pf, [x[0], x[1], to.length ? null : PF.fn.noStatus].filter(Boolean).join(" · ")); });
      dgMore(z, (c.raises || []).length - FDCAP, null, "fnRaise"); }
    if (want("pat")) F.pat.forEach(function (x) { var P = XW.pat.p[x[0]], col = xPatCol(x[0]);
      fdN(pfRow(z, "pat-" + x[0], xPatIco(x[0], 14, col), pfChip(P.roles[x[1]].name, col), P.name), pf, P.name + " · " + P.roles[x[1]].name).setAttribute("data-pat", x[0]); }); }
  /* the edges along who calls it: one from each node to the next, then the last one's into the function */
  function fdInRows(cv) { return [].slice.call(cv.querySelectorAll('[data-z="in"] > .rcrow')); }
  function fdLast(cv) { return function () { var r = fdInRows(cv); return r[r.length - 1] || null; }; }
  function fdLinks(cv, d) { var E = []; for (var i = 0; i < FDCHAIN; i++) (function (j) { E.push([function () { return fdInRows(cv)[j] || null; }, function () { return fdInRows(cv)[j + 1] || null; }, "t", d, true]); })(i); return E; }
  function fdZ(cv) { return function (q) { return dgQ(cv, '[data-z="' + q + '"]', true); }; }

  /* ── the seven styles: each fills the ending's zones; the edges are named by what they join (dgDraw) ── */
  /* TOP TO BOTTOM (my pick): who calls it, the function, what it hands out, each under the last; what only relates under them, a dashed bracket from the function */
  function fdDown(cv, c, it, S0, L, F) { var zi = dgZone(cv, "in"), zm = dgZone(cv, "mid"), zo = dgZone(cv, "out"), zr = dgZone(cv, "rd"), z = fdZ(cv);
    fdIn(zi, c, it, F); fdFn(zm, c, it); fdOut(zo, c, it, F, null, 20); fdRel(zr, c, it, F, null, 20);
    var fn = dgQ(cv, ".dgc"); cv._dg = fdLinks(cv, "v").concat([[fdLast(cv), fn, "f", "v", true], [fn, z("out"), "f", "v", true], [fn, z("rd"), "r", "w"]]); }
  /* FLOW: who calls it at the left, the function in the middle, what it hands out at the right, what only relates under that */
  function fdFlow(cv, c, it, S0, L, F) { var zi = dgZone(cv, "in"), zm = dgZone(cv, "mid"), zo = dgZone(cv, "out"), zr = dgZone(cv, "rd");
    cv._ar = [["in", "mid", "out"], ["in", "mid", "rd"]]; cv._ac = ["minmax(0, 1fr)", "auto", "minmax(0, 1.4fr)"];   /* the CSS's own areas and tracks (dgGrid closes what a kind leaves empty) */
    fdIn(zi, c, it, F, null, 16); fdFn(zm, c, it); fdOut(zo, c, it, F, null, 16); fdRel(zr, c, it, F, null, 16);
    var fn = dgQ(cv, ".dgc"); cv._dg = fdLinks(cv, "v").concat([[fdLast(cv), fn, "f", "h", true], [fn, dgQA(cv, '[data-z="out"] > .rcrow'), "f", "h", true], [fn, dgQ(cv, '[data-z="rd"]', true), "r", "d"]]); }
  /* HUB: the function in the middle, each kind of thing in a slot of its own around it — who calls it, its refusals, its file above; what it returns and what it calls beside it; its tables, what it raises and its patterns under it */
  function fdHub(cv, c, it, S0, L, F) { var Z = {}, z = fdZ(cv); ["ca", "ck", "wh", "wy", "en", "an", "ts", "sc"].forEach(function (q) { Z[q] = dgZone(cv, q); });
    cv._ar = [["ca", "ck", "wh"], ["wy", "en", "an"], ["ts", "ts", "sc"]]; cv._ac = ["minmax(0, 1fr)", "minmax(min-content, .8fr)", "minmax(0, 1.25fr)"];
    fdIn(Z.ca, c, it, F, null, 16, 1); fdOut(Z.ck, c, it, F, null, 14, ["refuse"]); fdRel(Z.wh, c, it, F, null, 16, ["file"]); fdOut(Z.wy, c, it, F, null, 14, ["ret"]); fdFn(Z.en, c, it);
    fdOut(Z.an, c, it, F, null, 16, ["call"]); fdOut(Z.ts, c, it, F, null, 18, ["table"]); fdRel(Z.sc, c, it, F, null, 16, ["raise", "pat"]);
    var to = dgQ(cv, ".dgc"); cv._dg = [[z("ca"), to, "f", "s", true], [to, z("ck"), "f", "s", true], [to, z("wy"), "f", "s", true], [to, z("an"), "f", "s", true], [to, z("ts"), "f", "s", true], [z("wh"), to, "r", "s"], [z("sc"), to, "r", "s"]]; }
  /* OUTLINE: a short tree, the function first; a line that only relates hangs from a dashed elbow */
  function fdOutline(cv, c, it, S0, L, F) { var O = PF.dg.ol, line = function (q, cap, rel) { var z = dgZone(cv, q, "dgol"); if (rel) z.setAttribute("data-rel", ""); if (cap) dgCap(z, cap); return z; };
    fdFn(dgZone(cv, "root"), c, it);
    fdIn(line("in", O.fin), c, it, F, "iv", 30, 9); fdOut(line("cl", O.fcalls), c, it, F, "iv", 30, ["call"]); fdOut(line("tb", O.ftables), c, it, F, "iv", 30, ["table"]);
    fdOut(line("rf", O.frefuse), c, it, F, "iv", 30, ["refuse"]); fdOut(line("rt"), c, it, F, "ilv", 40, ["ret"]);
    fdRel(line("fl", null, true), c, it, F, "ilv", 40, ["file"]); fdRel(line("rz", O.fraise, true), c, it, F, "iv", 30, ["raise"]); fdRel(line("pt", O.fpat, true), c, it, F, "iv", 30, ["pat"]);
    [].forEach.call(cv.querySelectorAll(".dgol"), function (q) { if (!q.querySelector(".rcrow")) q.remove(); }); }   /* a line with nothing to say is not drawn */
  /* SPINE: the function at the top, a line down from it: who calls it and what only relates meet the line from the left, what it hands out leaves it to the right */
  function fdSpine(cv, c, it, S0, L, F) { var zm = dgZone(cv, "mid"), sp = el("div", "dgsp"), cl = el("div", "dgcol dgcl"), cr = el("div", "dgcol dgcr"), z = fdZ(cv); cv.appendChild(sp); sp.appendChild(cl); sp.appendChild(cr);
    var wy = dgZone(cv, "wy", "", cl), wh = dgZone(cv, "wh", "", cl), sc = dgZone(cv, "sc", "", cl), an = dgZone(cv, "an", "", cr), ts = dgZone(cv, "ts", "", cr), ck = dgZone(cv, "ck", "", cr), rt = dgZone(cv, "rt", "", cr);
    fdFn(zm, c, it); fdIn(wy, c, it, F, null, 16, 2); fdRel(wh, c, it, F, null, 16, ["file"]); fdRel(sc, c, it, F, null, 16, ["raise", "pat"]);
    fdOut(an, c, it, F, null, 16, ["call"]); fdOut(ts, c, it, F, null, 16, ["table"]); fdOut(ck, c, it, F, null, 14, ["refuse"]); fdOut(rt, c, it, F, null, 16, ["ret"]);
    var en = dgQ(cv, ".dgc"); cv._dg = [[z("wh"), en, "r", "u"], [z("sc"), en, "r", "u"], [z("wy"), en, "f", "u", true], [en, dgQA(cv, ".dgcr .rcrow"), "f", "e", true]]; }   /* what relates first, what a request travels on top of it */
  /* the endpoint's levels of calls, deepest last; a function off the walk sits in a column of no level */
  function fdLvls(it) { var mx = 0, out = []; fnAll(it).forEach(function (e) { if (e[2].lv != null) mx = Math.max(mx, e[2].lv); }); for (var i = 0; i <= mx; i++) out.push(i); if (it.o.lv == null) out.push(null); return out; }
  function fdLvlHd(z, q) { var Y = PF.fn, r = pfRow(z, "lvl", el("span"), q == null ? Y.nolv : fill(Y.lvl, { n: q }), PF.dg.r.lvl); r.classList.add("dgn", "dgst"); r.setAttribute("data-pf0", "iv");
    r.setAttribute("data-dgw", q == null ? Y.nolv : q === 0 ? Y.lvl0W : dgN(Y.lvlW, q)); return r; }
  /* LANES: the endpoint's levels of calls side by side, the function lit in its own; in each, the endpoint's functions at that level as glyphs (who calls it ringed, what it calls full, the rest pale); the route a track to its level; what it hands out and what relates under them */
  function fdLane(cv, c, it, S0, L, F) { var o = it.o, lvs = fdLvls(it), bi = lvs.indexOf(o.lv == null ? null : o.lv), up = {}, dn = {}, by = {}, seen = {};
    F.ch.forEach(function (e) { up[e[0]] = 1; }); (o.calls || []).forEach(function (q) { dn[xT(q[0])] = 1; }); lvs.forEach(function (q) { by[q] = []; });
    fnAll(it).forEach(function (e) { var q = e[2].lv == null ? null : e[2].lv; if (!by[q] || e[0] === it.id || seen[e[0] + "|" + q]) return; seen[e[0] + "|" + q] = 1; by[q].push(e); });
    cv.style.gridTemplateColumns = "repeat(" + lvs.length + ", minmax(min-content, 1fr))";   /* a level keeps its whole name, as a stage does */
    lvs.forEach(function (q, i) { var on = i === bi, h = dgZone(cv, "h" + i, "dgbh" + (on ? " on" : "")), p = dgZone(cv, "p" + i, "dgbp" + (on ? " on" : "")), rk = function (e) { return up[e[0]] ? 0 : dn[e[0]] ? 1 : 2; };
      h.style.gridColumn = p.style.gridColumn = String(i + 1); fdLvlHd(h, q); if (on) fdFn(p, c, it);
      var xs = by[q].slice().sort(function (a, b) { return rk(a) - rk(b); }), n = FDLANE - (on ? 1 : 0);
      xs.slice(0, n).forEach(function (e) { var cc = fnCat(e[0]), k = up[e[0]] ? "caller" : dn[e[0]] ? "call" : "fsib";
        dgBare(p, k, fnGlyph(cc, 13), k === "caller" ? fill(PF.fn.lvl, { n: q }) : PF.dg.r[k], "dgdot" + (k === "fsib" ? " dgfaint" : k === "caller" ? " dgring" : ""), [cc.n || PF.none, cc.role].filter(Boolean).join(" · ")); });
      dgMore(p, xs.length - n, null, "fsib"); });
    var tk = dgZone(cv, "trk"); tk.style.gridColumn = "1 / " + (Math.max(0, bi) + 2); if (o.lv != null) fdRoute(tk, it, null, 18); else fdIn(tk, c, it, F, null, 18);
    var ft = dgZone(cv, "ft"); fdOut(ft, c, it, F, null, 18, ["table", "refuse", "ret"]); fdRel(ft, c, it, F, null, 18); cv._dg = []; }
  /* RAIL: a track down the levels from the endpoint's own function to this one, who calls it on each, the function lit on its own; what it hands out under it, what relates under that */
  function fdRail(cv, c, it, S0, L, F) { var o = it.o, z = fdZ(cv), at = function (n, a, b) { n.style.gridRow = String(a); n.style.gridColumn = b; return n; }, lvs = F.ch.map(function (e) { return [e[2].lv, e]; }).concat([[o.lv, null]]), N = lvs.length;
    var hd = at(dgZone(cv, "hd"), 1, "1 / -1"); if (o.lv != null) fdRoute(hd, it, null, 30); else fdIn(hd, c, it, F, null, 30);
    lvs.forEach(function (x, i) { var on = i === N - 1, dot = el("span", "dgrl" + (on ? " on" : "")); dot.setAttribute("data-s", String(i)); cv.appendChild(dot);
      var h = dgZone(cv, "h" + i, "dgrh" + (on ? " on" : "")), p = dgZone(cv, "p" + i, "dgrp" + (on ? " on" : "")); at(dot, i + 2, "1"); at(h, i + 2, "2"); at(p, i + 2, "3"); fdLvlHd(h, x[0]);
      if (on) fdFn(p, c, it); else { var cc = fnCat(x[1][0]), lv = fill(PF.fn.lvl, { n: x[0] }); fdN(pfRow(p, "caller", fnGlyph(cc), dgCut(cc.n || PF.none, 30), lv), null, (cc.n || PF.none) + " · " + lv); } });
    var an = at(dgZone(cv, "an"), N + 2, "2 / -1"), rd = at(dgZone(cv, "rd"), N + 3, "2 / -1"); fdOut(an, c, it, F, null, 22); fdRel(rd, c, it, F, null, 22);
    var en = dgQ(cv, ".dgc"), dt = function (i) { return dgQ(cv, '.dgrl[data-s="' + i + '"]:not(.dgx)'); }, nx = function (i) { return function () { for (var j = i + 1; j < N; j++) { var d = dt(j)(); if (d) return d; } return null; }; };   /* a level his eye emptied gives up its dot: the track runs on to the next */
    cv._dg = [[dgQ1(z("an"), en), z("rd"), "r", "v"], [z("hd"), nx(-1), "t", "v", true, "l"]].concat(lvs.slice(1).map(function (x, i) { return [dt(i), nx(i), "t", "v", true]; }), [[en, z("an"), "f", "v", true]]); }
  var FDF = { down: fdDown, flow: fdFlow, hub: fdHub, outline: fdOutline, spine: fdSpine, lane: fdLane, rail: fdRail }, FDSET = Object.keys(FDF);

  /* the Overview's diagram for a function: the style he picked among the function's own (data-dgset — LAYOUT and the title row offer only those), top to bottom until he picks */
  function fnDiagram(b, c, it, S0, L) { var st = pfLook("fn", "over").lay.diagram; st = FDF[st] ? st : FDSET[0];
    var s = pfSec(b, "diagram", PW.sec.diagram); s.classList.add("ptdiag"); s.setAttribute("data-seq", ""); s.setAttribute("data-lay0", FDSET[0]); s.setAttribute("data-dgset", FDSET.join(" "));   /* his order moves the diagram, never a node */
    var cv = xLookOn(el("div", "exw dgcv"), L); cv.setAttribute("data-dgm", st); cv.setAttribute("data-dgfor", "fn"); cv.style.setProperty("--dg-c", fnCol(c)); s.appendChild(cv);
    var sv = document.createElementNS("http://www.w3.org/2000/svg", "svg"); sv.setAttribute("class", "dge"); sv.setAttribute("aria-hidden", "true"); cv.appendChild(sv);
    FDF[st](cv, c, it, S0, L, { ch: fnChain(it), pat: xPatOf("fn", c, it) }); dgKinds(cv); dgWatch(cv); }
