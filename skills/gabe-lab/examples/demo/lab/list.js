/* The Tidy task list: the inbox heading, the rows, the "N more" overflow, drawn in three variants at three densities
 * from the captured app. Rows repeat, so the cells a row is made of (priority, due date, tags) are plain functions
 * shared by the variants and by the parts: the part's own draw shows them on three sample rows for the Components view.
 * Per-row fields go through ctx.fi (a fold becomes the row's tooltip), list-level fields through ctx.f (a fold lands in
 * the "+ N more" disclosure that ctx.more() draws). Browser file: ES5, because the page opens from disk. */
(function () {
  "use strict";
  var h = LAB.h, U = LAB.ui;
  var TONE = { high: "bad", medium: "warn", low: "ok" };
  var LEVELS = ["high", "medium", "low"];

  /* ---------- DOM -> data: attributes and text only, found by the capture attribute ---------- */
  function rowOf(el) {
    var chk = LAB.q(el, "task-check"), due = LAB.q(el, "task-due"), pr = LAB.q(el, "task-priority"), who = LAB.q(el, "task-assignee");
    var cls = pr ? " " + (pr.getAttribute("class") || "") + " " : "";
    var level = / high /.test(cls) ? "high" : / medium /.test(cls) ? "medium" : / low /.test(cls) ? "low" : "";
    return {
      id: el.getAttribute("data-id") || "",
      selected: el.getAttribute("aria-selected") === "true",
      done: !!chk && chk.hasAttribute("checked"),
      title: LAB.tq(el, "task-title"),
      tags: LAB.qa(el, "task-tag").map(function (t) { return LAB.t(t); }),
      due: due ? LAB.t(due) : "",
      over: !!due && / over /.test(" " + (due.getAttribute("class") || "") + " "),
      who: who ? LAB.t(who) : "",
      level: level,
      prio: pr ? LAB.t(pr) : ""
    };
  }

  /* ---------- the cells of a row, drawn in the owner's look; each returns a gated node ---------- */
  function prioNode(r, look, ctx) {
    if (!r.level) return h("span.bv-mute", "no priority");
    var tone = TONE[r.level];
    if (look === "chip") return U.chip(r.prio, tone);
    if (look === "dot") return h("span.ls-pdot", { title: r.prio + " priority" }, U.dot(tone), h("span", r.prio.charAt(0)));
    return h("span.ls-prio", { class: "ls-p-" + r.level }, ctx.ic("flag", { size: 13 }), r.prio);
  }
  function dueNode(r, look, ctx) {
    if (!r.due) return look === "chip" ? U.chip("no due date") : h("span.bv-mute", "no due date");
    if (look === "chip") return U.chip(r.over ? r.due + " · overdue" : r.due, r.over ? "bad" : null, r.over ? ctx.ic("alert-triangle", { size: 11, tone: "bad" }) : null);
    if (look === "text") return h("span.ls-duetxt", { class: r.over ? "bv-bad" : "" }, r.due, r.over ? h("b", " overdue") : null);
    return h("span.ls-due", { class: r.over ? "bv-bad" : "" }, ctx.ic("calendar", { size: 12 }), r.due);
  }
  function tagsNode(r, look, ctx) {
    if (!r.tags.length) return look === "pills" ? null : h("span.bv-mute", "no tags");
    if (look === "count") return U.chip(r.tags.length + (r.tags.length === 1 ? " tag" : " tags"), null, ctx.ic("tag", { size: 11 }));
    if (look === "text") return h("span.ls-tagtxt", { title: "Tags" }, r.tags.join(" · "));
    return h("span.ls-tags", r.tags.map(function (t) { return h("span.ls-tag", ctx.ic("tag", { size: 10 }), t); }));
  }
  function whoNode(r) {
    if (!r.who) return h("span.bv-mute", "unassigned");
    return h("span.ls-who", h("span.ls-ava", r.who.charAt(0)), h("span", r.who));
  }
  function checkNode(r, ctx) {
    return ctx.fi("check", h("span.ls-box", { class: r.done ? "on" : "", role: "img", "aria-label": r.done ? "Done" : "Not done" }, r.done ? ctx.ic("check", { size: 11, always: true, bare: true }) : null));
  }
  function titleNode(r, ctx) { return ctx.fi("title", h("span.ls-title", { title: r.title }, r.title)); }

  var cPrio = function (r, ctx) { return ctx.fi("priority", prioNode(r, ctx.c("priority"), ctx)); };
  var cDue = function (r, ctx) { return ctx.fi("due", dueNode(r, ctx.c("due"), ctx)); };
  var cTags = function (r, ctx) { return ctx.fi("tags", tagsNode(r, ctx.c("tags"), ctx)); };
  var cWho = function (r, ctx) { return ctx.fi("assignee", whoNode(r)); };

  /* a part's own draw: its cell on three sample rows, the first of each priority where the capture has them */
  function sampleRows(d) {
    var out = [];
    LEVELS.forEach(function (lv) { for (var i = 0; i < d.rows.length; i++) if (d.rows[i].level === lv) { out.push(d.rows[i]); break; } });
    return out.length ? out : d.rows.slice(0, 3);
  }
  function sampled(cell) {
    return function (d, ctx) {
      var cells = sampleRows(d).map(function (r) { return cell(r, ctx); }).filter(Boolean);
      return cells.length ? h("div.ls-sample", cells) : null;
    };
  }

  /* ---------- the frame's regions ---------- */
  function headerNode(d, ctx) {
    var btn = h("button.bv-btn.bv-pri.ls-new", { type: "button" }, ctx.ic("plus", { size: 13 }), h("span", d.newLabel));
    return h("div.ls-head", ctx.f("list-title", h("h3.ls-h", d.title)), ctx.f("count", h("span.ls-count", d.count || "count unavailable")), ctx.f("new-task", btn));
  }
  function summaryNode(d, ctx) {
    if (d.state !== "list") return null;
    var over = d.rows.filter(function (r) { return r.over; }).length, done = d.rows.filter(function (r) { return r.done; }).length;
    var a = ctx.f("overdue", over ? U.chip(over + " overdue", "bad", ctx.ic("alert-triangle", { size: 12, tone: "bad" })) : U.chip("none overdue", "ok"));
    var b = ctx.f("progress", h("span.ls-prog", U.meter(done / d.rows.length, "ok"), h("span", done + " of " + d.rows.length + " done")));
    return a || b ? h("div.ls-sum", a, b) : null;
  }
  /* the rows each density shows: the leaner, the fewer; the rest join the app's own "N more" */
  function shownCount(d, ctx) { return ctx.d >= 3 ? d.rows.length : Math.min(d.rows.length, ctx.d === 2 ? 6 : 5); }
  function footerNode(d, ctx, shown) {
    var n = d.state === "list" ? d.rows.length - shown + d.moreN : 0;
    var btn = n > 0 ? h("button.bv-btn.ls-overflow", { type: "button" }, n + " " + d.moreWord) : null;
    var more = ctx.more();
    var a = ctx.f("overflow", btn);
    return a || more ? h("div.ls-foot", a, more) : null;
  }
  /* the states the list is in when it has no rows to draw */
  function stateBody(d, ctx) {
    if (d.state === "busy") {
      var bars = [];
      for (var i = 0; i < d.skeletons; i++) bars.push(h("div.ls-skel", h("i", { style: "width:16px" }), h("i", { style: "width:" + (45 + (i * 13) % 35) + "%" }), h("i", { style: "width:44px" }), h("i", { style: "width:48px" })));
      return h("div.ls-rows", { "aria-busy": "true" }, bars);
    }
    if (d.state === "empty") return h("div.ls-empty", ctx.ic("inbox", { size: 30 }), h("b", d.emptyTitle), h("span", d.emptyText));
    return null;
  }
  function errorNode(d, ctx) {
    if (d.state !== "error") return null;
    return h("div.bv-banner.bv-bad.ls-err", ctx.ic("alert-triangle", { size: 15, always: true, bare: true }), h("span.bv-grow", d.error), h("button.bv-btn", { type: "button" }, ctx.ic("refresh-cw", { size: 12 }), h("span", d.retry)));
  }
  /* the rows' box is an element (not a field): the row dividers option says it changes it, so the rail can light them */
  function rowsWrap(ctx, kids) { return h("div.ls-rows", { class: "ls-sep-" + ctx.o("separators"), style: "--ls-zebra:" + ctx.o("zebra-tint") + "%", "data-bl-f": "rows" }, kids); }

  /* the one frame all three variants share; rowsFn(visibleRows, ctx) draws the rows themselves */
  function frame(d, ctx, rowsFn) {
    var shown = shownCount(d, ctx), vis = d.rows.slice(0, shown);
    var body = stateBody(d, ctx) || (d.state === "list" ? rowsWrap(ctx, rowsFn(vis, ctx)) : null);
    return h("div.ls", ctx.arrange([
      ["header", headerNode(d, ctx)],
      ["summary", summaryNode(d, ctx)],
      ["rows", [errorNode(d, ctx), body]],
      ["footer", footerNode(d, ctx, shown)]
    ], { look: "line" }));
  }
  var rowCls = function (r) { return (r.selected ? "ls-sel " : "") + (r.done ? "ls-done" : ""); };

  /* a state of the list built from the typical one, the way the app can draw it */
  function firstRow(doc) { return LAB.qa(doc, "task-row")[0]; }

  LAB.block({
    id: "list",
    title: "Task list",
    what: "The inbox: its heading and count, one row per task, and the \"N more\" that opens the rest.",
    icon: "list",
    width: 640,
    todayWidth: 1040,
    mxCols: 3,

    states: [
      { key: "typical", label: "A normal inbox", group: "Capture", icon: "eye" },
      { key: "empty", label: "Nothing to do", group: "Capture", icon: "inbox" },
      { key: "busy", label: "Loading", group: "Capture", icon: "loader" },
      { key: "error", label: "The list failed to load", group: "Capture", icon: "alert-triangle" },
      { key: "long-title", label: "Typical, a very long title and no tags", group: "Derived", icon: "type", base: "typical",
        derive: function (doc) {
          var row = firstRow(doc);
          if (!row) return;
          var t = LAB.q(row, "task-title");
          if (t) t.textContent = "Reply to Marta about the Q4 budget, the travel line, the offsite deposit and the invoice that Northwind sent twice last week";
          LAB.qa(row, "task-tag").forEach(function (g) { g.parentNode.removeChild(g); });
        } },
      { key: "unplanned", label: "Typical, two tasks with no date or owner", group: "Derived", icon: "user", base: "typical",
        derive: function (doc) {
          LAB.qa(doc, "task-row").slice(1, 3).forEach(function (row) {
            ["task-due", "task-assignee"].forEach(function (id) { var e = LAB.q(row, id); if (e) e.parentNode.removeChild(e); });
          });
        } }
    ],

    /* Today: the captured list as the app ships it */
    today: function (doc) { return LAB.q(doc, "task-list") || doc.body.firstElementChild; },

    extract: function (doc) {
      var root = LAB.q(doc, "task-list");
      if (!root) return null;
      var banner = LAB.q(root, "error-banner"), empty = LAB.q(root, "list-empty"), skels = LAB.qa(root, "task-skeleton").length;
      var more = LAB.tq(root, "list-more"), msg = banner ? banner.querySelector(".banner-text") : null;
      var failed = !!banner && !banner.hasAttribute("hidden");
      return {
        state: failed ? "error" : skels ? "busy" : empty ? "empty" : "list",
        title: LAB.tq(root, "list-title") || "Inbox",
        count: LAB.tq(root, "list-count"),
        newLabel: LAB.tq(root, "new-task") || "New task",
        rows: LAB.qa(root, "task-row").map(rowOf),
        moreN: LAB.num(more) || 0,
        moreWord: more.replace(/^\s*[\d.,]+\s*/, "") || "more",
        skeletons: skels,
        emptyTitle: empty && empty.querySelector("h3") ? LAB.t(empty.querySelector("h3")) : "Nothing here",
        emptyText: empty && empty.querySelector("p") ? LAB.t(empty.querySelector("p")) : "",
        error: msg ? LAB.t(msg) : "",
        retry: LAB.tq(banner, "retry") || "Retry"
      };
    },

    fields: [
      { id: "list-title", label: "Heading", group: "Header", prio: 1, about: "The word \"Inbox\" above the list." },
      { id: "count", label: "Open count", group: "Header", prio: 2, about: "How many tasks are open, in the app's own words." },
      { id: "new-task", label: "New task button", group: "Header", prio: 1 },
      { id: "check", label: "Done box", group: "Row", prio: 1 },
      { id: "title", label: "Task title", short: "Title", group: "Row", prio: 1 },
      { id: "priority", label: "Priority", group: "Row", prio: 2, about: "High, medium or low." },
      { id: "due", label: "Due date", group: "Row", prio: 2, about: "\"no due date\" when a task has none." },
      { id: "tags", label: "Tags", group: "Row", prio: 3 },
      { id: "assignee", label: "Assignee", group: "Row", prio: 3, since: "2026-10-23", about: "\"unassigned\" when nobody owns it." },
      { id: "overflow", label: "\"N more\" button", group: "Footer", prio: 1, about: "Opens the tasks past the ones drawn; counts the rows this density leaves out too." },
      { id: "overdue", label: "Overdue count", group: "Summary", prio: 2, isNew: true, about: "Not in the app yet: how many drawn tasks are past their date, counted from the capture." },
      { id: "progress", label: "Done so far", group: "Summary", prio: 3, isNew: true, about: "Not in the app yet: a meter and \"1 of 8 done\", counted from the done boxes." }
    ],

    parts: [
      {
        id: "priority", name: "Priority", field: "priority", what: "How a task's priority is shown.", width: 220, minD: 2,
        styles: [
          { id: "flag", name: "Flag", today: true, summary: "A flag and the word, tinted: as the app draws it.", sketch: [[1, 2]] },
          { id: "chip", name: "Chip", rec: true, summary: "A chip with a shape mark and the word.", sketch: [[3]] },
          { id: "dot", name: "Dot", since: "2026-10-23", summary: "A shape and the first letter: H, M or L.", sketch: [[1, 1]] }
        ],
        draw: sampled(cPrio)
      },
      {
        id: "due", name: "Due date", field: "due", what: "How a task's date is shown, and how a late one stands out.", width: 220, minD: 2,
        styles: [
          { id: "date", name: "Date", today: true, summary: "A calendar and the date, red when late: as the app draws it.", sketch: [[1, 3]] },
          { id: "chip", name: "Chip", summary: "A chip; a late one says \"overdue\" and carries a warning mark.", sketch: [[4]] },
          { id: "text", name: "Text", rec: true, summary: "Plain text; a late one says \"overdue\" in words.", sketch: [[3]] }
        ],
        draw: sampled(cDue)
      },
      {
        id: "tags", name: "Tags", field: "tags", what: "How a task's labels are shown.", width: 260, minD: 3,
        styles: [
          { id: "pills", name: "Pills", today: true, summary: "A small pill per tag: as the app draws it.", sketch: [[2, 2]] },
          { id: "text", name: "Text", rec: true, summary: "The tags in one grey line, with \"no tags\" when there are none.", sketch: [[4]] },
          { id: "count", name: "Count", summary: "Only how many: \"2 tags\".", sketch: [[2]] }
        ],
        draw: sampled(cTags)
      }
    ],

    variants: [
      {
        id: "rows", name: "Rows", today: true, summary: "One line per task, as the app draws it today: box, title, tags, date, owner, priority.",
        about: "Closest to what ships. Every cell sits on one line and the title takes the room left over.",
        parts: { priority: "flag", due: "date", tags: "pills" },
        sketch: [[1, 5, 2, 2, 1], [1, 4, 2, 2, 1], [1, 6, 2, 2, 1]],
        render: function (d, ctx) {
          return frame(d, ctx, function (rows) {
            return rows.map(function (r) {
              return h("div.ls-row", { class: rowCls(r) }, checkNode(r, ctx), titleNode(r, ctx), cTags(r, ctx), cDue(r, ctx), cWho(r, ctx), cPrio(r, ctx));
            });
          });
        }
      },
      {
        id: "two-line", name: "Two lines", rec: true, summary: "The title on top, its date, owner and tags in a quiet line below; priority at the right.",
        about: "Gives a long title the full width and moves the small facts underneath, so the row reads in one glance.",
        prio: { assignee: 2 },
        sketch: [[1, 5, 2], [0, 3, 2], [1, 5, 2], [0, 3, 2]],
        render: function (d, ctx) {
          return frame(d, ctx, function (rows) {
            return rows.map(function (r) {
              var meta = [cDue(r, ctx), cWho(r, ctx), cTags(r, ctx)].filter(Boolean);
              return h("div.ls-row.ls-two", { class: rowCls(r) }, checkNode(r, ctx),
                h("div.ls-main", titleNode(r, ctx), meta.length ? h("div.ls-meta", meta) : null), cPrio(r, ctx));
            });
          });
        }
      },
      {
        id: "grouped", name: "By priority", summary: "Tasks gathered under High, Medium and Low headings, each with its count.",
        about: "Bolder: the list answers \"what is urgent\" before anything else. With the Priority field off it falls back to one plain list.",
        prio: { priority: 1 },
        sketch: [[3], [1, 5, 2], [1, 4, 2], [3], [1, 5, 2]],
        render: function (d, ctx) {
          return frame(d, ctx, function (rows) {
            var row = function (r) {
              return h("div.ls-row.ls-flat", { class: rowCls(r) }, checkNode(r, ctx), titleNode(r, ctx), cTags(r, ctx), cDue(r, ctx), cWho(r, ctx));
            };
            if (ctx.state("priority") !== "show") return rows.map(row);
            return LEVELS.map(function (lv) {
              var mine = rows.filter(function (r) { return r.level === lv; });
              if (!mine.length) return null;
              var name = lv.charAt(0).toUpperCase() + lv.slice(1);
              return h("section.ls-group", ctx.f("priority", h("div.bv-sec-h", { class: "bv-" + TONE[lv] }, h("span", name), h("span.ls-n", mine.length))), mine.map(row));
            });
          });
        }
      }
    ],

    elements: [
      { id: "rows", label: "Rows", icon: "list", what: "The box of task rows, and what divides one row from the next." }
    ],
    options: [
      { id: "separators", name: "Row dividers", icon: "rows-3", about: "What divides one row from the next.", on: ["rows"], def: "lines", valuesSince: { none: "2026-10-23" }, values: [
        ["lines", "Lines", "A hairline between rows, as the app draws it.", '<path d="M4 7H20M4 12H20M4 17H20"/>'],
        ["zebra", "Zebra", "Every other row tinted, no lines.", '<rect x="3" y="4.5" width="18" height="5" fill="currentColor" fill-opacity=".3" stroke="none"/><rect x="3" y="14.5" width="18" height="5" fill="currentColor" fill-opacity=".3" stroke="none"/>'],
        ["none", "None", "No dividers; the spacing does the work.", '<path d="M4 6H13M4 12H13M4 18H13" stroke-opacity=".35"/>']
      ] },
      /* steps along one scale, drawn as a slider (slide): 51 stops, its ticks every fifth; live shows a step on the stage while the
         thumb moves, the pick on release draws it */
      { id: "zebra-tint", name: "Zebra tint", about: "How strong the tint on every other row is.", on: ["rows"], when: { separators: ["zebra"] }, def: "100",
        values: Array.apply(null, Array(51)).map(function (x, i) { return [String(i * 2), String(i * 2), i ? (i * 2) + "% of the app's well colour." : "No tint: the rows sit bare."]; }),
        slide: { unit: "%", live: function (v) {
          [].forEach.call(document.querySelectorAll("#bl-stage .ls-rows"), function (el) { el.style.setProperty("--ls-zebra", v + "%"); });
        } } }
    ],

    order: [
      { id: "header", label: "Heading", field: "list-title", icon: "type", what: "The title, the count and the New task button." },
      { id: "summary", label: "Summary", field: "overdue", icon: "bar-chart", what: "The overdue count and the done meter." },
      { id: "rows", label: "Rows", field: "title", icon: "list", what: "The tasks, or the state that replaces them." },
      { id: "footer", label: "More", field: "overflow", icon: "more-horizontal", what: "The \"N more\" button and the folded fields." }
    ],
    orderRec: "header/summary/rows,footer"
  });
})();
