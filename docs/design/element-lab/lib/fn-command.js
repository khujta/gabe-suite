/* The console's command, and its pieces. The operator, 2026-10-23: "I would like to have options to see only the middle section,
 * only the command, or more than one. I would like to be able to select more than one. Once I select all of them, I might see kind
 * of the same bottom bar that we will have in the future in the Gabe universe ... Initially, the positions would be: 1. the minimal
 * on the left 2. the middle section 3. the portrait 4. the command section ... we will start with functions" (the minimap).
 * The pieces. The minimap, the middle, the portrait and the command are fields of the console (rail > Fields, the Console band), so
 * each shows or hides on its own and the line keeps the set; the console's width follows the pieces that show.
 * The command. The endpoint lab's command panel (_lab-ep-panels.js cmdGrid and cellNode, _lab-ep.css .cmdgrid and the SC2 face),
 * drawn for a function: five columns of square cells, a glyph and a word in each, the grid's letters, the corner bottom-right in
 * every level (Clear on the first, Back on the second: the command-card rulings, 2026-09-17). Concepts only (D-008): level 1 is
 * the function's points of view, the portrait's six views as the page names them (PF.v), and all six; a view pressed opens in the
 * portrait and the card goes one level down to that view's sections; a section pressed is brought into view in the portrait and
 * ringed. Two levels, under the ceiling of three. A letter presses its cell in Focus. Its palette is the portrait's dark or light
 * (dark by default, as the endpoint lab's command); a cell says what it does on the hover card or, as the endpoint lab's caption, on
 * a line under the grid, whole where the cell cuts a long word. Which level the card is on is a click, not a
 * decision: kept out of the line. The page draws no command for a function (the endpoint lab draws one for an endpoint), so the
 * command is "Needs code", and so is the middle. Today stays as it ships. Browser file: ES5. */
(function () {
  var KEYS = "QWERTASDFGZXCVB", COLS = 5, SLOTS = 15, GAP = 6;
  var LV = {}, AT = {}, HOT = null, BOUND = false, SHEET = null;   /* per console (ep|id): the view the card is in, the section pressed */
  var A = ".lab-app-root", M = ".fnx-cmd", CELL = M + " .cmdcell", REST = "Hover a cell: its one line lands here.";
  var CSS = [
    M + "{display:flex;flex-direction:column;box-sizing:border-box;background:var(--panel);color:var(--ink);border:1px solid var(--line);border-radius:12px;overflow:hidden}",
    M + " .fnxc-hd{display:flex;align-items:center;gap:8px;padding:7px 10px;min-height:34px;box-sizing:border-box;border-bottom:1px solid var(--line)}",
    M + " .fnxc-hd svg{flex:none;color:var(--accent)}",
    M + " .fnxc-hd b{font:800 12px/1 var(--font-mono);letter-spacing:.09em;text-transform:uppercase}",
    M + " .fnxc-n{margin-left:auto;font:600 12px/1.2 var(--font-mono);color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
    M + " .cmdgrid{display:grid;grid-template-columns:repeat(5,var(--cz,64px));gap:" + GAP + "px;padding:8px 10px;align-content:start}",
    CELL + "{position:relative;box-sizing:border-box;width:var(--cz,64px);height:var(--cz,64px);margin:0;padding:0;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;overflow:hidden;color:var(--muted);font:700 12px/1 var(--font-ui);border:1px solid color-mix(in srgb,var(--tc) 34%,var(--line));border-radius:7px;--i:.10;--ir:.28;transition:border-color .12s,color .12s}",
    CELL + ":hover{color:var(--ink);border-color:color-mix(in srgb,var(--tc) 62%,var(--line))}",
    CELL + ".on{color:var(--ink);border-color:var(--tc);--i:.20;--ir:.50}",
    CELL + ".face-valley{background:radial-gradient(78% 165% at 50% 50%,transparent 18%,color-mix(in srgb,var(--tc) calc(var(--i) * 100%),transparent) 62%,color-mix(in srgb,var(--tc) calc(var(--ir) * 100%),transparent) 100%),linear-gradient(180deg,rgba(255,255,255,.05),transparent 52%),var(--panel);box-shadow:inset 0 0 13px -3px color-mix(in srgb,var(--tc) 45%,transparent),inset 0 1px 0 rgba(255,255,255,.05)}",
    CELL + ".face-valley.on{background:radial-gradient(78% 165% at 50% 50%,transparent 12%,color-mix(in srgb,var(--tc) calc(var(--i) * 190%),transparent) 58%,color-mix(in srgb,var(--tc) calc(var(--ir) * 170%),transparent) 100%),linear-gradient(180deg,rgba(255,255,255,.07),transparent 52%),var(--panel);box-shadow:inset 0 0 17px -3px color-mix(in srgb,var(--tc) 72%,transparent),inset 0 1px 0 rgba(255,255,255,.09)}",
    CELL + ".face-flat{background:color-mix(in srgb,var(--tc) calc(var(--i) * 100%),var(--panel))}",
    CELL + ".face-flat.on{background:color-mix(in srgb,var(--tc) calc(var(--i) * 210%),var(--panel))}",
    CELL + " .cg{display:inline-flex;color:color-mix(in srgb,var(--tc) 78%,var(--muted));z-index:1}",
    CELL + ".on .cg{color:var(--tc)}",
    CELL + " .cgh{position:absolute;right:-14%;top:50%;transform:translateY(-50%);display:inline-flex;color:var(--tc);opacity:.17;pointer-events:none}",
    CELL + ".on .cgh{opacity:.3}",
    CELL + " .chot{position:absolute;left:4px;top:3px;z-index:2;font:800 12px/1 var(--font-mono);font-style:normal;color:color-mix(in srgb,var(--tc) 60%,var(--muted))}",
    CELL + ".on .chot{color:var(--tc)}",
    CELL + " .clbl{position:absolute;left:3px;right:3px;bottom:3px;z-index:2;text-align:center;font:600 12px/1.15 var(--font-ui);color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
    CELL + ".on .clbl{color:var(--ink)}",
    CELL + " svg{display:block}",
    CELL + ".st-hollow{background:none!important;box-shadow:none!important;cursor:default;border-style:dashed}",
    CELL + ".st-blank{background:none!important;box-shadow:none!important;cursor:default;border-color:color-mix(in srgb,var(--line) 60%,transparent)}",
    /* where a cell says what it does (cmd-tip caption): one line under the grid, five lines high so the bar holds still */
    M + " .fnxc-cap{flex:none;box-sizing:border-box;height:calc(5 * 1.4em + 14px);overflow-y:auto;padding:7px 10px;border-top:1px solid var(--line);background:var(--chip-bg);font:600 12px/1.4 var(--font-mono);color:var(--ink)}",
    /* light or dark (cmd-light): the portrait's two palettes, the page's and Apple's (snapshot.css #sec-ex .expf, lib/fn-day.js) */
    A + '[data-fnx-cl="dark"] ' + M + "{--panel:#182136;--ink:#e7ebf3;--muted:#8794ab;--line:#2b3650;--accent:#8b83f5;--chip-bg:#0e1524}",
    A + '[data-fnx-cl="dark"][data-skin="apple"] ' + M + "{--panel:var(--ap-g0);--ink:var(--ap-ink);--muted:var(--ap-2);--line:var(--ap-sep);--accent:var(--ap-blue);--chip-bg:var(--ap-g2);border:.5px solid rgba(255,255,255,.12);border-radius:16px}",
    A + '[data-fnx-cl="light"] ' + M + "{--panel:#ffffff;--ink:#182031;--muted:#67718a;--line:#d5dbe8;--accent:#4f46e5;--chip-bg:#eef1f6}",
    A + '[data-fnx-cl="light"][data-skin="apple"] ' + M + "{--panel:#f2f2f7;--ink:#1d1d1f;--muted:rgba(60,60,67,.6);--line:rgba(60,60,67,.2);--accent:#007aff;--chip-bg:#ebebf0;border-color:rgba(0,0,0,.1);border-radius:16px}",
    /* a section the card brought into view, in the portrait's island */
    ".fnx-go{outline:2px solid var(--accent);outline-offset:3px;border-radius:8px}"].join("\n");

  function W(z) { return COLS * z + (COLS - 1) * GAP + 20 + 2; }                 /* the grid, its padding and border */
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  /* a glyph as markup: the page's own for a view (xSvg over AE_DATA.icons), the rail's for a section (the kit's icon set) */
  function pageG(name, z) { var s = window.xSvg ? xSvg(name, z, "currentColor") : null; return s && s.outerHTML ? s.outerHTML : ""; }
  function kitG(name, z) {
    var d = name && LAB.iconDef ? LAB.iconDef(name) : null;
    return d ? '<svg viewBox="' + d.vb + '" width="' + z + '" height="' + z + '" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d.d + "</svg>" : "";
  }
  function lc(s) { s = String(s || ""); return s.charAt(0).toLowerCase() + s.slice(1); }
  function set(id, v) { var V = LAB.view(); if (V && V.opts[id] === v) LAB.render(); else LAB.setOpt(id, v); }
  /* the view's sections as the block declares them (rail > Fields, Portrait · <view>): their words and glyphs */
  function secsOf(v) {
    var def = (LAB._st || {}).def || {};
    return (def.fields || []).filter(function (f) { return f.id.indexOf(v + ".") === 0 && /^Portrait/.test(f.group || ""); });
  }
  function drawn(pfs, sid) { return (pfs || []).some(function (x) { return !!x[1].querySelector('[data-bl-f="' + sid + '"]'); }); }
  function goTo(btn, sid) {
    var host = btn.getRootNode && btn.getRootNode().host, con = host && host.closest(".fnx-console"), at = null;
    if (!con) return;
    [].some.call(con.querySelectorAll(".bl-island"), function (h) { at = h.shadowRoot && h.shadowRoot.querySelector('[data-bl-f="' + sid + '"]'); return !!at; });
    if (!at) return;
    at.scrollIntoView({ block: "nearest", inline: "nearest" });
    at.classList.remove("fnx-go"); void at.offsetWidth; at.classList.add("fnx-go");
    setTimeout(function () { at.classList.remove("fnx-go"); }, 1400);
  }
  function letters(list, how) {
    var used = { B: 1 };
    return list.map(function (o, i) {
      if (how === "off") return null;
      if (how !== "mnemonic") return KEYS.charAt(i) || null;
      var m = String(o.label).toUpperCase().replace(/[^A-Z]/g, ""), j;
      for (j = 0; j < m.length; j++) if (!used[m.charAt(j)]) { used[m.charAt(j)] = 1; return m.charAt(j); }
      return null;
    });
  }
  function cell(o, z, face, cap) {
    var b = el("button", "cmdcell face-" + face + " st-" + (o.state || "lit") + (o.on ? " on" : ""));
    b.type = "button";
    b.style.setProperty("--tc", "var(--accent)");
    if (o.state === "blank") { b.disabled = true; b.setAttribute("aria-hidden", "true"); return b; }
    b.innerHTML = '<i class="cgh">' + o.g(Math.round(z * 1.9)) + '</i><span class="cg">' + o.g(Math.round(z * 0.3)) + "</span>";
    if (o.hot) { b.appendChild(el("i", "chot", o.hot)); b.setAttribute("data-hot", o.hot); }
    if (z >= 64) b.appendChild(el("span", "clbl", o.label));
    if (!cap) b.setAttribute("data-tip", "fnxcmd");                           /* lib/fn-hover.js: a card the page has none for says its label */
    else ["pointerenter", "focus", "pointerleave", "blur"].forEach(function (t, i) { b.addEventListener(t, function () { cap.textContent = i < 2 ? o.say : cap.getAttribute("data-rest"); }); });
    b.setAttribute("aria-label", o.say);
    if (o.cmd) b.setAttribute("data-fnx-cmd", o.cmd);
    b.addEventListener("click", function (e) { e.stopPropagation(); e.preventDefault(); if (!o.act || o.state === "hollow") return; o.act(b); if (cap) cap.setAttribute("data-rest", o.say); });
    return b;
  }
  function bind() {
    if (BOUND) return; BOUND = true;
    document.addEventListener("keydown", function (e) {
      var V = LAB.view(), tg = (e.composedPath && e.composedPath()[0]) || e.target, k = String(e.key || "").toUpperCase(), box = HOT, b;
      if (!V || V.view !== "focus" || e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented || k.length !== 1) return;
      if (tg && tg.matches && (tg.matches("input, textarea, select, [contenteditable]") || tg.isContentEditable || tg.closest("#bl-rail"))) return;
      if (!box || !box.isConnected) [].some.call(document.querySelectorAll("#bl-stage .bl-island"), function (h) { box = h.shadowRoot && h.shadowRoot.querySelector(M); return !!box; });
      b = box && box.querySelector('[data-hot="' + k + '"]');
      if (b) { e.preventDefault(); b.click(); }
    });
  }

  window.FNX_CMD = {
    width: W,
    /* the console's width from the pieces that show at this density: [minimap, middle, portrait] and the command */
    bar: function (d, o, ws) {
      var V = LAB.view(), ids = ["minimap", "middle", "portrait", "command"], all = ws.concat([W(+((o || {})["cmd-size"]) || 64)]), sum = 0, n = 0;
      ids.forEach(function (f, i) {
        if (V && LAB.fieldState) { V.variant = "console"; V.density = d; if (LAB.fieldState("function", V, f) === "hide") return; }
        sum += all[i]; n++;
      });
      return n ? sum + (n - 1) * 16 : ws[0];
    },
    /* every island on the stage but Today's: the sheet (the command's cells, the ring a section takes when the card brings it) */
    island: function (root, app, today, V) {
      var cl = !today && V && V.opts && V.opts["cmd-light"];
      if (cl) app.setAttribute("data-fnx-cl", cl); else app.removeAttribute("data-fnx-cl");
      if (today || !root.adoptedStyleSheets || typeof CSSStyleSheet === "undefined") return;
      if (!SHEET) { SHEET = new CSSStyleSheet(); SHEET.replaceSync(CSS); }
      if (root.adoptedStyleSheets.indexOf(SHEET) < 0) root.adoptedStyleSheets = root.adoptedStyleSheets.concat([SHEET]);
    },
    /* the console's command for function d: pfs the portrait's frames ([view, frame]), isl(node, width, label) its island */
    draw: function (d, ctx, it, pfs, isl) {
      var key = d.ep + "|" + d.id, view = ctx.o("view"), at = LV[key], z = +ctx.o("cmd-size") || 64, face = ctx.o("cmd-face") === "flat" ? "flat" : "valley";
      var how = ctx.o("cmd-keys"), list, corner, right, box = el("div", "fnx-cmd"), hd = el("div", "fnxc-hd"), grid = el("div", "cmdgrid");
      var cap = ctx.o("cmd-tip") === "caption" ? el("div", "fnxc-cap") : null, lit;
      bind();
      if (at && PTV.fn.indexOf(at) < 0) at = LV[key] = null;
      if (at) {
        list = secsOf(at).map(function (f) {
          var st = ctx.state(f.id), on = drawn(pfs, f.id), say = st === "hide" ? f.label + ": hidden by the rail (Fields)." : st === "fold" ? f.label + ": folded behind + more."
            : !on ? f.label + ": this function has none; the page draws no such section." : "Brings " + f.label + " into view in the portrait.";
          return { cmd: f.id, label: f.short || f.label, g: function (s) { return kitG(f.icon, s); }, state: on ? "lit" : "hollow", on: on && AT[key] === f.id, say: say,
            act: function (b) { AT[key] = f.id; [].forEach.call(b.parentNode.querySelectorAll(".cmdcell.on"), function (c) { c.classList.remove("on"); }); b.classList.add("on"); goTo(b, f.id); } };
        });
        corner = { cmd: "back", label: "Back", g: function (s) { return kitG("undo-2", s); }, say: "Back to the six views; the portrait stays on " + PF.v[at].name + ".",
          act: function () { LV[key] = null; AT[key] = null; LAB.render(); } };
        right = PF.v[at].name + " · " + list.length + " sections";
      } else {
        list = PTV.fn.map(function (v) {
          return { cmd: v, label: PF.v[v].name, g: function (s) { return pageG(PF.v[v].icon, s); }, on: view === v, say: "Opens " + PF.v[v].name + " in the portrait: " + lc(PF.v[v].plain),
            act: function () { LV[key] = v; AT[key] = null; set("view", v); } };
        }).concat([{ cmd: "all", label: "all six", g: function (s) { return kitG("rows-3", s); }, on: view === "all", say: "Opens the six views in the portrait, one under another.",
          act: function () { LV[key] = null; set("view", "all"); } }]);
        corner = { cmd: "clear", label: "Clear", g: function (s) { return kitG("rotate-ccw", s); }, say: "Clear: the portrait back to its Overview, as it opens.",
          act: function () { LV[key] = null; AT[key] = null; set("view", PTV.fn[0]); } };
        right = PTV.fn.length + " views";
      }
      var hot = letters(list, how), n = Math.max(SLOTS, Math.ceil((list.length + 1) / SLOTS) * SLOTS), i;
      grid.style.setProperty("--cz", z + "px");
      for (i = 0; i < n - 1; i++) { var o = list[i]; if (o) o.hot = hot[i]; grid.appendChild(cell(o || { state: "blank" }, z, face, cap)); }
      corner.hot = how === "off" ? null : "B";
      grid.appendChild(cell(corner, z, face, cap));
      hd.innerHTML = kitG("cmdgrid", 14);
      hd.appendChild(el("b", "", "Command")); hd.appendChild(el("span", "fnxc-n", right));
      box.appendChild(hd); box.appendChild(grid);
      if (cap) { lit = list.filter(function (x) { return x.on; })[0]; cap.setAttribute("data-rest", lit ? lit.say : REST); cap.textContent = cap.getAttribute("data-rest"); box.appendChild(cap); }
      box.setAttribute("data-fnx-cmdof", key);
      box.addEventListener("pointerenter", function () { HOT = box; });
      return isl(box, W(z), "the command of " + it.id.replace(/^fn(name)?:/, "") + ": " + right);
    },
    fields: function () {
      return [{ id: "middle", label: "the middle", group: "Console", prio: 1, isNew: true, only: ["console"], icon: "layout-grid",
          about: "The endpoint's functions, a card each in a row per level of its walk, the picked one ringed: a click on a card opens its portrait. The page draws none today." },
        { id: "portrait", label: "the portrait", group: "Console", prio: 1, only: ["console"], icon: "panel-right",
          about: "The picked function's portrait, in the view the command or its tabs pick: the page's own, as it opens under the card." },
        { id: "command", label: "the command", group: "Console", prio: 1, isNew: true, only: ["console"], icon: "cmdgrid",
          about: "The half you act with, as the endpoint lab's command panel: the function's six points of view, then a view's sections; the corner bottom-right. The page draws none today." }];
    },
    options: function (vals, steps) {
      LAB.icons({ cmdgrid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
        keyboard: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M6 9h.01M10 9h.01M14 9h.01M18 9h.01M7 15h10"/>' });
      var K = '<rect x="3" y="3" width="18" height="18" rx="3"/>';
      return [{ id: "cmd-size", name: "the command's cells", icon: "ruler", on: ["command"], def: "64", only: ["console"], slide: { unit: "px" }, values: steps(52, 80, 4, "px"),
          about: "How big a cell of the command is, as the endpoint lab's size dial. Under 64px a cell drops its word and keeps its glyph and letter." },
        { id: "cmd-keys", name: "the command's letters", icon: "keyboard", on: ["command"], def: "grid", only: ["console"],
          about: "The letter at a cell's corner, which presses it in Focus. B is always the corner's.",
          values: vals([["grid", "by place", "QWERT, ASDFG, ZXCVB by the cell's place, as the endpoint lab draws them.", K + '<path d="M8 8h.01M12 8h.01M16 8h.01M8 12h.01M12 12h.01M16 12h.01"/>'],
            ["mnemonic", "from the word", "The first letter of the cell's word not taken yet: O for Overview, C for Call chain.", '<path d="M4 19L9 5l5 14M5.8 14h6.4"/><path d="M17 9h4M17 14h4"/>'],
            ["off", "none", "No letters: the cells are pressed by the pointer only.", K + '<path d="M6 18L18 6"/>']]) },
        { id: "cmd-face", name: "the command's face", icon: "square", on: ["command"], def: "valley", only: ["console"],
          about: "The cells' fill: the SC2 face the endpoint lab ruled, or a flat tint.",
          values: vals([["valley", "valley", "A glow from the edges in, the lit cell stronger: the endpoint lab's.", K + '<rect x="8" y="8" width="8" height="8" rx="2" opacity=".4"/>'],
            ["flat", "flat", "One flat tint of the accent, the lit cell twice as strong.", '<rect x="3" y="3" width="18" height="18" rx="3" fill="currentColor" fill-opacity=".35"/>']]) },
        { id: "cmd-light", name: "the command: light or dark", icon: "cmdgrid", on: ["command"], def: "dark", only: ["console"],
          about: "The command's palette, in either theme: the portrait's two, so the bar reads as one piece. The endpoint lab's command is dark. Today draws no command.",
          values: vals([["dark", "dark", "The portrait's dark panel (Apple's dark under Apple), as the endpoint lab's command.", "@moon"],
            ["light", "light", "The portrait's light set: a white panel, the page's ink and hairlines (Apple's light under Apple).", "@sun"]]) },
        { id: "cmd-tip", name: "the command's hover", icon: "message-square", on: ["command"], def: "hover", only: ["console"],
          about: "Where a cell says what it does, as the endpoint lab's: the hover card, or one line under the grid. A cell cuts a long word; both say it whole.",
          values: vals([["hover", "the card", "The hover card beside the pointer, as on every other piece.", "@message-square"],
            ["caption", "a line under", "One line under the grid: the hovered cell's, the lit one's when the pointer is away.", '<rect x="3" y="4" width="18" height="11" rx="2"/><path d="M6 19h12"/>']]) }];
    }
  };
})();
