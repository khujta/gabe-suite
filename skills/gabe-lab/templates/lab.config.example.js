/* The lab's configuration (window.LAB_CONFIG): project-owned, read by every generated page. Scaffold creates this file once
 * and never overwrites it; every key but `blocks` is optional, and the kit fills the rest with the defaults shown. */
window.LAB_CONFIG = {
  /* the wordmark top-left, and the <title> prefix of every page */
  brand: "My app block lab",

  /* the localStorage namespace: block lines live at "<storage>:<blockId>", lab-wide picks at "<storage>::<key>".
     No ":" or spaces. scaffold replaces this one with a key unique to the lab ("<project>-lab-<4 hex>"), so two labs
     opened from disk never share picks; give a COPIED lab a new key by hand. */
  storage: "my-app-lab",

  /* one entry per block, in nav order. A block's file <id>.js calls LAB.block({...}); its optional <id>.css loads after the
     skins. `files` lists extra scripts or styles that block needs (loaded after its own). Add one with:
       node tools/scaffold.mjs <lab-dir> --new-block <id> "<Title>" */
  blocks: [
    /* { id: "toolbar", title: "Toolbar", icon: "panel-top" }, */
  ],

  /* extra links in the top bar after "All lines" (and "Screen"): [{ href: "notes.html", title: "Notes" }] */
  pages: [],

  /* the density dial: 2 to 6 names, from density 1 (the fewest fields) up to the most. A variant is drawn at each, and a field's priority is the lowest density
     at which it shows. */
  densities: ["Glance", "Compact", "Balanced", "Full"],

  /* the layouts a block keeps its own variant, density and field pins for. The owner picks the one being set in the top bar's
     right corner (a card in the narrow-screen drawer). One mode hides that picker and drops mode=
     from the lines. `density` is the dial position a mode starts at; the lines name the mode, not the density. */
  modes: [
    { id: "compact", name: "Compact", density: 2, about: "A dense layout: only what you scan for." },
    { id: "comfortable", name: "Comfortable", density: 4, about: "A roomy layout: the full picture." }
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
    { id: "today", name: "Today", about: "The app's look as it ships" },
    { id: "apple", name: "Apple", about: "Apple HIG pass", css: "kit/skins/apple.css" }
  ],

  /* the capture: `attr` is the attribute the app marks its parts with (data-testid, data-qa, ...). Leave it out to follow the
     attribute the capture used (capture.config.json attr, recorded in capture/snapshot.js); name it only to force one. The
     capture folder is always capture/. */
  capture: {},

  /* the lab's own chrome: "dark", "light", or "auto" (follow the system) */
  theme: "dark",

  /* the latest round of changes to the choices: the rail marks every option, value, part, look, field and layout a block
     tags with since: "<this id>" (valuesSince: { value: "<id>" } for a value added to an older option). A round that adds or
     changes a choice sets its own id here, and the marks move to what it added. Leave it out for no marks.
  latest: "2026-10-23", */

  /* a window narrower than this (px, over 900) opens the Use case panel folded, for a block that needs the stage's width;
     opened there by hand, it stays open. Leave it out and the panel opens open.
  useCaseFoldUnder: 1600, */

  /* overrides for the app tokens the capture records: font, bg, fg, muted, surface, border, accent, accentFg, radius, mono */
  tokens: {},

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
     pastePlaceholder, noCapture, todayCaption, todayWord, allLines, screen, matrix, focus, components, more, and the rail's:
     settings, layout, layoutTip, tabShape, tabShapeTip (the same for Elements, Order, Look, Fields), hiddenShow, and for going to a thing in Focus:
     jumpTip, goBack, stay, backWhere, drawsNothing, undo, undoTip, ... (config.md has them all) */
  strings: { pasteTo: "paste back to Claude" }
};
