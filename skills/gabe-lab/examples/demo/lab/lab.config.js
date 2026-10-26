/* Tidy block lab: the project-owned lab configuration (window.LAB_CONFIG). Read by every generated page. */
window.LAB_CONFIG = {
  brand: "Tidy block lab",
  storage: "tidy-lab",

  /* One entry per block, in nav order. A block's file <id>.js registers it with LAB.block({...}). */
  blocks: [
    { id: "topbar", title: "Top bar", icon: "panel-top" },
    { id: "list", title: "Task list", icon: "list" },
    { id: "card", title: "Task card", icon: "layout-grid" }
  ],

  /* The latest round of changes to the choices: the rail marks what list.js tags with since: "2026-10-23" (the Dot look of
     Priority, the Assignee field) and valuesSince (the None row divider), and the head bar counts them. */
  latest: "2026-10-23",

  /* Three detail levels; a variant is drawn at each. */
  densities: ["Lean", "Standard", "Rich"],

  /* Modes are display presets (not viewports): each remembers its own variant, density and field pins. */
  modes: [
    { id: "compact", name: "Compact", density: 1, about: "A dense inbox: only what you scan for." },
    { id: "comfortable", name: "Comfortable", density: 3, about: "A roomy inbox: the full picture per task." }
  ],

  skins: [
    { id: "today", name: "Today", about: "The app's look as it ships" },
    { id: "apple", name: "Apple", about: "Apple HIG pass", css: "kit/skins/apple.css" }
  ],

  /* The captured app marks its parts with data-qa. Nothing is named here on purpose: the kit follows the attribute the
     capture recorded (capture.config.json "attr", written to capture/snapshot.js). Name capture.attr only to force one;
     a name that differs from the capture's is reported. The capture folder is always capture/. */
  capture: {},

  theme: "auto",

  /* The whole-screen composer: a CSS grid whose areas hold blocks. */
  screen: {
    width: 1280,
    columns: "1fr 340px",
    rows: "auto 1fr",
    areas: ["topbar topbar", "list card"],
    place: { topbar: "topbar", list: "list", card: "card" }
  }
};
