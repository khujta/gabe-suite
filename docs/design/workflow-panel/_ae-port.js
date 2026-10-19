  /* ══ D-099 · THE PORTRAIT, IN THE LAB'S FRAME (his: "We're also going to show that element in what would be the portrait panel … tables, for example, have different sections.
     I would like to replicate something similar here, actually kind of the same, because what we are going to configure is what we are going to show there in the endpoint lab
     later … You can interpolate or approximate what we want to show in that portrait section by looking in the endpoint lab at what we already have for the tables.").
     The frame is the lab's #port (endpoint-lab.html drawPortrait0): a head with the subject's glyph, what is drawn, the view's name and one square per way of drawing it; a body
     that is one of the lab's records (_lab-ep-panels.js). The views are the lab's own where it draws a portrait — a table's Record · Shape · Wheel · Keys (dataPortrait · dataShape ·
     dataWheel · dataKeys), a schema's and a function's Record (schRecord · fnRecord), an ending's Exit and a test's Case (the command panel's exitPortrait · casePortrait) — and
     approximated, said in the frame, for the three it draws none for (gate · hook · in-flight): the same record pattern over the bench's own data. Every value is the bench's
     catalogue (D.ex.cat) or the element's place on this endpoint (r.ex); the field marks wear the column's look, as the lab's portrait wears the blocks'. This file is inlined
     after _ae-card.js inside the page's script, so it draws with the bench's and the card's helpers. ══ */
  var PTV = { table: ["record", "shape", "wheel", "keys"], schema: ["record"], fn: ["over", "calls", "data", "decides", "record", "tests"], end: ["exit", "way", "answer", "proof"], test: ["case"], gate: ["record"], hook: ["record"], inf: ["record"] };   /* D-106: an ending's Way · Answer · Proof beside the lab's Exit; D-107 each its name as he picks it (PF.names) · D-133: a function's Overview · Calls · Data · Decides beside the lab's Record (_ae-fn.js) · D-134: and its Tests · D-136: Tests the last (his: "this tab should be the last in the portrait instead of record") · D-137: its Run, Explain and Stats after its Call chain · D-139: the three gone, Explain's one line on top of the Overview and its run, told at the end of the Call chain (_ae-fnx.js, on _ae-run.js's engine) */
  var PTLABV = { end: ["exit"], fn: ["record"] };   /* the views the lab draws, where a kind has views the lab does not */
  var PTLAB = { table: 1, schema: 1, fn: 1, end: 1, test: 1 };          /* the kinds the lab opens a portrait for — the other three are approximated, and the frame says so */
  var PF = XW.pf, PW = XW.portrait;
  function pfFrame(k, blk) { var box = el("div", "expf"), S0 = blk ? cdBlock(blk) : null, c = S0 && S0.c, it = S0 && S0.it, vs = PTV[k] || ["record"], v = vs.indexOf(XS.pv[k]) >= 0 ? XS.pv[k] : vs[0];
    box.setAttribute("data-pt", k); box.setAttribute("data-src", PTLAB[k] ? "lab" : "approx"); box.setAttribute("data-box", XS.box); box.setAttribute("data-pv", v);
    var hd = el("div", "expfhd");
    if (k === "end" && c) pfEndHead(hd, c, it, XS.col[k].look);   /* D-117, his: the return code as a pill, then the ending's own icon, its words and its stage; the view's name is the body's first line, so the head holds no kind icon and no view name */
    else { var ic = el("span", "pti"); ic.appendChild((c && pfGlyph(k, c, it, 16)) || xSvg(xColIco(k), 14, c ? "var(--accent)" : xKindCol(k, { kd: "success" }))); hd.appendChild(ic);
      hd.appendChild(xWrap(el("b", "expft"), c ? pfSubject(k, c) : XW.kinds[k].name)); if (!c) hd.appendChild(el("span", "ptsub", pfVName(k, v))); }   /* D-131 (pick 1): the element's own glyph and name, as the ending's head holds it; the view's name is the body's first line (pfVt) — with nothing drawn, the head keeps it */
    var nav = el("nav", "expfv"); vs.forEach(function (q) { var b = el("button", "ptv" + (q === v ? " on" : "")); b.type = "button"; b.setAttribute("data-pv", q); b.setAttribute("aria-pressed", q === v ? "true" : "false");
      b.setAttribute("aria-label", pfVName(k, q)); b.setAttribute("data-tip", "expv");   /* D-107: its hover a card (CDSPEC.ptview) */ b.appendChild(xSvg(PF.v[q].icon, 14, "currentColor"));
      b.addEventListener("click", function () { XS.pv[k] = q; xSave(); pfRe(k, blk, box); }); nav.appendChild(b); });   /* D-100: the controls follow the view, each view its own */
    hd.appendChild(nav); box.appendChild(hd);
    if (PTLAB[k] && PTLABV[k] && PTLABV[k].indexOf(v) < 0) box.setAttribute("data-src", "bench");   /* D-107: where a view is drawn from is said on its square's card, never in the frame's space */
    var b0 = el("div", "ptbody"); box.appendChild(b0);
    if (!c) { b0.className = "ptidle"; b0.appendChild(el("span", null, xCurrent(k) ? PW.empty : XS.col[k].role ? XW.ctl.noneRole : XW.ctl.none)); box.setAttribute("data-state", "empty"); return box; }   /* nothing to pick: the column's own sentence, not "pick one" */
    box.setAttribute("data-state", "drawn"); box.setAttribute("data-ptid", it.id); box.setAttribute("data-ptep", it.ep);
    PFV[k][v](b0, c, it, S0, XS.col[k].look); if (PSK[k]) b0.style.setProperty("--fn-c", pfKCol(k, c, it)); pfHovTag(b0, k, c, it); box._pt = pfTailor(b0, k, v); if (b0._post) b0._post(); pfDgSw(box._pt, blk); pfHovOff(box._pt, pfLook(k, v)); return box; }   /* D-105: each field one hover */
  /* D-130, his: "the lanes one, the top-to-bottom one, and the machine one to be available … the three buttons … in the same line … on the right side, at the end of that row" — the diagram's title row switches its style; LAYOUT still offers all eight */
  var PDGON = ["lane", "down", "machine"], PDGONK = { fn: ["hub", "outline", "rail"] };   /* D-136: a function's three, his (the hub my pick, dashed; the outline; the rail down its chain) */
  function pfDgSw(D, blk) { var d = D.secs.filter(function (x) { return !x.off && x.node.classList.contains("ptdiag"); })[0], h = d && d.node.querySelector(":scope > .ptsec"); if (!h) return;
    var o = el("span", "opts exforms ptdgsw"); h.classList.add("ptdghd"); h.replaceChildren(el("span", "ptdgt", h.textContent), o); o.setAttribute("role", "radiogroup"); o.setAttribute("aria-label", d.name);
    (PDGONK[D.k] || PDGON).forEach(function (L0) { var b = xAct("opt exo exi", PLICO[L0], "ptSty", { name: d.name, v: PF.ctl.lays[L0].name }, function () { pfPut(D.k, D.v, blk, function (T) { T.lay[d.key] = L0; }); });
      b.setAttribute("role", "radio"); b.setAttribute("data-pdg", L0); b.setAttribute("aria-checked", d.lay === L0 ? "true" : "false"); if (d.lay0 === L0) b.setAttribute("data-pick", "true"); o.appendChild(b); }); }
  /* ══ D-137 · A VIEW'S OWN SWITCHES — a run's style, its drill-down, its numbers (his: "go wild with options"): each its values, my pick first and dashed, remembered with the
     view's look (T.sw) and named in his paste; the module that draws the view registers them (PSW) and the views that carry each (PSWV) ══ */
  var PSW = {}, PSWV = {};
  function pfSw(k, v, q) { var x = pfLook(k, v).sw[q]; return (PSW[q] || []).indexOf(x) > 0 ? x : (PSW[q] || [])[0]; }
  function pfSwCopy(k, v) { return (PSWV[k + ":" + v] || []).map(function (q) { return " · " + fill(PF.sw[q].copy, { v: PF.sw[q].opts[pfSw(k, v, q)] }); }).join(""); }
  function pfSwBar(h, k, v, q, S0, ico) { if (!h) return null; var o = el("span", "opts exforms ptdgsw pfsw"), on = pfSw(k, v, q), Y = PF.sw[q]; o.setAttribute("role", "radiogroup"); o.setAttribute("aria-label", Y.name); o.setAttribute("data-sw", q);
    PSW[q].forEach(function (g, i) { var x = xAct("opt exo exi", ico[g], "ptSw", { name: Y.name, v: Y.opts[g] }, function () { pfPut(k, v, S0 && S0.t, function (T) { if (i === 0) delete T.sw[q]; else T.sw[q] = g; }); });
      x.setAttribute("role", "radio"); x.setAttribute("data-swv", g); x.setAttribute("aria-checked", g === on ? "true" : "false"); if (i === 0) x.setAttribute("data-pick", "true"); o.appendChild(x); });
    h.appendChild(o); return o; }
  function pfVName(k, v) { return pfLook(k, v).name || PF.v[v].name; }   /* D-107: the view's name as he picked it, else my pick */
  function pfSubject(k, c) { return k === "test" ? c.cid : c.n; }
  /* D-131: the element's own glyph — the one its record's first line drew before the head took it */
  function pfGlyph(k, c, it, z) { var hc = EX.col.hrole[it.role] || EX.col.kind.hook;
    return k === "table" ? pfTblGlyph(c, z) : k === "schema" ? xSvg("schema", z, EX.col.kind.schema) : k === "fn" ? xSvg("function", z, c.nokey ? "var(--muted)" : EX.col.role[c.role] || EX.col.kind["function"])
      : k === "test" ? xSvg("test", z, xKindCol("test", c)) : k === "gate" ? xGateIco(it, z, EX.col.opc.gate) : k === "hook" ? xStation(c.key, z, hc) || xSvg("hook", z, hc) : k === "inf" ? xSvg(xInfIco(c), z, xKindCol("inf", c)) : null; }
  /* D-117, his: "leave space at the top for the return code with the background color and the icon that comes next" — an ending's head is its code as a pill, its own glyph (alert · target · schema · shield · external, coloured by the look), its words, then its stage led by the journey's icon; icons separate, no dot. The view's name is the body's first line (pfEndHd) */
  function pfEndHead(hd, c, it, L) { var g = XPART.end("icon", c, it, L, 16), ic = el("span", "pti pte"); hd.appendChild(cdStatusPill(c.st)); if (g && g.firstChild) ic.appendChild(g.firstChild); hd.appendChild(ic); hd.appendChild(xWrap(el("b", "expft"), xEndWords(c)));
    if (c.sg) { var sg = el("span", "ptsg"); sg.appendChild(xSvg("journey", 13, "currentColor")); sg.appendChild(el("span", null, c.sg)); hd.appendChild(sg); } }

  /* ── the record's pieces, the lab's classes: the head (glyph · name), a row (its icon · its label · its value), a section, a table with named columns ── */
  function pfHd(b, icon, name, extra) { var h = el("div", "rchd"), i = el("span", "rci"); if (icon) i.appendChild(icon); h.appendChild(i); h.appendChild(xWrap(el("b"), name));
    (extra || []).forEach(function (x) { if (x) h.appendChild(x); }); b.appendChild(h); return h; }
  function pfRow(b, key, icon, value, label) { if (value == null || value === "" || (Array.isArray(value) && !value.length)) return null;
    var r = el("div", "rcrow"), i = el("span", "rci"); r.setAttribute("data-row", key); i.appendChild(typeof icon === "string" ? xSvg(icon, 14, "var(--muted)") : icon); r.appendChild(i);
    r.appendChild(el("span", "k", label != null ? label : PF.r[key] || key));   /* "" = no label, the section names it */ var v = el("span", "v");
    (Array.isArray(value) ? value : [value]).forEach(function (x) { v.appendChild(typeof x === "string" || typeof x === "number" ? xWrap(el("span"), String(x)) : x); }); r.appendChild(v); b.appendChild(r); return r; }
  /* ══ D-127 · A WORD OF OURS SAYS WHAT IT MEANS (his: "There are some fields that are encoded in our scripts, like here: the status created … Any kind of field that we
     have this way is part of a list of other fields or static values that we define in a given variable. That doesn't really carry a meaning deeper than the one that we give when
     we extract the information from the codebase. We should define in place what that is about in this context"): a row whose value is an entry of one of our own lists (a
     status's name, a role, a stage, an answer's form …) carries the list and the entry (data-voc), and its card says what our word means here (pfVocDef) — a fact read
     straight from the code (a file, a function, a field) needs no such line ══ */
  function pfIv(s) { [].forEach.call(s.querySelectorAll(":scope > .rcrow"), function (r) { r.setAttribute("data-pf0", "iv"); }); }   /* D-129: a section whose rows first draw as icon · value */
  function pfVoc(r, list, key) { if (r && key != null && key !== "") r.setAttribute("data-voc", list + "|" + key); return r; }
  function pfHowKey(v) { return !v ? null : /^except /.test(v) ? "catch" : /^call \S+ @ /.test(v) ? "call" : /^\S+ \S+$/.test(v) ? "scheme" : "mw"; }   /* as xHow reads the feed's via */
  function pfDeclKey(c) { return c.decl == null ? "unknown" : c.decl ? "yes" : "no"; }
  function pfVocDef(n) { var a = (n.getAttribute("data-voc") || "").split("|"), l = a[0], k = a.slice(1).join("|"), V = PF.voc || {}, own = (V[l] || {})[k], LF = (W.terms || {}).life || {};
    var what = typeof own === "string" ? own : l === "status" ? cdStatusWords(+k).plain : l === "stage" ? (W.stages || {})[k] : l === "dir" ? xRolePlain("schema", k) : l === "trole" ? xRolePlain("test", k)
      : l === "grole" ? xRolePlain("gate", k) : l === "ikind" ? xRolePlain("inf", k) : l === "glevel" ? ((XF.gdl.vals || {})[k] || {}).plain
      : l === "life" ? (LF[k === "with the answer" ? "req" : k === "with the server process" ? "srv" : "unk"] || {}).plain : null;
    if (!what) return null; var vn = n.querySelector(":scope > .v"), v = (vn ? vn.textContent : "").replace(/\s+/g, " ").trim();
    if (l === "level") v = v.split(" · ")[0]; if (l === "status") v += " (" + k + ")"; if (l === "rel" && vn && vn.querySelector(".fnnm")) v = vn.querySelector(".fnnm").textContent;   /* D-135: a link's kind speaks of the function it reaches */   /* a level is its L-number; a status's name and the code it names */
    what = String(what).replace(/\.$/, ""); if (/^[A-Z][a-z]/.test(what)) what = what.charAt(0).toLowerCase() + what.slice(1);   /* a sentence of its own reads on after the colon */
    return fill(V.line, { v: v, what: what }); }
  function pfChip(text, col) { var i = el("i", "rcchip", text); i.style.setProperty("--rwc", col || "var(--muted)"); return i; }
  function pfSec(b, key, title, n, bare) { var s = el("div", "exptsec"); s.setAttribute("data-ps", key); s.setAttribute("data-pn", title); if (bare) s.classList.add("ptbare"); else s.appendChild(el("h5", "ptsec", n == null ? title : title + " · " + n)); b.appendChild(s); return s; }   /* D-128: a bare section draws no heading, its name kept for LAYOUT and its cards */
  function pfTab(b, heads, n, L, ec, key, name) { var t = xLookOn(el("div", "exw flds rctab"), L); if (ec) t.style.setProperty("--ec", ec); if (key) { t.setAttribute("data-tk", key); t.setAttribute("data-pn", name || heads[0]); }
    var h = el("div", "rcth"), f = el("span", "c-f", heads[0]); if (n != null) f.appendChild(el("i", "rcfp", String(n))); h.appendChild(f); h.appendChild(el("span", "c-k", heads[1])); h.appendChild(el("span", "c-t", heads[2]));
    t.appendChild(h); b.appendChild(t); return t; }
  function pfFld(t, mark, name, mid, ty, cls) { var f = el("div", "fld" + (cls ? " " + cls : "")), a = el("span", "c-f"); if (mark) a.appendChild(mark); a.appendChild(xWrap(el("span", "fn"), name)); f.appendChild(a);
    var m = el("span", "c-k"); (Array.isArray(mid) ? mid : [mid]).forEach(function (x) { if (x != null && x !== "") m.appendChild(typeof x === "string" ? xWrap(el("span"), x) : x); }); f.appendChild(m);
    f.appendChild(xWrap(el("span", "c-t ft"), ty == null || ty === "" ? PF.none : String(ty))); t.appendChild(f); return f; }
  function pfIco(name, z, col) { return xSvg(name, z, col); }
  function pfFile(c) { return c.at || c.file || null; }
  function pfFk(to) { var s = el("span", "fkx fko");   /* not "out": the page's kit owns .out (an output box 7em tall) */ s.appendChild(xSvg("key", 12, EX.col.kind.external)); s.appendChild(xWrap(el("span"), "→ " + (to || PF.keys.another))); return s; }
  /* ══ D-115 · A LINE OF BEFORE · CHECKS · GIVES IS A ROW OF THE PORTRAIT (his: "I'm missing some hovers in the gives section"). D-100 moved the card's lines in as the card's own
     markup, which no hover, eye or light reached (D-105 had left them out; its sweeps counted rows only). Each line is now a row like any other: the line's glyph, its words, its
     place at the right — form icon · value, so it reads as it did — keyed by the line's own key (ln-…), so the lines of one key share an eye, a hover switch and one card that names
     them (PF.ln) and says in one line what they tell (PF.fp.ln, else the section's). Every line is drawn: the card's "+N more" is the hover's economy, not the portrait's. ══ */
  function pfLnKey(k) { return "ln-" + (k === "@s" ? "sent" : String(k).replace(/^@/, "").replace(/[^\w-]/g, "-")); }
  function pfLnRow(s, r, p, key, label) { var k = r.getAttribute("data-k") || "@s", l = r.querySelector(".cdwl"), m = r.querySelector(".cdwm"), t = r.querySelector(".cdwt"), v = [], LN = PF.ln || {};
    var ic = l && l.firstChild && l.firstChild.classList && l.firstChild.classList.contains("cdwi") ? l.firstChild.querySelector("svg") : null;
    if (l && !ic) [].slice.call(l.childNodes).forEach(function (x) { v.push(x); });   /* a status, a function or an R/W that leads the card's line: the row's first value, its glyph the line's kind */
    if (m) [].slice.call(m.childNodes).forEach(function (x) { v.push(x); }); if (t) v.push(xWrap(el("span", "pfat"), t.textContent));
      var L0 = r._L && r._L.t || {}; if (k === "causeIf" && L0.msg) v.push(el("span", "cdq pfmsg", "\u201c" + L0.msg + "\u201d")); if (k === "causeIf" && L0.v) v.push(el("code", "pfif", "if " + L0.v + ":"));   /* D-113: drawn only when the section is laid on three lines */
    var row = pfRow(s, key || pfLnKey(k), ic || xSvg(CDLEAD[k] || (p === "g" ? "up" : p === "c" ? "target" : "link"), 14, "var(--muted)"), v.length ? v : [r.getAttribute("data-line") || ""], label != null ? label : LN[k] || LN["@s"]);
    if (row) { row.classList.add("ptln"); row.setAttribute("data-lk", k); row.setAttribute("data-pf0", "iv"); } return row; }
  function pfLnRows(P, p) { var sv = CDSEEN, rs; CDSEEN = [];   /* the card drops a place its own head holds — the portrait keeps every line's */
    rs = P.L && P.L[p] ? cdRowsFor(P.L[p], p) : (P[p] || []).map(function (s0) { return cdRowOf({ k: "@s", s: s0 }, p); }); CDSEEN = sv; return rs; }
  function pfLines(b, S0) { var P = S0 && S0.P; if (!P) return;
    ["b", "c", "g"].forEach(function (p) { if (!(P[p] || []).length) return; var rs = pfLnRows(P, p); if (!rs.length) return;
      var s = pfSec(b, PTLN[p], XIO.parts[p]); s.classList.add("ptlines"); rs.forEach(function (r) { pfLnRow(s, r, p); }); }); }   /* D-100: before · checks · gives, each a section of its own */
  function pfHdrs(c) { return (c.hd || []).map(function (q) { return q[0] + (q[1] && q[1] !== "…" ? ": " + q[1] : q[1] === "…" ? ", " + PF.ans.run : ""); }).join(" · ") || PW.noHdr; }   /* D-116: a value worked out as it answers says so */
  function pfEnding(ep, x) { var ec = EX.cat[ep + "|" + x]; return ec ? [cdStatusPill(ec.st), xWrap(el("span", "pfw"), xEndWords(ec))] : null; }

  /* ── the TABLE (the lab's four: Record · Shape · Wheel · Keys) ── */
  function pfFkSet(c) { var o = {}; (c.fks || []).forEach(function (f) { o[f[0]] = f[1] || true; }); return o; }
  function pfTypeCol(f) { return (XSQ[f[2]] || XSQ.other).col; }
  function pfTblGlyph(c, z) { return xStation("table:" + c.n, z, c.ec || EX.col.kind.model) || xSvg("model", z, c.ec || EX.col.kind.model); }
  function pfTblRecord(b, c, it, S0, L) { b.classList.add("ptrec"); var fk = pfFkSet(c), uq = xUqSet(c);
    pfVt(b, "table", "record");
    var en = el("span", null, c.ent || PF.none); en.style.color = c.ec || ""; pfRow(b, "entity", pfIco("entity", 14, c.ec || "var(--muted)"), en);
    pfRow(b, "model", pfIco("doc", 14, EX.col.kind.schema), c.model);
    pfRow(b, "file", "file", pfFile(c));
    pfVoc(pfRow(b, "channel", pfIco("role", 14, EX.col.opc.call), pfChip(PF.chan[it.role] || it.role, EX.col.rw[it.role])), "chan", it.role);
    var t = pfTab(b, [PF.cols.fields, PF.cols.fk, PF.cols.type], c.cols.length + (c.nmore || 0), L, c.ec, "fields");
    c.cols.forEach(function (f) { var x = (fk[f[0]] ? "fk" : "") + (uq[f[0]] ? " uq" : "");
      pfFld(t, xField(f, L, c, it, x.trim()), f[0], fk[f[0]] ? pfFk(fk[f[0]] === true ? null : fk[f[0]]) : null, f[1], x.trim()).setAttribute("data-col", f[0]); });
    (c.more || []).forEach(function (n) { var m = Array.isArray(n) ? n : [n]; pfFld(t, null, m[0], null, m[1], "more").setAttribute("data-col", m[0]); });   /* the model's columns the lab names without a mark: [name, type] */
    if (c.nmore && !(c.more || []).length) b.appendChild(el("div", "ptsec", fill(PF.more, { n: c.nmore }))); }
  function pfTblShape(b, c, it, S0, L) { b.classList.add("shp"); pfVt(b, "table", "shape"); var fk = pfFkSet(c), uq = xUqSet(c), d = el("div", "shdrum");
    d.appendChild(pfTblGlyph(c, 58)); d.appendChild(xWrap(el("b"), c.n)); d.appendChild(el("span", null, fill(PF.drum, { ent: c.ent || PF.none, n: c.cols.length }))); b.appendChild(d);
    var g = el("div", "shgrid"); c.cols.forEach(function (f) { var q = el("div", "shcell" + (f[3] ? " opt" : "") + (fk[f[0]] ? " fk" : "") + (uq[f[0]] ? " uq" : "")); q.style.setProperty("--fc", pfTypeCol(f));
      q.appendChild(el("i", "shsw")); q.appendChild(xWrap(el("span", "fn"), f[0])); if (fk[f[0]]) q.appendChild(pfFk(fk[f[0]] === true ? null : fk[f[0]])); q.appendChild(xWrap(el("span", "ft"), f[1] || PF.none));
      q.setAttribute("data-col", f[0]); g.appendChild(q); }); b.appendChild(g);
    if (c.nmore) b.appendChild(el("div", "ptsec", fill(PF.more, { n: c.nmore }))); }
  function pfTblWheel(b, c, it, S0, L) { b.classList.add("whl"); pfVt(b, "table", "wheel"); var fk = pfFkSet(c), uq = xUqSet(c), n = c.cols.length, R = 118, r0 = 62, NS = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(NS, "svg"); svg.setAttribute("viewBox", "0 0 300 300"); svg.setAttribute("class", "wsvg");
    c.cols.forEach(function (f, i) { var a0 = (i / n) * Math.PI * 2 - Math.PI / 2 + 0.012, a1 = ((i + 1) / n) * Math.PI * 2 - Math.PI / 2 - 0.012, P = function (r, a) { return (150 + r * Math.cos(a)) + " " + (150 + r * Math.sin(a)); };
      var p = document.createElementNS(NS, "path"); p.setAttribute("d", "M" + P(R, a0) + "A" + R + " " + R + " 0 0 1 " + P(R, a1) + "L" + P(r0, a1) + "A" + r0 + " " + r0 + " 0 0 0 " + P(r0, a0) + "Z");
      p.setAttribute("fill", pfTypeCol(f)); p.setAttribute("fill-opacity", f[3] ? ".42" : ".92"); p.setAttribute("class", "wseg"); p.setAttribute("data-col", f[0]);
      if (fk[f[0]]) { p.setAttribute("stroke", EX.col.kind.external); p.setAttribute("stroke-width", "2"); }
      if (uq[f[0]]) { p.setAttribute("stroke", EX.col.opc.gate); p.setAttribute("stroke-width", "1.5"); p.setAttribute("stroke-dasharray", "3 2"); }
      svg.appendChild(p); });
    var w = el("div", "wwrap"), hub = el("div", "whub"); w.appendChild(svg); hub.appendChild(pfTblGlyph(c, 42)); hub.appendChild(el("b", null, String(n))); hub.appendChild(el("span", null, PF.hub)); w.appendChild(hub); b.appendChild(w);
    var mix = {}; c.cols.forEach(function (f) { var q = (XSQ[f[2]] || XSQ.other).key; mix[q] = (mix[q] || 0) + 1; });
    var lg = el("div", "wlgd"); EX.sq.forEach(function (x) { if (!mix[x.key]) return; var s = el("span", "lg"), sw = el("i", "sw"); sw.style.background = x.col; s.appendChild(sw); s.appendChild(document.createTextNode(x.word + " " + mix[x.key])); lg.appendChild(s); });
    b.appendChild(lg); b.appendChild(el("div", "ptsec", c.n + " · " + (c.ent || PF.none))); }
  function pfTblKeys(b, c, it, S0, L) { b.classList.add("keys"); pfVt(b, "table", "keys"); var K = PF.keys, out = (c.fks || []).map(function (f) { return { col: f[0], to: f[1] }; }), inb = [];
    Object.keys(EX.cat).forEach(function (id) { var o = EX.cat[id]; if (o.k !== "table" || o.n === c.n) return;
      (o.fks || []).forEach(function (f) { if (f[1] && String(f[1]).split(".")[0] === c.n) inb.push({ from: o.n, col: f[0], ec: o.ec }); }); });
    var uqs = (c.uq || []).length ? c.uq.map(function (u) { return u[1] || []; }) : (c.uqs || []).map(function (u) { return Array.isArray(u) ? u : [u]; });
    var ce = el("div", "kcentre"); ce.appendChild(pfTblGlyph(c, 34)); ce.appendChild(xWrap(el("b"), c.n)); ce.appendChild(el("span", null, fill(K.sum, { u: uqs.length, o: out.length, i: inb.length }))); b.appendChild(ce);
    var lane = function (key, title, rows, empty) { var s = pfSec(b, key, title); if (!rows.length) s.appendChild(el("div", "kempty", empty)); rows.forEach(function (r) { s.appendChild(r); }); };
    var krow = function (cls, col, parts) { var r = el("div", "krow " + cls); r.appendChild(xSvg("key", 13, col)); parts.forEach(function (p) { r.appendChild(xWrap(el("span", p[0]), p[1])); }); return r; };
    lane("out", K.out, out.map(function (o) { return krow("kout", EX.col.kind.external, [["kc", o.col], ["ka", "→"], ["kt", o.to || K.another]]); }), K.noOut);
    lane("in", K["in"], inb.map(function (o) { var r = krow("kin", o.ec || "var(--muted)", [["kt", o.from], ["ka", "→"], ["kc", o.col]]); r.style.setProperty("--ec", o.ec || "var(--rule)"); return r; }), K.noIn);
    lane("uq", K.uq, uqs.map(function (u) { return krow("kuq", EX.col.opc.gate, [["kc", u.join(" + ")]]); }), K.noUq); }

  /* ── the SCHEMA (the lab's Record) ── */
  function pfSchBase(t) { var m = String(t || "").match(/[A-Z]\w+/g) || []; return m.filter(function (n) { return EX.cat["schema:" + n]; })[0] || null; }
  function pfSchRecord(b, c, it, S0, L) { b.classList.add("ptrec"); var side = String(it.role).split("-")[0], dc = (EN.dir[side] || {}).col || EX.col.kind.schema;
    pfVt(b, "schema", "record");
    pfVoc(pfRow(b, "channel", pfIco("role", 14, EX.col.opc.call), pfChip(PF.dir[it.role] || it.role, dc)), "dir", it.role);
    if (c.ent) { var en = el("span", null, c.ent); en.style.color = c.ec || ""; pfRow(b, "entity", pfIco("entity", 14, c.ec || "var(--muted)"), en); }
    if (it.o.parent) pfRow(b, "parent", "link", it.o.parent); else pfRow(b, "body", (EN.dir[side] || {}).icon || "schema", PF.top);
    pfRow(b, "file", "file", pfFile(c));
    if (c.extra) pfVoc(pfRow(b, "extra", "info", PF.extra[c.extra] || c.extra), "extra", c.extra);
    if (!it.o.parent && side === "out" && c.cons != null) pfRow(b, "shared", "link", c.cons > 1 ? fill(PF.shared, { n: c.cons }) : PF.alone);
    var t = pfTab(b, [PF.cols.fields, PF.cols.nest, PF.cols.type], c.cols.length, L, c.ec, "fields");
    c.cols.forEach(function (f) { var nb = pfSchBase(f[1]), mid = nb ? [xSvg("schema", 12, EX.col.kind.schema), nb] : f[5] || null;
      pfFld(t, xField([f[0], f[1], f[2], f[4] ? 0 : 1], L, c, it), f[0], mid, f[1], nb ? "nest" : "").setAttribute("data-col", f[0]); }); }

  /* ── the FUNCTION (the lab's Record) ── */
  function pfFnRecord(b, c, it, S0, L) { b.classList.add("ptrec"); pfVt(b, "fn", "record"); fnRec(b, c, it, L); }   /* D-134: all it is, and the tests through it (_ae-fn.js) · D-135: the Overview draws none of it */

  /* ── the ENDING (the command panel's Exit — D-098's sections, now in the frame's record) ── */
  function pfExit(b, c, it, S0, L) { b.classList.add("ptrec"); var F = PW.f;
    pfEndHd(b, "exit");
    pfDiagram(b, c, it, S0, L);   /* D-114: drawn first, his to move */
    var s1 = pfSec(b, "facts", PW.sec.facts);
    pfVoc(pfRow(s1, "stage", "journey", c.sg, F.stage), "stage", c.sg); pfRow(s1, "where", "file", c.at, F.where); pfVoc(pfRow(s1, "how", "link", c.via ? xHow(c.via) : null, F.how), "how", pfHowKey(c.via)); pfRow(s1, "check", "shield", c.pred, F.check);
    pfRow(s1, "code", "key", c.code, F.code); pfVoc(pfRow(s1, "form", "doc", xAform(c), F.form), "form", c.form); pfVoc(pfRow(s1, "decl", "info", pfChip.apply(null, xDecl(c)), F.decl), "decl", pfDeclKey(c));
    pfLines(b, S0); var sb = b.querySelector(':scope > .exptsec[data-ps="before"]'); if (sb) sb.setAttribute("data-lay0", "lines3");   /* D-130: his "before (stacked)" the Overview's first layout */
    var s3 = pfSec(b, "answer", PW.sec.answer); pfRow(s3, "media", "doc", c.media, F.media); pfRow(s3, "model", "model", c.model, F.model); pfRow(s3, "fields", "schema", (c.fl || []).join(" · "), F.fields);
    pfRow(s3, "body", "doc", (c.body || []).join(" · "), F.body);
    pfVoc(pfRow(s3, "headers", "info", pfHdrs(c), F.headers), "hdr", (c.hd || []).length ? null : "none");
    if ((c.cases || []).length) { var s4 = pfSec(b, "rules", PW.sec.rules, c.cases.length); c.cases.forEach(function (q) { pfRow(s4, "rule", "schema", [q[1], q[2]].filter(Boolean).join(" · "), q[0]); }); }
    var s5 = pfSec(b, "ways", PW.sec.ways, c.paths.length), wr = xLookOn(el("div", "exw exptw"), L);
    c.paths.forEach(function (pid, i) { var r = el("div", "exptway"); r.appendChild(el("span", "exptl", String(i + 1))); r.appendChild(xStrip("end", Object.assign({}, c, { paths: [pid] }), it, L)); wr.appendChild(r); }); s5.appendChild(wr);
    var s6 = pfSec(b, "tests", PW.sec.tests, (c.tests || []).length), tl = el("div", "expttests"); (c.tests || []).forEach(function (t) { tl.appendChild(cdPill(t, EX.col.opc.read, L)); });
    if (!(c.tests || []).length) tl.appendChild(el("span", "exhint", PW.noTest)); s6.appendChild(tl); }

  /* ══ D-106 · AN ENDING'S FOUR VIEWS (his: "Just like we had in the endpoint lab, where we have different tabs in the portrait section for the tables, let's do the same here for the
     endpoints or the endings in the portrait … We might change the options that we can tailor in the portrait, in how the portrait is drawn, based on the tab that we are displaying").
     D-107 (his: "The way section … is too poor. I don't see any new fields to show or layout that we can use. It's super static. Each one of the portrait sections should have
     equivalent configurable parts, as we have for … exit"): each view is drawn in sections of ROWS, as Exit is, so every control reaches it — a row its eye, its hover, its form
     (icon · label · value), a section its layout (name beside · above · in cells). WAY — about the ways (how many, their steps, the steps every way shares, the check, where it
     ends), then the ways, a row per step in the order a request meets it (the section keeps that order: his order moves sections, never a step), each step keyed by its kind, so an
     eye hides every call, or every check that passes; ANSWER — what it means, the body (a row per field, in cells), beside the body, the rules that refuse it; PROOF — about the proof
     (how many tests, passing, failing, the statuses they check, their files, the corpus), then a row per test keyed by its state. ══ */
  function pfVt(b, k, v) { var h = pfHd(b, xSvg(PF.v[v].icon, 18, "var(--accent)"), pfVName(k, v)); h.classList.add("ptvt"); h.setAttribute("role", "heading"); h.setAttribute("aria-level", "4"); return h; }   /* D-131: every kind's first line, as the ending's */
  function pfEndHd(b, v) { return pfVt(b, "end", v); }   /* D-117, his: the first line is the title of the section he is on — Overview · Ways · Answers · Tests — through the same name machinery as the squares (D-107); never a hover row, never a field */
  function pfPlace(at) { return at ? String(at).split("/").pop() : null; }   /* a file by its name and line, at the row's right */
  function pfWayCh(c, pid) { var P = BYID[c.ep].ex.paths[pid]; return (P ? P.ch : []).filter(function (q) { return q[0] !== "step"; }); }   /* the strip's own reading (xWayList), for any way */
  function pfStepWhat(c, it, q) { var t = q[0], R = XW.region;
    if (t === "gate") return q[2] === 1 && xT(q[3]) === it.id.slice(c.ep.length + 1) ? xEndIn(c)[0] : xChk(q)[0];
    if (t === "call") return xT(q[3]) ? xFnName(xT(q[3])) : xT(q[1]);
    if (t === "branch") return cdOneLine(xT(q[1])) + " · " + (q[2] ? R.taken : R.notTaken);
    if (t === "switch") return fill(XW.face.sw[xT(q[1])] || "{v}", { v: xT(q[5]) || W.unknown });
    return c.st + " · " + c.sg; }
  /* ══ D-123 · HOW AN ENDING'S WAYS ARE DRAWN (his: "are the steps related to the ways in some way? If so, we might need another column to say which way corresponds to which
     steps"). A way IS its steps, in the order a request meets them; 14 endings in 728 have more than one, and the ways share most steps (POST /setup/complete: 16 · 18 · 20, 15 shared).
     Three drawings (D-124 adds the lanes, now my pick), his to pick in LAYOUT: each step once with the ways that take it in a column beside it (the shared steps muted, where the ways part lit) ·
     a list per way, every step again under each (D-107's) · the steps every way takes before they part once, then each way from there. One way draws as a list in all three. ══ */
  var PWG = ["route", "col", "list", "fork"];
  var PWGICO = { route: '<path d="M2 6h20M2 12h20M2 18h20"/><rect x="5" y="3.5" width="5" height="17" rx="1.5"/><rect x="14" y="9.5" width="5" height="11" rx="1.5"/>', col: '<circle cx="3.5" cy="6" r="1.1"/><circle cx="7" cy="6" r="1.1"/><circle cx="7" cy="12" r="1.1"/><circle cx="3.5" cy="18" r="1.1"/><circle cx="7" cy="18" r="1.1"/><path d="M11 6h10M11 12h10M11 18h10"/>',
    list: '<path d="M3 4h6M5 7h15M5 10h15M3 14h6M5 17h15M5 20h15"/>', fork: '<path d="M12 3v8M12 11c0 3-6 3-6 6v4M12 11c0 3 6 3 6 6v4"/>' };
  var POP = ["first", "end"];   /* D-126: the step whose detail the lanes open on — my pick first */
  var POPICO = { first: '<path d="M4 4v16"/><rect x="7.5" y="8" width="7" height="8" rx="1.5"/><path d="M14.5 12H21"/>', end: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/>' };
  var PCP = ["end", "lead", "after"];   /* D-134: where a row's chips sit — at its end (my pick), before its name, right after it (D-133's) */
  var PCPICO = { end: '<path d="M3 12h10"/><rect x="15.5" y="8.5" width="5.5" height="7" rx="1.5"/>', lead: '<rect x="3" y="8.5" width="5.5" height="7" rx="1.5"/><path d="M11 12h10"/>', after: '<path d="M3 12h6"/><rect x="11" y="8.5" width="5.5" height="7" rx="1.5"/><path d="M19 12h2"/>' };
  function pfWg(n) { return n > 1 ? pfLook("end", "way").wg || PWG[0] : "list"; }
  /* the ways merged into one order: each step once, with the ways that take it (each way's steps stay in their order; where two ways part, the earlier way's steps first) */
  function pfWayMerge(ch) { var sg = function (q) { return JSON.stringify(q); }, M = (ch[0] || []).map(function (q, j) { return { q: q, s: sg(q), w: [0], j: j }; });
    for (var i = 1; i < ch.length; i++) { var X = ch[i].map(sg), m = M.length, n = X.length, T = [], a, e;
      for (a = 0; a <= m; a++) { T.push([]); for (e = 0; e <= n; e++) T[a].push(0); }
      for (a = m - 1; a >= 0; a--) for (e = n - 1; e >= 0; e--) T[a][e] = M[a].s === X[e] ? T[a + 1][e + 1] + 1 : Math.max(T[a + 1][e], T[a][e + 1]);
      var out = []; a = 0; e = 0;
      while (a < m || e < n) { if (a < m && e < n && M[a].s === X[e]) { M[a].w.push(i); out.push(M[a]); a++; e++; }
        else if (a < m && (e >= n || T[a + 1][e] >= T[a][e + 1])) out.push(M[a++]);
        else { out.push({ q: ch[i][e], s: X[e], w: [i], j: -1 }); e++; } }
      M = out; }
    return M; }
  function pfEndWay(b, c, it, S0, L) { b.classList.add("ptrec"); pfEndHd(b, "way"); var R = XW.region, T = W.terms.gate, Y = PF.way, F = PW.f, ch = c.paths.map(function (pid) { return pfWayCh(c, pid); }), n = ch.map(function (x) { return x.length; });
    var s1 = pfSec(b, "sum", Y.sum); s1.setAttribute("data-lay0", "cells"); pfRow(s1, "ways", "journey", String(ch.length), Y.ways); pfRow(s1, "steps", "layers", n.join(" · "), Y.steps);
    if (ch.length > 1) { var sg = function (q) { return JSON.stringify(q); }, all = ch[0].filter(function (q) { var x0 = sg(q); return ch.every(function (x) { return x.some(function (y) { return sg(y) === x0; }); }); }).length;
      pfRow(s1, "common", "link", fill(Y.commonV, { n: all, m: Math.min.apply(null, n) }), Y.common); }   /* the steps every way meets: what is left is where the ways part */
    pfRow(s1, "check", "shield", c.pred, F.check); pfRow(s1, "where", "file", c.at, F.where);
    var s2 = pfSec(b, "ways", Y.sec, ch.length || null), wg = pfWg(ch.length); s2.classList.add("ptsteps"); s2.setAttribute("data-seq", ""); s2.setAttribute("data-nw", String(ch.length)); s2.setAttribute("data-wg", pfLook("end", "way").wg || PWG[0]);
    if (!ch.length) s2.appendChild(el("p", "exhint", Y.none));
    var hd = function (t, o) { s2.appendChild(el("div", "ptwayhd", fill(t, o))); };
    var step = function (q, mk, wn) { var w = xWay(c, q), at = pfPlace(xT(q[4])), v = [pfStepWhat(c, it, q) || W.unknown]; if (at) v.push(el("span", "pfat", at));
      var r = pfRow(s2, w.mk.replace("way-", ""), xSvg(w.sym, 14, w.col), v, fill(R.way[w.mk], { "switch": T["switch"], check: T.check, fork: T.fork }));
      if (r && mk >= 0) r.setAttribute("data-mark", String(mk));   /* the first way is the strip's: its steps hover their marks' cards (D-105) */
      if (r && wn) r.insertBefore(wn, r.firstChild); };
    if (wg === "route") pfWayLanes(s2, c, it, ch, hd);
    else if (wg === "col") { var M = pfWayMerge(ch); hd(Y.colHd, { n: M.length, m: ch.length });
      M.forEach(function (x) { var wn = el("span", "ptwn" + (x.w.length === ch.length ? " all" : "")); wn.setAttribute("aria-label", fill(Y.colOn, { w: x.w.map(function (i) { return i + 1; }).join(" · ") }));
        ch.forEach(function (q, i) { wn.appendChild(el("b", x.w.indexOf(i) >= 0 ? null : "no", String(i + 1))); }); step(x.q, x.j, wn); }); }
    else if (wg === "fork") { var P = 0; while (P < n[0] && ch.every(function (x) { return x.length > P && sg(x[P]) === sg(ch[0][P]); })) P++;
      if (P) { hd(Y.together, { n: P }); ch[0].slice(0, P).forEach(function (q, j) { step(q, j); }); }
      ch.forEach(function (x, i) { hd(!P ? Y.name : x.length > P ? Y.apart : Y.apart0, { i: i + 1, n: x.length - P }); x.slice(P).forEach(function (q, j) { step(q, i ? -1 : P + j); }); }); }
    else ch.forEach(function (x, i) { hd(Y.name, { i: i + 1, n: x.length }); x.forEach(function (q, j) { step(q, i ? -1 : j); }); }); }
  /* ══ D-124 · THE WAYS AS LANES (his: "Could we also find a representation like when we show the different steps, where we group them and transpose them only as icons with
     color in a different dimension? We show them as rows instead of columns, and we can clearly see the routing between the different ways"): a lane per way, its steps as the
     strip's icons in their colours (a check that passes pale, as the strip draws it), in the merged order; a run of steps the same ways take is ONE box across their lanes, so the
     ways run together, part and rejoin where the boxes do. A lane's line runs from its first box to its last, under them. A step's words are its card's (data-dgw).
     D-125 (his: "use more rows in the sections where we have many icons … we can click them and, below them, show the detail about them: one detail at a time"): ONE grid, a row
     per lane, a column per box — a box with many icons wraps them onto more lines at their full size, its lanes growing to hold it; an icon is a button, its detail drawn below the
     lanes (what it does, how it reads in the code, where, its step number on each way that takes it), one at a time.
     D-126 (his: "should always have something open in the ways at the bottom … the first one, or maybe the actual ending … so that space is always used"): one detail is always
     open — the lanes open on the first step (my pick) or on the ending, his to pick in LAYOUT; a click opens another step's, nothing closes it. ══ */
  function pfWayLanes(s2, c, it, ch, hd) { var R = XW.region, T = W.terms.gate, Y = PF.way, M = pfWayMerge(ch), rt = el("div", "ptrt"), lw = el("span", "ptrtw"), runs = [], a = {}, z = {}, at = ch.map(function () { return 0; }), NX = [];
    hd(Y.rtHd, { m: ch.length, n: M.length }); rt.style.setProperty("--rt-n", String(ch.length));
    ch.forEach(function (x, i) { var bw = el("b", null, String(i + 1)); bw.style.gridRow = String(i + 1); bw.setAttribute("aria-label", fill(Y.rtWay, { i: i + 1, n: x.length })); lw.appendChild(bw); }); rt.appendChild(lw);
    M.forEach(function (x) { x.at = x.w.map(function (i) { return ++at[i]; }); var key = x.w.join(","), L = runs[runs.length - 1]; if (L && L.key === key) L.xs.push(x); else runs.push({ key: key, w: x.w, xs: [x] }); });   /* x.at: its step number on each way that takes it */
    runs.forEach(function (u, ri) { u.w.forEach(function (i) { if (a[i] == null) a[i] = ri; z[i] = ri; }); });
    ch.forEach(function (x, i) { if (a[i] == null) return; var ln = el("i", "ptrtl"); ln.style.gridRow = String(i + 1); ln.style.gridColumn = (a[i] + 2) + " / " + (z[i] + 3); ln.style.setProperty("--r", String(i)); rt.appendChild(ln); });
    runs.forEach(function (u, ri) { var sg = el("div", "ptrts"), bks = [];
      u.w.forEach(function (i) { var L = bks[bks.length - 1]; if (L && L[1] === i - 1) L[1] = i; else bks.push([i, i]); });   /* the lanes a box spans; ways that are not side by side get a box each */
      bks.forEach(function (bk, bi) { var g = el("div", "ptrtg" + (u.w.length === ch.length ? " all" : "") + (bk[0] === bk[1] ? " one" : "")); g.style.gridRow = (bk[0] + 1) + " / " + (bk[1] + 2); g.style.gridColumn = String(ri + 2);
        u.xs.forEach(function (x) { var w = xWay(c, x.q), at = pfPlace(xT(x.q[4])), wd = pfStepWhat(c, it, x.q) || W.unknown, lb = fill(R.way[w.mk], { "switch": T["switch"], check: T.check, fork: T.fork });
          var r = el("div", "rcrow ptrn" + (/expass/.test(w.cls) ? " expass" : "")), i0 = el("span", "rci"); r.setAttribute("data-row", w.mk.replace("way-", "")); r.setAttribute("data-pfn", lb);
          if (x.j < 0 || bi) r.setAttribute("data-dgw", wd + (at ? " · " + at : "")); r.setAttribute("data-wn", fill(Y.colOn, { w: x.w.map(function (i) { return i + 1; }).join(" · ") }));
          r.setAttribute("role", "button"); r.setAttribute("tabindex", "0"); r.setAttribute("aria-pressed", "false"); r.setAttribute("aria-label", lb + ": " + wd); r.setAttribute("data-rtn", String(NX.push(x) - 1));
          if (x.j >= 0 && !bi) r.setAttribute("data-mark", String(x.j));   /* the first way is the strip's: its steps hover their marks' cards (D-105), which say the step; a step only the other ways take says its own words */
          i0.appendChild(xSvg(w.sym, 16, w.col)); r.appendChild(i0); g.appendChild(r); });
        sg.appendChild(g); });
      rt.appendChild(sg); });
    var pick = function (r, q0) { if (r.getAttribute("aria-pressed") === "true") return; var d0 = s2.querySelector(":scope > .ptrtd"); if (d0) d0.remove();   /* the open step again: it stays open */
      [].forEach.call(rt.querySelectorAll('.ptrn[aria-pressed="true"]'), function (y) { y.setAttribute("aria-pressed", "false"); }); if (!q0) tipOff();
      r.setAttribute("aria-pressed", "true"); s2.appendChild(pfWayDetail(c, it, NX[+r.getAttribute("data-rtn")], ch)); };
    rt.addEventListener("click", function (e) { var r = e.target.closest(".ptrn"); if (r && rt.contains(r)) pick(r); });
    rt.addEventListener("keydown", function (e) { var r = e.target.closest(".ptrn"); if (r && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); pick(r); } });
    if (window.ResizeObserver) new ResizeObserver(function () { var w = rt.clientWidth; if (w && w !== rt._fw) { rt._fw = w; requestAnimationFrame(function () { pfRtFit(rt); }); } }).observe(rt);   /* the next frame, so a fit never loops the observer */
    s2.appendChild(rt);
    var op = pfLook("end", "way").op || POP[0], ex = [].filter.call(rt.querySelectorAll(".ptrn"), function (r) { return NX[+r.getAttribute("data-rtn")].q[0] === "exit"; }), r0 = op === "end" && ex.length ? ex[ex.length - 1] : rt.querySelector(".ptrn");
    s2.setAttribute("data-op", op); if (r0) pick(r0, true); }   /* D-126: drawn open — on the first step, or on the ending (the way out every way reaches) */
  /* D-125 · the room shared top down, the lanes kept as short as they can be: each box starts on one line; while the lanes are wider than the section, a box gives up an icon to a
     line where that costs the fewest lines (a tie, the box with more to a line); each box then evens its lines (16 steps on 2 lines of 8, never 15 and 1); and room left over goes
     back to the box with the most lines, a line at a time. The columns are set to those widths; a hidden box keeps a column of none */
  function pfRtFit(rt) { var cw = rt.clientWidth, ic = rt.querySelector(".ptrn"), gs = [].slice.call(rt.querySelectorAll(".ptrtg")), n = [], cb = 0; if (!cw || !ic || !gs.length) return;
    var bs = getComputedStyle(gs[0]), S = ic.offsetWidth, gp = parseFloat(bs.columnGap) || 0, pd = gs[0].offsetWidth - gs[0].clientWidth + parseFloat(bs.paddingLeft) + parseFloat(bs.paddingRight), cg = parseFloat(getComputedStyle(rt).columnGap) || 0;
    [].forEach.call(rt.querySelectorAll(".ptrtw > b"), function (b) { cb = Math.max(cb, b.offsetWidth); });
    gs.forEach(function (g) { var k = parseInt(g.style.gridColumn, 10) - 2; n[k] = Math.max(n[k] || 0, g.querySelectorAll(".ptrn").length); });
    for (var i = 0; i < n.length; i++) n[i] = n[i] || 0;
    var per = n.slice(), wd = function (q) { return q ? q * S + (q - 1) * gp + pd + 1 : 0; }, tot = function () { return per.reduce(function (a, q) { return a + wd(q); }, 0); }, room = cw - cb - cg * n.length,
      lines = function (j, q) { return Math.ceil(n[j] / q); }, k, kl, up = true;
    while (tot() > room) { k = -1; kl = 0; per.forEach(function (q, j) { if (q < 2) return; var l = lines(j, q - 1); if (k < 0 || l < kl || (l === kl && (q > per[k] || (q === per[k] && n[j] > n[k])))) { k = j; kl = l; } }); if (k < 0) break; per[k]--; }
    per = per.map(function (q, j) { return q ? Math.ceil(n[j] / lines(j, q)) : 0; });
    while (up) { up = false; per.map(function (q, j) { return j; }).filter(function (j) { return per[j] && lines(j, per[j]) > 1; }).sort(function (a, b) { return lines(b, per[b]) - lines(a, per[a]); }).some(function (j) {
      var q2 = Math.ceil(n[j] / (lines(j, per[j]) - 1)); if (tot() - wd(per[j]) + wd(q2) > room) return false; per[j] = q2; up = true; return true; }); }
    rt.style.gridTemplateColumns = "auto " + per.map(function (q) { return wd(q) + "px"; }).join(" "); }
  /* one step's detail, under the lanes: its kind, what it does, how it reads in the code (a check's outcome and its words as written, a call's function, a fork's condition),
     where it is, and its number on each way that takes it */
  function pfWayDetail(c, it, x, ch) { var R = XW.region, T = W.terms.gate, Y = PF.way, q = x.q, w = xWay(c, q), lb = fill(R.way[w.mk], { "switch": T["switch"], check: T.check, fork: T.fork }), wd = pfStepWhat(c, it, q) || W.unknown;
    var d = el("div", "ptrtd"), h = el("div", "ptrtdh"), i0 = el("span", "rci"), pl = xT(q[4]), wy = el("div", "ptrtdy"),
      raw = q[0] === "gate" ? xChk(q)[1] : q[0] === "call" ? xT(q[3]) : q[0] === "branch" ? xT(q[1]) : null,
      ln = function (key, ic, t, cls) { var r = el("div", "ptrtdl" + (cls ? " " + cls : "")), i1 = el("span", "rci"); r.setAttribute("data-dl", key); i1.appendChild(xSvg(ic, 13, "var(--muted)")); r.appendChild(i1); r.appendChild(xWrap(el("span"), t)); d.appendChild(r); };
    d.setAttribute("role", "region"); d.setAttribute("aria-label", fill(Y.rtD, { what: lb })); i0.appendChild(xSvg(w.sym, 16, w.col)); h.appendChild(i0); h.appendChild(el("b", null, lb));
    d.appendChild(h);
    ln("what", "info", wd, "ptrtdw");
    if (q[0] === "gate") ln("then", "shield", fill(q[2] ? XW.chain.fails : XW.chain["else"], { v: xT(q[1]) || String(q[6] || "") }));
    if (raw && wd.indexOf(raw) < 0) ln("raw", "doc", fill(XW.tip.asWritten, { v: raw }), "mono");
    if (pl) ln("where", "file", pl, "mono");
    x.w.forEach(function (i, k) { var s = el("span"); s.appendChild(el("b", null, String(i + 1))); s.appendChild(el("span", null, fill(Y.rtAt, { k: x.at[k], n: ch[i].length }))); wy.appendChild(s); });
    wy.setAttribute("aria-label", fill(Y.colOn, { w: x.w.map(function (i) { return i + 1; }).join(" · ") })); d.appendChild(wy); return d; }
  /* LAYOUT, under the ways' own layout, when an ending has more than one way: how they are drawn (D-123) */
  function pfWgRow(d, k, v, blk) { var C = PF.ctl.wg, r = el("div", "ptdgk ptwgk"), h = el("span", "exprn"), o = el("div", "opts exforms ptdgl"), cur = d.node.getAttribute("data-wg");
    r.setAttribute("data-ps", d.key); h.appendChild(xIco(PWGICO[PWG[0]], 14)); h.appendChild(el("span", null, C.label)); r.appendChild(h); o.setAttribute("role", "radiogroup"); o.setAttribute("aria-label", C.label);
    PWG.forEach(function (g) { var b = xAct("opt exo exi", PWGICO[g], "ptWg", { name: d.name, v: C.opts[g].name }, function () { pfPut(k, v, blk, function (T) { if (g === PWG[0]) delete T.wg; else T.wg = g; }); });
      b.setAttribute("role", "radio"); b.setAttribute("data-pwg", d.key); b.setAttribute("data-v", g); b.setAttribute("aria-checked", cur === g ? "true" : "false"); if (g === PWG[0]) b.setAttribute("data-pick", "true"); o.appendChild(b); });
    r.appendChild(o); return r; }
  /* LAYOUT, under the lanes' switch while the lanes are drawn: the step whose detail they open on (D-126) */
  function pfOpRow(d, k, v, blk) { var C = PF.ctl.op, r = el("div", "ptdgk ptwgk ptopk"), h = el("span", "exprn"), o = el("div", "opts exforms ptdgl"), cur = d.node.getAttribute("data-op");
    r.setAttribute("data-ps", d.key); h.appendChild(xIco(POPICO[POP[0]], 14)); h.appendChild(el("span", null, C.label)); r.appendChild(h); o.setAttribute("role", "radiogroup"); o.setAttribute("aria-label", C.label);
    POP.forEach(function (g) { var b = xAct("opt exo exi", POPICO[g], "ptOp", { v: C.opts[g].name }, function () { pfPut(k, v, blk, function (T) { if (g === POP[0]) delete T.op; else T.op = g; }); });
      b.setAttribute("role", "radio"); b.setAttribute("data-pop", d.key); b.setAttribute("data-v", g); b.setAttribute("aria-checked", cur === g ? "true" : "false"); if (g === POP[0]) b.setAttribute("data-pick", "true"); o.appendChild(b); });
    r.appendChild(o); return r; }
  /* D-134: where a view's chips sit — one row for the view, drawn where its sections carry chips (data-cp) */
  function pfCpRow(d, k, v, blk) { var C = PF.ctl.cp, r = el("div", "ptdgk ptwgk ptcpk"), h = el("span", "exprn"), o = el("div", "opts exforms ptdgl"), cur = d.node.getAttribute("data-cp");
    r.setAttribute("data-ps", d.key); h.appendChild(xIco(PCPICO[PCP[0]], 14)); h.appendChild(el("span", null, C.label)); r.appendChild(h); o.setAttribute("role", "radiogroup"); o.setAttribute("aria-label", C.label);
    PCP.forEach(function (g) { var b = xAct("opt exo exi", PCPICO[g], "ptCp", { v: C.opts[g].name }, function () { pfPut(k, v, blk, function (T) { if (g === PCP[0]) delete T.cp; else T.cp = g; }); });
      b.setAttribute("role", "radio"); b.setAttribute("data-pcp", v); b.setAttribute("data-v", g); b.setAttribute("aria-checked", cur === g ? "true" : "false"); if (g === PCP[0]) b.setAttribute("data-pick", "true"); o.appendChild(b); });
    r.appendChild(o); return r; }
  /* ══ D-116 · WHAT GIVES SAYS THAT NO VIEW DID (his: "I am wondering … if these gives might go in answers or not. We might have the test section, the test that proves it, might go
     in Proof"). Gives is the answer said in sentences: seven lines in ten repeat the head, the contract row, the Answer's rows or the Proof. What it alone said moves to its view —
     the message where the head shows only the code, the answer sent as a stream, a header worked out as it answers, the screens that read it (the Answer); a test that only fits
     (the Proof, on that test's row). Gives stays in the Overview, his to hide by its eye. ══ */
  function pfGL(S0, k) { return ((S0 && S0.P && S0.P.L && S0.P.L.g) || []).filter(function (l) { return l.k === k; }); }
  function pfSame(a, b) { var n = function (s) { return String(s || "").replace(/\s+/g, " ").trim().toLowerCase(); }; return n(b).indexOf(n(a)) >= 0; }
  function pfEndAnswer(b, c, it, S0, L) { b.classList.add("ptrec"); pfEndHd(b, "answer"); var F = PW.f, Y = PF.ans, sw = cdStatusWords(c.st), msg = pfGL(S0, "ans").map(function (l) { return l.t.v; })[0];
    var s1 = pfSec(b, "means", Y.means, null, true);   /* D-128, his: "The 'What it means' title is not needed. It's redundant." */ s1.setAttribute("data-lay0", "cells");   /* D-129: his look the default */ pfVoc(pfRow(s1, "status", "bubble", sw.name, Y.status), "status", String(c.st)); pfRow(s1, "meaning", "info", sw.plain, Y.meaning);
    if (msg && !pfSame(msg, xEndWords(c))) pfRow(s1, "message", "bubble", String(msg), Y.message);   /* the head shows the code (a pydantic type, an f-string): the words the caller reads */
    pfVoc(pfRow(s1, "form", "doc", xAform(c), F.form), "form", c.form);
    pfVoc(pfRow(s1, "decl", "info", pfChip.apply(null, xDecl(c)), F.decl), "decl", pfDeclKey(c)); pfRow(s1, "model", "model", c.model, F.model);
    var fl = (c.fl || []).concat((c.body || []).filter(function (q) { return (c.fl || []).indexOf(q) < 0; })), s2 = pfSec(b, "body", Y.body, fl.length || null); s2.setAttribute("data-lay0", "cells");   /* the body's fields side by side, as the lab's shape draws a table's */
    fl.forEach(function (q) { pfRow(s2, "field", xSvg("schema", 14, xKindCol("end", c)), q, Y.field).setAttribute("data-pf0", "iv"); });   /* a field's label would only say "field": its first form is its icon and its name */
    if (!fl.length) s2.appendChild(el("p", "exhint", Y.noBody));
    var s3 = pfSec(b, "beside", Y.beside); pfRow(s3, "media", "doc", c.media, F.media); if (pfGL(S0, "x.stream").length) pfVoc(pfRow(s3, "stream", "wave", Y.streamV, Y.stream), "stream", "1");
    pfVoc(pfRow(s3, "headers", "info", pfHdrs(c), F.headers), "hdr", (c.hd || []).length ? null : "none"); pfIv(s3);   /* D-129: beside the body as icon · value, his look */
    if ((c.cases || []).length) { var s4 = pfSec(b, "rules", PW.sec.rules, c.cases.length); c.cases.forEach(function (q) { pfRow(s4, "rule", "schema", [q[1], q[2]].filter(Boolean).join(" · "), q[0]); }); }   /* as Exit draws them · D-132: each rule beside its field, icon · label · value (his answer to the review's F6; D-129 drew them as icon · value) */
    var sr = S0 && S0.P ? pfLnRows(S0.P, "g").filter(function (r) { return /^(screenReads|screenRest|noScreen)$/.test(r.getAttribute("data-k")); }) : [];
    if (sr.length) { var s5 = pfSec(b, "screens", Y.screens); sr.forEach(function (r) { pfLnRow(s5, r, "g"); }); } }   /* the receiving end of the answer: gives' screen lines, as rows of their own */
  function pfEndProof(b, c, it, S0, L) { b.classList.add("ptrec"); pfEndHd(b, "proof"); var ids = (c.tests || []).filter(function (q, i, a) { return a.indexOf(q) === i; }), xid = it.id.slice(c.ep.length + 1), fit = {};
    (((BYID[c.ep] || {}).ex || {}).test || []).forEach(function (e) { var tc = EX.cat[e[0]] || {}; ((e[2] || {}).ends || []).forEach(function (q) { if (q[0] === xid && q[1] === "amb") fit[tc.cid || String(e[0]).replace(/^case:/, "")] = 1; }); });   /* D-116: its status is one other endings share */
    pfProofOf(b, ids, c.ep, fit, PW.noTest, PW.sec.tests); }
  /* about the proof, then a row per test: an ending's tests, a function's (D-134) — the statuses each checks on this endpoint, where it is */
  function pfProofOf(b, ids, ep, fit, none, title) { var Y = PF.proof, st = {}, fs = {}, co = {};
    var Q = ids.map(function (cid) { return EX.cat["case:" + cid] || { cid: cid }; }), col = function (q) { return q.state ? (q.state === "pass" ? EX.col.opc.read : "#d64545") : "var(--muted)"; };
    var sts = function (q) { var o = {}; (q.calls || []).forEach(function (x) { if (x[1] === ep) (x[6] || []).forEach(function (m) { o[m] = 1; }); }); return Object.keys(o); };   /* the statuses its requests to this endpoint check */
    Q.forEach(function (q) { sts(q).forEach(function (m) { st[m] = 1; }); if (q.file) fs[pfPlace(q.file)] = 1; if (q.corpus) co[q.corpus] = 1; });
    var np = Q.filter(function (q) { return q.state === "pass"; }).length, nf = Q.filter(function (q) { return q.state && q.state !== "pass"; }).length, s1 = pfSec(b, "sum", Y.sum);
    pfRow(s1, "tests", "test", ids.length ? String(ids.length) : none, Y.tests); if (np) pfRow(s1, "npass", xSvg("test", 14, EX.col.opc.read), String(np), Y.pass); if (nf) pfRow(s1, "nfail", xSvg("test", 14, "#d64545"), String(nf), Y.fail);
    pfRow(s1, "statuses", "bubble", Object.keys(st).map(function (m) { return cdStatusPill(+m); }), Y.statuses); pfRow(s1, "files", "file", Object.keys(fs).join(" · "), Y.files); pfVoc(pfRow(s1, "corpus", "info", Object.keys(co).join(" · "), Y.corpus), "corpus", Object.keys(co).length === 1 ? Object.keys(co)[0] : null); pfIv(s1);   /* D-129: about the proof as icon · value, his look */
    if (!ids.length) return;
    var s2 = pfSec(b, "tests", title, ids.length); s2.setAttribute("data-lay0", "above");
    Q.forEach(function (q) { var v = [q.n || q.cid].concat(sts(q).map(function (m) { return cdStatusPill(+m); })); if (fit[q.cid]) v.push(pfChip(Y.fits, "#94a3b8")); if (q.file) v.push(el("span", "pfat", pfPlace(q.file) + (q.line != null ? ":" + q.line : "")));
      pfRow(s2, q.state === "pass" ? "tpass" : q.state ? "tfail" : "tnone", xSvg("test", 14, col(q)), v, q.cid); }); }   /* keyed by its state (apart from a way's "pass" step): an eye hides every test that passes */

  /* ── the TEST (the command panel's Case) ── */
  function pfCase(b, c, it, S0, L) { b.classList.add("ptrec"); var o = it.o, here = (o.here || []).map(function (i) { return c.calls[i]; }).filter(Boolean), A = xAsserts(here);
    pfVt(b, "test", "case");
    pfRow(b, "name", "doc", c.n); pfRow(b, "file", "file", c.file ? c.file + (c.line != null ? ":" + c.line : "") : null); pfVoc(pfRow(b, "corpus", "info", c.corpus), "corpus", c.corpus);
    if (c.state) pfVoc(pfRow(b, "state", "test", pfChip(c.state, c.state === "pass" ? EX.col.opc.read : "#d64545")), "state", c.state);
    pfVoc(pfRow(b, "role", "role", xRoleName("test", it.role)), "trole", it.role);
    pfRow(b, "asserts", "target", A.st.concat(A.f).join(" · "));
    var snd = {}; here.forEach(function (q) { (q[5] || []).forEach(function (h) { snd[h] = 1; }); }); pfRow(b, "sends", "up", Object.keys(snd).join(" · "));
    var pv = (o.ends || []).filter(function (e) { return e[1] === "refs"; }), s = pfSec(b, "proves", PF.sec.proves, pv.length), l = el("div", "pfends");
    pv.forEach(function (e) { var w = pfEnding(it.ep, e[0]); if (!w) return; var r = el("span", "pfend"); w.forEach(function (x) { r.appendChild(x); }); l.appendChild(r); });
    if (!pv.length) l.appendChild(el("span", "exhint", PF.nothing)); s.appendChild(l);
    var t = pfTab(pfSec(b, "steps", PF.sec.steps, c.calls.length), [PF.cols.step, PF.cols.role, PF.cols.asserts], null, L);
    c.calls.forEach(function (q, i) { var f = pfFld(t, el("b", "exmth", q[0]), String(q[1] || "").replace(/^\S+ /, ""), xRoleName("test", q[2]) || q[2], (q[6] || []).join(" · ") || null, (o.here || []).indexOf(i) >= 0 ? "here" : "");
      f.setAttribute("data-step", String(i)); }); }

  /* ── the three the lab draws no portrait for, approximated in the same record ── */
  function pfGate(b, c, it, S0, L) { b.classList.add("ptrec"); var o = it.o, gc = EX.col.opc.gate, ec = o.eff ? EX.cat[it.ep + "|" + o.eff] : null;
    pfVt(b, "gate", "record");
    pfVoc(pfRow(b, "role", pfIco("shield", 14, gc), pfChip(xRoleName("gate", it.role), gc)), "grole", it.role);
    pfRow(b, "where", "function", o.fn != null ? xFnName(xT(o.fn)) : o.place || null);
    pfRow(b, "file", "file", o.at != null ? xT(o.at) : null);
    pfRow(b, "cond", "shield", c.raw || c.n);
    if (ec) pfRow(b, "gives", "target", [cdStatusPill(ec.st), xWrap(el("span", "pfw"), xEndWords(ec))]); else if (o.st) pfRow(b, "gives", "target", cdStatusPill(o.st));
    if (o.gl && XF.gdl.vals[o.gl]) pfVoc(pfRow(b, "level", "journey", XF.gdl.vals[o.gl].name), "glevel", o.gl);
    if ((o.after || []).length) pfRow(b, "after", "link", o.after.map(xT).filter(Boolean).join(" · "));
    pfLines(b, S0);
    var s = pfSec(b, "tests", PF.sec.tests, (o.tests || []).length), tl = el("div", "expttests"); (o.tests || []).forEach(function (t) { tl.appendChild(cdPill(t, EX.col.opc.read, L)); });
    if (!(o.tests || []).length) tl.appendChild(el("span", "exhint", PW.noTest)); s.appendChild(tl); }
  function pfHook(b, c, it, S0, L) { b.classList.add("ptrec"); var o = it.o, hc = EX.col.hrole[it.role] || EX.col.kind.hook;
    pfVt(b, "hook", "record");
    pfVoc(pfRow(b, "role", pfIco("role", 14, hc), pfChip(xRoleName("hook", it.role), hc)), "hrole", it.role);
    pfVoc(pfRow(b, "fkind", "info", c.fkind ? XW.face[c.fkind] || c.fkind : null), "fkind", c.fkind);
    pfRow(b, "file", "file", pfFile(c));
    if ((o.send || []).length) { var s1 = pfSec(b, "sends", PF.sec.sends, o.send.length); o.send.forEach(function (q) { pfRow(s1, "send", "up", [el("b", "exmth", q[0]), q[1]], q[2] || PF.r.sends); }); }
    if ((o.refresh || []).length) { var s2 = pfSec(b, "refresh", PF.sec.refresh, o.refresh.length); o.refresh.forEach(function (q) { pfRow(s2, "refresh", "link", q[0], q[1] || PF.none); }); }
    if ((o.screens || []).length) { var s4 = pfSec(b, "screens", PF.sec.screens, o.screens.length); o.screens.forEach(function (q) { pfRow(s4, "screen", "doc", q, ""); }); }
    if ((o.react || []).length) { var s3 = pfSec(b, "react", PF.sec.react, o.react.length);
      o.react.forEach(function (q) { var r = pfRow(s3, "react", "target", [q[2] ? (q[3] || PF.own) : PF.rest].concat(q[4] ? [el("span", "pfat", q[4])] : []), "");
        r.querySelector(".k").textContent = ""; r.querySelector(".k").appendChild(cdStatusPill(q[1])); if (q[2]) r.classList.add("own"); }); }
    pfLines(b, S0); }
  function pfInf(b, c, it, S0, L) { b.classList.add("ptrec"); var o = it.o, lc = EN.life[c.dies] || "var(--muted)";
    pfVt(b, "inf", "record");
    pfVoc(pfRow(b, "kind", "info", xRoleName("inf", c.ik)), "ikind", c.ik);
    pfVoc(pfRow(b, "lives", pfIco("journey", 14, lc), pfChip(xLife(c.dies), lc)), "life", c.dies);
    pfRow(b, "set", "file", c.set); pfRow(b, "by", "function", c.by); pfRow(b, "in", "link", c["in"]);
    pfRow(b, "carrier", "key", c.carrier); pfRow(b, "from", "link", c.from ? c.from.filter(Boolean).join(" ") : null); pfRow(b, "value", "doc", c.expr);
    pfPatSec(b, "inf", c, it);   /* D-104 */
    if ((o.reads || []).length) { var s = pfSec(b, "reads", PF.sec.reads, o.reads.length); o.reads.forEach(function (q) { pfRow(s, "read", "function", [xT(q[1]) || PF.none].concat(q[0] != null ? [el("span", "pfat", xT(q[0]))] : []), q[2] || PF.none); }); }
    pfLines(b, S0); }

  /* ══ D-100 · HOW THE PORTRAIT IS DRAWN (his: "add some configuration on the right of the portrait, similar to the configuration that we have for the card, but for the
     portrait: stuff like what we show, how we show it, the order of the things in different sections, and the layout … in the before section … for checks and gives").
     The record is taken apart after it is drawn, the same way for every kind: its sections (.exptsec), its top rows (one section, "its facts"), each top table (a section of
     its own); rows under one key (a rule, a send) move as one. Kept per kind and per way of drawing it: the sections' order and which are drawn, each section's rows the same
     way, what each row shows, and where each section puts its names. My picks, dashed: every row as the lab draws it, names beside — before, checks and gives above (D-095) ══ */
  var PTLN = { b: "before", c: "checks", g: "gives" }, PTABS = ["parts", "order", "show", "layout"], PFORMS = ["ilv", "lv", "iv", "v", "under"], PDIAG = ["flow", "hub", "outline", "lane", "down", "spine", "rail", "machine"], PLAYS = ["beside", "above", "cells", "col2", "col2a", "lines3"].concat(PDIAG);   /* D-107: cells — each row a cell, side by side · D-112: col2 · col2a — the rows split into a left and a right column, names beside or above · D-113: lines3 — a line on three */
  var PLICO = { col2: '<path d="M3 7h2M7 7h4M3 12h2M7 12h4M3 17h2M7 17h4M13 7h2M17 7h4M13 12h2M17 12h4M13 17h2M17 17h4"/>', col2a: '<path d="M3 6h5M3 9h8M3 14h5M3 17h8M13 6h5M13 9h8M13 14h5M13 17h8"/>',
    lines3: '<path d="M3 5h3M8 5h6M17 5h4M3 11h12"/><rect x="3" y="15" width="18" height="6" rx="1.2"/>',
    flow: '<path d="M3 8h1M6 8h1M9 8h1M3 16h1M6 16h1M9 16h1M11 8c2 0 2 4 4 4M11 16c2 0 2-4 4-4"/><rect x="15" y="9" width="6" height="6" rx="1.5"/>',
    hub: '<rect x="9" y="9" width="6" height="6" rx="1.5"/><path d="M12 9V5M12 15v4M9 12H5M15 12h4"/><path d="M10 3h4M10 21h4M3 10v4M21 10v4"/>',
    outline: '<path d="M4 4h6M6 4v15M6 9h4M6 14h4M6 19h4M13 9h7M13 14h7M13 19h5"/>',
    lane: '<path d="M3 4v16M9 4v16M15 4v16M21 4v16M3 8h8"/><rect x="10.5" y="12" width="3" height="5" rx="1"/>',
    down: '<path d="M7 4h1M11 4h1M16 4h1M7.5 6.5c0 3 4.5 2 4.5 5M16.5 6.5c0 3-4.5 2-4.5 5"/><rect x="9" y="11.5" width="6" height="4" rx="1.2"/><path d="M12 15.5v3m-1.8-1.6 1.8 1.8 1.8-1.8M9 21h1M12 21h1M15 21h1"/>',
    spine: '<rect x="9" y="3" width="6" height="4" rx="1.2"/><path d="M12 7v14M3 12h9M3 17h9M12 10h9M12 15h9M12 20h9"/>',
    rail: '<path d="M5 6v11"/><circle cx="5" cy="5" r="1.5"/><circle cx="5" cy="11" r="1.5"/><circle cx="5" cy="17" r="1.5"/><path d="M9 5h6M9 11h8"/><rect x="9" y="14.5" width="6" height="5" rx="1.2"/><path d="M12 19.5v2"/>',
    machine: '<path d="M2 15l6-3 6 3-6 3zM8 12V7l3-1.5M14 15v-3l4-2 4 2-4 2-4-2M18 14v3.5"/><circle cx="5" cy="13.5" r=".9"/>' };   /* D-114: the diagram's four styles · D-119: top to bottom, spine, rail · D-120: machine */
  function pfLayOk(L0, d) { var n = d.node, dg = !!(n && n.classList.contains("ptdiag")), ds = dg && n.getAttribute("data-dgset"); return PDIAG.indexOf(L0) >= 0 ? dg && (!ds || ds.split(" ").indexOf(L0) >= 0) : !dg && (L0 !== "lines3" || !!(n && n.classList.contains("ptlines"))); }   /* stacked is a line section's only; a style, the diagram's (D-114) — the styles its kind draws (D-133: data-dgset) */
  var PICON = { ilv: '<circle cx="5" cy="12" r="2.5"/><path d="M10 12h3M16 12h5"/>', lv: '<path d="M3 12h5M12 12h9"/>', iv: '<circle cx="5" cy="12" r="2.5"/><path d="M11 12h10"/>', v: '<path d="M3 12h18"/>', under: '<circle cx="5" cy="7" r="2.5"/><path d="M10 7h6M3 16h18"/>' };   /* D-131: icon and label on a line, the value under */
  /* D-130, his: "Overview will have two sections: just a diagram and the Before, and that's it" — a view's look before he saves one; his reset comes back to it */
  var PTDEF = { "end:exit": { off: ["facts", "checks", "gives", "answer", "rules", "ways", "tests"] }, "fn:tests": { roff: { sum: ["files"] }, rows: { sum: ["tests", "npass", "corpus", "statuses"] } } };   /* D-136: a function's Tests, his — test files not drawn, the corpus before the statuses it checks */
  /* ══ D-131 · THE ENDING'S RULES ON EVERY KIND (his: "I would like to propagate those patterns into the rest of the kinds of elements", the field-rules page, reviewed). A row whose
     label only says what its icon and its value already do draws as icon · value; a long value (a docstring, a condition, a test's name, an expression) reads whole under its
     label; a row whose name says WHERE or WHICH keeps its name. A pattern's rows are sentences, laid with their name above; before, checks and gives laid as the Overview's.
     My picks, dashed: a row's or a section's own drawn mark (data-pf0 · data-lay0) still comes first ══ */
  var PTPF0 = { table: { entity: "iv", model: "iv", file: "iv", channel: "iv" },
    schema: { channel: "iv", entity: "iv", body: "iv", file: "iv", shared: "iv" },
    fn: { role: "iv", entity: "iv", level: "iv", file: "iv", size: "iv", commits: "iv", doc: "under", route: "iv", table: "iv", below: "iv", refuse: "under", callst: "under", raise: "under" },   /* D-133: a table's label only says what its section does; a caller keeps its level · D-134: a call its level too, as a caller · D-136, his: Decides "all should use last show option: icon, label, value under" */
    test: { name: "under", file: "iv", corpus: "iv", state: "iv", role: "iv" },
    gate: { role: "iv", where: "iv", file: "iv", gives: "iv", cond: "under", level: "iv" },
    hook: { role: "iv", fkind: "iv", file: "iv", send: "iv" },
    inf: { kind: "iv", lives: "iv", set: "iv", by: "iv", value: "under" } };
  var PTLAY0 = { "fn:record": { pat: "above" }, "inf:record": { pat: "above", before: "lines3" }, "gate:record": { before: "lines3" }, "hook:record": { before: "lines3" } };
  function pfLay0(q) { return PTLN.b === q || PTLN.c === q || PTLN.g === q ? "above" : "beside"; }
  function pfLook(k, v) { var T = XS.pt[k + ":" + v]; T = T && typeof T === "object" ? T : PTDEF[k + ":" + v] || {};   /* what was remembered, each value checked: a key no section has is ignored where it is drawn */
    var A = function (x) { return Array.isArray(x) ? x.filter(function (q) { return typeof q === "string"; }) : []; },
      O = function (x, f) { var o = {}; if (x && typeof x === "object" && !Array.isArray(x)) Object.keys(x).forEach(function (q) { var y = f(x[q]); if (y != null) o[q] = y; }); return o; },
      In = function (L) { return function (x) { return L.indexOf(x) >= 0 ? x : null; }; };
    return { order: A(T.order), off: A(T.off), rows: O(T.rows, A), roff: O(T.roff, A), form: O(T.form, In(PFORMS)), lay: O(T.lay, In(PLAYS)), hov: O(T.hov, function (x) { return x === 0 ? 0 : null; }), wg: PWG.indexOf(T.wg) > 0 ? T.wg : null, op: POP.indexOf(T.op) > 0 ? T.op : null, cp: PCP.indexOf(T.cp) > 0 ? T.cp : null, sw: O(T.sw, function (x) { return x; }), name: ((PF.names || {})[v] || []).indexOf(T.name) > 0 ? T.name : null }; }
  /* the remembered order over what this element has: a section or a row he has not placed keeps its place after the one it followed */
  function pfMerge(nat, saved) { var out = saved.filter(function (q, i) { return nat.indexOf(q) >= 0 && saved.indexOf(q) === i; });
    nat.forEach(function (q, i) { if (out.indexOf(q) >= 0) return; var j = i - 1; while (j >= 0 && out.indexOf(nat[j]) < 0) j--; out.splice(j < 0 ? 0 : out.indexOf(nat[j]) + 1, 0, q); }); return out; }
  function pfUnits(b) { var secs = [], about = null, last = null;
    [].slice.call(b.children).forEach(function (n) { var C = n.classList;
      if (C.contains("rcrow")) { if (!about) { about = el("div", "exptsec ptabout"); about.setAttribute("data-ps", "about"); about.setAttribute("data-pn", PF.ctl.about); b.insertBefore(about, n); secs.push(about); } about.appendChild(n); last = about; return; }
      if (C.contains("rctab")) { var s = el("div", "exptsec pttab"); s.setAttribute("data-ps", n.getAttribute("data-tk") || "table"); s.setAttribute("data-pn", n.getAttribute("data-pn") || PF.cols.fields); b.insertBefore(s, n); s.appendChild(n); secs.push(s); last = s; return; }
      if (C.contains("exptsec")) { secs.push(n); last = n; return; }
      if (last && C.contains("ptsec")) last.appendChild(n); });   /* a caption under a table ("and n more") stays with it */
    return secs; }
  function pfRowsOf(s) { var dg = s.classList.contains("ptdiag"), g = {}, ks = []; [].forEach.call(dg ? s.querySelectorAll(".rcrow:not(.dgc)") : s.querySelector(":scope > .ptrt") ? s.querySelectorAll(".ptrn") : s.children, function (r) {   /* D-124: the lanes' steps are the ways' rows, each kind's eye theirs */   /* D-114: a diagram's nodes sit in its zones */ if (!r.classList.contains("rcrow")) return; var q = (dg && r.getAttribute("data-dgk")) || r.getAttribute("data-row") || "row"; if (!g[q]) { g[q] = []; ks.push(q); } g[q].push(r); }); if (dg) ks = dgOrder(ks); return { g: g, ks: ks }; }   /* D-118: a diagram's rows are its KINDS (data-dgk), in one fixed order in every style */
  function pfRowName(q, rs) { if (PF.ctl.rows[q]) return PF.ctl.rows[q]; var t = rs.map(function (r) { var x = r.querySelector(".k"); return x ? x.textContent.trim() : ""; });
    return t[0] && t.every(function (x) { return x === t[0]; }) ? t[0] : PF.r[q] || q; }
  function pfTailor(b, k, v) { var T = pfLook(k, v), secs = pfUnits(b), by = {}, nat = [], D = { k: k, v: v, secs: [], name: T.name };
    pfSecHds(b, k);   /* D-140: every kind's sections striped, iconed and carded as a function's */
    secs.forEach(function (s) { var q0 = s.getAttribute("data-ps"), q = q0, n = 2; while (by[q]) q = q0 + "-" + n++; s.setAttribute("data-ps", q); by[q] = s; nat.push(q); });
    pfMerge(nat, T.order).forEach(function (q) { var s = by[q], R = pfRowsOf(s), off = T.off.indexOf(q) >= 0,
        d = { key: q, name: s.getAttribute("data-pn") || q, kind: R.ks.length ? "rows" : s.classList.contains("ptlines") ? "lines" : s.classList.contains("pttab") ? "tab" : "other", off: off, rows: [], seq: s.hasAttribute("data-seq"),   /* D-115: before · checks · gives are rows now */
          lay0: s.getAttribute("data-lay0") || (PTLAY0[k + ":" + v] || {})[q] || pfLay0(q), node: s };   /* D-107: seq — its rows keep the order they are drawn in (a way's steps); lay0 — the section's own first layout */
      d.lay = T.lay[q] && !(T.lay[q] === "cells" && d.kind === "lines") && pfLayOk(T.lay[q], d) ? T.lay[q] : d.lay0;
      if (R.ks.length) { var rs0 = [].filter.call(s.children, function (x) { return x.classList.contains("rcrow"); }), at = rs0.length ? rs0[rs0.length - 1].nextSibling : null, roff = T.roff[q] || [];
        pfMerge(R.ks, T.rows[q] || []).forEach(function (rq) { var rs = R.g[rq], ro = roff.indexOf(rq) >= 0, f0 = rs[0].getAttribute("data-pf0") || (PTPF0[k] || {})[rq] || PFORMS[0], f = T.form[q + "/" + rq] || f0, ic = rs[0].querySelector(".rci svg");
          d.rows.push({ key: rq, name: pfRowName(rq, rs), icon: (s.classList.contains("ptdiag") && dgIcon(rq)) || (ic ? ic.cloneNode(true) : null), off: ro, form: f, form0: f0, nodes: rs });
          rs.forEach(function (r) { if (d.seq) { if (ro) r.remove(); else if (!r.classList.contains("ptrn")) r.setAttribute("data-pf", f); return; }   /* a lane's step is its icon in every form */ r.remove(); if (!ro) { r.setAttribute("data-pf", f); s.insertBefore(r, at); } }); }); }
      s.setAttribute("data-lay", d.lay); if (s.classList.contains("ptdiag")) [].forEach.call(s.querySelectorAll(".dgcv"), dgSettle); D.secs.push(d); if (off) s.remove(); else b.appendChild(s); });
    return D; }
  /* the frame and its controls drawn again together, after a view or a control changed */
  function pfRe(k, blk, f0) { var f = f0 || document.querySelector("#exact .expf"), ar = f && f.closest(".exabody"), c = ar ? ar.querySelector(".expctl") : null, nf = pfFrame(k, blk);
    var ob = f && f.querySelector(".ptbody"), st = ob ? ob.scrollTop : 0, cs = c ? c.scrollTop : 0;   /* D-111, his: "the portrait always goes back to the top section every time I make that change" — a change keeps both where they were scrolled */
    if (f) f.replaceWith(nf); if (c) { var nc = pfCtl(k, blk, nf); c.replaceWith(nc); nc.scrollTop = cs; } var nb = nf.querySelector(".ptbody"); if (nb && st) nb.scrollTop = st; }
  function pfPut(k, v, blk, f) { var T = pfLook(k, v); f(T); XS.pt[k + ":" + v] = T; xSave(); pfRe(k, blk); }
  function pfSecIco(d, z) { var fi = d.node && d.node.querySelector(PSIQ); if (fi) { fi = fi.cloneNode(true); fi.style.width = fi.style.height = (z || 13) + "px"; return fi; }   /* D-135: a section with an icon of its own */
    return xSvg(d.node && d.node.classList.contains("ptdiag") ? "target" : d.kind === "lines" || (d.node && d.node.classList.contains("ptlines")) ? "journey" : d.kind === "tab" ? "model" : d.kind === "rows" ? "doc" : "info", z || 13, "currentColor"); }
  function pfChipB(cls, icon, name, key, vars, data) { var A = XW.act[key], obj = fill(A.obj, vars), b = el("button", "expc " + cls); b.type = "button"; b.setAttribute("aria-label", A.verb + " " + obj);
    b.setAttribute("data-tip", "exctl"); b.setAttribute("data-verb", A.verb); b.setAttribute("data-obj", obj); if (icon) b.appendChild(icon); b.appendChild(el("span", null, name)); b.draggable = true;
    b.addEventListener("dragstart", function (e) { try { e.dataTransfer.setData("text/plain", data); e.dataTransfer.effectAllowed = "move"; } catch (x) {} b.classList.add("dragging"); });
    b.addEventListener("dragend", function () { b.classList.remove("dragging"); }); return b; }
  function pfDrop(z, on) { z.addEventListener("dragover", function (e) { e.preventDefault(); z.classList.add("over"); }); z.addEventListener("dragleave", function () { z.classList.remove("over"); });
    z.addEventListener("drop", function (e) { e.preventDefault(); z.classList.remove("over"); if (on((e.dataTransfer.getData("text/plain") || "").split("|"), e) !== false) e.stopPropagation(); }); }
  function pfAt(z, e, skip) { return [].filter.call(z.querySelectorAll(".expc"), function (c) { if (c.getAttribute("data-row") === skip) return false; var r = c.getBoundingClientRect(); return e.clientX > r.left + r.width / 2 || e.clientY > r.bottom; }).length; }
  function pfCopy(k, v, D) { var C = PF.ctl, mine = JSON.stringify(XS.pt[k + ":" + v] || {}) !== "{}", on = D.secs.filter(function (d) { return !d.off; }), off = D.secs.filter(function (d) { return d.off; });
    return XW.copy.where + " · " + C.copy + " · " + XW.kinds[k].name + " · " + PF.v[v].name + (D.name ? " " + C.named + " " + D.name : "") + " · " + C.secs + " " + on.map(function (d) { var rs = d.rows.filter(function (x) { return !x.off; }), ro = d.rows.filter(function (x) { return x.off; });
        var wg = d.node && +d.node.getAttribute("data-nw") > 1 ? C.wg.opts[d.node.getAttribute("data-wg")].name : null, rt = d.node && d.node.querySelector(".ptrt");   /* one way is a list in every drawing; the lanes, icons with no form */
        return d.name + (rt ? " (" + wg + ", " + C.op.opts[d.node.getAttribute("data-op")].copy + ")" : d.kind === "lines" || rs.length ? " (" + C.lays[d.lay].name + (wg ? ", " + wg : "") + ")" : "") + (rs.length && !rt ? ": " + rs.map(function (x) { return x.name + (x.form !== x.form0 ? " as " + C.forms[x.form].name : ""); }).join(", ") : "")
          + (ro.length ? "; " + C.tray + " " + ro.map(function (x) { return x.name; }).join(", ") : ""); }).join(" → ")
      + " · " + C.tray + " " + (off.map(function (d) { return d.name; }).join(", ") || "—")
      + (function () { var h = []; D.secs.forEach(function (d) { if (d.hov === false) h.push(d.name); d.rows.forEach(function (x) { if (x.hov === false) h.push(x.name); }); }); return h.length ? " · " + C.hov + " " + h.join(", ") : ""; })()
      + (function () { var d = D.secs.filter(function (x) { return x.node && x.node.hasAttribute("data-cp"); })[0]; return d ? " · " + C.cp.opts[d.node.getAttribute("data-cp")].copy : ""; })()   /* D-134 */
      + pfSwCopy(k, v)   /* D-137: each of the view's own switches */
      + " (" + (mine ? W.copy.his : W.copy.pick) + ")"; }
  function pfCtl(k, blk, f) { var C = PF.ctl, box = el("div", "expctl"), D = f && f._pt, v = D ? D.v : null; box.setAttribute("data-k", k); box.appendChild(el("h4", "exsh", C.title));
    var NM = v && (PF.names || {})[v];   /* D-107: the view's name, his to pick — my pick first */
    if (NM && NM.length > 1) { var nr = el("label", "ptname"), sl = el("select", "exselect ptnsel"), cur = pfVName(k, v); nr.appendChild(el("span", "exprn", C.name));
      NM.forEach(function (n, i) { var o = el("option", null, n + (i === 0 ? " · " + W.pickMark : "")); o.value = n; if (n === cur) o.selected = true; sl.appendChild(o); });
      sl.addEventListener("change", function () { var val = sl.value; pfPut(k, v, blk, function (T) { if (val === NM[0]) delete T.name; else T.name = val; }); }); nr.appendChild(sl); box.appendChild(nr); }
    if (!D || !D.secs.length) { box.appendChild(el("p", "exhint", D ? C.noSec : XW.row.noEl)); return box; }
    var bar = el("div", "extabs"); bar.setAttribute("role", "tablist"); bar.setAttribute("aria-label", C.tabsLabel);
    var show = function () { bar.querySelectorAll(".exptab").forEach(function (b) { var on = b.getAttribute("data-ptab") === XS.ptab; b.setAttribute("aria-selected", on ? "true" : "false"); b.tabIndex = on ? 0 : -1; });
      box.querySelectorAll(".extp").forEach(function (q) { q.hidden = q.getAttribute("data-ptp") !== XS.ptab; }); };
    PTABS.forEach(function (t, i) { var b = el("button", "exptab", C.tab[t].name);   /* not .extab: the card's tabs are found by that name */ b.type = "button"; b.setAttribute("role", "tab"); b.setAttribute("data-ptab", t);
      b.addEventListener("click", function () { XS.ptab = t; xSave(); show(); });
      b.addEventListener("keydown", function (e) { var dd = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (!dd) return; e.preventDefault(); XS.ptab = PTABS[(i + dd + PTABS.length) % PTABS.length]; xSave(); show();
        var q = bar.querySelector('[data-ptab="' + XS.ptab + '"]'); if (q) q.focus(); });
      bar.appendChild(b); }); box.appendChild(bar);
    var pane = function (t) { var d = el("div", "extp"); d.setAttribute("role", "tabpanel"); d.setAttribute("data-ptp", t); d.appendChild(el("p", "exhint", C.tab[t].plain)); box.appendChild(d); return d; };
    var keys = function (L, drawn) { return L.filter(function (x) { return !!x.off !== drawn; }).map(function (x) { return x.key; }); };
    /* PARTS (D-103): every section and its rows in the order the portrait draws them, each an eye; hiding keeps the row in place (D-102), its name shows its value */
    var pp = pane("parts"), tb = el("div", "exptbl ptptbl"), sk = D.secs.map(function (x) { return x.key; }), hd = el("div", "exptr exphd");
    [[XW.ctl.pcol.on, XICON.eye.on], ["", null], [C.hovCol, XICON.hov]].forEach(function (q) { var c = el("span", q[1] ? "exphi" : null, q[1] ? null : q[0]);   /* the element's parts table: a button's column headed by its icon, its word on hover */
      if (q[1]) { c.appendChild(xIco(q[1], 14)); c.setAttribute("title", q[0]); c.setAttribute("aria-label", q[0]); } hd.appendChild(c); }); tb.appendChild(hd);
    /* D-105: the hover switch — on, the fields hover their card; off, nothing */
    var hv = function (key, name, on) { var b = xAct("opt exo exi exhov exphov", XICON.hov, on ? "ptHovOff" : "ptHovOn", { name: name }, function () { pfPut(k, v, blk, function (T) { if (on) T.hov[key] = 0; else delete T.hov[key]; }); });
      b.setAttribute("aria-pressed", on ? "true" : "false"); b.setAttribute("data-phov", key); return b; };
    D.secs.forEach(function (d) { var r = el("div", "exptr" + (d.off ? " exptoff" : "")), h = el("span", "exprn"); r.setAttribute("data-ps", d.key);
      var e = xAct("opt exo exi expon", d.off ? XICON.eye.off : XICON.eye.on, d.off ? "ptShow" : "ptHide", { name: d.name }, function () {
        pfPut(k, v, blk, function (T) { T.order = sk.slice(); T.off = d.off ? T.off.filter(function (q) { return q !== d.key; }) : T.off.concat([d.key]); }); });
      e.setAttribute("aria-pressed", d.off ? "false" : "true"); r.appendChild(e); h.appendChild(pfSecIco(d)); h.appendChild(el("span", null, d.name)); r.appendChild(h); r.appendChild(hv(d.key, d.name, d.hov));
      xPv(h, function () { return pfPvNode(f, d); }); tb.appendChild(r);
      d.rows.forEach(function (rw) { var rr = el("div", "exptr ptprow" + (rw.off || d.off ? " exptoff" : "")), h2 = el("span", "exprn"); rr.setAttribute("data-ps", d.key); rr.setAttribute("data-row", rw.key);
        var e2 = xAct("opt exo exi expon", rw.off ? XICON.eye.off : XICON.eye.on, rw.off ? "ptShow" : "ptHide", { name: rw.name }, function () {
          pfPut(k, v, blk, function (T) { var o = T.roff[d.key] || []; T.rows[d.key] = d.rows.map(function (x) { return x.key; }); T.roff[d.key] = rw.off ? o.filter(function (q) { return q !== rw.key; }) : o.concat([rw.key]); }); });
        e2.setAttribute("aria-pressed", rw.off ? "false" : "true"); rr.appendChild(e2); if (rw.icon) h2.appendChild(rw.icon.cloneNode(true)); h2.appendChild(el("span", null, rw.name)); rr.appendChild(h2); rr.appendChild(hv(d.key + "/" + rw.key, rw.name, rw.hov));
        xPv(h2, function () { return pfPvNode(f, d, rw); }); tb.appendChild(rr); }); });
    pp.appendChild(tb);
    /* ORDER: the sections top to bottom, each with its rows; drag a section onto another (above or below its middle), a row along its own section; either into not drawn */
    var po = pane("order"), list = el("div", "ptslist"), sbin = el("div", "dzone exz exoff ptsoff"); sbin.setAttribute("aria-label", C.tray);
    var moveSec = function (a, to, after) { pfPut(k, v, blk, function (T) { var on = keys(D.secs, true).filter(function (q) { return q !== a; }), off = keys(D.secs, false).filter(function (q) { return q !== a; });
      if (to == null) off.push(a); else on.splice(on.indexOf(to) + (after ? 1 : 0), 0, a); T.order = on.concat(off); T.off = off; }); };
    D.secs.forEach(function (d) { var sc = pfChipB("ptsc", pfSecIco(d), d.name, "ptMove", { name: d.name }, "pts|" + d.key); sc.setAttribute("data-ps", d.key);
      if (d.off) { sbin.appendChild(sc); return; }
      var r = el("div", "ptsrow"); r.setAttribute("data-ps", d.key); r.appendChild(sc);
      if (d.rows.length && !d.seq) { var w = el("div", "ptrws"), z = el("div", "dzone exz ptrz"), zo = el("div", "dzone exz exoff ptrz ptroff"), lb = el("div", "ptrofl"); z.setAttribute("data-ps", d.key); zo.setAttribute("data-ps", d.key); zo.setAttribute("aria-label", C.tray);
        d.rows.forEach(function (rw) { var c = pfChipB("ptrc", rw.icon ? rw.icon.cloneNode(true) : null, rw.name, "ptRow", { name: rw.name }, "ptr|" + d.key + "|" + rw.key); c.setAttribute("data-row", rw.key); (rw.off ? zo : z).appendChild(c); });
        [[z, true], [zo, false]].forEach(function (Z) { pfDrop(Z[0], function (dd, e) { if (dd[0] !== "ptr" || dd[1] !== d.key || !dd[2]) return false; var at = Z[1] ? pfAt(Z[0], e, dd[2]) : 0;
          pfPut(k, v, blk, function (T) { var on = keys(d.rows, true).filter(function (q) { return q !== dd[2]; }), off = keys(d.rows, false).filter(function (q) { return q !== dd[2]; });
            if (Z[1]) on.splice(Math.min(at, on.length), 0, dd[2]); else off.push(dd[2]); T.rows[d.key] = on.concat(off); T.roff[d.key] = off; }); }); });
        w.appendChild(z); lb.appendChild(el("span", "dzl", C.tray)); lb.appendChild(zo); w.appendChild(lb); r.appendChild(w); }
      pfDrop(r, function (dd, e) { if (dd[0] !== "pts" || !dd[1]) return false; if (dd[1] === d.key) return; var bx = r.getBoundingClientRect(); moveSec(dd[1], d.key, e.clientY > bx.top + bx.height / 2); });
      list.appendChild(r); });
    pfDrop(sbin, function (dd) { if (dd[0] !== "pts" || !dd[1]) return false; moveSec(dd[1], null); });
    var sb = el("div", "ptsbin"); sb.appendChild(el("span", "dzl", C.tray)); sb.appendChild(sbin); po.appendChild(list); po.appendChild(sb);
    /* SHOW: what each drawn row shows — its icon, its label, its value, or less */
    var ps = pane("show"), anyR = false;
    D.secs.forEach(function (d) { var rs = d.rows.filter(function (x) { return !x.off; }); if (d.off || !rs.length || d.node.classList.contains("ptdiag") || d.node.querySelector(".ptrt")) return; anyR = true;   /* D-114: a node's look is its style's */ ps.appendChild(el("h5", "exsh2 ptsh", d.name));
      rs.forEach(function (rw) { var r = el("div", "expr"), h = el("span", "exprn"), o = el("div", "opts exforms"); r.setAttribute("data-ps", d.key); r.setAttribute("data-row", rw.key);
        if (rw.icon) h.appendChild(rw.icon.cloneNode(true)); h.appendChild(el("span", null, rw.name)); r.appendChild(h); o.setAttribute("role", "radiogroup"); o.setAttribute("aria-label", rw.name);
        PFORMS.forEach(function (fm) { var b = xAct("opt exo exi", PICON[fm], "ptForm", { name: rw.name, v: C.forms[fm].name }, function () { pfPut(k, v, blk, function (T) { T.form[d.key + "/" + rw.key] = fm; }); });
          b.setAttribute("role", "radio"); b.setAttribute("data-pform", d.key + "/" + rw.key); b.setAttribute("data-v", fm); b.setAttribute("aria-checked", rw.form === fm ? "true" : "false"); if (fm === rw.form0) b.setAttribute("data-pick", "true"); o.appendChild(b); });
        r.appendChild(o); ps.appendChild(r); }); });
    if (!anyR) ps.appendChild(el("p", "exhint", C.noRows));
    /* LAYOUT: per section that names its rows or its lines, the names beside or above */
    var pl = pane("layout"), anyL = false;
    var cpd = D.secs.filter(function (d) { return !d.off && d.node && d.node.hasAttribute("data-cp"); })[0]; if (cpd) { pl.appendChild(pfCpRow(cpd, k, v, blk)); anyL = true; }   /* D-134: one row for the view's chips, above its sections' */
    D.secs.forEach(function (d) { var wy = +d.node.getAttribute("data-nw") > 1, nm = !d.node.querySelector(".ptrt") && (d.kind === "lines" || d.node.classList.contains("ptdiag") || d.rows.some(function (x) { return !x.off; })); if (d.off || !(nm || wy)) return; anyL = true;   /* D-118: the diagram keeps its row (and its glyphs) with every kind taken out */
      if (!nm) { pl.appendChild(pfWgRow(d, k, v, blk)); if (d.node.querySelector(".ptrt")) pl.appendChild(pfOpRow(d, k, v, blk)); return; }   /* D-124: the lanes' icons have no names to lay out; the switch that draws them stays */
      var r = el("div", "expr"), h = el("span", "exprn"), o = el("div", "opts exforms"); r.setAttribute("data-ps", d.key); h.appendChild(pfSecIco(d)); h.appendChild(el("span", null, d.name)); r.appendChild(h);
      o.setAttribute("role", "radiogroup"); o.setAttribute("aria-label", d.name);
      (d.kind === "lines" ? PLAYS.slice(0, 2) : PLAYS).filter(function (L0) { return pfLayOk(L0, d); }).forEach(function (L0) { var b = xAct("opt exo exi", PLICO[L0] || (L0 === "cells" ? XICON.lay.wrap : XICON.card[L0 === "beside" ? "cols" : "rows"]), PDIAG.indexOf(L0) >= 0 ? "ptSty" : "ptLay", { name: d.name, v: C.lays[L0].name }, function () { pfPut(k, v, blk, function (T) { T.lay[d.key] = L0; }); });
        b.setAttribute("role", "radio"); b.setAttribute("data-play", d.key); b.setAttribute("data-v", L0); b.setAttribute("aria-checked", d.lay === L0 ? "true" : "false"); if (d.lay0 === L0) b.setAttribute("data-pick", "true"); o.appendChild(b); });
      r.appendChild(o); pl.appendChild(r); if (d.node.classList.contains("ptdiag")) pl.appendChild(dgShow(d, k, v, blk)); if (+d.node.getAttribute("data-nw") > 1) pl.appendChild(pfWgRow(d, k, v, blk)); });
    if (!anyL) pl.appendChild(el("p", "exhint", C.noLay));
    show();
    var cp = el("div", "excp"), code = el("code", "exptline", pfCopy(k, v, D)), said = el("span", "said"); code.hidden = true;   /* the line is not shown — the button copies it whole (L-36); its own class names, so nothing reading the card's controls finds these */
    cp.appendChild(xAct("opt exo exi exptreset", XICON.reset, "ptReset", null, function () { delete XS.pt[k + ":" + v]; xSave(); pfRe(k, blk); }));
    cp.appendChild(xAct("opt exo exi exptcopy", XICON.copy, "ptCopy", null, function () { copyText(code.textContent, said, XW.ctl.copied); })); cp.appendChild(said); cp.appendChild(code); box.appendChild(cp);
    return box; }

  /* a section (or one of its rows) as this element's portrait draws it — a hidden one too, kept when it was taken out — inside copies of the frame and its body */
  function pfPvNode(f, d, rw) { var b = f.querySelector(".ptbody"), fw = f.cloneNode(false), bw = b ? b.cloneNode(false) : el("div", "ptbody"), s;
    fw.removeAttribute("id"); fw.setAttribute("data-box", "grow"); fw.classList.add("expvf");
    if (rw) { s = d.node.cloneNode(false); rw.nodes.forEach(function (r) { s.appendChild(r.cloneNode(true)); }); } else s = d.node.cloneNode(true);
    bw.appendChild(s); fw.appendChild(bw); return fw; }
  /* ══ D-105 · A HOVER FOR EVERY FIELD OF THE PORTRAIT (his: "On the portrait section, we also should have hovers, just like we have in the element. I'm also going to
     choose which hover to keep" · "the hovers there should be by field, including the label … whatever we hover on in the stage, in the label section or in the content
     section, we should hover over the same information for the stage"). A field — a row, a table's line, a cell of the shape, a segment of the wheel, a key — is ONE hover
     target, its label and its value alike (data-tip="pfreg"; nothing inside it hovers on its own). CHANGED 2026-10-13 (D-108): the card is the FIELD's own (CDSPEC.ptfld below), never
     the element's; the rest of this note is what D-105 drew. A field that draws a part of the element hovered the card that part gives
     on the block (PFMAP: a row's key → its region and part; a line, a cell or a segment → the mark of the strip at its index; a pattern's row → its chip) — the block's own
     card while the element's switch for that part is off, as the stage's is by default (D-093), its part's card once he turns it on; a field the
     block has no part for hovers a card of its own — its glyph, its value in full, its label (pfOwnCard). The PARTS tab gives each section and each row a hover switch, on
     by default; off, its fields hover nothing (T.hov keeps only the ones he turned off). ══ */
  var PFMAP = {
    table: { entity: ["part", "ent"], model: ["items", "model"], channel: ["head", "rw"] },
    schema: { channel: ["head", "dir"], entity: ["part", "ent"], file: ["items", "via"] },
    fn: { role: ["head", "role"], dgFn: ["head", "role"], level: ["items", "via"], file: ["items", "file"], size: ["part", "count"], commits: ["part", "commit"] },
    end: { status: ["head", "status"], meaning: ["head", "status"], dgEnd: ["head", "status"], ways: ["part", "count"], stage: ["part", "stage"], where: ["items", "via"], how: ["items", "how"], check: ["part", "check"], code: ["part", "code"], form: ["part", "form"], decl: ["part", "decl"],
      "ln-ans": ["head", "status"], "ln-ansBare": ["head", "status"], "ln-x-declared": ["part", "decl"], "ln-x-undeclared": ["part", "decl"], "ln-chk": ["part", "check"], "ln-code": ["part", "code"],
      "ln-xcatch": ["items", "how"], "ln-by": ["items", "how"], "ln-inCall": ["items", "how"], "ln-ret": ["items", "via"] },   /* D-115: a line that states a part's very fact is that part; the rest are their own (a wrong part would light a wrong mark) */
    test: { name: ["part", "name"], file: ["items", "file"], state: ["head", "state"], role: ["part", "role"], asserts: ["part", "asserts"], sends: ["part", "sends"] },
    gate: { role: ["head", "role"], where: ["items", "fn"], file: ["items", "via"], cond: ["part", "cond"], gives: ["part", "effect"], level: ["items", "level"] },
    hook: { role: ["head", "role"], fkind: ["part", "fkind"], file: ["items", "file"], send: ["items", "sends"], react: ["items", "marks"] },
    inf: { kind: ["part", "ikind"], lives: ["head", "life"], set: ["items", "set"], by: ["items", "set"], read: ["items", "marks"] } };
  /* where a field's line sits in the element's strip: a column (the table's own, then the model's), a test's step; -1 = no mark */
  function pfMarkAt(k, c, n) { if (n.hasAttribute("data-col")) { var nm = n.getAttribute("data-col"), cs = (c.cols || []).map(function (f) { return f[0]; });
      if (k === "table") cs = cs.concat((c.more || []).map(function (f) { return Array.isArray(f) ? f[0] : f; })); return cs.indexOf(nm); }
    return n.hasAttribute("data-step") && k === "test" && (c.calls || []).length ? +n.getAttribute("data-step") : -1; }
  function pfHovTag(b, k, c, it) { var M = PFMAP[k] || {}, seen = {}, nt = 0, nm = cdMarkN(k, c, it);
    var mk = function (n, reg, rp, ri) { n.setAttribute("data-tip", "pfreg"); n.setAttribute("data-preg", reg); n.setAttribute("data-prp", rp); n.setAttribute("data-pri", String(ri || 0));
      [].forEach.call(n.querySelectorAll("[data-tip]"), function (x) { x.removeAttribute("data-tip"); }); };
    [].forEach.call(b.querySelectorAll(".rcrow, .fld, .shcell, .wseg, .krow"), function (n) {
      if (n.classList.contains("rcrow") && n.hasAttribute("data-mark")) { var mi = +n.getAttribute("data-mark"); return mi < nm ? mk(n, "items", "marks", mi) : mk(n, "part", "pfown", 0); }   /* D-107: a step of the first way */
      if (n.classList.contains("rcrow")) { var q = n.getAttribute("data-row") || "row", i = seen[q] = seen[q] == null ? 0 : seen[q] + 1, m = M[q];
        if (/^pat-/.test(q)) { seen._pat = seen._pat == null ? 0 : seen._pat + 1; return mk(n, "items", "pat", seen._pat); }
        if (m && m[1] === "marks") return i < nm ? mk(n, "items", "marks", i) : mk(n, "part", "pfown", 0);
        return m && (m[1] !== "sends" || i === 0) ? mk(n, m[0], m[1], 0) : mk(n, "part", "pfown", 0); }   /* the block's sends card is the first send's */
      if (k === "fn" && n.hasAttribute("data-table")) return nt < nm ? mk(n, "items", "marks", nt++) : mk(n, "part", "pfown", 0);
      var ri = pfMarkAt(k, c, n); mk(n, ri >= 0 && ri < nm ? "items" : "part", ri >= 0 && ri < nm ? "marks" : "pfown", ri >= 0 ? ri : 0); }); }
  /* his switches: a section off takes every hover in it away, a row off its own lines' */
  function pfHovOff(D, T) { var strip = function (n) { [n].concat([].slice.call(n.querySelectorAll('[data-tip="pfreg"]'))).forEach(function (x) { if (x.getAttribute("data-tip") === "pfreg") { x.removeAttribute("data-tip"); x.setAttribute("data-phoff", ""); } }); };
    D.secs.forEach(function (d) { d.hov = T.hov[d.key] !== 0; d.rows.forEach(function (rw) { rw.hov = T.hov[d.key + "/" + rw.key] !== 0; if (!rw.hov) rw.nodes.forEach(strip); }); if (!d.hov) strip(d.node); }); }
  /* ══ D-108 · A FIELD HOVERS ITS OWN CARD (his: "the hovers that we do in the portrait should be only for the fields that we are hovering over, not showing everything in
     the hover. That's not the idea at all … in the portrait, we are seeing what we show when we hover over the element in the card. We don't want to repeat the same
     information again. We just want to give a little bit more context about any field that we can hover over"): the house card of the FIELD, never the element's — its glyph
     and its name (its label; a line's or a mark's own name), its section in the head's corner, one line of what the field tells about the element (PF.fp, else the part's own
     sentence), then at most PFMORE lines of its part's card that the portrait does not already show (pfSaid: the line whole in the portrait's words, or every word of it
     there). The field's value is never said again: the portrait shows it. ══ */
  var PFTOK = /[\s·:,;()\[\]"“”‘’→←\/]+/, PFSTOP = { line: 1, the: 1, a: 1, an: 1, of: 1, "in": 1, by: 1, at: 1, to: 1, and: 1, is: 1, it: 1, its: 1, on: 1, or: 1 }, PFMORE = 3;
  function pfShown(f) { var r = ((f && f.querySelector(".ptbody")) || f || document.body).cloneNode(true), hh = f && f.querySelector(".expfhd"), n, a = [], Sh = { all: "", tok: {} };
    if (hh) { var w = el("div"); w.appendChild(hh.cloneNode(true)); w.appendChild(r); r = w; }   /* D-117: an ending's code and words now sit in the head, still text the portrait shows, so a card never repeats them · D-131: every kind's name does */
    [].forEach.call(r.querySelectorAll("wbr, .ptrtd"), function (x) { x.remove(); }); r.normalize();   /* (D-125: an open step's detail is not the portrait's) a name the page breaks at its wrap points reads as one word again */
    var tw = document.createTreeWalker(r, NodeFilter.SHOW_TEXT); while ((n = tw.nextNode())) pfAdd(Sh, n.nodeValue); return Sh; }
  function pfAdd(Sh, s) { s = String(s || "").replace(/\s+/g, " ").trim().toLowerCase(); if (!s) return; Sh.all += " · " + s; s.split(PFTOK).forEach(function (x) { if (x) Sh.tok[x] = 1; }); }
  function pfSaid(Sh, s) { s = String(s || "").replace(/\s+/g, " ").trim().toLowerCase(); if (s.length < 2 || Sh.all.indexOf(s) >= 0) return true;
    var t = s.split(PFTOK).filter(function (x) { return x && !PFSTOP[x]; }); return !t.length || t.every(function (x) { return Sh.tok[x]; }); }
  function pfFieldKey(n) { if (n.classList.contains("rcrow")) { var q = n.getAttribute("data-row") || "row"; return q.indexOf("pat-") === 0 ? "pat" : q; }
    if (n.classList.contains("fld")) { var t = n.closest(".rctab"); return "fld:" + ((t && t.getAttribute("data-tk")) || "steps"); } return n.classList.contains("krow") ? "key" : "mark"; }
  /* what the field's part says on its own card, less what the portrait already shows: [lines, rows, the part's own name, its glyph] */
  function pfMore(S1, Sh) { if (!S1) return [[], [], null, null]; var d = el("div"); d.innerHTML = card(S1.ck, S1); var r = d.firstElementChild, id = [], fx = [];
    var T = function (x) { var c = x.cloneNode(true), tw, t, a = []; [].forEach.call(c.querySelectorAll("wbr"), function (w) { w.remove(); }); c.normalize(); tw = document.createTreeWalker(c, NodeFilter.SHOW_TEXT);
        while ((t = tw.nextNode())) a.push(t.nodeValue); return a.join(" ").replace(/\s+/g, " ").trim(); }, keep = function (y) { return !y.classList.contains("cdi") && T(y); };   /* a label and its value are two words, never one */
    var take = function (x) { if (id.length + fx.length >= PFMORE || x.hidden || !T(x)) return;
      if (x.classList.contains("cdr")) { [].slice.call(x.children).forEach(function (y) { if (keep(y) && pfSaid(Sh, T(y))) y.remove(); }); if (![].some.call(x.children, keep)) return; }   /* a row of pills keeps the pills the portrait lacks */
      else if (pfSaid(Sh, T(x))) return;
      (x.classList.contains("cdl") ? id : fx).push(x); };
    if (r) [].slice.call(r.children).forEach(function (x) { if (x.matches(".cdh, .cdsep, .cdfoot")) return; if (x.matches(".cdl, .cdr, .cdw")) take(x); else [].slice.call(x.children).forEach(take); });
    var nm = r && r.querySelector(".cdh b"), g = r && r.querySelector(".cdh .cdg svg"); return [id, fx, nm ? T(nm) : null, g]; }
  function pfRegion(t) { var f = t.closest(".expf"); if (!f) return null; var k = f.getAttribute("data-pt"), id = f.getAttribute("data-ptid"), ep = f.getAttribute("data-ptep"), r = BYID[ep],
      e = ((r && r.ex[k]) || []).filter(function (x) { return x[0] === id; })[0], rp = t.getAttribute("data-prp"); if (!e) return null;
    var S1 = rp === "pfown" ? null : cdRegionOf(k, { k: k, id: id, role: e[1], ep: ep, o: e[2] }, t.getAttribute("data-preg"), rp, +t.getAttribute("data-pri") || 0, null);   /* the part it draws, whatever the element's own switch says: the switch is the element's card's */
    return { t: t, ik: null, key: null, ck: "ptfld", bk: k, c: null, it: null, X: {}, P: { name: "", kind: "", b: [], c: [], g: [], n: "" }, foot: null, bench: true, pn: t, part: S1 }; }
  CDSPEC.ptfld = function (S0) { var n = S0.pn, k = S0.bk, Sh = pfShown(n.closest(".expf")), q = pfFieldKey(n), sec = n.closest(".rctab, .exptsec"), lab = n.querySelector(":scope > .k");
    var T = function (x) { return x ? x.textContent.replace(/\s+/g, " ").trim() : ""; }, sn = sec ? (sec.getAttribute("data-pn") || "").trim() : "", fn = n.querySelector(".fn");
    var fp = PF.fp || {}, lk = n.getAttribute("data-lk"), ln = lk == null ? null : (fp.ln || {})[lk] || (fp.lnsec || {})[(sec && sec.getAttribute("data-ps") || "").replace(/-\d+$/, "")];   /* D-115: a line's own, else its section's */
    var pl = (fp[k] || {})[q] || ln || ((XW.parts[k] || {})[n.getAttribute("data-prp")] || {}).plain; pfAdd(Sh, pl); pfAdd(Sh, T(lab) || n.getAttribute("data-pfn"));   /* nor what the card's own line and name say */
    var vd = n.hasAttribute("data-voc") ? pfVocDef(n) : null, vl = vd ? cdLine("voc", "pg:tag", vd) : null; pfAdd(Sh, vd);   /* D-127: what our word means here, right under what the field tells */
    var M = pfMore(S0.part, Sh), dw = n.getAttribute("data-dgw"), dl = dw && !pfSaid(Sh, dw) ? cdLine("dgw", "doc", dw) : null;   /* D-114: a diagram node cuts its words; the whole is its card's */
    var wn = n.querySelector(":scope > .ptwn"), wa = wn ? wn.getAttribute("aria-label") : n.getAttribute("data-wn"), wl = wa ? cdLine("ways", "journey", wa) : null;   /* D-123: a step drawn once says which ways take it (D-124: a lane's step, by its attribute) */
    while ((vl ? 1 : 0) + (dl ? 1 : 0) + (wl ? 1 : 0) + M[0].length + M[1].length > PFMORE && M[0].length + M[1].length) (M[1].length ? M[1] : M[0]).pop();
    var g = n.querySelector(".rci svg") || n.querySelector(".c-f svg") || (n.tagName.toLowerCase() === "svg" ? null : n.querySelector("svg")) || M[3];
    var F = { name: T(lab) || n.getAttribute("data-pfn") || M[2] || T(fn) || T(n).slice(0, 60) || W.unknown, kind: sn && sn.length <= 24 ? sn : XW.kinds[k].name, ident: [], chips: [], count: null, marks: [], joins: [], facts: M[1], foot: null, countIcon: "layers" };
    F.glyph = g ? g.cloneNode(true) : cdSvg("doc", null, 16); F.glyph.setAttribute("width", 16); F.glyph.setAttribute("height", 16);
    if (pl) F.ident.push(cdLine("plain", "info", pl)); if (vl) F.ident.push(vl); if (dl) F.ident.push(dl); if (wl) F.ident.push(wl);
    if (n.classList.contains("ptrn")) F.foot = n.getAttribute("aria-pressed") === "true" ? PF.way.rtFootX : PF.way.rtFoot;   /* D-125: a lane's step says what its click does */
    F.ident = F.ident.concat(M[0]); return F; };
  /* ══ D-107 · A VIEW'S SQUARE HOVERS A CARD (his: "The hover format for the buttons that allow us to change the different views in the portrait section should be the same as
     the hover format we have for everything else inside the sections" · "any text … If it's related to any of the options in place, it should be on the hover, not there
     occupying vital space on the way section"): the house card — the view's glyph and its name as he picked it, what it draws in one line, where it is drawn from (the lab's own,
     the bench's facts, or the lab's record pattern for a kind it opens none for — the line that sat in the frame), then the sections it draws for this element as he has it
     tailored, each with its count. Those lines speak of the page itself, so the guard's page-words rule leaves them (data-page). ══ */
  function pfViewSubject(t) { var f = t.closest(".expf"), v = t.getAttribute("data-pv"); if (!f || !PF.v[v]) return null;
    return { t: t, ik: null, key: null, ck: "ptview", bk: f.getAttribute("data-pt"), c: null, it: null, X: {}, P: { name: "", kind: "", b: [], c: [], g: [], n: "" }, foot: null, bench: true, pv: v, pf: f }; }
  function pfViewSecs(k, v, f) { var id = f.getAttribute("data-ptid"), S1 = id ? cdBlockOf(f, k, id, f.getAttribute("data-ptep"), null) : null; if (!S1) return [];
    var b0 = el("div", "ptbody"); PFV[k][v](b0, S1.c, S1.it, S1, XS.col[k].look);
    return pfTailor(b0, k, v).secs.filter(function (d) { return !d.off; }).map(function (d) { return [d, d.node.querySelectorAll(".rcrow, .fld, .shcell, .wseg, .krow").length]; }); }
  CDSPEC.ptview = function (S0) { var k = S0.bk, v = S0.pv, src = !PTLAB[k] ? fill(PW.approx, { kind: XW.kinds[k].name }) : PTLABV[k] && PTLABV[k].indexOf(v) < 0 ? PF.src.bench : PF.src.lab;
    var F = { name: pfVName(k, v), kind: PF.view, ident: [], chips: [], count: null, marks: [], joins: [], facts: [], foot: null, countIcon: "layers", glyph: xSvg(PF.v[v].icon, 16, "currentColor"), aboutTop: true };
    F.ident.push(cdLine("plain", "info", (PF.vk || {})[k + ":" + v] || PF.v[v].plain));   /* D-141: a kind that draws a view its own way says so */ var ls = cdLine("src", "doc", src); ls.setAttribute("data-page", ""); F.ident.push(ls);
    pfViewSecs(k, v, S0.pf).forEach(function (q) { var l = cdLine("sec", pfSecIco(q[0], 14), q[0].name + (q[1] ? " · " + q[1] : "")); l.setAttribute("data-page", ""); F.ident.push(l); });
    return F; };
  /* ══ D-135 · A SECTION'S TITLE HOVERS A CARD (his: "in both titles … we need some hover information about the title itself. This will probably be a constant for the titles"):
     the section's own icon and its name, what it holds in one line, then a line for each kind of link it shows with how many — a call in the body, FastAPI's Depends, a binding ══ */
  /* ══ D-140 · EVERY KIND'S SECTIONS AS A FUNCTION'S. His: "based on the modifications we have done on endings and functions let's do same kind of changes and enable
     options to customize the other elements" — first, what needs no choice of content: each section of a table, a schema, a test, a gate, a hook and an in-flight value
     takes D-135's stripe, title icon and title card, by what it holds: what reaches the element (in), what the element reaches (out), its own work (own, in the colour its
     glyph wears). A table's section has no title line, its header row its names: the icon and the card sit on the header's first cell. Its facts, a pattern and the tests
     stay plain, as a function's Record and Tests do ══ */
  var PSK = { table: { fields: "own", out: "out", "in": "in", uq: "own" }, schema: { fields: "own" }, test: { proves: "out", steps: "out" },
    gate: { before: "in", checks: "own", gives: "out" }, hook: { screens: "in", before: "in", sends: "out", checks: "own", react: "own", refresh: "out", gives: "out" }, inf: { before: "in", checks: "own", reads: "out", gives: "out" } };
  var PSIQ = ":scope > .ptsec > .fnsi svg, :scope > .rctab > .rcth > .c-f > .fnsi svg";
  function pfKCol(k, c, it) { return k === "table" ? c.ec || "var(--accent)" : k === "schema" ? EX.col.kind.schema : k === "test" || k === "inf" ? xKindCol(k, c) : k === "gate" ? EX.col.opc.gate : k === "hook" ? EX.col.hrole[it.role] || EX.col.kind.hook : null; }   /* the colour its glyph wears (pfGlyph) */
  function pfSecHds(b, k) { var M = PSK[k]; if (!M) return;
    [].forEach.call(b.querySelectorAll(".exptsec[data-ps]"), function (s) { var q = M[s.getAttribute("data-ps")], h; if (!q || s.hasAttribute("data-fnsk")) return; s.setAttribute("data-fnsk", q);
      h = s.querySelector(":scope > .ptsec") || s.querySelector(":scope > .rctab > .rcth > .c-f"); if (!h) return;
      var i = el("span", "fnsi"); i.appendChild(fnIco(FNSI[q], 14)); h.insertBefore(i, h.firstChild); h.setAttribute("data-tip", "ptsec"); }); }
  function pfSecSubject(t) { var f = t.closest(".expf"), s = t.closest(".exptsec"), q = s && (s.getAttribute("data-ps") || "").replace(/-\d+$/, ""), k = f && f.getAttribute("data-pt"); if (!s || !(((PF.sh || {})[k] || {})[q])) return null;
    return { t: t, ik: null, key: null, ck: "ptsec", bk: k, c: null, it: null, X: {}, P: { name: "", kind: "", b: [], c: [], g: [], n: "" }, foot: null, bench: true, ps: q, sec: s }; }
  CDSPEC.ptsec = function (S0) { var s = S0.sec, H = PF.sh, rs = [].filter.call(s.children, function (r) { return r.classList.contains("rcrow"); }), ic = s.querySelector(PSIQ);
    var F = { name: s.getAttribute("data-pn") || S0.ps, kind: H.kind, ident: [cdLine("plain", "info", H[S0.bk][S0.ps])], chips: [], count: null, marks: [], joins: [], facts: [], foot: null, countIcon: "layers", glyph: ic ? ic.cloneNode(true) : cdSvg("doc", null, 16), aboutTop: true };
    F.glyph.setAttribute("width", 16); F.glyph.setAttribute("height", 16);
    if (/^(callers|calls)$/.test(S0.ps)) { var n = { calls: 0, depends: 0, binds: 0 }; rs.forEach(function (r) { var g = r.querySelector(".fnrel"); if (r.getAttribute("data-row") !== "route" && !r.hasAttribute("data-fnl0")) n[g ? g.getAttribute("data-rel") : "calls"]++; });
      Object.keys(n).forEach(function (q) { if (n[q]) F.ident.push(cdLine("rel", q === "calls" ? xSvg("function", 14, "currentColor") : fnIco(FNREL[q], 14), dgN(H.rel[q], n[q]))); }); }
    else { if (!rs.length) rs = s.querySelectorAll(":scope > .rctab > .fld, :scope > .krow"); if (rs.length) F.ident.push(cdLine("rows", "layers", dgN(H.rows, rs.length))); }   /* D-140: a table's lines, a lane's keys */
    return F; };
  var PFV = { table: { record: pfTblRecord, shape: pfTblShape, wheel: pfTblWheel, keys: pfTblKeys }, schema: { record: pfSchRecord }, fn: { over: fnOver, calls: fnCalls, data: fnData, decides: fnDecides, tests: fnProof, record: pfFnRecord },
    end: { exit: pfExit, way: pfEndWay, answer: pfEndAnswer, proof: pfEndProof }, test: { "case": pfCase }, gate: { record: pfGate }, hook: { record: pfHook }, inf: { record: pfInf } };
  window.__allepPort = { frame: pfFrame, ctl: pfCtl, views: PTV, lab: PTLAB, look: pfLook };
