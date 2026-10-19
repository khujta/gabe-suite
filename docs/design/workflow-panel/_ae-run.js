  /* ══ D-137 · D-139 · A FUNCTION'S RUN, THE ENGINE THE RUN, TOLD PLAYS ON. The walk is the function's own body read at the map's commit (_ae_run.py, EX.run): each call,
     check, raise, read, write, commit, answer and return in the order Python runs them, each with the blocks it sits in. A run plays one way through it: every check passes (an
     arm that holds an exit of its own is not taken, an arm of work is), a loop runs once, a handler only when an error reaches it. The endpoint's own function starts at the
     route: what runs before it (the middleware, the body read, its dependencies, the fields checked) can end the request first. A call is a frame of its own, one level down.
     D-139 (his: Overview · Call chain · Data · Decides · Record · Tests): the Run tab and its step-through are gone; its way, said a line a step, closes the Call chain ══ */
  var RN = EX.run || {}, RW = PF.run, RNMAXD = 9, RNCAP = 90;
  var RNI = { loop: '<path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/>' };

  /* ── the engine: a walk, the way through it, the frames it enters, the error that travels up ── */
  function rnK(id) { return String(id).replace(/^fn:/, ""); }
  function rnW(K) { return RN["fn:" + K] || null; }
  function rnFnN(K) { return fnCat("fn:" + K).n || String(K).split("::").pop(); }
  function rnCx(s) { return s.ctx || []; }
  function rnStep(e) { var W = e && e.K && e.i != null ? rnW(e.K) : null; return W ? W.steps[e.i] : null; }
  /* an if whose own arm holds an exit (a check, a raise, a return) is a guard: the run passes it */
  function rnGuard(W, L) { var g = W._g || (W._g = {}); if (L in g) return g[L];
    return (g[L] = W.steps.some(function (s) { var c = rnCx(s), b = c[c.length - 1]; return b && b[0] === "if" && b[1] === L && /^(check|raise|ret|catch)$/.test(s.k); })); }
  function rnMatch(names, err) { return String(names).split(" | ").some(function (n) { return n === "*" || n === err || n === "Exception" || n === "BaseException"; }); }
  /* the handler of the innermost live try around a step whose names take the error */
  function rnHand(W, s, err, dead) { var c = rnCx(s); for (var j = c.length - 1; j >= 0; j--) { var b = c[j], hs = b[0] === "try" && !dead[b[1]] ? (W.tries || {})[b[1]] || [] : [];
      for (var q = 0; q < hs.length; q++) if (rnMatch(hs[q][1], err)) return [b[1], hs[q][0], hs[q][1]]; } return null; }
  /* the way to a step: in each frame down to it, the arms that hold the next hop are taken (an else's if is not; an except is entered) */
  function rnPlan(K, hops, j, end) { var W = rnW(K), s = W && W.steps[hops[j]], F = {}, X = {}; if (!s) return null;
    rnCx(s).forEach(function (b) { if (b[0] === "if") F[b[1]] = true; else if (b[0] === "else") F[b[1]] = false; else if (b[0] === "except") X[b[3]] = b[1]; });
    var leaf = j === hops.length - 1; return { F: F, X: X, hop: hops[j], leaf: leaf, end: leaf ? end : null, next: !leaf && s.fn ? rnPlan(s.fn, hops, j + 1, end) : null }; }
  function rnLeave(E, d, K, r) { E.push({ t: "leave", d: d, K: K }); return r; }
  /* the route's own steps: what runs before the function and can end the request first */
  function rnPre(E, G, q) { var en = G.pre[q] || []; if (!en.length) return null;
    E.push({ t: q, d: 0, w: en.map(function (n) { return n.where; }).filter(function (w, i, a) { return w && a.indexOf(w) === i; }).join(" · "), sch: G.sch });
    if (G.stop && G.stop.pre === q) { E.push({ t: "refuse", d: 0, st: G.stop.end.st, w: G.stop.end.where || PF.none, ww: G.stop.end.w }); return { r: "stop", end: G.stop.end }; } return null; }
  /* one frame: its steps into E in the order Python runs them; what it ends with — a return, an error that leaves it, or the request stopped */
  function rnRun(K, d, P, E, stk, G) { var W = rnW(K), S = W.steps, F = P ? P.F : null, X = P ? P.X : {}, dead = {}, inX = {}, seen = {}, z;
    E.push({ t: "enter", d: d, K: K });
    if (G.route && d === 0 && !S.some(function (s) { return s.k === "dep"; }) && (z = rnPre(E, G, "valid"))) return rnLeave(E, d, K, z);
    for (var i = 0; i < S.length; i++) { var s = S[i], c = rnCx(s), ok = true, at = !!P && P.hop === i, e = null;
      for (var j = 0; j < c.length && ok; j++) { var b = c[j], L = b[1];
        if (b[0] === "if" || b[0] === "else") { var y = F && Object.prototype.hasOwnProperty.call(F, L) ? F[L] : !rnGuard(W, L); if (!seen["i" + L]) { seen["i" + L] = 1; E.push({ t: "if", d: d, K: K, l: L, w: b[2], y: y }); } ok = b[0] === "if" ? y : !y; }
        else if (b[0] === "loop") { if (!seen["l" + L]) { seen["l" + L] = 1; E.push({ t: "loop", d: d, K: K, l: L, w: b[2] }); } }
        else if (b[0] === "try") { if (dead[L]) ok = false; else if (!seen["t" + L]) { seen["t" + L] = 1; E.push({ t: "try", d: d, K: K, l: L }); } }
        else if (b[0] === "except") { var T = b[3]; if (inX[T] === L) continue;
          if (X[T] === L && !dead[T]) { E.push({ t: "raise", d: d, K: K, l: L, err: b[2], unseen: 1 }); E.push({ t: "caught", d: d, K: K, l: L, err: b[2] }); dead[T] = 1; inX[T] = L; } else ok = false; } }
      if (!ok) continue;
      if (s.k === "dep" || s.k === "call") { var ev = { t: s.k, d: d, K: K, i: i }; E.push(ev);
        if (at && P.leaf && P.end) { E.push({ t: "refuse", d: d, K: K, i: i, st: P.end.st, w: P.end.where || s.n, ww: P.end.w }); return rnLeave(E, d, K, { r: "stop", end: P.end }); }   /* a dependency the map has no body of (HTTPBearer): the ending the map gives it */
        if (s.fn && rnW(s.fn) && stk.indexOf(s.fn) < 0 && d < RNMAXD) { var sub = rnRun(s.fn, d + 1, at ? P.next : null, E, stk.concat([s.fn]), G); if (sub.r === "stop") return rnLeave(E, d, K, sub); if (sub.r === "raise") e = sub.e; }
        else if (s.fn && stk.indexOf(s.fn) >= 0) ev.again = 1;
        if (!e && G.route && d === 0 && s.k === "dep" && (!S[i + 1] || S[i + 1].k !== "dep") && (z = rnPre(E, G, "valid"))) return rnLeave(E, d, K, z); }   /* FastAPI checks the fields once its dependencies ran */
      else if (s.k === "check" || s.k === "catch") { E.push({ t: s.k, d: d, K: K, i: i }); e = { err: "HTTPException", st: s.st, ex: s.exit || [], w: s.w }; }
      else if (s.k === "raise") { E.push({ t: "raise", d: d, K: K, i: i, err: s.err }); e = { err: s.err, to: s.to || [] }; }
      else if (s.k === "ret") { E.push({ t: "ret", d: d, K: K, i: i }); return rnLeave(E, d, K, { r: "ret" }); }
      else E.push({ t: s.k, d: d, K: K, i: i });
      if (e) { var h = rnHand(W, s, e.err, dead); if (h) { E.push({ t: "caught", d: d, K: K, l: h[1], err: e.err }); dead[h[0]] = 1; inX[h[0]] = h[1]; continue; }
        E.push({ t: "up", d: d, K: K, err: e.err }); return rnLeave(E, d, K, { r: "raise", e: e }); } }
    return rnLeave(E, d, K, { r: "ret" }); }
  /* an error that leaves a function run on its own goes up its callers on this endpoint: the first handler whose names take it decides */
  function rnUp(it, K, e, E) { var ch = fnChain(it).map(function (x) { return rnK(x[0]); }), kid = K;
    for (var q = ch.length - 1; q >= 0; q--) { var C = ch[q], W = rnW(C); if (!W) return null;
      var ci = -1; W.steps.some(function (s, i) { if ((s.k === "call" || s.k === "dep") && (s.fn === kid || (s.alt || []).indexOf(kid) >= 0)) { ci = i; return true; } return false; }); if (ci < 0) return null;
      var h = rnHand(W, W.steps[ci], e.err, {}); if (!h) { E.push({ t: "up", d: 0, K: C, err: e.err, above: 1 }); kid = C; continue; }
      E.push({ t: "caught", d: 0, K: C, l: h[1], err: e.err, above: 1 });
      var xi = -1; W.steps.some(function (s, i) { if (/^(catch|check|raise|ret)$/.test(s.k) && rnCx(s).some(function (b) { return b[0] === "except" && b[1] === h[1]; })) { xi = i; return true; } return false; });
      var x = W.steps[xi]; if (!x || x.k === "ret") return { how: "handled", fn: C, err: e.err };
      if (x.k !== "raise") { E.push({ t: "catch", d: 0, K: C, i: xi, above: 1 }); return { st: x.st, ex: x.exit || [], w: x.w }; }
      E.push({ t: "raise", d: 0, K: C, i: xi, err: x.err || e.err, above: 1 }); e = { err: x.err || e.err, to: x.to || e.to }; kid = C; }
    return { e: e }; }
  /* the endpoint's endings, as its row lists them: the walk's exits name them */
  function rnEnds(ep) { var R = BYID[ep], X = R && R.d && R.d.exits, ids = (R && R.xd && R.xd.exits) || []; if (!X) return [];
    return (X.items || []).map(function (x, i) { return { kd: x[0], sg: x[1], st: x[2], w: x[3], where: x[5], ex: ids[i] ? ids[i][2] : null, n: i }; }); }
  function rnEnd(res, K, it, route, E) { var EN = rnEnds(it.ep), by = function (f) { return EN.filter(f)[0] || null; }, ev = { t: "end", d: 0, how: null }, x = null, e = res.e;
    if (res.r === "stop") { x = res.end; ev.how = "refuse"; }
    else if (res.r === "ret") { if (!route) return Object.assign(ev, { how: "ret", fn: K }); x = by(function (n) { return n.kd === "success"; }); ev.how = "answer"; }
    else { if (!route) { var u = rnUp(it, K, e, E); if (u && u.how) return Object.assign(ev, u); if (u && u.e) e = u.e; else if (u) e = { err: "HTTPException", st: u.st, ex: u.ex, w: u.w }; }
      if (e.err === "HTTPException") { x = by(function (n) { return (e.ex || []).indexOf(n.ex) >= 0; }) || by(function (n) { return n.st === e.st && n.sg === "HANDLER"; }) || { st: e.st, w: e.w }; ev.how = "refuse"; }
      else { var to = (e.to || []).filter(function (t) { return t[0] === "endpoint:" + it.ep; })[0]; ev.err = e.err;
        if (to) { x = by(function (n) { return n.st === to[1]; }) || { st: to[1] }; ev.how = "app"; } else { x = by(function (n) { return n.kd === "uncaught"; }) || { st: 500 }; ev.how = "uncaught"; } } }
    return Object.assign(ev, { st: x ? x.st : null, ex: x ? x.ex : null, w: x ? x.w : null }); }
  /* a run of K: the route's own steps first when it is the endpoint's own function, then its frame, then where the request ends */
  function rnSim(K, tg, it, route) { var E = [], EN = rnEnds(it.ep), W0 = rnW(K) || {}, G = { route: route, stop: tg && tg.pre ? tg : null, sch: (W0.args || []).map(function (a) { return a[1]; }).filter(Boolean).join(" · "),
      pre: route ? { edge: EN.filter(function (n) { return n.sg === "EDGE"; }), body: EN.filter(function (n) { return n.sg === "INPUT" && n.kd === "framework"; }), valid: EN.filter(function (n) { return n.kd === "validation"; }) } : {} }, res = null;
    if (route) res = rnPre(E, G, "edge") || rnPre(E, G, "body");
    if (!res) res = rnRun(K, 0, tg && tg.hops ? rnPlan(K, tg.hops, 0, tg.end) : null, E, [K], G);
    E.push(rnEnd(res, K, it, route, E)); return E; }
  /* the steps a person walks (a frame's enter and leave are not steps), each its frame; the frames, each its call and its first and last step */
  function rnSteps(E) { var S = [], fr = [], stk = [];
    E.forEach(function (e) { if (e.t === "enter") { fr.push({ K: e.K, d: e.d, par: stk.length ? stk[stk.length - 1] : -1, call: stk.length ? S.length - 1 : null, at: S.length, to: S.length - 1 }); stk.push(fr.length - 1); return; }
      if (e.t === "leave") { var f = stk.pop(); if (f != null) fr[f].to = S.length - 1; return; }
      e.f = stk.length ? stk[stk.length - 1] : -1; e.x = S.length; S.push(e); });
    var byCall = {}; fr.forEach(function (F, f) { if (F.call != null) byCall[F.call] = f; });
    return { S: S, fr: fr, byCall: byCall, maxd: S.reduce(function (m, e) { return Math.max(m, e.d); }, 0) }; }

  /* ── what a step says: its icon, its sentence, its chips, the line it is on ── */
  function rnCut(s, n) { s = String(s == null ? "" : s); return s.length > n ? s.slice(0, n - 1) + "…" : s; }
  function rnSay(e) { var V = RW.ev, s = rnStep(e), o = { ico: null, txt: "", ch: [], sub: null, l: s ? s.l : e.l }, M = "var(--muted)";
    switch (e.t) {
      case "dep": o.ico = fnIco(FNREL.depends, 14); o.txt = fill(s.fn ? V.dep : V.depNo, { fn: s.n }); o.fk = s.fn; break;
      case "call": var cc = fnCat("fn:" + s.fn); o.ico = fnGlyph(cc); o.txt = fill(s.aw ? V.await : V.call, { fn: cc.n || s.n }); if (cc.role) o.ch.push(pfChip(cc.role, fnCol(cc))); o.fk = s.fn;
        if ((s.alt || []).length) o.sub = fill(V.alt, { fn: s.alt.map(rnFnN).join(" · ") }); if (e.again) o.sub = V.again; break;
      case "if": o.ico = xSvg("pg:split", 14, e.y ? "var(--accent)" : M); o.txt = fill(e.y ? V.ifY : V.ifN, { w: rnCut(e.w, 70) }); o.code = 1; break;
      case "loop": o.ico = fnIco(RNI.loop, 14); o.txt = fill(V.loop, { w: rnCut(e.w, 60) }); o.code = 1; break;
      case "try": o.ico = xSvg("pg:shield", 14, M); o.txt = fill(V["try"], { names: (((rnW(e.K) || {}).tries || {})[e.l] || []).map(function (h) { return h[1]; }).join(" · ") || PF.none }); break;
      case "read": o.ico = fnTblIco(s.t); o.txt = fill(V.read, { t: s.t || PF.none }); o.ch.push(pfChip("R", EX.col.rw.r)); break;
      case "write": o.ico = fnTblIco(s.t); o.txt = fill(V[s.op] || V.write, { t: s.t || PF.none }); o.ch.push(pfChip("W", EX.col.rw.w)); break;
      case "save": o.ico = xSvg("key", 14, s.op === "commit" ? EX.col.opc.write : M); o.txt = V[s.op] || V.flush; break;
      case "answer": o.ico = xSvg("schema", 14, EX.col.kind.schema); o.txt = fill(V.answer, { cls: s.cls || PF.none }); break;
      case "ret": o.ico = xSvg("pg:reply", 14, M); o.txt = s.v ? fill(V.ret, { v: rnCut(s.v, 48) }) : V.retNone; break;
      case "check": o.ico = xSvg("shield", 14, EX.col.opc.gate); o.txt = fill(s.w ? V.check : V.checkNo, { st: s.st, w: rnCut(s.w, 60) }); o.ch.push(cdStatusPill(s.st)); if (s.p) o.sub = fill(PF.fn.asIf, { v: rnCut(s.p, 70) }); break;
      case "catch": o.ico = xSvg("shield", 14, xStatusCol(s.st)); o.txt = fill(s.w ? V.catch : V.catchNo, { st: s.st, w: rnCut(s.w, 60) }); o.ch.push(cdStatusPill(s.st)); break;
      case "raise": o.ico = xSvg("alert", 14, "var(--alert)"); o.txt = fill(e.unseen ? V.unseen : V.raise, { err: e.err || (s && s.err) || PF.none }); if (s && s.msg) o.sub = "“" + rnCut(s.msg, 60) + "”"; if (s && s.p) o.sub = fill(PF.fn.asIf, { v: rnCut(s.p, 70) }); break;
      case "up": o.ico = xSvg("up", 14, "var(--alert)"); o.txt = fill(V.up, { err: e.err, fn: rnFnN(e.K) }); break;
      case "caught": o.ico = xSvg("pg:hand", 14, "var(--accent)"); o.txt = fill(V.caught, { err: e.err }); break;
      case "swallow": o.ico = xSvg("pg:hand", 14, M); o.txt = fill(V.swallow, { err: [].concat(s.err || []).join(" · ") || PF.none }); break;
      case "edge": o.ico = xSvg("pg:gauge", 14, M); o.txt = fill(V.edge, { w: e.w || PF.none }); break;
      case "body": o.ico = xSvg("doc", 14, M); o.txt = V.body; break;
      case "valid": o.ico = xSvg("pg:shield-check", 14, M); o.txt = V.valid; if (e.sch) o.sub = e.sch; break;
      case "refuse": o.ico = xSvg("shield", 14, xStatusCol(e.st)); o.txt = fill(V.refuse, { w: e.w, st: e.st }); o.ch.push(cdStatusPill(e.st)); if (e.ww) o.sub = e.ww; break;
      case "end": var EW = RW.end; o.ico = xSvg(e.how === "ret" || e.how === "handled" ? "pg:reply" : "pg:list-end", 14, e.st ? xStatusCol(e.st) : M);
        o.txt = fill(EW[e.how] || EW.answer, { st: e.st, err: e.err, fn: e.fn ? rnFnN(e.fn) : PF.none }); if (e.st) o.ch.push(cdStatusPill(e.st)); if (e.w) o.sub = rnCut(e.w, 70); break;
      default: o.txt = e.t; }
    if (e.above) o.pre = fill(RW["in"], { fn: rnFnN(e.K) });
    return o; }
