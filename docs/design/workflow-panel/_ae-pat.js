  /* ══ D-104 · THE PATTERNS (his: "I had an interview, and I was weak in some fields related to architectures, like MVC, observer, factory, singleton, that kind of
     thing … I was wondering if we can include some of this in the elements somehow"). A function and an in-flight value carry the patterns they take part in, each
     with its ROLE there — the generator names them from the feed's own facts (_ae_pat.py: the event bus, a cached function, a FastAPI dependency, a binding's
     factory and versions); the one the page adds is MVC's controller, which is the endpoint's handler (o.h), with the tables as its model and the answer's shape
     as its view. Three surfaces, one list (xPatOf): the part on the block — one chip per pattern, its glyph and "pattern · role" · each chip's own card (what the
     pattern is, what this element does in it, the others in it, the place) · the portrait's section "patterns it takes part in". Inlined after _ae-parts.js, so
     every helper below is the bench's, the card's and the portrait's; the constants sit inside functions because the bench may draw before this text has run. ══ */
  function xPatIcoPath(pk) { return { mvc: '<rect x="3" y="3.5" width="7" height="7" rx="1.5"/><rect x="14" y="3.5" width="7" height="7" rx="1.5"/><rect x="8.5" y="14" width="7" height="7" rx="1.5"/><path d="M10 7h4M8 10.5l2.5 3.5M16 10.5l-2.5 3.5"/>',
    observer: '<circle cx="12" cy="12" r="2"/><path d="M8.5 8.5a5 5 0 0 0 0 7M15.5 8.5a5 5 0 0 1 0 7M5.6 5.6a9 9 0 0 0 0 12.8M18.4 5.6a9 9 0 0 1 0 12.8"/>',
    singleton: '<circle cx="12" cy="12" r="8.5"/><path d="M12 8v8M10 9.5l2-1.5"/>',
    di: '<rect x="12" y="5" width="9" height="14" rx="2"/><path d="M2.5 12h12M11 8.5l3.5 3.5-3.5 3.5"/>',
    factory: '<path d="M3 20.5V10l5 3v-3l5 3v-3l5 3V4h3v16.5z"/><path d="M7 17h2M12 17h2"/>',
    strategy: '<path d="M3.5 12h6M9.5 12l7-6M9.5 12l7 6"/><circle cx="18.5" cy="5.5" r="2"/><circle cx="18.5" cy="18.5" r="2"/>' }[pk]; }
  function xPatCol(pk) { return { mvc: "#8b7cf6", observer: "#e8590c", singleton: "#0ea5a4", di: "#3b82f6", factory: "#c99a06", strategy: "#db2777" }[pk] || "var(--muted)"; }
  function xPatIco(pk, z, col) { var s = xIco(xPatIcoPath(pk) || "", z); ["fill", "none", "stroke", "currentColor", "stroke-width", "2", "stroke-linecap", "round", "stroke-linejoin", "round"].forEach(function (v, i, a) { if (i % 2 === 0) s.setAttribute(v, a[i + 1]); });
    s.style.color = col || xPatCol(pk); s.style.display = "block"; s.style.flex = "none"; s.setAttribute("data-pat", pk); return s; }
  /* the patterns of one element on this endpoint: the feed's, and the controller where it is the handler */
  function xPatOf(k, c, it) { var out = c && c.pat ? c.pat.slice() : [];
    if (k === "fn" && it && it.o && it.o.h) { var r = BYID[it.ep] || { ex: {} }, nm = function (e) { return (EX.cat[e[0]] || {}).n; };
      out.unshift(["mvc", "controller", { model: (r.ex.table || []).map(nm).filter(Boolean), view: (r.ex.schema || []).filter(function (e) { return e[1] === "out"; }).map(nm).filter(Boolean) }]); }
    return out; }
  function xPatName(q) { var P = XW.pat.p[q[0]]; return P.name + " · " + P.roles[q[1]].name; }
  /* the part: one chip per pattern — the glyph in the pattern's colour, then "pattern · role"; each chip is an item of the part, so each hovers its own card */
  function xPatPart(k, c, it, L, z) { var ps = xPatOf(k, c, it); if (!ps.length) return null; var md = (L.mode || {}).pat || "both", w = el("span", "bkm expat"); w.style.fontSize = z + "px";
    ps.forEach(function (q) { var col = xPatCol(q[0]), t = el("span", "expt"); t.setAttribute("data-it", ""); t.setAttribute("data-pat", q[0]); t.setAttribute("data-prole", q[1]); t.style.setProperty("--ptc", col);
      if (md !== "word") t.appendChild(xPatIco(q[0], z, col)); if (md !== "icon") t.appendChild(xWrap(el("span"), xPatName(q))); else t.setAttribute("aria-label", xPatName(q)); w.appendChild(t); });
    return w; }
  /* listeners that share a name (each service's on_<event>) are told apart by their file — and from the element itself (also) */
  function xPatWho(to, also) { var nm = (to || []).map(function (t) { return t[0]; }); return nm.map(function (n, i) { return (nm.indexOf(n) !== nm.lastIndexOf(n) || n === also) && to[i][1] ? n + " (" + to[i][1] + ")" : n; }); }
  /* one line that says what an element's role touches — the portrait's value, and the part's copy */
  function xPatSay(q) { var C = XW.pat.card, d = q[2] || {}, j = function (a) { return (a || []).join(" · "); };
    var who = xPatWho;
    if (q[0] === "mvc") return C.model + ": " + (j(d.model) || C.noModel) + " · " + C.view + ": " + (j(d.view) || C.noView);
    if (q[0] === "observer") return fill(C.ev, { v: d.ev }) + (q[1] === "reacts" ? " · " + fill(C.by, { v: d.by }) : " → " + j(who(d.to)));
    if (q[0] === "singleton") return (C.how[d.how] || d.how) + (d.by ? " · " + fill(C.setBy, { v: d.by }) : "");
    if (q[0] === "di") return d.by ? fill(C.setBy, { v: d.by }) : d.n != null ? fill(d.n === 1 ? C.nOne : C.nMany, { n: d.n }) : "";
    if (q[0] === "factory") return fill(C.port, { v: d.port }) + " → " + j((d.impl || []).map(function (x) { return x[0]; }));
    if (q[1] === "uses") return fill(C.port, { v: d.port }) + " · " + j(d.impl);
    return fill(C.port, { v: d.port }) + (d.when ? " · " + fill(C.when, { v: d.when }) : "");
  }

  /* ══ the card of one chip: what the pattern is, this element's role in it, the others in it, the place ══ */
  function cdPatCard(S0) { var k = S0.bk, q = xPatOf(k, S0.c, S0.it)[S0.ri]; if (!q) return crItem(S0, cdSvg("layers", null, 16), W.unknown, null);
    var PW0 = XW.pat, P = PW0.p[q[0]], R = P.roles[q[1]], d = q[2] || {}, C = PW0.card, col = xPatCol(q[0]), F = crItem(S0, xPatIco(q[0], 16, col), P.name, col), j = function (a) { return (a || []).join(" · "); };
    F.chips = [cdPill(R.name, col, cdLook(k))];
    F.facts.push(cdFact("pmeans", P.plain, cdIco("info"), [crV(P.plain)], null));
    F.facts.push(cdFact("prole", R.plain, cdIco("role", col), [crV(R.plain)], null));
    var fns = function (key, label, list, file) { if (!list || !list.length) return; var kids = [crD(label)];
      list.forEach(function (t) { kids.push(cdChFn(file ? t[0] : t)); if (file && t[1]) kids.push(crD(t[1])); });
      F.facts.push(cdFact(key, label + " " + list.map(function (t) { return file ? t[0] : t; }).join(" · "), cdIco("function", EX.col.kind["function"]), kids, null)); F.joins.push({ end: "function", want: list.map(function (t) { return file ? t[0] : t; }) }); };
    var line = function (key, ico, s, c0) { if (s) F.facts.push(cdFact(key, s, cdIco(ico, c0), [crV(s)], null)); };
    /* the function that picks the class is the FACTORY — the page draws no block for it (it sits under a dependency), so its sighting is this line: its glyph, its name, its role */
    var pick = function (names) { if (!names || !names.length) return; var fc = xPatCol("factory"), FP = PW0.p.factory, li = el("span", "cdwi"); li.appendChild(xPatIco("factory", 13, fc));
      F.facts.push(cdFact("ppick", fill(C.picker, { v: j(names) }), li, [crD(C.pickedBy)].concat(names.map(cdChFn), [cdPill(FP.name + " · " + FP.roles.picks.name, fc, cdLook(k))]), null)); F.joins.push({ end: "function", want: names }); };
    var cls = function (key, label, names) { if (!names || !names.length) return; var kids = [crD(label)]; names.forEach(function (n) { kids.push(cdChName(n, "doc", col)); }); F.facts.push(cdFact(key, label + " " + j(names), cdIco("layers", col), kids, null)); };
    if (q[0] === "mvc") {
      var tb = d.model || [], vw = d.view || [];
      F.facts.push(cdFact("pmodel", C.model + " " + (j(tb) || C.noModel), cdIco("model", EX.col.kind.model), [crD(C.model)].concat(tb.length ? crChips(tb, function (n) { return cdChTbl(n, null); }, 6).kids : [crV(C.noModel)]), null));
      F.facts.push(cdFact("pview", C.view + " " + (j(vw) || C.noView), cdIco("schema", EX.col.kind.schema), [crD(C.view)].concat(vw.length ? vw.map(function (n) { return cdChName(n, "schema", EX.col.kind.schema); }) : [crV(C.noView)]), null));
      if (S0.c && S0.c.at) crAt(F, S0.c.at);
    } else if (q[0] === "observer") {
      line("pev", "bubble", fill(C.ev, { v: d.ev }));
      if (q[1] !== "announces") line("pby", "up", fill(C.by, { v: d.by }));
      if (q[1] === "reacts") { line("pturn", "journey", fill(C.turn, { i: d.i, n: d.n })); fns("pmates", C.mates, d.mates, true); }
      else fns("pto", C.to, d.to, true);
      if (q[1] === "delivers" && d.how === "sequential") line("pseq", "journey", C.seq);
      if (d.drop) line("pdrop", "alert", C.drop, "var(--alert)");
      if (d.at) crAt(F, d.at);
    } else if (q[0] === "singleton") {
      line("phow", "key", C.how[d.how] || d.how); if (d.by) line("pset", "link", fill(C.setBy, { v: d.by }));
      if (d.n != null) line("pn", "target", fill(d.n === 1 ? C.nOne : C.nMany, { n: d.n }));
      if (S0.c && (S0.c.at || S0.c.set)) crAt(F, S0.c.at || S0.c.set);
    } else if (q[0] === "di") {
      if (d.by) line("pset", "link", fill(C.setBy, { v: d.by })); if (d.sec) line("psec", "shield", C.sec);
      if (d.n != null) line("pn", "target", fill(d.n === 1 ? C.nOne : C.nMany, { n: d.n }));
      if (S0.c && (S0.c.at || S0.c.set)) crAt(F, S0.c.at || S0.c.set);
    } else {
      line("pport", "link", fill(C.port, { v: d.port }));
      if (q[0] === "factory") { (d.impl || []).forEach(function (x, i) { F.facts.push(cdFact("pimpl" + i, x[0] + " " + fill(C.when, { v: x[1] }), cdIco("target", col), [cdChName(x[0], "doc", col), crD(fill(C.when, { v: x[1] }))], null)); }); if (d["for"]) line("pfor", "function", fill(C["for"], { v: d["for"] })); }
      else if (q[1] === "uses") { cls("pimpls", C.impl, d.impl); pick(d.by); if (d.at) crAt(F, d.at); }
      else { if (d.when) line("pwhen", "target", fill(C.when, { v: d.when })); cls("pothers", C.others, d.others); pick(d.by); }
      if (q[1] !== "uses" && S0.c && S0.c.at) crAt(F, S0.c.at);
    }
    return F; }

  /* ══ the portrait's section: one row per pattern — its glyph, its name, the role as a chip, then what the role touches; each row its own key, so the parts tab
     hides one pattern by its name ══ */
  function pfPatSec(b, k, c, it) { var ps = xPatOf(k, c, it); if (!ps.length) return; var s = pfSec(b, "pat", XW.pf.sec.pat, ps.length);
    ps.forEach(function (q) { var P = XW.pat.p[q[0]], col = xPatCol(q[0]); pfRow(s, "pat-" + q[0], xPatIco(q[0], 14, col), xPatDiag(q, c), P.name).setAttribute("data-pat", q[0]); }); }   /* D-136: its role the lit piece, no chip to repeat it */
  /* ══ D-136 · A PATTERN'S PIECES, A MINI DIAGRAM (his: "If we mention a pattern, we should mention the different pieces in that pattern. What is involved? If it's a controller,
     then what is the model, which is the view, and what is the controller? … in a mini diagram form"): each piece a box — what it is in the pattern, then who plays it here —
     an arrow between two that hand on, this element's box lit in the pattern's colour. MVC: the model ← the controller → the view; observer: who announces → the event → who
     reacts; a binding: who uses the interface → the interface ↓ its versions ← the one that picks (four pieces two by two, the flow turning down at the right); one copy and a
     dependency: who builds it → it ══ */
  function xPatPieces(q, me) { var P = XW.pat.p[q[0]], C = XW.pat.card, d = q[2] || {}, R = function (r) { return P.roles[r] ? P.roles[r].name : r; }, bare = function (w) { return fill(w, { v: "" }).trim(); },
      B = function (r, m, on, none) { return { r: r, m: (m || []).filter(Boolean), on: on, none: none }; },
      SP = XW.pat.p.strategy.roles, FP = XW.pat.p.factory.roles;
    if (q[0] === "mvc") return [B(C.model, d.model, null, C.noModel), "l", B(R("controller"), [me], me), "r", B(C.view, d.view, null, C.noView)];
    if (q[0] === "observer") { var ev = B(bare(C.ev), [d.ev]), who = B(C.to, q[1] === "reacts" ? [me].concat(xPatWho(d.mates, me)) : xPatWho(d.to), q[1] === "reacts" ? me : null);
      return q[1] === "delivers" ? [B(R("announces"), [d.by]), "r", B(R("delivers"), [me], me), "r", who] : [B(R("announces"), [q[1] === "announces" ? me : d.by], q[1] === "announces" ? me : null), "r", ev, "r", who]; }
    if (q[0] === "factory" || q[0] === "strategy") { var vs = q[1] === "version" ? [me].concat(d.others || []) : q[0] === "factory" ? (d.impl || []).map(function (x) { return x[0]; }) : d.impl;
      return [B(SP.uses.name, [q[1] === "uses" ? me : d["for"]], q[1] === "uses" ? me : null), "r", B(bare(C.port), [d.port]), "r", B(C.impl, vs, q[1] === "version" ? me : null), "l", B(FP.picks.name, q[0] === "factory" ? [me] : d.by, q[0] === "factory" ? me : null)]; }
    var self = B(R(q[1]), [me], me); return d.by ? [B(bare(C.setBy), [d.by]), "r", self] : d.n != null ? [self, "r", B(fill(d.n === 1 ? C.nOne : C.nMany, { n: d.n }), [])] : [self]; }   /* the one copy, a dependency FastAPI hands in */
  function xPatDiag(q, c) { var col = xPatCol(q[0]), me = (c && (c.n || c.key)) || "", w = el("span", "ptpd"), cap = 4, X = xPatPieces(q, me), nb = (X.length + 1) / 2, two = nb === 4, at = function (n, r, k) { n.style.gridRow = String(r); n.style.gridColumn = String(k); };
    w.style.setProperty("--ptc", col); w.setAttribute("data-pat", q[0]); w.setAttribute("data-n", String(nb)); w.style.gridTemplateColumns = two ? "minmax(0, 1fr) auto minmax(0, 1fr)" : X.map(function (x) { return typeof x === "string" ? "auto" : "minmax(0, 1fr)"; }).join(" ");
    X.forEach(function (x, i) { var j = i >> 1, P2 = [[1, 1], [1, 3], [3, 3], [3, 1]], A2 = [[1, 2, 0], [2, 3, 1], [3, 2, 0]];   /* two by two: across, down at the right, back across */
      if (typeof x === "string") { var turn = two && j === 1, back = two && j === 2, d = turn ? "\u2193" : (x === "l") !== back ? "\u2190" : "\u2192", a = el("span", "ptpa", d); a.setAttribute("aria-hidden", "true"); if (two) at(a, A2[j][0], A2[j][1]); w.appendChild(a); return; }
      var p = el("span", "ptpp" + (x.on ? " on" : "")), ms = el("span", "ptpms"); if (two) at(p, P2[j][0], P2[j][1]); p.appendChild(el("span", "ptpr", x.r));
      x.m.slice(0, cap).forEach(function (n) { var m = xWrap(el("span", "ptpm" + (x.on && n === x.on ? " me" : "")), n); ms.appendChild(m); }); if (x.m.length > cap) ms.appendChild(el("span", "ptpm ptpmore", fill(XW.pf.dg.more, { n: x.m.length - cap })));
      if (!x.m.length && x.none) ms.appendChild(el("span", "ptpm ptpnone", x.none)); if (ms.childNodes.length) p.appendChild(ms); w.appendChild(p); });
    var how = q[0] === "singleton" && (q[2] || {}).how; if (how) w.appendChild(el("span", "ptpsay", XW.pat.card.how[how] || how));   /* how the one copy is kept: no piece says it */
    return w; }
