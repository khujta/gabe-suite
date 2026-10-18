  /* ══ D-137 · A FUNCTION RUN STEP BY STEP, WITH DRILL-DOWN (his: "go wild with options for metrics or simulation stats and explanation about functions … we were far of the
     target (simulations should go step by step and allow drill down)"). The walk is the function's own body read at the map's commit (_ae_run.py, EX.run): each call, check,
     raise, read, write, commit, answer and return in the order Python runs them, each with the blocks it sits in. A run plays one way through it: every check passes (an arm
     that holds an exit of its own is not taken, an arm of work is), a loop runs once, a handler only when an error reaches it. Picking an ending plays the way to it instead:
     the arms that hold its step are taken, and a raise travels up the frames to the first handler whose names match (FastAPI's HTTPException a raise as any other). The
     endpoint's own function starts at the route: what runs before it (the middleware, the body read, its dependencies, the fields checked) can end the request first. A call
     is a frame of its own, to step into, over or out of, as a debugger does. Opens on its ending, every step drawn (the standing rule: an animation opens finished) ══ */
  var RN = EX.run || {}, RW = PF.run, RNMAXD = 9, RNCAP = 90, RNC = {}, RNS = {}, RNT = null;
  PSW.rsty = ["steps", "code", "card", "lanes"]; PSW.drill = ["inline", "zoom", "flat"]; PSW.ahead = ["dim", "show", "hide"]; PSW.open = ["end", "start"]; PSW.from = ["here", "route"]; PSW.rstat = ["line", "tiles", "ledger", "off"];
  PSWV["fn:run"] = ["rsty", "drill", "ahead", "open", "from", "rstat"];
  var RNI = { steps: '<path d="M6 3v18"/><circle cx="6" cy="7" r="2"/><circle cx="6" cy="17" r="2"/><path d="M11 7h10M11 17h7"/>', code: '<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>',
    card: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 9h10M7 13h6"/>', lanes: '<path d="M4 3v18M12 3v18M20 3v18"/><path d="m4 7 8 4"/><path d="m12 13 8 4"/>',
    inline: '<rect x="3" y="3" width="18" height="18" rx="2"/><rect x="8" y="10" width="10" height="7" rx="1"/>', zoom: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>', flat: '<path d="M3 5h18M7 12h14M11 19h10"/>',
    dim: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" stroke-dasharray="2 3"/><circle cx="12" cy="12" r="3"/>', show: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    hide: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><path d="M3 3l18 18"/>', end: '<polygon points="5 4 15 12 5 20 5 4"/><path d="M19 5v14"/>', start: '<polygon points="19 20 9 12 19 4 19 20"/><path d="M5 19V5"/>',
    here: '<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="8"/>', route: '<path d="M4 12h12"/><path d="m12 7 5 5-5 5"/><path d="M20 4v16"/>',
    tiles: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    line: '<path d="M3 12h18"/><circle cx="7" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="17" cy="12" r="1.5"/>', ledger: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M9 10v10"/>',
    off: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><path d="M3 3l18 18"/>', loop: '<path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/>',
    first: '<polygon points="19 20 9 12 19 4 19 20"/><path d="M5 19V5"/>', back: '<path d="m15 18-6-6 6-6"/>', into: '<path d="M5 4v7a4 4 0 0 0 4 4h10"/><path d="m15 11 4 4-4 4"/>',
    over: '<path d="M4 17a8 8 0 0 1 14.9-4"/><path d="M20 7v6h-6"/>', out: '<path d="M12 19V5"/><path d="m5 12 7-7 7 7"/>', play: '<polygon points="6 3 20 12 6 21 6 3"/>',
    pause: '<rect x="14" y="4" width="4" height="16" rx="1"/><rect x="6" y="4" width="4" height="16" rx="1"/>', last: '<polygon points="5 4 15 12 5 20 5 4"/><path d="M19 5v14"/>' };

  /* ── the engine: a walk, the way through it, the frames it enters, the error that travels up ── */
  function rnK(id) { return String(id).replace(/^fn:/, ""); }
  function rnW(K) { return RN["fn:" + K] || null; }
  function rnFnN(K) { return fnCat("fn:" + K).n || String(K).split("::").pop(); }
  function rnCx(s) { return s.ctx || []; }
  function rnArm(s) { return rnCx(s).some(function (b) { return b[0] === "if" || b[0] === "else"; }); }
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
  function rnRoot(it) { var R = BYID[it.ep]; return R && R.file && R.fn ? R.file + "::" + R.fn : null; }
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
  /* every step that can end it, in its body and its calls' bodies: a check, a catch, a raise, a return inside an if, a dependency the map gives an ending */
  function rnTargets(K, it) { var out = [], cut = 0, EN = rnEnds(it.ep);
    (function walk(K0, hops, stk) { var W = rnW(K0); if (!W) return;
      W.steps.forEach(function (s, i) { var h = hops.concat([i]), g = null;
        if (/^(check|raise|catch)$/.test(s.k) || (s.k === "ret" && rnArm(s))) { if (out.length < RNCAP) out.push({ hops: h, K: K0, i: i }); else cut++; }
        else if (s.k === "dep" && !s.fn && (g = EN.filter(function (n) { return n.sg === "GATE" && (" " + (n.where || "") + " ").indexOf(" " + s.n + " ") >= 0; })[0])) out.push({ hops: h, K: K0, i: i, end: g });
        if ((s.k === "call" || s.k === "dep") && s.fn && rnW(s.fn) && stk.indexOf(s.fn) < 0 && stk.length < RNMAXD) walk(s.fn, h, stk.concat([s.fn])); }); })(K, [], [K]);
    return { tg: out, cut: cut }; }
  /* the ways, grouped by the ending each reaches: the endpoint's ending, or (a function on its own) its return */
  function rnWays(K, it, route) { var key = it.ep + "|" + K + "|" + (route ? "r" : "h"); if (RNC[key]) return RNC[key];
    var T = rnTargets(K, it), G = {}, ord = [], sig = {}, miss = 0, EN = rnEnds(it.ep);
    var add = function (E, tg) { var z = E[E.length - 1], gk = z.how === "ret" ? "ret" : z.how === "handled" ? "h:" + z.fn : z.ex || "st:" + z.st, q = gk + "|" + E.map(function (e) { return e.t + (e.K || "") + (e.i != null ? e.i : e.l || ""); }).join("|");   /* two endings on the same steps (the middleware's two limits) stay two */
      if (sig[q]) return; sig[q] = 1; if (!G[gk]) { G[gk] = { k: gk, end: z, ways: [] }; ord.push(gk); } G[gk].ways.push({ tg: tg, E: E }); };
    add(rnSim(K, null, it, route), null);
    if (route) ["edge", "body", "valid"].forEach(function (q) { EN.filter(function (n) { return q === "edge" ? n.sg === "EDGE" : q === "body" ? n.sg === "INPUT" && n.kd === "framework" : n.kd === "validation"; }).forEach(function (n) { add(rnSim(K, { pre: q, end: n }, it, route), { pre: q, end: n }); }); });
    T.tg.forEach(function (tg) { var E = rnSim(K, tg, it, route); if (!E.some(function (e) { return e.K === tg.K && e.i === tg.i && e.t !== "if"; })) { miss++; return; } add(E, tg); });
    ord.forEach(function (gk) { var g = G[gk], real = g.ways.filter(function (w) { return !w.E.some(function (e) { return e.unseen; }); }); if (real.length) g.ways = real; });   /* a raise the map places beats a handler entered blind */
    var rank = function (gk) { var z = G[gk].end, n = EN.filter(function (x) { return x.ex && x.ex === z.ex; })[0]; return gk === ord[0] ? -1 : n ? n.n : 900 + (z.st || 0); };
    ord.sort(function (a, b) { return rank(a) - rank(b); });
    var un = route ? EN.filter(function (n) { return n.ex && !G[n.ex]; }) : [];   /* an ending no step of the code leads to (the server's 500 for an error no handler takes): named, never played */
    return (RNC[key] = { G: G, ord: ord, cut: T.cut, miss: miss, un: un }); }
  /* the steps a person walks (a frame's enter and leave are not steps), each its frame; the frames, each its call and its first and last step */
  function rnSteps(E) { var S = [], fr = [], stk = [];
    E.forEach(function (e) { if (e.t === "enter") { fr.push({ K: e.K, d: e.d, par: stk.length ? stk[stk.length - 1] : -1, call: stk.length ? S.length - 1 : null, at: S.length, to: S.length - 1 }); stk.push(fr.length - 1); return; }
      if (e.t === "leave") { var f = stk.pop(); if (f != null) fr[f].to = S.length - 1; return; }
      e.f = stk.length ? stk[stk.length - 1] : -1; e.x = S.length; S.push(e); });
    var byCall = {}; fr.forEach(function (F, f) { if (F.call != null) byCall[F.call] = f; });
    return { S: S, fr: fr, byCall: byCall, maxd: S.reduce(function (m, e) { return Math.max(m, e.d); }, 0) }; }
  /* the run's numbers at each step: how deep, the functions entered, reads, writes, what a commit kept, what is written and not yet kept */
  function rnCum(T) { var c = { d: 0, md: 0, fns: 0, r: 0, w: 0, kept: 0, open: 0 }, out = [], on = {};
    T.S.forEach(function (e) { var s = rnStep(e); c = Object.assign({}, c); if (e.f >= 0 && !on[e.f]) { on[e.f] = 1; c.fns++; } c.d = e.d; c.md = Math.max(c.md, e.d);
      if (e.t === "read") c.r++; else if (e.t === "write") { c.w++; c.open++; } else if (e.t === "save" && s && s.op === "commit") { c.kept += c.open; c.open = 0; } else if (e.t === "save" && s && s.op === "rollback") c.open = 0;
      out.push(c); });
    return out; }
  function rnLedger(T, at) { var by = {}, ord = [], open = [];
    T.S.slice(0, at + 1).forEach(function (e) { var s = rnStep(e); if (!s) return;
      if ((e.t === "read" || e.t === "write") && s.t) { if (!by[s.t]) { by[s.t] = { t: s.t, r: 0, w: 0, kept: null }; ord.push(s.t); } by[s.t][e.t === "read" ? "r" : "w"]++; if (e.t === "write") { by[s.t].kept = false; open.push(s.t); } }
      if (e.t === "save" && s.op === "commit") { open.forEach(function (t) { by[t].kept = true; }); open = []; } });
    return ord.map(function (t) { return by[t]; }); }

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
  function rnRow(e, ui, cls) { var o = rnSay(e), r = el("div", "rnev" + (cls ? " " + cls : "")), i = el("span", "rnic"), w = el("span", "rnw"); r.setAttribute("data-ix", String(e.x)); r.setAttribute("data-t", e.t); r.setAttribute("data-d", String(e.d));
    if (o.ico) i.appendChild(o.ico); r.appendChild(i); if (o.pre) w.appendChild(el("i", "rnpre", o.pre)); w.appendChild(o.code ? el("code", "rncd", o.txt) : xWrap(el("span"), o.txt)); if (o.sub) w.appendChild(el("span", "rnsub", o.sub)); r.appendChild(w);
    var tl = el("span", "rnend"); o.ch.forEach(function (c) { tl.appendChild(c); }); if (o.l != null) tl.appendChild(el("span", "rnat", String(o.l))); r.appendChild(tl);
    r.setAttribute("aria-label", o.txt); r.addEventListener("click", function (ev) { if (ev.target.closest(".rntw")) return; rnGo(ui, e.x, 1); }); return r; }

  /* ── the view: its title line (the style), the endings to play out, the deck, the run so far, the run ── */
  function rnView(b, c, it, S0, L) { b.classList.add("ptrec", "rnv"); var K = rnK(it.id), W = rnW(K), sw = function (q) { return pfSw("fn", "run", q); };
    var h = pfVt(b, "fn", "run"); pfSwBar(h, "fn", "run", "rsty", S0, RNI);
    if (!W) { fnHint(pfSec(b, "trace", RW.trace), RW.noWalk); return; }
    var R0 = rnRoot(it), route = !!it.o.h || (sw("from") === "route" && !!rnW(R0)), RK = it.o.h || !route ? K : R0, hop = null;
    if (route && RK !== K) { hop = rnHopTo(it, R0, K); if (!hop) { route = !!it.o.h; RK = K; } }
    var WY = rnWays(RK, it, route), sk = it.ep + "|" + it.id + "|" + (route ? "r" : "h"), st = RNS[sk] || (RNS[sk] = { g: WY.ord[0], w: 0, at: null });
    if (!WY.G[st.g]) { st.g = WY.ord[0]; st.w = 0; st.at = null; }
    var g = WY.G[st.g], way = g.ways[st.w] || g.ways[0], T = rnSteps(way.E);
    if (st.at == null || st.at >= T.S.length) st.at = sw("open") === "start" ? 0 : T.S.length - 1;
    var ui = { b: b, it: it, K: K, RK: RK, route: route, T: T, cum: rnCum(T), st: st, S0: S0, sty: sw("rsty"), drill: sw("drill"), ahead: sw("ahead"), rst: sw("rstat"), open: {}, hop: hop };
    rnEndsSec(b, ui, WY); rnDeck(b, ui); rnTrace(b, ui);
    b.addEventListener("keydown", function (ev) { var m = { ArrowRight: "into", ArrowLeft: "back", ArrowDown: "over", ArrowUp: "out", Home: "first", End: "last" }[ev.key]; if (!m || ev.target.closest("select, input")) return; ev.preventDefault(); rnCmd(ui, m); });
    b._post = function () { rnPaint(ui, 0); }; }
  /* the run from the route to this function: in each frame on its chain, the call that leads down */
  function rnHopTo(it, R0, K) { var ch = fnChain(it).map(function (x) { return rnK(x[0]); }).concat([K]), hops = [];
    if (ch[0] !== R0) return null;
    for (var q = 0; q < ch.length - 1; q++) { var W = rnW(ch[q]), ci = -1; if (!W) return null;
      W.steps.some(function (s, i) { if ((s.k === "call" || s.k === "dep") && (s.fn === ch[q + 1] || (s.alt || []).indexOf(ch[q + 1]) >= 0)) { ci = i; return true; } return false; }); if (ci < 0) return null; hops.push(ci); }
    return hops; }
  function rnEndW(it, z) { if (z.how === "ret" || z.how === "handled") return rnEndName(z); var c = EX.cat[it.ep + "|" + z.ex] || {}; return z.w || c.say || c.model || c.at || rnEndName(z); }   /* an ending with no words of its own (the success, the server's 500): what the map says answers or ends it */
  function rnEndName(z) { return z.how === "ret" ? RW.ev.retNone : z.how === "handled" ? fill(RW.end.handled, { fn: rnFnN(z.fn), err: z.err }) : [z.st, z.w].filter(function (x) { return x != null && x !== ""; }).join(" · "); }
  function rnWayName(w) { var tg = w.tg; if (!tg) return RW.def; if (tg.pre) return tg.end.where || PF.none; var s = rnW(tg.K).steps[tg.i], c = rnCx(s), b0 = c.filter(function (b) { return b[0] === "if" || b[0] === "else"; }).pop();
    var why = s.p || (b0 ? (b0[0] === "else" ? "not " : "") + b0[2] : null) || s.err || s.w || s.n || s.k; return rnCut(why, 54) + " · " + rnFnN(tg.K) + " " + s.l; }
  function rnBtn(cls, key, vars, onClick, kids) { var A = XW.act[key], obj = fill(A.obj, vars || {}), x = el("button", cls); x.type = "button"; x.setAttribute("aria-label", A.verb + " " + obj);
    x.setAttribute("data-tip", "exctl"); x.setAttribute("data-verb", A.verb); x.setAttribute("data-obj", obj); (kids || []).forEach(function (k) { if (k) x.appendChild(typeof k === "string" ? el("span", null, k) : k); }); if (onClick) x.addEventListener("click", onClick); return x; }
  function rnRedraw(ui) { rnStop(); var f = ui.b.closest(".expf"); pfRe("fn", ui.S0 && ui.S0.t, f); }
  /* PLAY OUT: each ending the run can reach as its status (its words on hover, and under the row for the one played); the one played's ways, a number each, the way played told */
  function rnEndsSec(b, ui, WY) { var s = pfSec(b, "ends", RW.ends, WY.ord.length), g = el("div", "rnends"), G0 = WY.G[ui.st.g], z0 = G0.end; s.appendChild(g);
    WY.ord.forEach(function (gk) { var G = WY.G[gk], z = G.end, on = gk === ui.st.g, pill = z.st ? cdStatusPill(z.st) : el("i", "cdpill rnret", RW.ev.retNone);
      var x = rnBtn("rnendb" + (on ? " on" : ""), "rnEnd", { v: rnEndName(z) }, function () { ui.st.g = gk; ui.st.w = 0; ui.st.at = null; rnRedraw(ui); }, [pill, G.ways.length > 1 ? el("span", "rnendn", "×" + G.ways.length) : null]);
      x.setAttribute("aria-pressed", on ? "true" : "false"); x.setAttribute("data-g", gk); if (gk === WY.ord[0]) x.setAttribute("data-pick", "true"); g.appendChild(x); });
    WY.un.forEach(function (n) { var x = rnBtn("rnendb rnun", "rnEnd", { v: rnEndName(n) }, null, [cdStatusPill(n.st)]); x.disabled = true; x.setAttribute("data-g", n.ex); g.appendChild(x); });
    var nm = el("div", "rnendnm"); nm.appendChild(z0.st ? cdStatusPill(z0.st) : el("i", "cdpill rnret", RW.ev.retNone)); nm.appendChild(xWrap(el("span"), rnEndW(ui.it, z0))); s.appendChild(nm);
    if (G0.ways.length > 1) { var wl = el("div", "rnways"); wl.appendChild(el("span", "rnwaysk", fill(RW.ways, { n: G0.ways.length })));
      G0.ways.forEach(function (w, i) { var on = i === ui.st.w, x = rnBtn("rnwayb" + (on ? " on" : ""), "rnWay", { v: rnWayName(w) }, function () { ui.st.w = i; ui.st.at = null; rnRedraw(ui); }, [String(i + 1)]);
        x.setAttribute("aria-pressed", on ? "true" : "false"); if (i === 0) x.setAttribute("data-pick", "true"); wl.appendChild(x); });
      s.appendChild(wl); var wn = el("div", "rnwaynm"); wn.appendChild(el("b", null, fill(RW.way, { n: ui.st.w + 1 }))); wn.appendChild(xWrap(el("span"), rnWayName(G0.ways[ui.st.w] || G0.ways[0]))); s.appendChild(wn); }
    if (WY.un.length) fnHint(s, fill(RW.unwalked, { v: WY.un.map(function (n) { return n.st; }).join(" · ") }));
    if (WY.cut) fnHint(s, fill(RW.cut, { n: WY.cut })); }
  /* STEP THROUGH: a debugger's buttons, where the run is, the run's seismograph (a tick a step, lower the deeper), and the switches of how it is drawn */
  function rnDeck(b, ui) { var s = pfSec(b, "deck", RW.deck), r1 = el("div", "rnbtns"), A = function (k, ico) { var x = rnBtn("opt exo exi rnb", k, { fn: rnFnN(ui.K) }, function () { rnCmd(ui, k.replace(/^rn/, "").toLowerCase()); }, [fnIco(ico, 15)]); x.setAttribute("data-cmd", k); r1.appendChild(x); return x; };
    s.classList.add("rndeck"); A("rnFirst", RNI.first); A("rnBack", RNI.back); A("rnInto", RNI.into); A("rnOver", RNI.over); A("rnOut", RNI.out); ui.pb = A("rnPlay", RNI.play); A("rnLast", RNI.last);
    ui.cnt = el("span", "rncnt"); r1.appendChild(ui.cnt); s.appendChild(r1);
    var sc = el("div", "rnsc"); ui.T.S.forEach(function (e) { var t = el("span", "rntk"); t.setAttribute("data-t", e.t); t.style.setProperty("--d", String(Math.min(e.d, 6))); t.addEventListener("click", function () { rnGo(ui, e.x, 1); }); sc.appendChild(t); }); s.appendChild(sc); ui.sc = sc;
    if (ui.rst !== "off") rnNowSec(s, ui);
    var r2 = el("div", "rnsws"); ["drill", "ahead", "open"].concat(ui.it.o.h ? [] : ["from"]).concat(["rstat"]).forEach(function (q) { pfSwBar(r2, "fn", "run", q, ui.S0, RNI); }); s.appendChild(r2); }
  /* THE RUN SO FAR: its numbers at the step it is on — tiles, one line, or the ledger of the tables it touched */
  function rnNowSec(s, ui) { var g = el("div", "rnnow"); g.setAttribute("data-rst", ui.rst); g.setAttribute("role", "status"); g.setAttribute("aria-label", RW.now); s.appendChild(g); ui.now = g; }   /* in the deck: its numbers stay in view while it steps */
  function rnNowPaint(ui) { var g = ui.now; if (!g) return; var c = ui.cum[ui.st.at], T = ui.T, Y = RW.stat, last = ui.st.at === T.S.length - 1, z = T.S[T.S.length - 1]; g.replaceChildren();
    if (ui.rst === "ledger") { var L = rnLedger(T, ui.st.at), Z = RW.ledger, t = el("div", "rnled"); [Z.table, Z.r, Z.w, Z.kept].forEach(function (x) { t.appendChild(el("b", null, x)); });
      L.forEach(function (x) { t.appendChild(xWrap(el("span", "rnlt"), x.t)); t.appendChild(el("span", null, x.r ? String(x.r) : Z.none)); t.appendChild(el("span", null, x.w ? String(x.w) : Z.none)); t.appendChild(el("span", x.kept === true ? "rnyes" : x.kept === false ? "rnno" : null, x.kept === true ? Z.yes : x.kept === false ? Z.no : Z.none)); });
      if (!L.length) t.appendChild(el("span", "exhint rnlnone", PF.none)); g.appendChild(t); return; }
    [["step", (ui.st.at + 1) + " / " + T.S.length], ["deep", c.d + " / " + T.maxd], ["fns", c.fns], ["reads", c.r], ["writes", c.w], ["kept", c.kept], ["open", c.open]].forEach(function (q) { var x = el("span", "rnst"); x.setAttribute("data-st", q[0]);
      x.appendChild(el("b", null, String(q[1]))); x.appendChild(el("span", null, Y[q[0]])); g.appendChild(x); });
    var ze = el("span", "rnst rnste"); ze.setAttribute("data-st", "ending"); ze.appendChild(last && z.st ? cdStatusPill(z.st) : el("b", null, last ? RW.ev.retNone : "…")); ze.appendChild(el("span", null, Y.ending)); g.appendChild(ze); }
  /* THE RUN, in his style */
  function rnTrace(b, ui) { var s = pfSec(b, "trace", RW.trace), box = el("div", "rntr"); s.setAttribute("data-seq", ""); box.setAttribute("data-sty", ui.sty); box.setAttribute("data-drill", ui.drill); box.setAttribute("data-ahead", ui.ahead); s.appendChild(box); ui.tr = box;
    if (ui.sty === "steps" && ui.drill !== "zoom") rnStepsDraw(box, ui); else if (ui.sty === "lanes") rnLanesDraw(box, ui); }
  function rnFrHd(x, F, ui) { var c = fnCat("fn:" + F.K), h = el("div", "rnfh"), W = rnW(F.K); h.appendChild(fnGlyph(c, 14)); h.appendChild(xWrap(el("b"), c.n || rnFnN(F.K))); if (c.role) h.appendChild(pfChip(c.role, fnCol(c)));
    h.appendChild(el("span", "rnat", fill(RW.lv, { n: F.d }) + (W ? " · " + pfPlace(c.at || (String(F.K).split("::")[0] + ":" + W.at)) : ""))); x.appendChild(h); return h; }
  /* STEPS: a frame a box inside the row of the call that opened it (inline), all frames open and indented (flat) */
  function rnStepsDraw(box, ui) { var T = ui.T, bx = {}, rows = [];
    var at = function (f) { if (f < 0) return box; if (bx[f]) return bx[f]; var F = T.fr[f], x = el("div", "rnfr"); x.setAttribute("data-f", String(f)); x.setAttribute("data-d", String(F.d)); x.style.setProperty("--rn-c", fnCol(fnCat("fn:" + F.K)));
      if (F.call == null || ui.drill === "flat") rnFrHd(x, F, ui); at(F.par).appendChild(x); return (bx[f] = x); };
    T.S.forEach(function (e) { var r = rnRow(e, ui), f = T.byCall[e.x]; at(e.f).appendChild(r); rows.push(r);
      if (f != null && ui.drill === "inline") { var F = T.fr[f], n = F.to - F.at + 1, tw = rnBtn("rntw", "rnOpen", { fn: rnFnN(F.K) }, function () { ui.open[f] = !rnIsOpen(ui, f); rnPaint(ui, 0); }, [el("span", "rntwn", fill(RW.into, { n: n }))]); tw.setAttribute("data-f", String(f)); r.querySelector(".rnend").insertBefore(tw, r.querySelector(".rnend").firstChild); } });
    ui.rows = rows; ui.bx = bx; }
  function rnStack(ui, ix) { var T = ui.T, e = T.S[ix], f = e ? e.f : -1, out = []; while (f != null && f >= 0) { out.unshift(f); f = T.fr[f].par; } return out; }
  function rnIsOpen(ui, f) { if (ui.drill === "flat") return true; if (ui.open[f] != null) return ui.open[f]; return rnStack(ui, ui.st.at).indexOf(f) >= 0 || ui.T.fr[f].call == null; }
  /* LANES: a lane a level of calls, a step a row; the step it is on read in full under them */
  function rnLanesDraw(box, ui) { var T = ui.T, n = T.maxd + 1, g = el("div", "rnln"), rows = []; g.style.setProperty("--n", String(n));
    for (var q = 0; q < n; q++) { var hd = el("span", "rnlh", fill(RW.lv, { n: q })); hd.style.gridColumn = String(q + 1); g.appendChild(hd); }
    T.S.forEach(function (e) { var o = rnSay(e), s = rnStep(e), x = el("button", "rnlc"); x.type = "button"; x.setAttribute("data-ix", String(e.x)); x.setAttribute("data-t", e.t); x.style.gridColumn = (Math.max(0, e.d) + 1) + " / -1";   /* from its lane to the edge: its left edge says how deep, its words have room */ x.style.gridRow = String(e.x + 2);
      if (o.ico) x.appendChild(o.ico); x.appendChild(el("span", null, rnCut(o.txt, 64)));
      x.setAttribute("aria-label", o.txt); x.addEventListener("click", function () { rnGo(ui, e.x, 1); }); g.appendChild(x); rows.push(x); });
    box.appendChild(g); ui.rows = rows; ui.cap = el("div", "rncap"); box.appendChild(ui.cap); }
  /* ZOOM: the frame it is on alone, the frames above it a trail; a call steps into its frame */
  function rnZoomPaint(ui) { var T = ui.T, box = ui.tr, e = T.S[ui.st.at], f = e.f, stk = rnStack(ui, ui.st.at), tr = el("nav", "rncrumbs"); box.replaceChildren(tr); ui.rows = [];
    var crumb = function (q, name) { var x = rnBtn("rncrumb" + (q === f ? " on" : ""), "rnCrumb", { fn: name }, function () { var F = T.fr[q]; rnGo(ui, q < 0 ? 0 : F.call != null ? F.call : F.at, 1); }, [name]); tr.appendChild(x); };
    crumb(-1, ui.route ? RW.route : rnFnN(ui.RK)); stk.forEach(function (q) { if (T.fr[q].call != null || !ui.route) crumb(q, rnFnN(T.fr[q].K)); });
    T.S.forEach(function (x) { if (x.f !== f) return; var r = rnRow(x, ui), cf = T.byCall[x.x]; if (cf != null) { var tw = rnBtn("rntw", "rnOpen", { fn: rnFnN(T.fr[cf].K) }, function () { rnGo(ui, T.fr[cf].at, 1); }, [el("span", "rntwn", fill(RW.into, { n: T.fr[cf].to - T.fr[cf].at + 1 }))]); r.querySelector(".rnend").insertBefore(tw, r.querySelector(".rnend").firstChild); }
      box.appendChild(r); ui.rows[x.x] = r; }); }
  /* CODE: the frame's own lines, the ones the run has passed marked, the line it is on lit; the frames above it a trail; the step read in full under it */
  function rnCodePaint(ui) { var T = ui.T, box = ui.tr, e = T.S[ui.st.at], f = e.f >= 0 ? e.f : T.fr.length ? (e.x < T.fr[0].at ? 0 : 0) : -1, F = T.fr[f], W = F ? rnW(F.K) : null, stk = rnStack(ui, ui.st.at), tr = el("nav", "rncrumbs");
    box.replaceChildren(tr); stk.forEach(function (q) { tr.appendChild(rnBtn("rncrumb" + (q === f ? " on" : ""), "rnCrumb", { fn: rnFnN(T.fr[q].K) }, function () { var G = T.fr[q]; rnGo(ui, G.call != null ? G.call : G.at, 1); }, [rnFnN(T.fr[q].K)])); });
    if (!stk.length && F) tr.appendChild(el("span", "rncrumb on", rnFnN(F.K)));
    if (W) { var ran = {}, cur = e.f === f ? rnSay(e).l : null, pre = el("div", "rnsrc"); T.S.forEach(function (x) { if (x.f === f && x.x <= ui.st.at) { var l = rnSay(x).l; if (l != null) ran[l] = 1; } });
      W.src.forEach(function (t, i) { var l = W.at + i, ln = el("div", "rnsl"); ln.setAttribute("data-l", String(l)); if (ran[l]) ln.setAttribute("data-ran", ""); if (l === cur) ln.setAttribute("data-now", ""); ln.appendChild(el("span", "rnsn", String(l))); ln.appendChild(el("code", null, t || " ")); pre.appendChild(ln); });
      box.appendChild(pre); ui.lit = pre.querySelector("[data-now]"); }
    var cap = el("div", "rncap"); cap.appendChild(rnRow(e, ui, "now")); box.appendChild(cap); }
  /* CARD: the step it is on, alone and large: the frame it is in, what it does, the blocks it sits in, its line of code */
  function rnCardPaint(ui) { var T = ui.T, box = ui.tr, e = T.S[ui.st.at], o = rnSay(e), s = rnStep(e), F = e.f >= 0 ? T.fr[e.f] : null, W = F ? rnW(F.K) : null, cd = el("div", "rncard"); box.replaceChildren(cd);
    var hd = el("div", "rnch"); hd.appendChild(el("span", "rncnum", fill(RW.count, { n: e.x + 1, of: T.S.length }))); hd.appendChild(xWrap(el("span", "rncfn"), F ? rnFnN(F.K) : ui.route ? RW.route : rnFnN(ui.RK))); if (F) hd.appendChild(el("span", "rnat", fill(RW.lv, { n: F.d }))); cd.appendChild(hd);
    var ic = el("span", "rncic"); if (o.ico) { o.ico.setAttribute("width", "28"); o.ico.setAttribute("height", "28"); o.ico.style.width = o.ico.style.height = "28px"; ic.appendChild(o.ico); } cd.appendChild(ic);
    cd.appendChild(o.code ? el("code", "rnct rncd", o.txt) : xWrap(el("div", "rnct"), o.txt)); if (o.sub) cd.appendChild(el("div", "rnsub", o.sub));
    if (o.ch.length) { var chs = el("div", "rncchips"); o.ch.forEach(function (x) { chs.appendChild(x); }); cd.appendChild(chs); }
    var cx = s ? rnCx(s) : []; if (cx.length) { var bl = el("div", "rncblk"); bl.appendChild(el("span", "rnpre", RW.inside)); cx.forEach(function (b) { bl.appendChild(el("code", "rncd", b[0] + (b[2] ? " " + rnCut(b[2], 40) : ""))); }); cd.appendChild(bl); }
    if (W && o.l != null && W.src[o.l - W.at] != null) { var ln = el("div", "rnsrc rncsrc"), q = el("div", "rnsl"); q.setAttribute("data-now", ""); q.appendChild(el("span", "rnsn", String(o.l))); q.appendChild(el("code", null, W.src[o.l - W.at].trim())); ln.appendChild(q); cd.appendChild(ln); } }

  /* ── stepping: where the run is, and what each button and key does ── */
  function rnCmd(ui, m) { var T = ui.T, at = ui.st.at, N = T.S.length, e = T.S[at], d = e ? e.d : 0, i;
    if (m === "first") return rnGo(ui, 0, 1); if (m === "last") return rnGo(ui, N - 1, 1); if (m === "back") return rnGo(ui, Math.max(0, at - 1), 1); if (m === "into") return rnGo(ui, Math.min(N - 1, at + 1), 1);
    if (m === "over") { for (i = at + 1; i < N && T.S[i].d > d; i++); return rnGo(ui, Math.min(N - 1, i), 1); }
    if (m === "out") { for (i = at + 1; i < N && T.S[i].d >= d && d > 0; i++); return rnGo(ui, Math.min(N - 1, i), 1); }
    if (m === "play") { if (RNT) return rnStop(ui); if (at >= N - 1) rnGo(ui, 0, 1); RNT = setInterval(function () { if (!ui.b.isConnected || ui.st.at >= ui.T.S.length - 1) return rnStop(ui); rnGo(ui, ui.st.at + 1, 1); }, 650); rnPlayIco(ui, true); } }
  function rnStop(ui) { if (RNT) clearInterval(RNT); RNT = null; if (ui) rnPlayIco(ui, false); }
  function rnPlayIco(ui, on) { var b = ui.pb; if (!b || !b.isConnected) return; var A = XW.act[on ? "rnPause" : "rnPlay"]; b.replaceChildren(fnIco(on ? RNI.pause : RNI.play, 15)); b.setAttribute("aria-label", A.verb + " " + A.obj); b.setAttribute("data-verb", A.verb); b.setAttribute("data-obj", A.obj); b.setAttribute("aria-pressed", on ? "true" : "false"); }
  function rnGo(ui, ix, rev) { ui.st.at = Math.max(0, Math.min(ui.T.S.length - 1, ix)); ui.open = {}; rnPaint(ui, rev); }
  function rnPaint(ui, rev) { var T = ui.T, at = ui.st.at, N = T.S.length, now = null;
    if (ui.cnt) ui.cnt.textContent = fill(RW.count, { n: at + 1, of: N });
    [].forEach.call(ui.b.querySelectorAll(".rnb"), function (x) { var k = x.getAttribute("data-cmd"); x.disabled = (at === 0 && /First|Back/.test(k)) || (at === N - 1 && /Into|Over|Out|Last/.test(k)) || (k === "rnOut" && (!T.S[at] || T.S[at].d === 0)); });
    if (ui.sc) [].forEach.call(ui.sc.children, function (t, i) { t.setAttribute("data-s", i < at ? "past" : i === at ? "now" : "ahead"); });
    if (ui.sty === "code") rnCodePaint(ui); else if (ui.sty === "card") rnCardPaint(ui); else if (ui.sty === "steps" && ui.drill === "zoom") rnZoomPaint(ui);
    if (ui.sty === "steps" || ui.sty === "lanes") { (ui.rows || []).forEach(function (r, i) { if (!r) return; r.setAttribute("data-s", i < at ? "past" : i === at ? "now" : "ahead"); }); now = (ui.rows || [])[at];
      if (ui.bx) Object.keys(ui.bx).forEach(function (f) { var o = rnIsOpen(ui, +f); ui.bx[f].hidden = !o; var tw = ui.b.querySelector('.rntw[data-f="' + f + '"]'); if (tw) { tw.setAttribute("aria-expanded", o ? "true" : "false"); var A = XW.act[o ? "rnShut" : "rnOpen"], ob = fill(A.obj, { fn: rnFnN(T.fr[f].K) }); tw.setAttribute("data-verb", A.verb); tw.setAttribute("data-obj", ob); tw.setAttribute("aria-label", A.verb + " " + ob); } });
      if (ui.cap) { ui.cap.replaceChildren(rnRow(T.S[at], ui, "now")); } }
    else now = ui.lit || ui.tr.querySelector(".rncard");
    rnNowPaint(ui); if (rev && now) rnReveal(now); }
  /* the step it moved to brought into the portrait's view, under the deck that stays at the top */
  function rnReveal(n) { var sc = n.closest(".ptbody"); if (!sc) return; var dk = sc.querySelector(".rndeck"), top = dk ? dk.getBoundingClientRect().bottom : sc.getBoundingClientRect().top, r = n.getBoundingClientRect(), q = sc.getBoundingClientRect();
    if (r.top < top + 4) sc.scrollTop -= top + 4 - r.top; else if (r.bottom > q.bottom - 8) sc.scrollTop += r.bottom - q.bottom + 8; }
