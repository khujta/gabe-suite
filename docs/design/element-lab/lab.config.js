/* The lab's configuration (window.LAB_CONFIG): project-owned, read by every generated page. Scaffold creates this file once
 * and never overwrites it; every key but `blocks` is optional, and the kit fills the rest with the defaults shown. */
window.LAB_CONFIG = {
  /* the wordmark top-left, and the <title> prefix of every page */
  brand: "Element lab",

  /* the localStorage namespace: block lines live at "<storage>:<blockId>", lab-wide picks at "<storage>::<key>".
     No ":" or spaces. scaffold replaces this one with a key unique to the lab ("<project>-lab-<4 hex>"), so two labs
     opened from disk never share picks; give a COPIED lab a new key by hand. */
  storage: "gabe-elab",

  /* one entry per block, in nav order. A block's file <id>.js calls LAB.block({...}); its optional <id>.css loads after the
     skins. `files` lists extra scripts or styles that block needs (loaded after its own). Add one with:
       node tools/scaffold.mjs <lab-dir> --new-block <id> "<Title>" */
  blocks: [
    { id: "function", title: "Function", icon: "code",
      files: ["data/ae-core.js",
        "data/ae-end.cat.js",
        "data/ae-end.ex.js",
        "data/ae-end.moel.js",
        "data/ae-table.cat.js",
        "data/ae-table.ex.js",
        "data/ae-table.moel.js",
        "data/ae-schema.cat.js",
        "data/ae-schema.ex.js",
        "data/ae-schema.moel.js",
        "data/ae-fn.cat.js",
        "data/ae-fn.ex.js",
        "data/ae-fn.moel.js",
        "data/ae-test.cat.js",
        "data/ae-test.ex.js",
        "data/ae-test.moel.js",
        "data/ae-gate.cat.js",
        "data/ae-gate.ex.js",
        "data/ae-gate.moel.js",
        "data/ae-hook.cat.js",
        "data/ae-hook.ex.js",
        "data/ae-hook.moel.js",
        "data/ae-inf.cat.js",
        "data/ae-inf.ex.js",
        "data/ae-inf.moel.js",
        "data/ae-fn.run.js",
        "data/ae-paths.js",
        "lib/ae-shim.js",
        "../workflow-panel/_ae-parts.js",
        "../workflow-panel/_ae-bench.js",
        "../workflow-panel/_ae-pat.js",
        "../workflow-panel/_ae-card.js",
        "../workflow-panel/_ae-dgm.js",
        "../workflow-panel/_ae-mach.js",
        "../workflow-panel/_ae-fn.js",
        "../workflow-panel/_ae-port.js",
        "../workflow-panel/_ae-knob.js",
        "../workflow-panel/_ae-run.js",
        "../workflow-panel/_ae-fnx.js",
        "../workflow-panel/_ae-gate.js",
        "../workflow-panel/_minimap.js",
        "lib/fn-minimap.js",
        "lib/fn-snapcss.js",
        "lib/fn-light.js",
        "lib/fn-chips.js",
        "lib/fn-looks.js",
        "lib/fn-day.js",
        "lib/fn-face.js",
        "lib/fn-steps.js",
        "lib/fn-tests.js",
        "lib/fn-command.js",
        "lib/fn-middle.js",
        "lib/fn-pieces.js",
        "lib/opt-slider.js",
        "lib/fn-hover.js",
        "lib/fn-side.js",
        "lib/fn-register.js"] }
    /* { id: "toolbar", title: "Toolbar", icon: "panel-top" }, */
  ],

  /* extra links in the top bar after "All lines" (and "Screen"): [{ href: "notes.html", title: "Notes" }] */
  pages: [],

  /* the density dial: 2 to 6 names, from density 1 (the fewest fields) up to the most. A variant is drawn at each, and a field's priority is the lowest density
     at which it shows. */
  densities: ["most compact", "compact", "shorter", "dynamic"]   /* words.ex.width, tight → dynamic (L-36, D-087) */,

  /* the layouts a block keeps its own variant, density and field pins for. One mode hides the Layout card and drops mode=
     from the lines. `density` is the dial position a mode starts at; the lines name the mode, not the density. */
  modes: [
    { id: "bench", name: "Bench", density: 4, about: "The Examples bench: one element drawn at the head of its column, its portrait under it." }
  ],

  /* how icons are drawn: line (outline), tint (outline in a toned square), none (the words alone). A block may add its own
     image set with `art`. */
  iconSets: [
    { id: "line", name: "Line", about: "Outline icons." },
    { id: "tint", name: "Tinted", about: "Outline icons, each in a toned square." },
    { id: "none", name: "Off", about: "No icons, the words alone." }
  ],

  /* the formats every block page can draw in. A skin with `css` is linked on every page (after lab.css, before the blocks'). */
  skins: [
    { id: "today", name: "Today", about: "The frozen page as it ships: its look \"lab, grouped\" (the portrait's sections each on a card) on the catalog light palette" },
    { id: "apple", name: "Apple", about: "The page's own Apple look (D-110, D-137), read off Apple's Human Interface Guidelines: the system font, Apple's grouped ground, the hover cards a translucent material, the portrait a grouped list with hairline separators, sentence-case labels. On every card, portrait and hover card the stage draws; Today stays as it ships" }
  ],

  /* the capture: `attr` is the attribute the app marks its parts with (data-testid, data-qa, ...). Leave it out to follow the
     attribute the capture used (capture.config.json attr, recorded in capture/snapshot.js); name it only to force one. The
     capture folder is always capture/. */
  capture: {},

  /* the lab's own chrome: "dark", "light", or "auto" (follow the system) */
  theme: "dark",

  /* the latest round of changes to the choices: the rail marks in lime every option a block tags since: "<this id>" (kit 0.5.0).
     Kit 0.7.0 retires this key (each block marks its own newest since:): remove it when the kit is re-vendored, the tags stay */
  latest: "2026-10-26 B",

  /* overrides for the app tokens the capture records: font, bg, fg, muted, surface, border, accent, accentFg, radius, mono */
  tokens: { surface: "#ffffff", accent: "#4f46e5", accentFg: "#ffffff", radius: "10px" },   /* the frozen page's catalog light tokens (capture/snapshot.css); the capture guessed accent from a near-white button and fell back on surface */

  /* the whole-screen composer (the Screen page): a CSS grid at `width` px whose `areas` hold blocks. Leave it out for no
     Screen page.
  screen: {
    width: 1440,
    columns: "260px 1fr 320px",
    rows: "auto 1fr",
    areas: ["bar bar bar", "nav main side"],
    place: { bar: "toolbar" }
  }, */

  /* words the lab says, overridden: copy, copied, copyLines, copyAll, pasteTo, recommended, ruled, clearPins, load,
     pastePlaceholder, noCapture, todayCaption, todayWord, allLines, screen, matrix, focus, components, more, ... */
  strings: { pasteTo: "paste back to Claude" }
};
