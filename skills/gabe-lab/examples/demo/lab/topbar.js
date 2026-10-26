/* The Tidy top bar: the brand, search, the filter menu, notifications and the account menu, drawn in three variants at
 * three densities from the captured app. A short worked block: captured, overlay and derived states, extract, fields with
 * priorities, parts with looks, three variants (two place their parts with ctx.arrange and a wrap function, one
 * lays itself out), an option and the Order card. It does not use gallery, start, art, orderSuggest or orderOnly; the
 * keys are all listed in references/block-contract.md. Each variant and look that is the app today carries today: true.
 * Browser file: ES5, because the page opens from disk. */
(function () {
  "use strict";
  var h = LAB.h;

  /* ---------- the pieces of the bar, drawn once and placed by each variant ---------- */
  function brandNode(d, ctx) {
    return h("span.tb-brand", ctx.f("brand-mark", ctx.ic("check-circle", { size: 20, always: true, bare: true })), ctx.f("brand-name", h("b", d.brand)));
  }
  function filterNode(d, ctx) {
    var open = ctx.o("popover") === "open";
    var btn = h("button.tb-btn.tb-ghost", { type: "button" }, ctx.ic("filter", { size: 14 }), h("span", d.filterLabel), ctx.ic("chevron-down", { size: 12 }));
    var pop = open ? h("div.tb-pop", { role: "dialog" }, h("b.tb-pop-h", d.filterTitle), d.filterItems.map(function (t) { return h("label.tb-opt", h("span.tb-box"), t); })) : null;
    return ctx.f("filter", h("span.tb-anchor", btn, pop));
  }
  /* the account menu opens under the avatar when the previewed state is the menu */
  function menuNode(d, ctx) {
    if (!d.menu) return null;
    return h("div.tb-menu", { role: "menu" },
      h("div.tb-who", h("b", d.menu.who), ctx.f("menu-email", h("span", d.menu.email))),
      d.menu.items.map(function (it) { return h("div.tb-item", { role: "menuitem" }, ctx.ic(it.icon, { size: 14 }), h("span", it.label)); }));
  }
  /* the bar's parts in the owner's regions (the Order card): each region a cluster, the first one growing */
  function arranged(d, ctx) {
    return ctx.arrange([
      ["brand", brandNode(d, ctx)],
      ["search", ctx.part("search")],
      ["filter", filterNode(d, ctx)],
      ["alerts", ctx.part("alerts")],
      ["account", ctx.part("account")]
    ], { wrap: function (regions) { return regions.map(function (r) { return h("div.tb-region", { class: "tb-at-" + r.at }, r.body); }); } });
  }
  var barClass = function (d, ctx) { return (d.menu ? "tb-has-menu " : "") + (ctx.o("popover") === "open" ? "tb-has-pop" : ""); };

  LAB.block({
    id: "topbar",
    title: "Top bar",
    what: "The bar across the top of the inbox: the brand, search, the filter menu, notifications and the account menu.",
    icon: "panel-top",
    width: 900,
    todayWidth: 1280,
    mxCols: 1,

    /* the captured moments to preview: the four states, the account menu (a captured overlay), and one built from a state */
    states: [
      { key: "typical", label: "A normal inbox", group: "Capture", icon: "eye" },
      { key: "empty", label: "Nothing to do", group: "Capture", icon: "inbox" },
      { key: "busy", label: "Loading", group: "Capture", icon: "loader" },
      { key: "error", label: "The list failed to load", group: "Capture", icon: "alert-triangle" },
      { key: "user-menu", label: "Account menu open", group: "Overlay", icon: "user" },
      { key: "alerts-many", label: "Typical, 99+ alerts", group: "Derived", icon: "bell", base: "typical",
        derive: function (doc) { var c = LAB.q(doc, "bell-count"); if (c) c.textContent = "99+"; } }
    ],

    /* Today: the captured bar as the app ships it (the menu alone for the overlay) */
    today: function (doc, v) { return LAB.q(doc, "topbar") || LAB.q(doc, "user-menu-anchor") || doc.body.firstElementChild; },

    /* DOM -> data, reading only attributes and text. The overlay carries only the menu, so the bar around it is the typical state's. */
    extract: function (doc, v, key) {
      var menu = LAB.q(doc, "user-menu"), bar = LAB.q(doc, "topbar");
      if (!bar && menu) { var base = LAB.doc("typical"); bar = base ? LAB.q(base, "topbar") : null; }
      if (!bar) return null;
      var avatar = LAB.q(bar, "avatar"), img = avatar ? avatar.querySelector("img") : null, search = LAB.q(bar, "search-input");
      var pop = LAB.q(bar, "filter-popover");
      return {
        brand: LAB.tq(bar, "brand") || "Tidy",
        placeholder: (search && search.getAttribute("placeholder")) || "Search",
        filterLabel: LAB.tq(bar, "filter-button") || "Filter",
        filterTitle: pop && pop.querySelector("h3") ? LAB.t(pop.querySelector("h3")) : "Filter",
        filterItems: ["filter-mine", "filter-week", "filter-high"].map(function (id) { var i = LAB.q(bar, id); return i && i.parentNode ? LAB.t(i.parentNode) : ""; }).filter(Boolean),
        alerts: LAB.tq(bar, "bell-count"),
        avatar: img ? img.getAttribute("src") : null,
        name: img ? img.getAttribute("alt") || "" : "",
        email: img ? img.getAttribute("title") || "" : "",
        shortcut: "Ctrl K",
        menu: menu ? {
          who: LAB.t(menu.querySelector("strong")),
          email: LAB.tq(menu, "user-email"),
          items: ["menu-profile", "menu-settings", "menu-signout"].map(function (id) {
            var b = LAB.q(menu, id), svg = b ? b.querySelector("svg") : null;
            return b ? { label: LAB.t(b), icon: (svg && svg.getAttribute("data-icon")) || "user" } : null;
          }).filter(Boolean)
        } : null
      };
    },

    /* what the bar can show; prio is the density it shows at (1 = always), and a field one step below folds into "+ more" */
    fields: [
      { id: "brand-mark", label: "Logo mark", group: "Brand", prio: 1, about: "The check-circle beside the name." },
      { id: "brand-name", label: "Wordmark", group: "Brand", prio: 2 },
      { id: "search", label: "Search box", group: "Find", prio: 1, about: "Where the owner types to find a task." },
      { id: "filter", label: "Filter menu", group: "Find", prio: 2, about: "The Filter button and its popover." },
      { id: "shortcut", label: "Shortcut hint", group: "Find", prio: 3, isNew: true, about: "Not in the app yet: shows the key that jumps to search." },
      { id: "alerts", label: "Notifications bell", group: "You", prio: 1 },
      { id: "alert-count", label: "Unread count", group: "You", prio: 2, about: "How many alerts wait." },
      { id: "avatar", label: "Avatar", group: "You", prio: 1 },
      { id: "account-name", label: "Display name", group: "You", prio: 3, today: "hide", about: "The app shows the avatar alone." },
      { id: "menu-email", label: "Email in the account menu", group: "You", prio: 2 }
    ],

    /* pieces with several looks, each carrying a field */
    parts: [
      {
        id: "search", name: "Search", field: "search", what: "How the search is offered.", width: 340,
        styles: [
          { id: "field", name: "Field", today: true, summary: "A full input, as the app draws it.", sketch: [[6]] },
          { id: "pill", name: "Pill", rec: true, summary: "A rounded well with the shortcut hint.", sketch: [[4]] },
          { id: "icon", name: "Icon", summary: "Only the magnifier; the field opens on click.", sketch: [[1]] }
        ],
        draw: function (d, ctx) {
          var look = ctx.c("search"), ico = ctx.ic("search", { size: 14, always: true });
          if (look === "icon") return ctx.f("search", h("button.tb-btn.tb-icon", { type: "button", "aria-label": d.placeholder }, ico));
          if (look === "pill") return ctx.f("search", h("span.tb-pill", ico, h("span.tb-ph", d.placeholder), ctx.f("shortcut", h("kbd.tb-kbd", d.shortcut))));
          return ctx.f("search", h("span.tb-field", ico, h("span.tb-ph", d.placeholder), ctx.f("shortcut", h("kbd.tb-kbd", d.shortcut))));
        }
      },
      {
        id: "alerts", name: "Alerts", field: "alerts", what: "How waiting notifications are shown.", width: 220,
        has: function (d) { return d.alerts !== ""; },
        styles: [
          { id: "badge", name: "Badge", rec: true, today: true, summary: "A red count on the bell, as the app draws it.", sketch: [[1, 1]] },
          { id: "dot", name: "Dot", summary: "A dot on the bell: there is something, not how much.", sketch: [[1]] },
          { id: "count", name: "Count", summary: "The bell with \"3 new\" beside it.", sketch: [[1, 2]] }
        ],
        draw: function (d, ctx) {
          var look = ctx.c("alerts"), bell = ctx.ic("bell", { size: 16, always: true }), n = d.alerts;
          if (look === "count") return ctx.f("alerts", h("button.tb-btn.tb-chip", { type: "button", "aria-label": "Notifications" }, bell, n ? ctx.f("alert-count", h("span", n + " new")) : null));
          var mark = !n ? null : look === "dot" ? ctx.f("alert-count", h("span.tb-dotmark")) : ctx.f("alert-count", h("span.tb-badge", n));
          return ctx.f("alerts", h("button.tb-btn.tb-icon", { type: "button", "aria-label": "Notifications" }, bell, mark));
        }
      },
      {
        id: "account", name: "Account", field: "avatar", what: "How the signed-in person is shown, and where the menu opens from.", width: 240,
        has: function (d) { return !!d.avatar; },
        styles: [
          { id: "avatar", name: "Avatar", today: true, summary: "The picture alone, as the app draws it.", sketch: [[1]] },
          { id: "name", name: "Name", rec: true, summary: "The picture and the display name.", sketch: [[1, 3]] },
          { id: "chip", name: "Chip", summary: "A rounded chip: picture, name and a chevron.", sketch: [[1, 3, 1]] }
        ],
        draw: function (d, ctx) {
          var look = ctx.c("account"), img = d.avatar ? h("img.tb-avatar", { src: d.avatar, alt: "", width: 28, height: 28 }) : null;
          var label = ctx.f("account-name", h("span", d.name));
          var btn = look === "avatar" ? h("button.tb-btn.tb-icon", { type: "button", "aria-label": d.name + " account menu" }, img)
            : look === "chip" ? h("button.tb-btn.tb-chip", { type: "button", "aria-label": "Account menu" }, img, label, ctx.ic("chevron-down", { size: 12 }))
            : h("button.tb-btn.tb-plain", { type: "button", "aria-label": "Account menu" }, img, label);
          return h("span.tb-acct", ctx.f("avatar", btn), menuNode(d, ctx));
        }
      }
    ],

    variants: [
      {
        id: "classic", name: "Classic", today: true, summary: "The bar as the app draws it today: brand, a wide search, the filter, the bell and the avatar.",
        about: "Closest to what ships. Everything sits on one line; the search takes the room left over.",
        width: 900, parts: { search: "field", alerts: "badge", account: "avatar" },
        sketch: [[2, 0, 5, 0, 1, 1, 1]],
        render: function (d, ctx) { return h("div.tb-bar", { class: barClass(d, ctx) }, arranged(d, ctx)); }
      },
      {
        id: "compact", name: "Compact", rec: true, summary: "A slim bar: the logo mark, a pill search with its shortcut, a dot on the bell, the name.",
        about: "Gives the page its height back. The wordmark folds away and the search shrinks to a pill.",
        width: 720, prio: { "brand-name": 3, filter: 1 }, parts: { search: "pill", alerts: "dot", account: "name" },
        sketch: [[1, 0, 3, 0, 1, 1, 1]],
        render: function (d, ctx) { return h("div.tb-bar", { class: barClass(d, ctx) }, arranged(d, ctx)); }
      },
      {
        id: "stack", name: "Stack", summary: "Two rows for a narrow screen: brand and account above, search and filter below.",
        about: "For a phone-width layout. It lays itself out in two rows, so the Order card does not apply to it.",
        width: 480, prio: { "brand-name": 1, shortcut: 2 }, parts: { search: "field", alerts: "count", account: "chip" },
        sketch: { dir: "col", rows: [[3, 0, 1, 1], [5, 1]] },
        render: function (d, ctx) {
          return h("div.tb-stack", { class: barClass(d, ctx) },
            h("div.tb-row", brandNode(d, ctx), h("div.tb-row.tb-end", ctx.part("alerts"), ctx.part("account"))),
            h("div.tb-row", h("div.tb-grow", ctx.part("search")), filterNode(d, ctx)));
        }
      }
    ],

    /* one choice that is not a field or a look: whether the stage shows the popover open is no design call, so it is noLine
       (the Use case panel's, never in the lines) */
    options: [
      { id: "popover", name: "Filter popover", def: "closed", noLine: true, values: [["closed", "Closed", "The filter button alone."], ["open", "Open", "Show the popover under the button."]] }
    ],

    /* the parts the Order card moves between regions, and the recommended regions: brand and search grow on the left */
    order: [
      { id: "brand", label: "Brand", field: "brand-mark", icon: "check-circle", what: "The logo and name." },
      { id: "search", label: "Search", field: "search", icon: "search", what: "The search box." },
      { id: "filter", label: "Filter", field: "filter", icon: "filter", what: "The filter menu." },
      { id: "alerts", label: "Alerts", field: "alerts", icon: "bell", what: "Notifications." },
      { id: "account", label: "Account", field: "avatar", icon: "user", what: "The signed-in person." }
    ],
    orderRec: "brand,search/filter,alerts,account"
  });
})();
