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
  DGKF.fn = { route: "fnIn", caller: "fnIn", calledby: "fnIn", call: "fnCalls", table: "fnTables", refuse: "fnRefuse", raise: "fnRaise", lvl: "fnLvl", tests: "fnTests", tpass: "fnTests", tfail: "fnTests", tnone: "fnTests" };   /* D-134: the tests through it, a kind of its own (the ending's say they prove it) */
  DGORD.push("fnLvl", "fnIn", "fnCalls", "fnTables", "fnRefuse", "ret", "fnRaise", "fnTests", "file", "pat", "fsib");
  Object.assign(DGICO, { fnLvl: "layers", fnIn: "down", fnCalls: "function", fnTables: "model", fnRefuse: "shield", ret: "pg:reply", fnRaise: "alert", fnTests: "test", file: "file", pat: "pg:puzzle", fsib: "function" });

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

  /* the tests whose way runs through it: a test travels the ways it asserts (its paths), a way names the functions it passes (its fn) */
  function fnTests(it) { var X = (BYID[it.ep] || {}).ex || {}, P = X.paths || {}, on = {}, out = [];
    Object.keys(P).forEach(function (pid) { if ((P[pid].fn || []).some(function (i) { return xT(i) === it.id; })) on[pid] = 1; });
    (X.test || []).forEach(function (e) { if (!((e[2] || {}).paths || []).some(function (pid) { return on[pid]; })) return; var cid = (EX.cat[e[0]] || {}).cid || String(e[0]).replace(/^case:/, ""); if (out.indexOf(cid) < 0) out.push(cid); });
    return out; }

  /* ── the rows: what it is (the Record's and the Overview's), the route, a caller, a call ── */
  function fnFacts(b, c, it, all) { var o = it.o, rc = fnCol(c);
    if (c.role) pfVoc(pfRow(b, "role", pfIco("role", 14, rc), pfChip(c.role, rc)), "fnrole", c.role);
    pfRow(b, "entity", "entity", c.ent);
    pfVoc(pfRow(b, "level", c.nokey ? "info" : o.h ? "target" : "link", c.nokey ? XW.face.noKey : o.h ? fill(PF.lvl0, { n: 0 }) : o.lv != null ? fill(PF.lvlN, { n: o.lv, via: o.via || PF.none }) : null), "level", c.nokey ? null : "L");
    var lr = b.querySelector(':scope > .rcrow[data-row="level"] > .v'), lt = fnRelTag(o.rel); if (lr && lt) lr.appendChild(lt);   /* D-135: how the one above reaches it, when it is not a call */   /* a function the map knows by name only says so, as its card and block do */
    pfRow(b, "file", "file", pfFile(c));
    pfRow(b, "size", "info", [c.lines != null ? fill(PF.lines, { n: c.lines }) : null, c.async ? PF.async : null, c.ret ? fill(PF.ret, { v: c.ret }) : null].filter(Boolean).join(" · "));
    if (c.commits) pfVoc(pfRow(b, "commits", pfIco("key", 14, EX.col.opc.write), PF.commits), "commits", "1");
    if (all && (c.raises || []).length) pfRow(b, "raises", "info", c.raises.map(function (r) { return r[0]; }).join(" · "));
    if (c.doc) pfRow(b, "doc", "doc", c.doc); }
  function fnRoute(s, it, n) { var p = String(it.ep).split(" "), m = p.shift(), w = p.join(" "); return pfRow(s, "route", "endpoint", [el("b", "exmth", m), n ? dgCut(w, n) : w], PF.r.route); }
  function fnCaller(s, e, cp) { var c = fnCat(e[0]), r = pfVoc(pfRow(s, "caller", fnGlyph(c), fnV(cp, xWrap(el("span"), c.n || PF.none), c.role ? pfChip(c.role, fnCol(c)) : null, fnRelTag(e[2].rel)), fill(PF.fn.lvl, { n: e[2].lv })), "rel", e[2].rel); if (r && e[2].h) r.setAttribute("data-fnl0", ""); return r; }   /* D-135: its tag says how the one above reaches it; the endpoint's own function, the route reaches */
  function fnByRow(s, o) { return pfRow(s, "calledby", fnGlyph(fnCat(xKeyOf(xT(o.by[0])))), [xWrap(el("span"), xT(o.by[0])), el("span", "pfat", xT(o.by[1]))], PF.r.calledby); }
  function fnPills(st) { return st.map(function (m) { return cdStatusPill(+m); }); }
  function fnHint(s, t) { s.appendChild(el("p", "exhint", t)); }

  /* ══ D-134 · WHERE A ROW'S CHIPS SIT (his: "For the type, color should be all the way to the right … I would like to try putting the type, like color, before the name of the
     function. I would like to do the same for data, putting the operation before the table name"): a row of Calls, Data or Decides is its name, what follows the name, a note at
     the right, and its chips — a role, a read or a write, a status — at the row's end (my pick), before the name, or right after it (D-133's), his to pick in LAYOUT per view.
     Before the name the chips are a column, each as wide as the section's widest once drawn. A row's second line — via …, if …, where it is — always starts a line of its own;
     a status is a pill, as the head draws one ══ */
  function fnCp(v) { return pfLook("fn", v).cp || PCP[0]; }
  function fnV(cp, name, ch, mid, at) { var c = (Array.isArray(ch) ? ch : [ch]).filter(Boolean), g = null; if (c.length || cp === "lead") { g = el("span", "fnch"); c.forEach(function (x) { g.appendChild(x); }); }   /* before the name, a row with no chip keeps the column empty */
    var l1 = el("span", "fnl1"); name.classList.add("fnnm"); (cp === "lead" ? [g, name] : cp === "after" ? [name, g] : [name]).concat(mid || []).forEach(function (x) { if (x) l1.appendChild(x); });
    if (cp === "end" && g) { var e = el("span", "fnend"); if (at) e.appendChild(at); e.appendChild(g); l1.appendChild(e); } else if (at) l1.appendChild(at);
    return [l1]; }   /* the first line never wraps: a long name breaks at its joints, its chips stay on its line */
  function fnL2(x) { var s = el("span", "fnl2"); s.appendChild(typeof x === "string" ? xWrap(el("span"), x) : x); return [s]; }
  function fnNoPill(cp) { return cp === "lead" ? el("i", "cdpill fnnost", "—") : null; }   /* no status: before the name, a dashed pill keeps the column */
  function fnSecCp(s, cp) { s.setAttribute("data-cp", cp); var Q = ":scope > .rcrow > .v > .fnl1 > .fnch";   /* the column as wide as the view's widest: names line up across its sections */
    var m = function () { var w = 0; if (!s.querySelector(Q) || !s.parentNode || !s.isConnected) return; [].forEach.call(s.parentNode.querySelectorAll(':scope > .exptsec[data-cp="lead"] > .rcrow > .v > .fnl1 > .fnch'), function (g) { w = Math.max(w, g.offsetWidth); }); if (w) s.style.setProperty("--fnchw", w + "px"); };
    if (cp === "lead") { Promise.resolve().then(m); requestAnimationFrame(m); } return s; }   /* measured once the drawn view is in the page (a hidden page runs no frame), again at the next frame */
  function fnLvK(s) { var ks = [].filter.call(s.querySelectorAll(":scope > .rcrow"), function (r) { return r.getAttribute("data-row") !== "route"; }).map(function (r) { return r.querySelector(":scope > .k").textContent; });
    if (ks.length && ks.every(function (t) { return t.length <= 3; })) s.classList.add("fnlv"); }   /* every label an L-number: the column as narrow as one */

  /* ══ D-135 · HOW EACH FUNCTION IS REACHED, AND WHAT EACH SECTION HOLDS (his: "in the call chain, some encoding needs to happen via some color or an icon … because we have two
     sections: who calls it and the functions it calls … the extend capability … for F5 API … worth highlighting here … Same study on the data section … some hover information about
     the title itself"). A link of the walk is a call in the body, FastAPI's Depends (the framework runs the dependency before the function and hands its result in) or a binding (the
     version of an interface the app wires in); the two that are not a call wear a tag after the name, on the function they reach. Each section's title leads with its icon in its
     colour and the section wears a stripe of it: who calls it, what it calls; what its own body does solid in the function's colour, what its calls reach dashed in theirs. The title
     hovers a card (CDSPEC.ptsec): what the section holds, then a line for each kind of link it shows. In Calls the function can stand between the two (my pick, his to turn off on the
     title line): who calls it above, one arrow from that whole block into the function, and the functions it calls inside it ══ */
  var FNREL = { depends: '<path d="M9 2v6"/><path d="M15 2v6"/><path d="M6 8h12v3a6 6 0 0 1-12 0z"/><path d="M12 17v5"/>', binds: '<circle cx="12" cy="5" r="2.5"/><circle cx="6" cy="19" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M12 7.5V12l-6 4.5M12 12l6 4.5"/>' };
  var FNSI = { "in": '<path d="M12 2v11"/><path d="m7.5 8.5 4.5 4.5 4.5-4.5"/><rect x="3.5" y="16" width="17" height="5.5" rx="1.5"/>', out: '<rect x="3.5" y="2.5" width="17" height="5.5" rx="1.5"/><path d="M12 8v11"/><path d="m7.5 14.5 4.5 4.5 4.5-4.5"/>',
    own: '<rect x="3.5" y="3.5" width="17" height="17" rx="3"/><circle cx="12" cy="12" r="3.5"/>', via: '<rect x="2.5" y="2.5" width="11" height="11" rx="2.5"/><path d="M9 9l11.5 11.5"/><path d="M20.5 13v7.5H13"/>', raise: '<path d="M12 3 2.5 20.5h19z"/><path d="M12 10v4.5"/><path d="M12 17.5v.01"/>' };
  var FNSK = { callers: "in", calls: "out", tables: "own", below: "via", own: "own", through: "via", raises: "raise" };
  var FNNSI = { list: '<rect x="3.5" y="3.5" width="17" height="6.5" rx="1.5"/><rect x="3.5" y="14" width="17" height="6.5" rx="1.5"/>', nest: '<rect x="3.5" y="3.5" width="17" height="17" rx="2.5"/><path d="M3.5 9.5h17"/><rect x="8" y="12.5" width="9" height="5" rx="1"/>' };
  function fnIco(d, z) { var i = xIco(d, z); [["fill", "none"], ["stroke", "currentColor"], ["stroke-width", "2"], ["stroke-linecap", "round"], ["stroke-linejoin", "round"]].forEach(function (a) { i.setAttribute(a[0], a[1]); }); return i; }   /* drawn in strokes, as the page's own icons */
  function fnRelTag(rel, bare) { if (!FNREL[rel]) return null; var t = el("i", "fnrel"); t.setAttribute("data-rel", rel); t.appendChild(fnIco(FNREL[rel], 12));
    if (bare) { t.classList.add("fnrelb"); t.setAttribute("aria-label", PF.fn.relW[rel]); } else t.appendChild(el("span", null, PF.fn.rel[rel])); return t; }
  function fnSecHd(s, key) { var q = FNSK[key], h = s.querySelector(":scope > .ptsec"); if (!q) return s; s.setAttribute("data-fnsk", q);
    if (h) { var i = el("span", "fnsi"); i.appendChild(fnIco(FNSI[q], 14)); h.insertBefore(i, h.firstChild); h.setAttribute("data-tip", "ptsec"); } return s; }
  function fnSelf(b, c, it, cp) { var o = it.o, s = pfSec(b, "self", PF.fn.self, null, true);
    pfVoc(pfRow(s, "self", fnGlyph(c, 16), fnV(cp, xWrap(el("span"), c.n || PF.none), c.role ? pfChip(c.role, fnCol(c)) : null, fnRelTag(o.rel)), o.lv != null ? fill(PF.fn.lvl, { n: o.lv }) : PF.none), "rel", o.rel); return fnSecCp(s, cp); }
  /* the title line's switch: the functions it calls inside the function (my pick, dashed), or as a list under who calls it (D-133's) */
  function fnNestSw(b, S0, on) { var h = b.querySelector(":scope > .ptvt"), o = el("span", "opts exforms ptdgsw fnnsw"); if (!h) return; o.setAttribute("role", "radiogroup"); o.setAttribute("aria-label", PF.sec.calls);
    ["nest", "list"].forEach(function (g) { var x = xAct("opt exo exi", FNNSI[g], "fnNest", { v: PF.fn.nest[g] }, function () { pfPut("fn", "calls", S0 && S0.t, function (T) { if (g === "nest") delete T.nest; else T.nest = 0; }); });
      x.setAttribute("role", "radio"); x.setAttribute("data-fnnest", g); x.setAttribute("aria-checked", (g === "nest") === on ? "true" : "false"); if (g === "nest") x.setAttribute("data-pick", "true"); o.appendChild(x); }); h.appendChild(o); }

  /* ── OVERVIEW: the diagram alone (D-135, his: "Let's separate the record and the overview … leave in the overview only the diagram. The record is good as a section by itself") ── */
  function fnOver(b, c, it, S0, L) { b.classList.add("ptrec"); pfVt(b, "fn", "over"); fnDiagram(b, c, it, S0, L); }
  /* ── the RECORD's: what it is, the tables it touches, the functions it calls, its patterns, the tests through it ── */
  function fnRec(b, c, it, L) { var o = it.o; fnFacts(b, c, it, true);
    if ((o.ops || []).length) { var t = pfTab(b, [PF.cols.tables, PF.cols.chan, PF.r.model], o.ops.length, L, null, "tables", PF.sec.tables);
      o.ops.forEach(function (q) { var tc = EX.cat["table:" + q[1]] || {}, rw = fnRw(q[0]); pfFld(t, fnTblIco(q[1], 13), q[1], pfChip(rw.toUpperCase(), EX.col.rw[rw]), tc.model || null).setAttribute("data-table", q[1]); }); }
    if ((o.calls || []).length) { var t2 = pfTab(b, [PF.cols.calls, PF.cols.role, PF.cols.lines], o.calls.length, L, null, "calls", PF.sec.calls);
      o.calls.forEach(function (q) { var K = xT(q[0]), cc = EX.cat[K] || {}, col = EX.col.role[cc.role] || "var(--muted)";
        pfFld(t2, xSvg("function", 13, col), xFnName(K) || PF.none, [cc.role ? pfChip(cc.role, col) : null, fnRelTag(q[2])], cc.lines != null ? String(cc.lines) : null).setAttribute("data-call", xFnName(K) || ""); }); }
    pfPatSec(b, "fn", c, it);   /* D-104 */
    var ts = fnTests(it), s = pfSec(b, "tests", PF.fn.tests, ts.length), tl = el("div", "expttests"); ts.forEach(function (t0) { tl.appendChild(cdPill(t0, EX.col.opc.read, L)); });   /* as the ending's Overview lists its tests */
    if (!ts.length) tl.appendChild(el("span", "exhint", PF.fn.noTests)); s.appendChild(tl); }
  /* ── TESTS: the tests whose way runs through it, drawn as the ending's Tests (pfProofOf) ── */
  function fnProof(b, c, it, S0, L) { b.classList.add("ptrec"); pfVt(b, "fn", "tests"); pfProofOf(b, fnTests(it), it.ep, {}, PF.fn.noTests, PF.fn.tests); }
  /* ── CALLS: who calls it — the route, for the endpoint's own function; else the chain from it down; else the one the handler's chain names — then what it calls ── */
  function fnCalls(b, c, it, S0, L) { b.classList.add("ptrec"); pfVt(b, "fn", "calls"); b.style.setProperty("--fn-c", fnCol(c)); var o = it.o, Y = PF.fn, ch = fnChain(it), cs = o.calls || [], cp = fnCp("calls"), nest = pfLook("fn", "calls").nest !== 0;
    fnNestSw(b, S0, nest); if (nest) b.setAttribute("data-nest", "");   /* D-135 */
    var s1 = fnSecHd(fnSecCp(pfSec(b, "callers", Y.callers, ch.length || null), cp), "callers");
    if (o.h) fnRoute(s1, it); ch.forEach(function (e) { fnCaller(s1, e, cp); }); if (!o.h && !ch.length && o.by) fnByRow(s1, o);
    if (!s1.querySelector(".rcrow")) fnHint(s1, Y.noIn);
    if (nest) fnSelf(b, c, it, cp);
    var s2 = fnSecHd(fnSecCp(pfSec(b, "calls", PF.sec.calls, cs.length || null), cp), "calls");
    cs.forEach(function (q) { var K = xT(q[0]), cc = fnCat(K), e = fnItem(it, K, o.lv == null ? null : o.lv + 1), lv = e && e[2].lv != null ? fill(Y.lvl, { n: e[2].lv }) : PF.none;   /* D-134: each its level, as who calls it; off the walk, none */
      var r = pfVoc(pfRow(s2, "call", fnGlyph(cc), fnV(cp, xWrap(el("span"), xFnName(K) || PF.none), cc.role ? pfChip(cc.role, fnCol(cc)) : null, [fnRelTag(q[2])].concat(fnPills(fnCallSt(it, q)))), lv), "rel", q[2]); if (r) r.setAttribute("data-call", xFnName(K) || ""); });
    if (!cs.length) fnHint(s2, c.nokey ? XW.face.noKey : Y.noCalls); [].forEach.call(b.querySelectorAll(":scope > .exptsec"), fnLvK); }
  /* ── DATA: whether it commits, the tables it reads or writes itself (each its mark on the strip), the tables its calls reach ── */
  function fnData(b, c, it, S0, L) { b.classList.add("ptrec"); pfVt(b, "fn", "data"); b.style.setProperty("--fn-c", fnCol(c)); var o = it.o, Y = PF.fn, ops = o.ops || [], cp = fnCp("data");
    if (c.commits) pfVoc(pfRow(b, "commits", pfIco("key", 14, EX.col.opc.write), PF.commits), "commits", "1");
    var s1 = fnSecHd(fnSecCp(pfSec(b, "tables", PF.sec.tables, ops.length || null), cp), "tables");
    ops.forEach(function (q, i) { var rw = fnRw(q[0]), r = pfVoc(pfRow(s1, "table", fnTblIco(q[1]), fnV(cp, xWrap(el("span"), q[1]), pfChip(rw.toUpperCase(), EX.col.rw[rw]), null, q[2] != null ? el("span", "pfat", q[2] ? Y.saved : Y.unsaved) : null), PF.chan[rw]), "chan", rw);
      if (r) r.setAttribute("data-mark", String(i)); });   /* the function's strip marks are its tables: each row hovers its mark's card */
    if (!ops.length) fnHint(s1, Y.noTables);
    var B = fnBelowOps(it), s2 = fnSecHd(fnSecCp(pfSec(b, "below", Y.below, B.length || null), cp), "below");
    B.forEach(function (x) { pfVoc(pfRow(s2, "below", fnTblIco(x.t), fnV(cp, xWrap(el("span"), x.t), pfChip(x.rw.toUpperCase(), EX.col.rw[x.rw])).concat(x.via.length ? fnL2(fill(Y.via, { v: x.via.join(" · ") })) : []), PF.chan[x.rw]), "chan", x.rw); });   /* D-134: the table as the tables it touches draw one, the calls that reach it a line of their own */
    if (!B.length) fnHint(s2, (o.calls || []).length ? Y.noBelow : Y.noCalls); }
  /* ── DECIDES: its own checks (the status, the words the caller reads, the condition as written), the calls that can end the request and with what, the errors it raises and what each becomes here ── */
  function fnDecides(b, c, it, S0, L) { b.classList.add("ptrec"); pfVt(b, "fn", "decides"); b.style.setProperty("--fn-c", fnCol(c)); var o = it.o, Y = PF.fn, ck = o.chk || [], rz = c.raises || [], cp = fnCp("decides");
    var s1 = fnSecHd(fnSecCp(pfSec(b, "own", Y.own, ck.length || null), cp), "own");
    ck.forEach(function (g) { var d = xT(g[1]), p = xT(g[2]), w = d ? xWrap(el("span", "pfw"), d) : p ? el("code", "pfif", fill(Y.asIf, { v: p })) : el("span", "pfw", PF.none);   /* D-134: the words the caller reads, else the condition, first; the condition under the words */
      pfVoc(pfRow(s1, "refuse", xSvg("shield", 14, EX.col.opc.gate), fnV(cp, w, g[0] != null ? cdStatusPill(g[0]) : fnNoPill(cp)).concat(d && p ? fnL2(el("code", "pfif", fill(Y.asIf, { v: p }))) : []), PF.r.refuse), "status", g[0] != null ? String(g[0]) : null); });
    if (!ck.length) fnHint(s1, Y.noOwn);
    var cs = (o.calls || []).map(function (q) { return [q, fnCallSt(it, q)]; }).filter(function (x) { return x[1].length; }), s2 = fnSecHd(fnSecCp(pfSec(b, "through", Y.through, cs.length || null), cp), "through");
    cs.forEach(function (x) { var K = xT(x[0][0]); pfRow(s2, "callst", fnGlyph(fnCat(K)), fnV(cp, xWrap(el("span"), xFnName(K) || PF.none), fnPills(x[1]), fnRelTag(x[0][2])), PF.r.callst); });
    if (!cs.length) fnHint(s2, (o.calls || []).length ? Y.noThrough : Y.noCalls);
    var s3 = fnSecHd(fnSecCp(pfSec(b, "raises", Y.raises, rz.length || null), cp), "raises");
    rz.forEach(function (z, i) { var to = (o.rz || [])[i] || [], at = [to.length ? null : Y.noStatus, z[1] ? pfPlace(z[1]) : null].filter(Boolean).join(" · ");   /* its place always: two raises of one error are told apart by where they are */
      pfRow(s3, "raise", xSvg("alert", 14, to.length ? xStatusCol(to[0]) : "var(--muted)"), fnV(cp, xWrap(el("span"), z[0]), to.length ? fnPills(to) : fnNoPill(cp)).concat(at ? fnL2(at) : []), PF.r.raise); });
    if (!rz.length) fnHint(s3, Y.noRaise); }

  /* ── the diagram's nodes: the function in the middle, who calls it, what it hands out, what only relates ── */
  function fdN(r, pf, dgw) { if (!r) return null; r.classList.add("dgn"); r.setAttribute("data-pf0", pf || "iv"); if (dgw) r.setAttribute("data-dgw", dgw); return r; }
  function fdFn(z, c, it) { var v = [xWrap(el("span", "dgfnn"), c.n || PF.none)]; if (c.role) v.push(pfChip(c.role, fnCol(c))); if (FNREL[it.o.rel]) v.push(fnRelTag(it.o.rel, true));
    var r = pfRow(z, "dgFn", fnGlyph(c, 18), v, PF.dg.r.dgFn); r.classList.add("dgn", "dgc"); r.setAttribute("data-pf0", "iv"); r.setAttribute("data-pf", "iv"); return r; }   /* no row of PARTS (D-118's ending): no edge without it */
  function fdRoute(z, it, pf, n) { var w = String(it.ep).split(" ").slice(1).join(" "); return fdN(fnRoute(z, it, n || 24), pf, w.length > (n || 24) ? it.ep : null); }
  /* who calls it: the route for the endpoint's own function; else its chain from the endpoint's own function down, past cap the first, a count, and the last (cap 1: the count and the last); else the caller the handler's chain names */
  function fdIn(z, c, it, F, pf, n, cap) { var o = it.o, ch = F.ch, k = cap || FDCHAIN, q = n || 22;
    if (o.h) { fdRoute(z, it, pf, q); return; }
    var js = ch.map(function (e, j) { return j; }); if (ch.length > k) js = (k < 2 ? [-1] : [0, -1]).concat(js.slice(-(k < 2 ? 1 : k - 1)));
    js.forEach(function (j) { if (j < 0) { dgMore(z, ch.length - k, PF.fn.between, "fnIn"); return; } var e = ch[j], cc = fnCat(e[0]), lv = fill(PF.fn.lvl, { n: e[2].lv });
      fdN(pfRow(z, "caller", fnGlyph(cc), [dgCut(cc.n || PF.none, q), fnRelTag(e[2].rel, true)].filter(Boolean), lv), pf, [cc.n || PF.none, lv, FNREL[e[2].rel] ? PF.fn.relW[e[2].rel] : null].filter(Boolean).join(" · ")); });
    if (!ch.length && o.by) fdN(pfRow(z, "calledby", fnGlyph(fnCat(xKeyOf(xT(o.by[0])))), dgCut(xT(o.by[0]) || PF.none, q), PF.dg.r.calledby), pf, fill(XW.face.calledBy, { name: xT(o.by[0]), at: xT(o.by[1]) })); }
  /* what it hands out: its calls (each in its role's colour, with the statuses that call can end the request with), the tables it touches, its own refusals, what it returns */
  function fdOut(z, c, it, F, pf, n, only) { var o = it.o, R = PF.dg.r, q = n || 22, want = function (k) { return !only || only.indexOf(k) >= 0; }, cs = o.calls || [], ops = o.ops || [], ck = o.chk || [];
    if (want("call")) { cs.slice(0, FDCAP).forEach(function (c0) { var K = xT(c0[0]), cc = fnCat(K), st = fnCallSt(it, c0), nm = xFnName(K) || PF.none;
        fdN(pfRow(z, "call", fnGlyph(cc), [dgCut(nm, q), fnRelTag(c0[2], true)].filter(Boolean).concat(fnPills(st)), R.call), pf, [nm, cc.role, FNREL[c0[2]] ? PF.fn.relW[c0[2]] : null].concat(st).filter(Boolean).join(" · ")); });
      dgMore(z, cs.length - FDCAP, null, "fnCalls"); }
    if (want("table")) { ops.slice(0, FDCAP).forEach(function (op, i) { var rw = fnRw(op[0]), r = fdN(pfRow(z, "table", fnTblIco(op[1]), [dgCut(op[1], q), pfChip(rw.toUpperCase(), EX.col.rw[rw])], R.table), pf, op[1].length > q ? op[1] : null);
        if (r) r.setAttribute("data-mark", String(i)); });
      dgMore(z, ops.length - FDCAP, null, "fnTables"); }
    if (want("refuse")) { ck.slice(0, FDCAP).forEach(function (g) { var d = xT(g[1]), p = xT(g[2]);
        fdN(pfRow(z, "refuse", xSvg("shield", 14, EX.col.opc.gate), [g[0] != null ? cdStatusPill(g[0]) : PF.none].concat(d ? [dgCut(d, Math.max(10, q - 6))] : []), R.refuse), pf, [d, p ? fill(PF.fn.asIf, { v: p }) : null].filter(Boolean).join(" · ") || null); });
      dgMore(z, ck.length - FDCAP, null, "fnRefuse"); }
    if (want("ret") && c.ret && c.ret !== "None") fdN(pfRow(z, "ret", "pg:reply", dgCut(c.ret, q), R.ret), pf, c.ret.length > q ? c.ret : null); }
  /* what only relates: its file, the errors it raises (the status each becomes here), the tests through it, the patterns it takes part in */
  function fdRel(z, c, it, F, pf, n, only) { var o = it.o, R = PF.dg.r, q = n || 22, want = function (k) { return !only || only.indexOf(k) >= 0; };
    if (want("file")) fdN(pfRow(z, "file", "file", pfPlace(pfFile(c)), R.file), pf, pfFile(c));
    if (want("raise")) { (c.raises || []).slice(0, FDCAP).forEach(function (x, i) { var to = (o.rz || [])[i] || [];
        fdN(pfRow(z, "raise", xSvg("alert", 14, to.length ? xStatusCol(to[0]) : "var(--muted)"), [dgCut(x[0], q)].concat(fnPills(to)), R.raise), pf, [x[0], x[1], to.length ? null : PF.fn.noStatus].filter(Boolean).join(" · ")); });
      dgMore(z, (c.raises || []).length - FDCAP, null, "fnRaise"); }
    if (want("tests")) { if (F.ts.length) { var g = el("span", "fndots"), nd = Math.min(F.ts.length, DGTESTS), m; z.appendChild(g); dgTests(g, { tests: F.ts }, pf);
        g.style.gridTemplateColumns = "repeat(" + (nd > 5 ? Math.ceil(nd / 2) : nd) + ", auto)"; m = g.querySelector(".dgmore"); if (m) m.setAttribute("data-of", "fnTests"); } else dgNode(z, "tests", "test", PF.fn.noTests, PF.proof.tests, 30, "dgnone", pf); }   /* D-134: as the ending's, a dot a test — the dots one group, more than five in two even rows; its cut counts the function's kind */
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
    fdOut(Z.an, c, it, F, null, 16, ["call"]); fdOut(Z.ts, c, it, F, null, 18, ["table"]); fdRel(Z.sc, c, it, F, null, 16, ["raise", "tests", "pat"]);
    var to = dgQ(cv, ".dgc"); cv._dg = [[z("ca"), to, "f", "s", true], [to, z("ck"), "f", "s", true], [to, z("wy"), "f", "s", true], [to, z("an"), "f", "s", true], [to, z("ts"), "f", "s", true], [z("wh"), to, "r", "s"], [z("sc"), to, "r", "s"]]; }
  /* OUTLINE: a short tree, the function first; a line that only relates hangs from a dashed elbow */
  function fdOutline(cv, c, it, S0, L, F) { var O = PF.dg.ol, line = function (q, cap, rel) { var z = dgZone(cv, q, "dgol"); if (rel) z.setAttribute("data-rel", ""); if (cap) dgCap(z, cap); return z; };
    fdFn(dgZone(cv, "root"), c, it);
    fdIn(line("in", O.fin), c, it, F, "iv", 30, 9); fdOut(line("cl", O.fcalls), c, it, F, "iv", 30, ["call"]); fdOut(line("tb", O.ftables), c, it, F, "iv", 30, ["table"]);
    fdOut(line("rf", O.frefuse), c, it, F, "iv", 30, ["refuse"]); fdOut(line("rt"), c, it, F, "ilv", 40, ["ret"]);
    fdRel(line("fl", null, true), c, it, F, "ilv", 40, ["file"]); fdRel(line("rz", O.fraise, true), c, it, F, "iv", 30, ["raise"]); fdRel(line("ts", O.ftests, true), c, it, F, "iv", 30, ["tests"]); fdRel(line("pt", O.fpat, true), c, it, F, "iv", 30, ["pat"]);
    [].forEach.call(cv.querySelectorAll(".dgol"), function (q) { if (!q.querySelector(".rcrow")) q.remove(); }); }   /* a line with nothing to say is not drawn */
  /* SPINE: the function at the top, a line down from it: who calls it and what only relates meet the line from the left, what it hands out leaves it to the right */
  function fdSpine(cv, c, it, S0, L, F) { var zm = dgZone(cv, "mid"), sp = el("div", "dgsp"), cl = el("div", "dgcol dgcl"), cr = el("div", "dgcol dgcr"), z = fdZ(cv); cv.appendChild(sp); sp.appendChild(cl); sp.appendChild(cr);
    var wy = dgZone(cv, "wy", "", cl), wh = dgZone(cv, "wh", "", cl), sc = dgZone(cv, "sc", "", cl), an = dgZone(cv, "an", "", cr), ts = dgZone(cv, "ts", "", cr), ck = dgZone(cv, "ck", "", cr), rt = dgZone(cv, "rt", "", cr);
    fdFn(zm, c, it); fdIn(wy, c, it, F, null, 16, 2); fdRel(wh, c, it, F, null, 16, ["file"]); fdRel(sc, c, it, F, null, 16, ["raise", "tests", "pat"]);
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
    FDF[st](cv, c, it, S0, L, { ch: fnChain(it), pat: xPatOf("fn", c, it), ts: fnTests(it) }); dgKinds(cv); dgWatch(cv); }
