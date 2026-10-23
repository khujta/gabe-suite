/* Each section's light or dark, and the card's name (rail > Options; function.js splices these options in after the cards' own).
 * The operator, 2026-10-22: in light "the name is too dark, and the mini map and the portrait are still on dark mode"; then, after a
 * reset, "the hover is in dark mode, the portrait is in dark mode, and the minimap is in dark mode", and the card's title "too
 * strong" in both themes beside the mono face's (the Apple skin sets it in the system face at the page's 900). Then: the four
 * light-or-dark picks "next to each other ... buttons that are toggleable for light or dark, one for each one of the four sections,
 * all in the same row".
 * So the cards, the portrait, the minimap and the hover card each take their own switch, in either theme, side by side in one row of
 * the rail (lights() below, function.css .fnx-lights). The frozen page draws its portrait and its hover card dark in both themes
 * (#sec-ex .expf, .tip.cd, D-088), its Apple look of them dark too (--ap-*), and the minimap's disc is the station's. So light is
 * built here, not switched on, and it is the default: the portrait and the hover card take the page's own light set (.ust: panel,
 * ink, line, muted, edge, red, chip), or under Apple the page's Apple light palette (.lab-app-root[data-skin="apple"]: ink, grouped
 * ground, card, hairline, fills, blue) through the page's own Apple mapping. The four flow colours (in, out, a dependency, a binding)
 * have no light value on the page and keep their hues a step darker, so they hold on white. lib/fn-minimap.js draws the light disc;
 * lib/fn-hover.js adds tipCss to its card. Dark is the page's dark panel, whatever the cards wear.
 * The card's name, in either theme: its weight on a slider, from the page's 900 down to 400 (600 by default: Apple's weight for a
 * title, and what the mono face, bold only, draws as its bold anyway); its ink the page's or its soft ink.
 * The view's title, the portrait's first line under its tabs (.ptvt: Overview, Calls, ...), as the page draws it, small or gone.
 * The operator, 2026-10-23: "the title when we select different sections in the portrait. It's using a lot of space, and we might
 * want to get rid of it." The lit tab names the view too, and with all six views each portrait keeps its own tabs.
 * Today stays as it ships. Browser file: ES5. */
(function () {
  var A = ".lab-app-root";
  function rule(sel, decl) { return sel + "{" + decl.join(";") + "}"; }
  var FLOW = ["--klit:#d97706", "--fn-in:#0d9488", "--fn-out:#9333ea", "--fn-dep:#db2777", "--fn-bind:#a16207"];
  /* the page's Apple light palette as the --ap-* set its Apple portrait and card read (the page holds only the dark one) */
  var AP = ["--ap-ink:#1d1d1f", "--ap-2:rgba(60,60,67,.6)", "--ap-3:rgba(60,60,67,.3)", "--ap-sep:rgba(60,60,67,.2)", "--ap-fill:rgba(118,118,128,.12)",
    "--ap-fill2:rgba(118,118,128,.08)", "--ap-g0:#f2f2f7", "--ap-g1:#ffffff", "--ap-g2:#ebebf0", "--ap-blue:#007aff"];
  var APCD = ["--cd-ink:var(--ap-ink)", "--cd-muted:var(--ap-2)", "--cd-line:var(--ap-sep)", "--cd-edge:var(--ap-3)", "--cd-chip:var(--ap-g2)"];
  var PF = A + '[data-fnx-pf="light"] #sec-ex .expf', PFA = A + '[data-fnx-pf="light"][data-skin="apple"] #sec-ex .expf';
  var CSS = [
    rule(PF, ["--panel:#ffffff", "--card:#ffffff", "--ink:#182031", "--ink-soft:#3d4756", "--muted:#67718a", "--line:#d5dbe8", "--rule:#d5dbe8",
      "--raised:#f6f7f9", "--chip-bg:#eef1f6", "--ground:#f6f7f9", "--nav-bg:#f6f7f9", "--accent:#4f46e5", "--alert:#a3470a",
      "--cd-panel:#ffffff", "--cd-ink:#182031", "--cd-muted:#67718a", "--cd-line:#d5dbe8", "--cd-edge:#9aa3ad", "--cd-chip:#eef1f6", "--cd-red:#c53030"].concat(FLOW)),
    rule(PFA, AP.concat(APCD, ["--panel:var(--ap-g0)", "--card:var(--ap-g1)", "--ink:var(--ap-ink)", "--ink-soft:rgba(60,60,67,.86)", "--muted:var(--ap-2)",
      "--line:var(--ap-sep)", "--rule:var(--ap-sep)", "--raised:var(--ap-g2)", "--chip-bg:var(--ap-g2)", "--ground:#f2f2f7", "--nav-bg:rgba(242,242,247,.88)",
      "--accent:var(--ap-blue)", "--cd-panel:var(--ap-g1)", "border-color:rgba(0,0,0,.1)", "box-shadow:0 10px 30px rgba(0,0,0,.08),0 1px 3px rgba(0,0,0,.06)"])),
    /* what the page's Apple portrait sets in white on its dark: the picked view, the scrollbar, the role's chip */
    rule(PFA + " .ptv.on", ["color:#000", "background:#fff", "box-shadow:0 1px 3px rgba(0,0,0,.14)"]),
    rule(PFA + " .ptbody", ["scrollbar-color:rgba(0,0,0,.24) transparent"]),
    rule(PFA + " .rcchip", ["background:color-mix(in srgb,var(--rwc,var(--muted)) 16%,transparent)", "color:color-mix(in srgb,var(--rwc,var(--muted)) 78%,black)"]),
    rule(A + '[data-fnx-name="soft"] .exw .bkhd b[data-part="name"]', ["color:var(--ink-soft)!important"]),
    rule(A + '[data-fnx-nw] .exw .bkhd b[data-part="name"]', ["font-weight:var(--fnx-nw)!important"]),
    rule(A + '[data-fnx-vt="hide"] #sec-ex .expf .ptbody > .rchd.ptvt', ["display:none!important"]),
    rule(A + '[data-fnx-vt="small"] #sec-ex .expf .ptbody > .rchd.ptvt', ["padding:0 2px 5px!important", "gap:6px!important"]),
    rule(A + '[data-fnx-vt="small"] #sec-ex .expf .ptbody > .rchd.ptvt b', ["font-size:12px!important", "line-height:1.4!important"]),
    rule(A + '[data-fnx-vt="small"] #sec-ex .expf .ptbody > .rchd.ptvt .rci svg', ["width:14px!important", "height:14px!important"])
  ].join("\n");
  /* the hover card (its own island, lib/fn-hover.js): the page's card, its Apple card and the dashboard's, each in light */
  var TIP = A + '[data-fnx-tip="light"]';
  var TIPCSS = [
    rule(TIP + " .tip.cd", ["--cd-panel:#ffffff", "--cd-ink:#182031", "--cd-muted:#67718a", "--cd-line:#d5dbe8", "--cd-edge:#9aa3ad", "--cd-chip:#eef1f6",
      "--cd-ok:#2f855a", "--cd-red:#c53030", "box-shadow:0 8px 30px rgba(16,24,40,.16)"]),
    rule(TIP + '[data-skin="apple"]', AP),
    rule(TIP + '[data-skin="apple"] .tip.cd', APCD.concat(["--cd-panel:rgba(249,249,249,.86)", "border-color:rgba(0,0,0,.1)",
      "box-shadow:0 0 0 .5px rgba(0,0,0,.05),0 12px 32px rgba(0,0,0,.14),0 2px 8px rgba(0,0,0,.08)"])),
    rule(TIP + ' #tip[data-look="board"]', ["--cd-panel:rgba(249,249,249,.86)", "--cd-ink:#1d1d1f", "--cd-muted:rgba(60,60,67,.72)", "--cd-line:rgba(60,60,67,.16)",
      "--cd-edge:#8e8e93", "--cd-chip:rgba(118,118,128,.12)", "box-shadow:inset 0 0 0 1px rgba(0,0,0,.06),0 1px 1px rgba(0,0,0,.06),0 8px 24px rgba(0,0,0,.16)"])
  ].join("\n");
  var SHEET = null;
  function set(n, k, v) { if (v) n.setAttribute(k, v); else n.removeAttribute(k); }
  window.FNX_DAY = {
    tipCss: TIPCSS,
    /* the options, in rail order after the cards' light or dark: vals, steps and liveOn are function.js's own helpers */
    options: function (vals, steps, liveOn) {
      LAB.icons({ heading: '<path d="M6 12h12"/><path d="M6 20V4"/><path d="M18 20V4"/>' });
      function light(id, name, icon, about, d, l, only) {
        var o = { id: id, name: name, icon: icon, def: "light", about: about, values: vals([["light", "light", l, "@sun"], ["dark", "dark", d, "@moon"]]) };
        if (only) o.only = only;
        return o;
      }
      return [
        light("pf-light", "the portrait: light or dark", "panel-right", "The portrait's palette, in either theme (lib/fn-day.js). Light is the page's own light set, the Apple skin's light palette under Apple, the flow colours a step darker so they hold on white. Dark is the page's: its dark panel, whatever the cards wear. Today stays as it ships.",
          "As the page draws it: a dark panel, in either theme.", "White panel, the page's ink, lines and muted grey (Apple's grouped ground and hairlines under Apple); in, out, a dependency and a binding a step darker."),
        light("mm-light", "the minimap: light or dark", "globe", "The minimap's disc and frame, in either theme (lib/fn-minimap.js). Light is a pale disc on the page's white, its islands in their own colours; dark is the station's disc.",
          "The station's dark disc.", "A pale disc in a white frame: the islands keep their colours, the camera the page's indigo.", ["console"]),
        light("tip-light", "the hover card: light or dark", "message-square", "The hover card's palette, in either theme, on every face (lib/fn-day.js, lib/fn-hover.js). Light is the page's own light set, Apple's light material under Apple, a light glass for the dashboard's card. Dark is the page's: its card dark in both themes (D-088). Today's card stays as it ships.",
          "As the page draws it: a dark card, in either theme.", "A white card in the page's ink and hairlines; Apple's light material under Apple; a light glass for the dashboard's card."),
        { id: "name-weight", name: "the card's name: weight", icon: "type", def: "600", slide: { unit: "", live: liveOn("--fnx-nw", "") }, values: steps(400, 900, 100, ""),
          about: "How heavy a card's name is, in either theme (lib/fn-day.js). 900 is the page's; 700 bold, 600 semibold (Apple's weight for a title), 400 regular. The mono face has a bold only, so it draws 600 to 900 alike; the Apple skin's system face draws every step. Today stays as it ships." },
        { id: "name-ink", name: "the card's name: ink", icon: "palette", def: "page",
          about: "The ink of a card's name, in either theme (lib/fn-day.js): the page's darkest ink (its lightest in dark), or its soft ink, the one a card's second line wears. Today stays as it ships.",
          values: vals([["page", "the page's", "The page's ink: near black in light, near white in dark.", "@circle"], ["soft", "soft", "The page's soft ink, a step back from the page's.", "@minus"]]) },
        { id: "view-title", name: "the view's title", icon: "heading", on: ["views"], def: "show", only: ["console", "portrait"],
          about: "The portrait's first line under its tabs, naming the view they picked: its icon and name (Overview, Calls, ...). The lit tab names the view too, so the line can go small or go; with all six views, each portrait keeps its own tabs (lib/fn-day.js). Today stays as it ships.",
          values: vals([["show", "as the page", "Its icon and name at the page's 15px (16px under Apple), with air under it.", "@heading"],
            ["small", "small", "Its icon and name at the rows' 12px, less air under it.", '<text x="12" y="16" text-anchor="middle" font-size="10" font-weight="700" stroke="none" fill="currentColor">Ab</text>'],
            ["hide", "hidden", "Gone: the lit tab names the view.", "@eye-off"]]) }
      ];
    },
    /* an island's root (function.js themed()): the picks on every island but Today's, the sheet adopted once */
    island: function (root, app, today, V) {
      var o = (V && V.opts) || {}, w = !today && o["name-weight"];
      set(app, "data-fnx-pf", !today && o["pf-light"] === "light" ? "light" : "");
      set(app, "data-fnx-name", !today && o["name-ink"] === "soft" ? "soft" : "");
      set(app, "data-fnx-nw", w || "");
      set(app, "data-fnx-vt", !today && (o["view-title"] === "small" || o["view-title"] === "hide") ? o["view-title"] : "");
      if (w) app.style.setProperty("--fnx-nw", w); else app.style.removeProperty("--fnx-nw");
      if (!root.adoptedStyleSheets || typeof CSSStyleSheet === "undefined") return;
      if (!SHEET) { SHEET = new CSSStyleSheet(); SHEET.replaceSync(CSS); }
      if (root.adoptedStyleSheets.indexOf(SHEET) < 0) root.adoptedStyleSheets = root.adoptedStyleSheets.concat([SHEET]);
    },
    /* the hover card's wrapper (lib/fn-hover.js show()): its own switch, Today's card as it ships */
    tip: function (wrap, today, V) {
      var o = (V && V.opts) || {};
      set(wrap, "data-fnx-tip", !today && o["tip-light"] === "light" ? "light" : "");
    }
  };
  /* the four light-or-dark switches in one row: the kit draws an option with an icon on a line of its own, and draws the rail again
     on every pick, so the rows are gathered after each draw. Each keeps its buttons, its lights and its check clicks; the minimap's
     shows in the console only, so the row holds three elsewhere */
  var LIGHTS = ["theme", "pf-light", "mm-light", "tip-light"];
  function lights() {
    var rail = document.getElementById("bl-rail"), rows = LIGHTS.map(function (id) { return rail && rail.querySelector('.bl-opts > [data-bl-rrow="opt:' + id + '"]'); }).filter(Boolean);
    if (rows.length < 2) return;
    var g = document.createElement("div");
    g.className = "fnx-lights"; g.setAttribute("role", "group"); g.setAttribute("aria-label", "light or dark, one switch per section");
    rows[0].parentNode.insertBefore(g, rows[0]);
    rows.forEach(function (r) { g.appendChild(r); });
  }
  if (typeof document !== "undefined" && window.LAB && LAB.after) LAB.after.push(lights);
})();
