/* The kit's page scripts in load order: one list, shared by scaffold.mjs (the <script> tags of every generated page) and
 * lines.mjs (the node loader). Add a kit file here and both pick it up. */
export const KIT_SCRIPTS = [
  'lab-icons.js',
  'lab-glyphs.js',
  'lab-core.js',
  'lab-core-lines.js',
  'lab-capture.js',
  'lab-rail-cards.js',
  'lab-rail.js',
  'lab-side.js',
  'lab-stage-views.js',
  'lab-stage.js',
  'lab-go.js',
  'lab-index.js',
];

/* what loads in node: the pure core and the capture access (DOM-bound, but only inside its functions) */
export const KIT_CORE = KIT_SCRIPTS.slice(0, 5);
