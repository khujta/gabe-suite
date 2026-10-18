  /* ══ D-109 · A CONTROL SAYS WHAT IT DOES, AND LIGHTS WHAT IT CHANGES (his: "When we hover over an option, we see what that option is about … whether it is the button to
     hide it, the label, the button to change the hover, or the order section … Whenever we are going to modify something, we should highlight it in the portrait, in the element
     itself, and in the other section of the configuration. Whenever we are pondering modifying something, I want to immediately see the control that I am navigating over and
     what it is going to affect"). Every control of the bench hovers the house card (CDSPEC.knob): its own glyph and its name, where it sits in the head's corner, what it does
     to the thing it names, what it is now, then what it changes. While the pointer or the keyboard rests on a control, what it changes is lit where it is drawn — in the
     portrait, on the element (the tailoring row's and its column's), in the other side's controls — and the control itself is ringed; an option of the row picks whether the
     rest dims (my pick), stays as it is, or nothing is lit. The role chips and a column's owner mark keep their one-line hovers: what they say is each kind's plain line, which a
     card never carries (P1.1). Each card names its own target and its own state, so no sentence repeats unchanged across the controls (S4-33). Inlined after _ae-port.js. ══ */
  var KN = XW.knob, KNKEY = "gabe:allep:knob:v1", KNT = null, KNH = null, KNL = [], KNXY = [0, 0], KNMAX = 4;
  var KNSEL = ".exctl button, .exctl select, .exctl .exrg, .exctl .exprn, .exctl .extab, .expctl button, .expctl select, .expctl .exprn, .expctl .exptab, .exahd .opt, .exhd .extailor, .exhd select, .exsel .opt, .exsel .exstep, .exsel select, #exbar .opt";
  var KNTIP = { exctl: 1, exopt: 1, exyn: 1, expart: 1, exknob: 1 };
  var KNSVG = [["fill", "none"], ["stroke", "currentColor"], ["stroke-width", "2"], ["stroke-linecap", "round"], ["stroke-linejoin", "round"]];
  var KNICO = { pt: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M4 8h16M8 12h8M8 16h5"/>', el: '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M7 10h6M7 14h10"/>',
    no: '<circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16v.5"/>', now: '<circle cx="12" cy="12" r="4"/>', size: '<path d="M3 19l5-14 5 14M5 14h6"/><path d="M15 19l3-8 3 8M16 16h4"/>',
    marks: '<rect x="3" y="9" width="5" height="6" rx="1"/><rect x="10" y="9" width="5" height="6" rx="1"/><rect x="17" y="9" width="4" height="6" rx="1"/>' };
  var KNDIM = { blk: "[data-part], .sqs > *", body: ".exptsec, .rcrow, .rctab, .fld, .shcell, .wseg, .krow" };
  /* D-110: the look (before · after) · D-121: the lab's look grouped · and what a control lights, remembered per viewer on a key of their own */
  XICON.skin = { lab: '<rect x="4" y="4" width="16" height="16" rx="1"/><path d="M4 9h16"/><path d="M8 13h8M8 16h5"/>', grp: '<rect x="3" y="3" width="18" height="18" rx="1" opacity=".45"/><rect x="6" y="6" width="12" height="5" rx="1"/><rect x="6" y="13" width="12" height="5" rx="1"/>', apple: '<rect x="4" y="4" width="16" height="16" rx="5"/><path d="M8 11h8" stroke-width="2.6"/><path d="M8 15h5"/>' };
  XICON.lit = { dim: '<rect x="3" y="3" width="18" height="18" rx="2" opacity=".35"/><rect x="7" y="9" width="10" height="6" rx="1.5"/><path d="M12 2v2M12 20v2"/>',
    ring: '<rect x="3" y="3" width="18" height="18" rx="2"/><rect x="7" y="9" width="10" height="6" rx="1.5"/>', off: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M4 20L20 4"/>' };
  (function () { var o = null; try { o = JSON.parse(window.localStorage.getItem(KNKEY) || "null"); } catch (e) {}
    XS.skin = o && PF.skin.opts[o.skin] ? o.skin : PF.skin.pick; XS.lit = o && PF.lit.opts[o.lit] ? o.lit : PF.lit.pick; knMark(); })();
  function knMark() { var h = document.documentElement; h.setAttribute("data-skin", XS.skin); h.setAttribute("data-lit", XS.lit); }
  function knSave() { if (!KNKEY || !XS.skin) return; try { window.localStorage.setItem(KNKEY, JSON.stringify({ skin: XS.skin, lit: XS.lit })); } catch (e) {} }   /* xSave calls it */

  /* ── which node is a control: the control itself, a pick's label for its select or range; a role chip or an owner mark is not one ── */
  function knOf(n) { var t = n && n.closest ? n.closest(KNSEL) : null; if (!t || !t.closest("#sec-ex")) return null;
    if (t.matches("select, input") && t.parentNode && t.parentNode.classList.contains("exrg")) t = t.parentNode;
    var k = t.getAttribute("data-tip"); return k && !KNTIP[k] ? null : t; }
  function knTag(t) { if (t && !t.hasAttribute("data-tip")) t.setAttribute("data-tip", "exknob"); return t; }
  function knReal(t) { return t.matches(".ptname .exprn") ? t.parentNode.querySelector(".ptnsel") || t : t; }   /* the view's name: its label speaks for its select */
  function knV(b) { return b.getAttribute("data-v") || b.getAttribute("data-xhere") || b.getAttribute("data-xcard"); }
  function knRadio(t) { var c = [].filter.call(t.parentNode.children, function (b) { return b.getAttribute("aria-checked") === "true"; })[0]; return c ? knV(c) : null; }
  function knOpt(s) { var o = (s.options[s.selectedIndex] || {}).text || ""; return o.length > 60 ? o.slice(0, 58) + "…" : o; }

  /* ── the portrait's model (pfTailor): its sections, their rows, the nodes of each, a taken-out one too ── */
  function knModel() { var f = document.querySelector("#exact .expf"); return f && f._pt ? f._pt : null; }
  function knSec(D, key) { return D ? D.secs.filter(function (d) { return d.key === key; })[0] || null : null; }
  function knRow(d, key) { return d ? d.rows.filter(function (x) { return x.key === key; })[0] || null : null; }
  function knNodes(D, u) { var q = u.split("/"), d = knSec(D, q[0]); if (!d) return []; if (q.length < 2) return [d.node]; var rw = knRow(d, q[1]); return rw ? rw.nodes : []; }
  function knUName(D, u) { var q = u.split("/"), d = knSec(D, q[0]); if (!d) return u; var rw = q.length > 1 ? knRow(d, q[1]) : null; return rw ? d.name + " › " + rw.name : d.name; }
  /* a unit of the portrait's controls: a section ("sec") or one of its rows ("sec/row") */
  function knUnit(t) { var c = t.closest(".ptrc"); if (c) { var z = c.closest("[data-ps]"); return z ? z.getAttribute("data-ps") + "/" + c.getAttribute("data-row") : null; }
    var s = t.closest(".ptsc"); if (s) return s.getAttribute("data-ps");
    var r = t.closest(".exptr[data-ps], .expr[data-ps], .ptdgb[data-ps], .ptdgk[data-ps]"); return r ? r.getAttribute("data-ps") + (r.hasAttribute("data-row") ? "/" + r.getAttribute("data-row") : "") : null; }
  /* the element's parts a unit draws (the fields' data-prp, D-105): a mark by its place in the strip */
  function knPrp(nodes) { var o = []; nodes.forEach(function (n) { [n].concat([].slice.call(n.querySelectorAll("[data-prp]"))).forEach(function (x) { var p = x.getAttribute("data-prp"); if (!p || p === "pfown") return;
      var q = p === "marks" ? "marks:" + (x.getAttribute("data-pri") || 0) : p; if (o.indexOf(q) < 0) o.push(q); }); }); return o; }
  /* the units that draw one of the element's parts */
  function knUnitsOf(D, P) { var o = []; if (!D || !P.length || P.indexOf("*") >= 0) return o;
    var want = function (x) { var p = x.getAttribute("data-prp"); return !!p && (P.indexOf(p) >= 0 || p === "marks" && P.some(function (q) { return q.indexOf("marks") === 0; })); },
      any = function (n, own) { return (want(n) && (!own || !n.classList.contains("rcrow"))) || [].some.call(n.querySelectorAll("[data-prp]"), function (x) { return (!own || !x.closest(".rcrow")) && want(x); }); };
    D.secs.forEach(function (d) { d.rows.forEach(function (rw) { if (rw.nodes.some(function (n) { return any(n, false); })) o.push(d.key + "/" + rw.key); }); if (any(d.node, true)) o.push(d.key); });
    return o; }

  /* ── what a control changes: the element's parts (P, "*" = the whole element), the portrait's units (R, "*" = the whole portrait), the side it sits on ── */
  function knTouch(t0) { var t = knReal(t0), T = { P: [], R: [], col: null, side: null, head: false, aff: null }, row = $("exact"), col = t.closest(".excol"), D = knModel();
    if (!row || !row.contains(t)) { if (col) { T.col = col; T.P = ["*"]; } return T; }                     /* a column's own control: its element */
    if (t.closest(".exahd")) { var g = t.getAttribute("data-xopt"); if (g === "box" || g === "skin") T.R = ["*"]; T.aff = g === "skin" ? "allCards" : g === "at" ? "row" : g === "lit" ? "lights" : null; return T; }
    if (col) { T.P = ["*"]; T.R = ["*"]; return T; }                                                       /* the row's element: which one, so its portrait too */
    if (t.closest(".expctl")) { T.side = "pt"; var u = knUnit(t); if (u) { T.R = [u]; T.P = knPrp(knNodes(D, u)); } else if (t.matches(".exptreset, .exptcopy")) T.R = ["*"]; else if (t.matches(".ptnsel")) T.head = true; return T; }
    if (t.closest(".exctl")) { T.side = "el"; var pr = t.closest("[data-part]"), p = pr ? pr.getAttribute("data-part") : null;
      if (p) T.P = [p]; else if (t.matches(".exreset, .excopy") || t.closest(".exbox")) T.P = ["*"]; else if (t.closest(".exmarks, .exyn")) T.P = ["marks"]; else if (t.closest(".excard")) T.aff = "cards";
      T.R = knUnitsOf(D, T.P); return T; }
    return T; }

  /* ── the lights: ringed where they are drawn, the control itself ringed; in the frame and the blocks that hold one, the rest dims (the option) ── */
  function knOff() { clearTimeout(KNH); KNH = null; if (KNT) KNT.classList.remove("km"); KNT = null; KNL.forEach(function (n) { n.classList.remove("kt", "kd"); }); KNL = []; }
  function knCtlRows(c, u) { var q = u.split("/"), P0 = ".extp:not([hidden]) ", s = '[data-ps="' + q[0] + '"]';
    var sel = q.length < 2 ? [P0 + ".exptr" + s + ":not([data-row])", P0 + ".ptsrow" + s + " > .ptsc", P0 + ".ptsoff > .ptsc" + s, P0 + ".expr" + s + ":not([data-row])"]
      : [P0 + ".exptr" + s + '[data-row="' + q[1] + '"]', P0 + s + ' > .ptrc[data-row="' + q[1] + '"]', P0 + ".expr" + s + '[data-row="' + q[1] + '"]'];
    var r = [].slice.call(c.querySelectorAll(sel.join(", "))); return r.length || q.length < 2 ? r : knCtlRows(c, q[0]); }   /* a row the open tab has no control for lights its section's (LAYOUT lays out a section's rows) */
  /* the units of a container that hold nothing lit fade, top down: a faded one's own units are not faded again */
  function knDim(c, lit, sel) { var o = []; [].forEach.call(c.querySelectorAll(sel), function (n) { if (lit.some(function (l) { return l === n || l.contains(n) || n.contains(l); })) return;
      for (var a = n.parentNode; a && a !== c; a = a.parentNode) if (a.classList && a.classList.contains("kd")) return; n.classList.add("kd"); o.push(n); }); return o; }
  function knLight(t) { knOff(); if (!t) return; KNT = t; t.classList.add("km"); if (XS.lit === "off") return;
    var T = knTouch(t), lit = [], row = $("exact"), inRow = !!(row && row.contains(t)), k = row && row.getAttribute("data-k"), put = function (n) { if (n && lit.indexOf(n) < 0) lit.push(n); };
    var blks = (T.col ? [T.col.querySelector(".blk")] : inRow ? [row.querySelector(".excol[data-clone] .blk"), document.querySelector('#exgrid .excol[data-k="' + k + '"] .blk')] : []).filter(Boolean);
    T.P.forEach(function (p) { blks.forEach(function (b) { if (p === "*") return put(b); var m = /^marks(?::(\d+))?$/.exec(p);
      if (m) { var sq = b.querySelector(".sqs"); return put(sq && m[1] != null && sq.children[+m[1]] ? sq.children[+m[1]] : sq); }
      [].forEach.call(b.querySelectorAll('[data-part="' + p + '"]'), put); }); });
    var f = inRow && row.querySelector(".expf"), body = f && f.querySelector(".ptbody");
    if (body && T.side === "el") T.P.forEach(function (p) { if (p !== "*") [].forEach.call(body.querySelectorAll('[data-prp="' + (p.indexOf("marks") === 0 ? "marks" : p) + '"]'), put); });
    else if (body) T.R.forEach(function (u) { if (u === "*") return put(body); var q = u.split("/"), s = body.querySelector('.exptsec[data-ps="' + q[0] + '"]'); if (!s) return;
      if (q.length < 2) put(s); else [].forEach.call(s.querySelectorAll(s.classList.contains("ptdiag") ? '.rcrow[data-dgk="' + q[1] + '"]' : ':scope > .rcrow[data-row="' + q[1] + '"]'), put); });   /* D-118: a diagram's nodes sit in its zones, found by kind */
    if (T.head && f) put(f.querySelector(".ptbody > .ptvt, .expfhd .ptsub"));   /* D-117 · D-131: a view's name is its body's first line; with nothing drawn, the head's */
    var oc = inRow && (T.side === "pt" ? row.querySelector(".exctl") : T.side === "el" ? row.querySelector(".expctl") : null);   /* the other side's controls */
    if (oc && T.side === "pt") T.P.forEach(function (p) { [].forEach.call(oc.querySelectorAll('.extp:not([hidden]) [data-part="' + (p.indexOf("marks") === 0 ? "marks" : p) + '"]'), put); });
    if (oc && T.side === "el") T.R.forEach(function (u) { knCtlRows(oc, u).forEach(put); });
    lit = lit.filter(function (n) { return n !== t && !n.contains(t) && !t.contains(n); }); lit.forEach(function (n) { n.classList.add("kt"); });
    var dim = []; if (XS.lit === "dim") blks.concat(body ? [body] : []).forEach(function (c) { var own = lit.filter(function (n) { return n !== c && c.contains(n); }); if (own.length) dim = dim.concat(knDim(c, own, c === body ? KNDIM.body : KNDIM.blk)); });
    KNL = lit.concat(dim); }
  function knHover(t) { if (t && t === KNT) { clearTimeout(KNH); KNH = null; return; } if (t) { knLight(t); return; } if (KNT && !KNH) KNH = setTimeout(knOff, 90); }
  /* the card and a name's preview (D-103) never cover each other: the card goes above the name, else under the preview */
  function knPlace() { var b = document.getElementById("expv"); if (!b || b.hidden || tip.getAttribute("data-show") !== "true" || !TIPAT) return;
    var r = b.getBoundingClientRect(), q = tip.getBoundingClientRect(); if (q.right <= r.left || q.left >= r.right || q.bottom <= r.top || q.top >= r.bottom) return;
    var y = TIPAT.getBoundingClientRect().top - q.height - 6; tip.style.top = Math.round(y >= 4 ? y : r.bottom + 6) + "px"; }
  document.addEventListener("mousemove", function (e) { KNXY = [e.clientX, e.clientY]; }, { capture: true, passive: true });
  document.addEventListener("mouseover", function (e) { knHover(knTag(knOf(e.target))); }, true);   /* capture: tagged before the page's hover handler reads data-tip */
  document.addEventListener("mouseover", function (e) { if (knOf(e.target)) requestAnimationFrame(knPlace); });
  document.addEventListener("focusin", function (e) { var t = knTag(knOf(e.target)); if (t) knLight(t); }, true);
  document.addEventListener("focusin", function (e) { var t = knOf(e.target); if (!t || !e.target.matches(":focus-visible")) return; tipShow(t, e); requestAnimationFrame(knPlace); });   /* a keyboard focus: the card, as the pointer gets it */
  document.addEventListener("focusout", function (e) { if (KNT && KNT.contains(e.target)) knHover(null); }, true);
  document.addEventListener("dragend", function () { knOff(); }, true);
  /* a click redraws the controls: the lights and the card follow the control now under the pointer */
  document.addEventListener("click", function (e) { if (!knOf(e.target)) return; setTimeout(function () { var n = knTag(knOf(document.elementFromPoint(KNXY[0], KNXY[1]))); knHover(n);
    if (n && tip.getAttribute("data-show") === "true") { tipShow(n, { target: n }); requestAnimationFrame(knPlace); } }, 40); }, true);

  /* ── the card's words for one control ── */
  function knOpts(t) { var C = PF.ctl, g = t.getAttribute("data-xopt");
    return t.hasAttribute("data-pform") ? C.forms : t.hasAttribute("data-play") ? C.lays : t.hasAttribute("data-xform") ? XW.form : t.hasAttribute("data-xcard") ? XW.cardLay.opts : t.hasAttribute("data-xhere") ? XW.here.opts
      : t.hasAttribute("data-xyn") ? XW.yn.opts : g === "scope" ? XW.opt.scope.opts : g === "width" ? XW.width.opts : g ? (XW.opt[g] || PF[g] || {}).opts : null; }
  function knGroup(t) { var g = t.getAttribute("data-xopt"); return g === "scope" ? XW.opt.scope : g === "width" ? XW.width : g ? XW.opt[g] || PF[g] : null; }
  function knList(a) { return (a.length > KNMAX ? a.slice(0, KNMAX).concat([fill(KN.more, { n: a.length - KNMAX })]) : a).join(" · "); }
  function knPartName(k, p) { var q = String(p).replace(/:.*/, ""); return q === "*" ? KN.aff.block : q === "marks" ? XW.ctl.theMarks : xPartWord(k, q); }
  function knFmtKey(lb) { var M = { edgeSide: XW.ctl.edgeSide, edgePat: XW.ctl.edgePat, edgeW: XW.ctl.edgeW, chipBox: XW.ctl.chipBox, chipFill: XW.ctl.chipFill, cntBox: XW.ctl.cntBox, cntFill: XW.ctl.cntFill,
      enc: XW.ctl.enc, pal: XW.ctl.pal, shape: XW.ctl.shape, hereAt: XW.here.at.label, hereRest: XW.here.rest.label, hereW: XW.here.w }, o = null;
    Object.keys(M).forEach(function (q) { if (M[q] === lb) o = q; }); return o; }
  function knRead(t0) { var t = knReal(t0), C = PF.ctl, ST = KN.st, DO = KN.does, I = { name: "", where: "", does: "", now: "", pick: false, ruled: false, aff: [], glyph: null }, row = $("exact"), D = knModel();
    var pc = t.closest(".expctl"), ec = t.closest(".exctl"), col = t.closest(".excol"), pane = t.closest(".extp"), tab = pane ? pane.getAttribute("data-ptp") || pane.getAttribute("data-tp") : null;
    var k = col ? col.getAttribute("data-k") : row ? row.getAttribute("data-k") : null, kn = k && XW.kinds[k] ? XW.kinds[k].name : "";
    I.where = pc ? (tab ? fill(KN.pt, { v: C.tab[tab].name }) : KN.ptAll) : ec ? (tab ? fill(KN.el, { v: XW.ctl.tab[tab].name }) : KN.elAll) : col ? (col.hasAttribute("data-clone") ? XW.row.col : fill(KN.col, { v: kn })) : t.closest(".exahd") ? XW.row.title : KN.bar;
    var sv = t.matches("select, .exrg") ? null : t.querySelector("svg"); I.glyph = sv ? sv.cloneNode(true) : null;
    var u = pc ? knUnit(t) : null, uq = u ? u.split("/") : null, d = uq ? knSec(D, uq[0]) : null, rw = d && uq.length > 1 ? knRow(d, uq[1]) : null;
    var pr = ec ? t.closest("[data-part]") : null, p = pr ? pr.getAttribute("data-part") : null, pname = p ? knPartName(k, p) : "", nm = pc ? (rw ? rw.name : d ? d.name : "") : pname, on = t.getAttribute("aria-pressed") === "true";
    var R = knOpts(t), v = knV(t), at = pr ? pr.querySelector(".expat") : null, atx = at && at.textContent ? at.textContent : "";
    if (t.matches(".exptab, .extab")) { var tb = t.getAttribute("data-ptab") || t.getAttribute("data-tab"), TW = pc ? C.tab[tb] : XW.ctl.tab[tb]; I.name = TW.name; I.does = TW.plain; I.where = pc ? KN.ptAll : KN.elAll;
      I.now = t.getAttribute("aria-selected") === "true" ? ST.open : ""; I.glyph = xSvg("layers", 16, "currentColor"); }
    else if (t.matches(".expon")) { I.name = nm; I.does = fill(pc ? DO.ptEye : DO.elEye, { v: nm }); I.now = on ? ST.drawn + (atx ? " · " + atx : "") : pc ? ST.out : atx || ST.tray; }
    else if (t.matches(".exhov")) { I.name = nm; I.does = fill(pc ? DO.ptHov : DO.elHov, { v: nm }); I.now = on ? ST.on : ST.off; }
    else if (t.matches(".exprn")) { I.name = nm;
      if (pc) { var fp = (PF.fp || {})[k] || {}; I.does = rw ? fp[rw.key] || (/^pat-/.test(rw.key) ? fp.pat : "") || fill(DO.ptRowOf, { v: d.name }) : d ? (d.rows.length ? fill(DO.ptSec, { v: knList(d.rows.map(function (x) { return x.name; })) }) : DO.ptSecAlone) : "";
        I.now = (rw && rw.off) || (d && d.off) ? ST.out : ST.drawn; if ((rw && rw.hov === false) || (d && d.hov === false)) I.now += " · " + ST.noHov; }
      else { I.does = p === "marks" ? DO.marks : p ? xPartPlain(k, p) || "" : ""; I.now = atx || (pr && pr.classList.contains("exprOff") ? ST.tray : ""); if (p === "marks") I.glyph = knSvg(KNICO.marks); } }
    else if (t.matches(".ptsc, .ptrc")) { var sec = t.matches(".ptsc"), zn = t.parentNode; I.name = nm; I.does = fill(sec ? DO.ptMove : DO.ptRow, { v: nm });
      if (zn.matches(".ptsoff, .ptroff")) I.now = ST.out;
      else if (sec) { var all = [].slice.call(t.closest(".ptslist").querySelectorAll(":scope > .ptsrow")); I.now = fill(ST.of, { i: all.indexOf(t.closest(".ptsrow")) + 1, n: all.length }) + " " + KN.w.secs; }
      else { var cs = [].slice.call(zn.querySelectorAll(":scope > .ptrc")); I.now = fill(ST.of, { i: cs.indexOf(t) + 1, n: cs.length }) + " " + KN.w.rows; } }
    else if (t.matches(".expc[data-part]")) { p = t.getAttribute("data-part"); I.name = pname = knPartName(k, p); I.does = fill(DO.elChip, { v: pname }); var z = t.closest(".exz");
      I.now = !z || z.classList.contains("exoff") ? ST.tray : fill(XW.ctl.atLine, { i: +z.getAttribute("data-line") + 1, side: z.getAttribute("data-side") === "r" ? XW.ctl.right : XW.ctl.left }); }
    else if (t.getAttribute("role") === "radio" && R && v && R[v]) { var cur = knRadio(t), Rg = knGroup(t), yk = t.hasAttribute("data-xyn") ? (XW.yn.kinds || {})[k] : null;
      I.name = R[v].name; I.does = R[v].plain || ""; I.pick = t.hasAttribute("data-pick"); I.ruled = t.hasAttribute("data-ruled"); if (Rg && Rg.label) I.where = Rg.label;
      I.now = t.getAttribute("aria-checked") === "true" ? ST.picked : cur && R[cur] ? fill(ST.now, { v: R[cur].name }) : ""; if (yk) I.now = yk.name + " · " + I.now; if (nm && t.closest(".expr")) I.now = nm + " · " + I.now; }
    else if (t.matches(".ptnsel")) { I.name = C.name; I.does = DO.ptName; I.now = fill(ST.now, { v: knOpt(t) }); I.glyph = xSvg("doc", 16, "currentColor"); I.where = KN.ptAll; }
    else if (t.matches("select")) { var sz = t.matches(".exsz, .expsz"), es = t.matches(".exselect"), ek = t.matches(".exkind");
      I.name = es ? XW.ctl.pickEl : ek ? XW.row.kind : pname; I.does = es ? fill(DO.pickEl, { v: kn }) : ek ? DO.kind : fill(sz ? DO.elSize : DO.elForm, { v: pname }); I.now = fill(ST.now, { v: knOpt(t) });
      I.glyph = es || ek ? xSvg(xColIco(k), 16, "currentColor") : sz ? knSvg(KNICO.size) : xSvg("layers", 16, "currentColor"); }
    else if (t.matches(".exrg")) { var lb = (t.querySelector(".rl") || {}).textContent || "", key = knFmtKey(lb), inp = t.querySelector("select, input");
      I.name = lb; I.does = key ? KN.fmt[key] : ""; I.now = !inp ? "" : fill(ST.now, { v: inp.tagName === "SELECT" ? knOpt(inp) : inp.value + (/^(edgeW|hereW)$/.test(key) ? "px" : /Fill$/.test(key || "") ? "%" : "") });
      I.glyph = knSvg(t.closest(".exmarks") ? KNICO.marks : KNICO.el); }
    else if (t.matches(".exptreset, .exreset")) { var ptr = t.matches(".exptreset"); I.name = t.getAttribute("aria-label"); I.does = ptr ? DO.ptReset : DO.elReset;
      I.now = (ptr ? !!(D && XS.pt[k + ":" + D.v]) : !!(k && XS.col[k] && !xSame(XS.col[k].look, EX.look[k]))) ? ST.changed : ST.first; }
    else if (t.matches(".exptcopy, .excopy")) { I.name = t.getAttribute("aria-label"); I.does = t.matches(".exptcopy") ? DO.ptCopy : DO.elCopy; }
    else if (t.matches(".extailor")) { I.name = t.getAttribute("aria-label"); I.does = fill(DO.tailor, { v: kn }); I.now = k === XS.active ? ST.tailored : ""; }
    else if (t.matches(".exstep")) { I.name = t.getAttribute("aria-label"); I.does = fill(DO[t.getAttribute("data-obj") === XW.act.prev.obj ? "prev" : "next"], { v: kn }); }
    else I.name = t.getAttribute("aria-label") || t.textContent.trim();
    /* what it changes, as the lights draw it */
    var T = knTouch(t), A = [];
    if (T.R.indexOf("*") >= 0) A.push(["pt", KN.aff.frame]); else if (T.R.length) A.push(["pt", fill(KN.aff.pt, { v: knList(T.R.map(function (x) { return knUName(D, x); })) })]);
    if (T.head) A.push(["pt", KN.aff.head]);
    if (T.P.indexOf("*") >= 0) A.push(["el", T.col ? fill(KN.aff.col, { v: kn }) : KN.aff.block]);
    else if (T.P.length) { var ns = []; T.P.forEach(function (q) { var w = knPartName(k, q); if (ns.indexOf(w) < 0) ns.push(w); }); A.push(["el", fill(KN.aff.el, { v: knList(ns) })]); }
    if (T.aff) A.push(["no", KN.aff[T.aff]]);
    I.aff = A; return I; }

  /* ── the card: the house renderer (card); a control's card speaks of the page, so every line of it is marked so (data-page, F.page) ── */
  function knSvg(path) { var s = xIco(path, 14); KNSVG.forEach(function (a) { s.setAttribute(a[0], a[1]); }); s.removeAttribute("style"); s.setAttribute("width", 14); s.setAttribute("height", 14); return s; }
  function knSubject(t) { if (knOf(t) !== t) return null; return { t: t, ik: null, key: null, ck: "knob", bk: null, c: null, it: null, X: {}, P: { b: [], c: [], g: [] }, foot: null, bench: false, K: knRead(t) }; }
  CDSPEC.knob = function (S0) { var I = S0.K, pg = function (l) { l.setAttribute("data-page", ""); return l; }, g = I.glyph, mk = I.pick ? W.pickMark : I.ruled ? W.ruledMark : "";
    var F = { name: I.name || W.unknown, kind: I.where && I.where.length <= 24 ? I.where : "", page: true, ident: [], chips: [], count: null, marks: [], joins: [], facts: [], foot: null, countIcon: "layers", aboutTop: true };
    if (g) { KNSVG.forEach(function (a) { if (!g.getAttribute(a[0])) g.setAttribute(a[0], a[1]); }); g.removeAttribute("style"); }
    F.glyph = g || xSvg("info", 16, "currentColor"); F.glyph.setAttribute("width", 16); F.glyph.setAttribute("height", 16);
    if (I.does) F.ident.push(pg(cdLine("does", "info", I.does)));
    if (I.now || mk) F.ident.push(pg(cdLine("now", knSvg(KNICO.now), [I.now, mk].filter(Boolean).join(" · "))));
    I.aff.forEach(function (a) { F.facts.push(pg(cdLine("aff-" + a[0], knSvg(KNICO[a[0]]), a[1]))); });
    return F; };
