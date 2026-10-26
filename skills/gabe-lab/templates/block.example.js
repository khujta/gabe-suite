/* A block: one region of the app, drawn in a few variants at every density, from the captured app.
 *
 * Scaffold copies this file to <id>.js for a new block (`--new-block <id> "<Title>"`) with the id and title below swapped.
 * It draws something on any capture, so the page opens at once; then replace each piece with your app's:
 *   1. states   which captured moments the block previews (keys come from capture.config.json)
 *   2. extract  the captured DOM -> plain data. Read ONLY attributes and text (the document is detached: no layout, no styles)
 *   3. fields   what the block can show, each with a priority: it shows at that density and above, folds one below, hides past
 *   4. parts    pieces with several looks the owner can pick between
 *   5. variants whole layouts; render(d, ctx) draws the data; ctx gates each field and icon by the owner's picks
 * Browser file: ES5 (var and function, no arrows or template strings), because the page opens from disk. */
LAB.block({
  id: "example",
  title: "Example",
  what: "One line for the hover card on the rail's info button: what this region of the app is for.",
  icon: "square-dashed",                  // an icon name from the kit (LAB.iconNames()), or one this block registers with LAB.icons()
  width: 360,                             // px the variants are drawn at: a number, {density: px}, or function(d, opts)
  todayWidth: 360,                        // px the captured Today is drawn at (default: width)
  mxCols: 3,                              // matrix columns per row (default: one per density)

  /* The captured moments to preview; the first is the default. group puts states in one row of the rail; icon/glyph draw the
     button. A state with base + derive is built from another one the way the app draws that case (no capture needed). */
  states: [
    { key: "typical", label: "Typical", group: "Capture", icon: "eye" },
    { key: "empty", label: "Empty", group: "Capture", icon: "inbox" },
    { key: "typical-marked", label: "Typical, marked", group: "Derived", icon: "star", base: "typical",
      derive: function (doc) { var el = doc.body.firstElementChild; if (el) el.setAttribute("data-derived", "1"); } }
  ],

  /* The captured element Today shows, in the app's own CSS. Default: the first element of the state. */
  today: function (doc, v) { return doc.body.firstElementChild; },

  /* DOM -> data. Read through LAB.q / qa / t / tq / leaves / num, which look parts up by the capture attribute from
     lab.config.js. Return null for "this state has no such block". */
  extract: function (doc, v, key) {
    var root = doc.body.firstElementChild;
    if (!root) return null;
    var heading = root.querySelector("h1, h2, h3, [role=heading]");
    var words = LAB.leaves(root);
    return {
      title: LAB.t(heading) || words[0] || "Untitled",
      leaves: words.slice(0, 12),
      icons: root.querySelectorAll("svg").length
    };
  },

  /* What the block can show. prio = the density at which it shows (1 = always); only: [variant ids] limits it; isNew marks a
     field the app does not draw today; today: what the app does with it now ("show" | "fold" | "hide"). */
  fields: [
    { id: "title", label: "Title", short: "Title", group: "Identity", prio: 1, about: "The block's heading." },
    { id: "lead", label: "First line", group: "Content", prio: 2 },
    { id: "rest", label: "Remaining lines (count)", group: "Content", prio: 3 },
    { id: "badge", label: "Icon count badge", group: "Extras", prio: 3, isNew: true, about: "Not in the app yet." }
  ],

  /* Pieces with several looks. A part names the field it carries; styles are its looks (rec = the recommended one); draw
     returns markup through ctx. glyph (svg inner or "@lucide-name") or sketch (rows of relative widths) draws the look on the
     rail; without either it gets a monogram. */
  parts: [
    {
      id: "lines", name: "Lines", field: "rest", what: "The remaining lines of the block.",
      /* In Focus the part's name in the Look tab goes to its box on the stage, found from `field` (then `reads`). Add
         spot: "pane" to ring the whole stage pane that holds it, or spot: "tabbar" the tab strip, when the part is one. */
      styles: [
        { id: "plain", name: "Plain", summary: "One per row.", sketch: [[5], [5], [3]] },
        { id: "chips", name: "Chips", rec: true, summary: "Side by side as chips.", sketch: [[2, 2, 2]] },
        { id: "count", name: "Count", summary: "Only how many.", sketch: [[1]] }
      ],
      draw: function (d, ctx) {
        var rest = d.leaves.slice(2);
        if (!rest.length) return null;
        var look = ctx.c("lines");
        if (look === "count") return ctx.f("rest", LAB.h("span.bv-word", "+" + rest.length + " more lines"));
        if (look === "chips") return ctx.f("rest", LAB.h("div.bv-row", rest.map(function (t) { return LAB.ui.chip(t); })));
        return ctx.f("rest", LAB.h("div", rest.map(function (t) { return LAB.h("div.bv-line", t); })));
      }
    }
  ],

  /* Whole layouts. prio overrides a field's priority for this variant; parts picks this variant's own look of a part;
     summary is the hover line, about the longer story on the Focus view; glyph/sketch draw it on the rail. */
  variants: [
    {
      id: "stack", name: "Stack", rec: true, summary: "Title over the lines.", about: "Reads top to bottom; the safest layout.",
      sketch: [[4], [5], [3]],
      render: function (d, ctx) {
        /* ctx.arrange draws the parts in the owner's regions (the Order tab); with none picked, the block's orderRec */
        return LAB.h("div.bv-col",
          ctx.arrange([
            ["title", [ctx.f("title", LAB.h("h3.bv-title", d.title)), ctx.f("lead", LAB.h("p", d.leaves[1] || ""))]],
            ["lines", ctx.part("lines")]
          ]),
          ctx.o("note") === "on" ? LAB.h("p.bv-sub", "A note under the block.") : null,
          ctx.f("badge", LAB.ui.chip(String(d.icons) + " icons", "info", ctx.ic("info", { size: 12 }))));
      }
    },
    {
      id: "strip", name: "Strip", summary: "Everything in one line.", about: "For tight spaces.", width: 520,
      prio: { lead: 3 }, parts: { lines: "count" },
      sketch: [[2, 3, 1]],
      render: function (d, ctx) {
        return LAB.h("div.bv-row", ctx.f("title", LAB.h("b", d.title)), ctx.f("lead", LAB.h("span", d.leaves[1] || "")), ctx.part("lines"));
      }
    }
  ],

  /* A choice that is not a field or a look. values: [id, label, about?, glyph?]; def is the default id. noLine keeps it out of
     the lines and puts it in the Use case panel (it only picks what the stage shows), only: [variant ids] shows it for those
     variants, card: "order" draws it in the Order tab. An option with `on` (the field or element ids it changes) sits in the
     Elements tab; any other sits in "The block" band of the Look tab, or of the Shape tab with tab: "shape".
     Give every value a glyph (svg inner markup, "@lucide-name", or LAB_GLYPHS.place.top / bottom / left / right / centre /
     off for where something sits): with a glyph on every value the rail draws icons and keeps the words for the hover card.
     Values that are steps along one scale (a fill, a width; 3 or more) take slide: { unit: "%", live: function (v) {} }: a
     slider whose buttons stay as its ticks; live shows a step on the stage while the thumb moves.
     since: "<round id>" on an option, part, look, field or variant (valuesSince: { value: "<id>" } for a value added to an
     older option) tags the round that added it; the rail marks what the block's newest round added. */
  options: [
    { id: "note", name: "Note", def: "off", values: [["off", "Off", "No note.", "@eye-off"], ["on", "On", "Add a note under the title.", "@message-square"]] }
  ],

  /* Parts the owner can reorder in regions (ctx.arrange(...) in a render draws them). orderRec = the recommended regions
     ("a,b/c": regions split by "/"), heads = a title per region. Leave out when nothing reorders. */
  order: [
    { id: "title", label: "Title", field: "title", icon: "type", what: "The heading." },
    { id: "lines", label: "Lines", field: "rest", icon: "list" }
  ],
  orderRec: "title/lines",
  heads: { 1: "Heading", 2: "Content" },

  /* An icon set only this block draws, listed on the rail's Look tab beside the config's: art: { id: "pixel", name: "Pixel",
     about: "Hand-drawn." } (ctx.ic receives the set id; give opt.art an image path). */
  art: null,

  /* The block's own opening lines (rulings in rulings.js win over them): one line per mode, copied from the lab. */
  start: null
});
