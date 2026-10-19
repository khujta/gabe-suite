  /* ══ D-137 · D-139 · A FUNCTION IN WORDS. His (D-139): "keep the In One Line section and the one for Run, where it tells every check passes … In Call Chain, we can maybe put
     the information for the run … For In One Line, we can put it in the Overview". The one line tops the Overview: the tables it reads and writes and the class it answers
     with from the map's own record of the function (B); its calls, what FastAPI runs first, its commit (a commit step, never a flush: the map's flag counts both) and the
     statuses it and its calls can end the request with from the endpoint's data; the walk only for what it is handed. The run, told closes the Call chain: the walk's way
     through it when every check passes, its own steps, or each call's one level down too ══ */
  var FX = PF.fx;
  PSW.xdeep = ["own", "one"]; PSWV["fn:calls"] = ["xdeep"];
  var FSI = { own: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 9h8M8 13h8M8 17h5"/>', one: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M7 8h10"/><rect x="9" y="11" width="9" height="7" rx="1"/>' };
  FNSK.plain = "own"; FNSK.story = "own";

  function fxJoin(a, cap) { cap = cap || 4; a = a.filter(function (x, i) { return x && a.indexOf(x) === i; }); if (a.length > cap) a = a.slice(0, cap).concat([fill(FX.more, { n: a.length - cap })]); return a.length < 2 ? a.join("") : a.slice(0, -1).join(FX.sep) + FX.and + a[a.length - 1]; }
  /* the statuses it can end the request with: its own checks, its raises the endpoint turns into one, and each call's (fnCallSt) */
  function fxEnds(it) { var o = {}, add = function (m) { if (m != null) o[m] = 1; }; (it.o.chk || []).forEach(function (g) { add(g[0]); }); (it.o.rz || []).forEach(function (z) { (z || []).forEach(add); });
    (it.o.calls || []).forEach(function (q) { fnCallSt(it, q).forEach(add); }); return Object.keys(o).sort(); }
  /* IN ONE LINE: its name, then what it is handed, has run first, calls, reads, writes, keeps, gives back, and the statuses it can end the request with */
  function fxPlain(b, c, it) { var s = fnSecHd(pfSec(b, "plain", FX.plain), "plain"), Y = FX.l, W = rnW(rnK(it.id)), o = it.o, cs = o.calls || [], ops = o.ops || [], p = [], E = fxEnds(it),
      nm = function (q) { var K = xT(q[0]); return xFnName(K) || fnCat(K).n; }, dep = cs.filter(function (q) { return q[2] === "depends"; }), rw = function (x) { return ops.filter(function (q) { return fnRw(q[0]).indexOf(x) >= 0; }).map(function (q) { return q[1]; }); };
    if (W && (W.args || []).length) p.push(fill(Y.takes, { v: fxJoin(W.args.map(function (a) { return a[0]; })) })); if (dep.length) p.push(fill(Y.first, { v: fxJoin(dep.map(nm)) }));
    var call = cs.filter(function (q) { return q[2] !== "depends"; }).map(nm), rd = rw("r"), wr = rw("w");
    if (call.length) p.push(fill(Y.calls, { v: fxJoin(call) })); if (rd.length) p.push(fill(Y.reads, { v: fxJoin(rd) })); if (wr.length) p.push(fill(Y.writes, { v: fxJoin(wr) }));
    if (c.commits) p.push(Y.commits); if (c.ans) p.push(fill(Y.answers, { v: c.ans })); else if (c.ret) p.push(fill(Y.returns, { v: rnCut(c.ret, 40) }));
    if (E.length) p.push(fill(Y.ends, { v: fxJoin(E, 6) }));
    var r = pfRow(s, "plain", fnGlyph(c, 14), (c.n || rnFnN(rnK(it.id))) + " " + (p.length ? fxJoin(p, 99) : Y.none) + FX.stop, ""); if (r) r.classList.add("fxline");
    if (c.doc) pfRow(s, "doc", "doc", c.doc, ""); return s; }
  /* THE RUN, TOLD: the way through it when every check passes, a numbered line a step; its own steps, or each call's one level down too */
  function fxStory(b, it, S0) { var K = rnK(it.id), s = fnSecHd(pfSec(b, "story", FX.story, FX.def), "story"), n = 0;
    if (!rnW(K)) { fnHint(s, RW.noWalk); return s; }
    pfSwBar(s.querySelector("h5"), "fn", "calls", "xdeep", S0, FSI);
    var one = pfSw("fn", "calls", "xdeep") === "one", T = rnSteps(rnSim(K, null, it, !!it.o.h));
    T.S.forEach(function (e) { if (e.d > (one ? 1 : 0)) return; var o = rnSay(e), r = pfRow(s, "step", o.ico || "info", [xWrap(el("span"), o.txt)].concat(o.ch), String(++n)); if (!r) return;
      r.setAttribute("data-d", String(Math.max(0, e.d))); if (o.sub) r.querySelector(".v").appendChild(el("span", "rnsub", o.sub)); });
    return s; }
