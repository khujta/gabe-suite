  /* ══ D-137 · A FUNCTION IN WORDS, AND ITS NUMBERS AGAINST EVERY FUNCTION. Explain: one line of what it is handed, runs first, calls, reads, writes, keeps and gives back;
     a box of what it does, does not and decides; its run told step by step (its own steps, or each call's too); the questions a reader asks of it, answered. Stats: its
     numbers against every function the walk reads (four ways to draw them), each ending played and measured, its steps by kind. Every line is built from the walk and the
     map — none is written for one function ══ */
  var FX = PF.fx, FS = PF.fs, FSM = null, FSK = ["lines", "steps", "calls", "callers", "branches", "exits", "tables", "depth", "reach", "run"];
  PSW.xdeep = ["own", "one"]; PSWV["fn:explain"] = ["xdeep"]; PSW.fsty = ["bars", "tiles", "rings", "hist"]; PSWV["fn:stats"] = ["fsty"];
  var FSI = { own: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 9h8M8 13h8M8 17h5"/>', one: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M7 8h10"/><rect x="9" y="11" width="9" height="7" rx="1"/>',
    bars: '<path d="M3 6h18M3 12h12M3 18h7"/>', tiles: RNI.tiles, rings: '<circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 1 8 8" stroke-width="3"/>',
    hist: '<path d="M3 21h18"/><rect x="4" y="13" width="3" height="8"/><rect x="10.5" y="6" width="3" height="15"/><rect x="17" y="10" width="3" height="11"/>' };
  var FSIC = { lines: "doc", steps: RNI.steps, calls: "function", callers: "link", branches: "pg:split", exits: "shield", tables: "table", depth: "layers", reach: "path", run: RNI.play };
  function fsIco(x, z) { return x.charAt(0) === "<" ? fnIco(x, z) : xSvg(x, z, "var(--muted)"); }

  /* ── what its own body holds, read off the walk ── */
  function fxOwn(K) { var W = rnW(K), o = { args: [], deps: [], calls: [], reads: [], writes: [], commit: false, ans: null, ret: null, exits: [], blocks: {} }, up = function (a, x) { if (x && a.indexOf(x) < 0) a.push(x); };
    if (!W) return o; o.args = W.args || [];
    W.steps.forEach(function (s, i) { rnCx(s).forEach(function (b) { if (b[0] === "if" || b[0] === "loop" || b[0] === "try") o.blocks[b[0] + b[1]] = 1; });
      if (s.k === "dep") up(o.deps, s.n); else if (s.k === "call") up(o.calls, s.fn ? rnFnN(s.fn) : s.n); else if (s.k === "read") up(o.reads, s.t); else if (s.k === "write") up(o.writes, s.t);
      else if (s.k === "save" && s.op === "commit") o.commit = true; else if (s.k === "answer") o.ans = o.ans || s.cls; else if (s.k === "ret" && s.v && !o.ret) o.ret = s.v;
      if (/^(check|catch|raise)$/.test(s.k) || (s.k === "ret" && rnArm(s))) o.exits.push(i); });
    o.tries = Object.keys(W.tries || {}).length; return o; }
  function fxArg(a) { return a[1] ? a[0] + ": " + a[1] : a[0]; }
  function fxJoin(a, cap) { cap = cap || 4; a = a.filter(Boolean); if (a.length > cap) a = a.slice(0, cap).concat([fill(FX.more, { n: a.length - cap })]); return a.length < 2 ? a.join("") : a.slice(0, -1).join(FX.sep) + FX.and + a[a.length - 1]; }
  /* the ways it can end the request, from where it starts (the route, for the endpoint's own function): each a status, the words its ending says */
  function fxEnds(it, K) { var WY = rnWays(K, it, !!it.o.h); return WY.ord.map(function (gk) { return WY.G[gk].end; }).filter(function (z) { return z.st != null; }); }
  function fxWhy(s) { var c = rnCx(s), b0 = c.filter(function (b) { return b[0] === "if" || b[0] === "else"; }).pop(); return s.p || (b0 ? (b0[0] === "else" ? "not " : "") + b0[2] : null) || s.w || s.err || s.k; }
  function fxPills(E) { var g = el("span", "fxpills"); E.forEach(function (z) { var x = el("span", "fxend"); x.appendChild(cdStatusPill(z.st)); if (z.w) x.appendChild(xWrap(el("span"), rnCut(z.w, 30))); g.appendChild(x); }); return g; }

  function fxView(b, c, it, S0, L) { b.classList.add("ptrec", "fxv"); var K = rnK(it.id), o = fxOwn(K), E = fxEnds(it, K); pfVt(b, "fn", "explain"); b.style.setProperty("--fn-c", fnCol(c));
    if (!rnW(K)) { fnHint(pfSec(b, "plain", FX.plain), RW.noWalk); return; }
    fxPlain(b, c, K, o, E); fxBox(b, c, it, K, o); fxStory(b, it, K, S0); fxQA(b, c, it, K, o, E); }
  /* IN ONE LINE: its name, then what it is handed, has run first, calls, reads, writes, keeps, gives back, and the ways it can end the request */
  function fxPlain(b, c, K, o, E) { var s = pfSec(b, "plain", FX.plain), Y = FX.l, p = [];
    if (o.args.length) p.push(fill(Y.takes, { v: fxJoin(o.args.map(function (a) { return a[0]; })) })); if (o.deps.length) p.push(fill(Y.first, { v: fxJoin(o.deps) }));
    if (o.calls.length) p.push(fill(Y.calls, { v: fxJoin(o.calls) })); if (o.reads.length) p.push(fill(Y.reads, { v: fxJoin(o.reads) })); if (o.writes.length) p.push(fill(Y.writes, { v: fxJoin(o.writes) }));
    if (o.commit) p.push(Y.commits); if (o.ans) p.push(fill(Y.answers, { v: o.ans })); else if (o.ret || c.ret) p.push(fill(Y.returns, { v: rnCut(o.ret || c.ret, 40) }));
    if (E.length > 1) p.push(fill(Y.ends, { n: E.length }));
    var r = pfRow(s, "plain", fnGlyph(c, 14), (c.n || rnFnN(K)) + " " + fxJoin(p, 99) + FX.stop, ""); if (r) r.classList.add("fxline");
    if (c.doc) pfRow(s, "doc", "doc", c.doc, ""); }
  /* WHAT IT DOES: a row a fact, under does · does not · decides when */
  function fxBox(b, c, it, K, o) { var s = pfSec(b, "box", FX.box), Y = FX.l, W = rnW(K), row = function (q, key, icon, v) { var r = pfRow(s, key, icon, v, FX[q]); if (r) r.setAttribute("data-fxk", q); return r; };
    if (o.args.length) row("does", "takes", "doc", fill(Y.takes, { v: fxJoin(o.args.map(fxArg), 6) })); if (o.deps.length) row("does", "first", fnIco(FNREL.depends, 14), fill(Y.first, { v: fxJoin(o.deps) }));
    if (o.calls.length) row("does", "calls", "function", fill(Y.calls, { v: fxJoin(o.calls, 6) })); if (o.reads.length) row("does", "reads", fnTblIco(o.reads[0]), fill(Y.reads, { v: fxJoin(o.reads, 6) }));
    if (o.writes.length) row("does", "writes", fnTblIco(o.writes[0]), fill(Y.writes, { v: fxJoin(o.writes, 6) })); if (o.commit) row("does", "commits", xSvg("key", 14, EX.col.opc.write), Y.commits);
    if (o.ans) row("does", "answers", xSvg("schema", 14, EX.col.kind.schema), fill(Y.answers, { v: o.ans })); else if (o.ret || c.ret) row("does", "returns", "pg:reply", fill(Y.returns, { v: rnCut(o.ret || c.ret, 60) }));
    fxNot(c, it, K, o).forEach(function (x) { row("not", "not-" + x[0], "none", x[1]); });
    var WY = rnWays(K, it, !!it.o.h), by = {}; WY.ord.forEach(function (gk) { WY.G[gk].ways.forEach(function (w) { if (w.tg && w.tg.K === K && by[w.tg.i] == null) by[w.tg.i] = WY.G[gk].end.st; }); });   /* the status the Run plays each one to: a raise its caller turns into a status counts */
    o.exits.forEach(function (i) { var x = W.steps[i], st = x.st || by[i] || ((x.to || []).filter(function (t) { return t[0] === "endpoint:" + it.ep; })[0] || [])[1], v = [];
      if (st) v.push(cdStatusPill(st)); else if (x.k === "raise") v.push(pfChip(x.err || PF.none, "var(--alert)")); else v.push(pfChip(fill(RW.ev.ret, { v: rnCut(x.v || PF.none, 24) })));
      v.push(xWrap(el("span", "fxwhy"), fill(FX.whenR, { w: rnCut(fxWhy(x), 80) }))); row("when", "when-" + x.l, xSvg(x.k === "ret" ? "pg:reply" : "shield", 14, st ? xStatusCol(st) : "var(--muted)"), v); }); }
  /* what it leaves to others: no table written, no commit, no refusal, no handler, the gate that checks who asks, no test */
  function fxNot(c, it, K, o) { var Y = FX.dn, out = [], wb = fnBelowOps(it).some(function (x) { return x.rw.indexOf("w") >= 0; }), own = c.n || rnFnN(K);
    if (!o.writes.length) out.push(["write", Y.write]); if ((o.writes.length || wb) && !o.commit) out.push(["commit", Y.commit]); if (!o.reads.length) out.push(["read", Y.read]);
    if (!o.exits.some(function (i) { return /^(check|raise)$/.test(rnW(K).steps[i].k); })) out.push(["check", Y.check]); if (!o.tries) out.push(["catch", Y["catch"]]);
    var g = rnEnds(it.ep).filter(function (n) { return n.sg === "GATE" && n.where; }).map(function (n) { return n.where; }).filter(function (w, i, a) { return a.indexOf(w) === i && w.indexOf(own) < 0; });
    if (g.length && c.role !== "gate") out.push(["auth", fill(Y.auth, { fn: fxJoin(g) })]); if (!fnTests(it).length) out.push(["tests", Y.tests]);
    return out; }
  /* THE RUN, TOLD: the way the Run opens on (every check passes), a numbered line a step; its own steps, or each call's one level down too */
  function fxStory(b, it, K, S0) { var one = pfSw("fn", "explain", "xdeep") === "one", T = rnSteps(rnSim(K, null, it, !!it.o.h)), s = pfSec(b, "story", FX.story, FX.def), n = 0;
    pfSwBar(s.querySelector("h5"), "fn", "explain", "xdeep", S0, FSI);
    T.S.forEach(function (e) { if (e.d > (one ? 1 : 0)) return; var o = rnSay(e), r = pfRow(s, "s" + e.x, o.ico || "info", [xWrap(el("span"), o.txt)].concat(o.ch), String(++n)); if (!r) return;
      r.setAttribute("data-d", String(Math.max(0, e.d))); if (o.sub) r.querySelector(".v").appendChild(el("span", "rnsub", o.sub)); }); }
  /* QUESTIONS IT ANSWERS: what it is handed, what runs before it, what it gives back, what can end it, what it changes, who calls it, what proves it */
  function fxQA(b, c, it, K, o, E) { var s = pfSec(b, "qa", FX.qa), Q = FX.q, A = FX.a, q = function (k, icon, v) { pfRow(s, "q-" + k, icon, v, Q[k]); }, ch = fnChain(it).map(function (x) { return rnFnN(rnK(x[0])); });
    q("takes", "doc", o.args.length ? fxJoin(o.args.map(fxArg), 6) : A.noArgs);
    q("first", fnIco(FNREL.depends, 14), it.o.h ? (o.deps.length ? fxJoin(o.deps, 6) : A.nothing) : [A.route].concat(ch).join(" → "));
    q("gives", o.ans ? "schema" : "pg:reply", o.ans || rnCut(o.ret || c.ret || A.nothing, 60));
    var bad = E.filter(function (z) { return z.how !== "answer"; }); q("wrong", "alert", bad.length ? fxPills(bad) : A.noWrong);
    var T = rnSteps(rnSim(K, null, it, !!it.o.h)), led = rnLedger(T, T.S.length - 1).filter(function (x) { return x.w; });
    q("changes", "table", led.length ? fxJoin(led.map(function (x) { return fill(x.kept ? A.kept : A.notKept, { t: x.t }); }), 6) : A.noChange);
    var who = Object.keys(fsAll().cl[K] || {}).map(rnFnN); q("who", "link", it.o.h ? A.route : who.length ? fxJoin(who, 6) : ch.length ? ch[ch.length - 1] : A.nothing);
    var ts = fnTests(it); q("tests", "test", ts.length ? fxJoin(ts, 6) : A.noTests); }

  /* ── every function's numbers, read once: its body's own, and one run of it with its calls ── */
  function fsAll() { if (FSM) return FSM; var ks = Object.keys(RN).filter(function (k) { return /^fn:/.test(k); }).map(rnK), by = {}, cl = {}, col = {};
    ks.forEach(function (K) { rnW(K).steps.forEach(function (s) { if (s.k === "call" || s.k === "dep") [s.fn].concat(s.alt || []).forEach(function (f) { if (f && f !== K) (cl[f] = cl[f] || {})[K] = 1; }); }); });
    ks.forEach(function (K) { var W = rnW(K), c = fnCat("fn:" + K), br = {}, tb = {}, cs = {}, ex = 0, E = [], fr = {};
      W.steps.forEach(function (s) { rnCx(s).forEach(function (b) { if (b[0] === "if") br[b[1]] = 1; }); if (s.k === "call" && s.fn) cs[s.fn] = 1; if ((s.k === "read" || s.k === "write") && s.t) tb[s.t] = 1; if (/^(check|catch|raise)$/.test(s.k)) ex++; });
      rnRun(K, 0, null, E, [K], { route: false, pre: {} }); E.forEach(function (e) { if (e.t === "enter") fr[e.K] = 1; });
      by[K] = { lines: c.lines != null ? c.lines : W.end - W.at + 1, steps: W.steps.length, calls: Object.keys(cs).length, callers: Object.keys(cl[K] || {}).length, branches: Object.keys(br).length, exits: ex,
        tables: Object.keys(tb).length, depth: E.reduce(function (m, e) { return Math.max(m, e.d || 0); }, 0), reach: Object.keys(fr).length, run: E.filter(function (e) { return e.t !== "enter" && e.t !== "leave"; }).length }; });
    FSK.forEach(function (m) { col[m] = ks.map(function (K) { return by[K][m]; }).sort(function (a, b) { return a - b; }); });
    return (FSM = { ks: ks, by: by, col: col, cl: cl }); }
  /* where a value stands: the share of functions below it, and whether none is above it */
  function fsRank(m, v) { var C = fsAll().col[m], lo = 0; while (lo < C.length && C[lo] < v) lo++; return { pct: C.length ? Math.round(100 * lo / C.length) : 0, top: v > 0 && v >= C[C.length - 1], max: C[C.length - 1] || 0 }; }
  function fsNs(tag, a) { var x = document.createElementNS("http://www.w3.org/2000/svg", tag); Object.keys(a).forEach(function (k) { x.setAttribute(k, a[k]); }); return x; }
  var FSBIN = [0, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144, 233, 377];   /* the spread's bins widen as the values do: most functions are small */
  function fsHist(m, v) { var C = fsAll().col[m], n = FSBIN.filter(function (e) { return e <= (C[C.length - 1] || 0); }).length, hs = [], mx = 1, on = 0, s = fsNs("svg", { viewBox: "0 0 " + n * 8 + " 24", "aria-hidden": "true", "class": "fshist", preserveAspectRatio: "none" });
    for (var i = 0; i < n; i++) { var a = FSBIN[i], z = i + 1 < n ? FSBIN[i + 1] : Infinity, k = C.filter(function (x) { return x >= a && x < z; }).length; hs.push(k); mx = Math.max(mx, k); if (v >= a && v < z) on = i; }
    hs.forEach(function (k, i) { var h = k ? Math.max(1.5, 22 * Math.sqrt(k / mx)) : 0; s.appendChild(fsNs("rect", { x: i * 8 + 1, y: 23 - h, width: 6, height: h, rx: 1, "class": i === on ? "on" : "" })); });
    s.appendChild(fsNs("path", { d: "M0 23.5H" + n * 8, "class": "base" })); return s; }
  function fsRing(p) { var s = fsNs("svg", { viewBox: "0 0 36 36", "aria-hidden": "true", "class": "fsring" }), r = 15.5, L = 2 * Math.PI * r; s.appendChild(fsNs("circle", { cx: 18, cy: 18, r: r, "class": "trk" }));
    s.appendChild(fsNs("circle", { cx: 18, cy: 18, r: r, "class": "val", "stroke-dasharray": (L * p / 100).toFixed(1) + " " + L.toFixed(1), transform: "rotate(-90 18 18)" })); return s; }
  function fsBar(p, cls) { var t = el("span", cls || "fstrk"); t.style.setProperty("--p", Math.max(0, Math.min(100, p)) + "%"); t.appendChild(el("i")); return t; }

  function fsView(b, c, it, S0, L) { b.classList.add("ptrec", "fsv"); var K = rnK(it.id); pfVt(b, "fn", "stats"); b.style.setProperty("--fn-c", fnCol(c));
    if (!rnW(K)) { fnHint(pfSec(b, "metrics", FS.metrics), RW.noWalk); return; }
    fsMetrics(b, K, S0); fsEndings(b, it, K); fsKinds(b, K); }
  /* AGAINST EVERY FUNCTION: each number, and where it stands among every function's — on a bar, as tiles, as rings, on the spread */
  function fsMetrics(b, K, S0) { var A = fsAll(), V = A.by[K], sty = pfSw("fn", "stats", "fsty"), s = pfSec(b, "metrics", FS.metrics, A.ks.length); s.setAttribute("data-fsty", sty);
    pfSwBar(s.querySelector("h5"), "fn", "stats", "fsty", S0, FSI);
    FSK.forEach(function (m) { var v = V[m], R = fsRank(m, v), M = FS.m[m], at = R.top ? FS.top : R.pct ? fill(FS.pct, { pct: R.pct }) : FS.low, viz = sty === "rings" ? fsRing(R.pct) : sty === "hist" ? fsHist(m, v) : sty === "bars" ? fsBar(R.pct) : null;
      var r = pfRow(s, "m-" + m, fsIco(FSIC[m], 14), [viz, el("b", "fsn", String(v)), el("span", "fspct" + (R.top ? " top" : ""), at), el("span", "rnsub fsplain", M.plain)].filter(Boolean), M.name);
      if (r) { r.setAttribute("data-pct", String(R.pct)); r.title = M.plain; } }); }
  /* EACH ENDING, PLAYED: its first way's steps, how deep it goes, the functions it enters, what it writes and what a commit keeps */
  function fsEndings(b, it, K) { var WY = rnWays(K, it, !!it.o.h), mx = 1, R = WY.ord.map(function (gk) { var G = WY.G[gk], T = rnSteps(G.ways[0].E), cu = rnCum(T); mx = Math.max(mx, T.S.length); return { gk: gk, G: G, T: T, z: cu[cu.length - 1] || {} }; }),
      s = pfSec(b, "endings", FS.endings, R.length);
    R.forEach(function (x) { var z = x.G.end, v = [z.st ? cdStatusPill(z.st) : el("i", "cdpill rnret", RW.ev.retNone), fsBar(100 * x.T.S.length / mx, "fstrk fsrun"), el("span", "fsn", fill(FS.row, { n: x.T.S.length, d: x.T.maxd })),
        el("span", "rnsub", x.z.w ? fill(FS.wr, { w: x.z.w, k: x.z.kept }) : FS.noWr)];
      pfRow(s, "e-" + x.gk, xSvg(z.st ? "shield" : "pg:reply", 14, z.st ? xStatusCol(z.st) : "var(--muted)"), v, rnCut(z.w || rnEndName(z), 34)); }); }
  /* ITS STEPS, BY KIND: calls · reads and writes · commits · its blocks · endings · returns */
  function fsKinds(b, K) { var W = rnW(K), o = fxOwn(K), n = W.steps.length, kc = { call: 0, data: 0, save: 0, flow: Object.keys(o.blocks).length, exit: 0, ret: 0 }, mx = 1, s = pfSec(b, "kinds", FS.kinds, n), ic = { call: "function", data: "table", save: "key", flow: "pg:split", exit: "shield", ret: "pg:reply" };
    W.steps.forEach(function (x) { var q = x.k === "call" || x.k === "dep" ? "call" : x.k === "read" || x.k === "write" ? "data" : x.k === "save" ? "save" : /^(check|catch|raise|swallow)$/.test(x.k) ? "exit" : x.k === "ret" || x.k === "answer" ? "ret" : null; if (q) kc[q]++; });
    Object.keys(kc).forEach(function (q) { mx = Math.max(mx, kc[q]); });
    Object.keys(kc).forEach(function (q) { pfRow(s, "k-" + q, ic[q], [fsBar(100 * kc[q] / mx, "fstrk fskd"), el("span", "fsn", q === "flow" ? String(kc[q]) : fill(FS.of, { n: kc[q], of: n }))], FS.kd[q]); }); }
