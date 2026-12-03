/* The Tidy task card: the side panel that opens on the selected task. Three variants at three densities, drawn from the
 * captured app. The card is one column, so the pieces that have several looks (the facts, the subtasks, the actions)
 * are parts the variants place; the rest are fields. The captured card has hooks for its title, status, priority, date,
 * description, subtasks, progress, comments, draft and actions; its tags and assignee have none, so those are read by
 * their class (still attributes and text only). The card has a second screen, the reply box it opens: that screen draws
 * its own variant (composer), lists only the fields the box shows, and has a part (send) with an option of its own.
 * Browser file: ES5, because the page opens from disk. */
(function () {
  "use strict";
  var h = LAB.h, U = LAB.ui;
  var TONE = { high: "bad", medium: "warn", low: "ok" };

  /* ---------- DOM -> data ---------- */
  function actionOf(root, id) {
    var b = LAB.q(root, id), svg = b ? b.querySelector("svg") : null;
    return b ? { id: id, label: LAB.t(b), icon: (svg && svg.getAttribute("data-icon")) || "check", ghost: / ghost /.test(" " + (b.getAttribute("class") || "") + " ") } : null;
  }
  function extractCard(doc) {
    var root = LAB.q(doc, "task-card");
    if (!root) return null;
    var title = LAB.q(root, "card-title"), empty = LAB.q(root, "card-empty");
    if (!title) return { state: empty ? "empty" : "busy", emptyText: empty ? LAB.t(empty.querySelector("p")) : "", bars: root.querySelectorAll(".skel").length };
    var status = LAB.q(root, "card-status"), pr = LAB.q(root, "card-priority"), due = LAB.q(root, "card-due"), who = root.querySelector(".card-meta .assignee");
    var prCls = pr ? " " + (pr.getAttribute("class") || "") + " " : "";
    var sel = status ? status.querySelector("option[selected]") : null;
    var list = LAB.q(root, "card-subtasks"), prog = LAB.q(root, "card-progress"), meter = prog ? prog.querySelector("progress") : null;
    var subtasks = list ? Array.prototype.slice.call(list.querySelectorAll("li")).map(function (li) {
      var box = li.querySelector("input");
      return { text: LAB.t(li), done: / done /.test(" " + (li.getAttribute("class") || "") + " ") || !!(box && box.hasAttribute("checked")) };
    }) : [];
    var total = meter ? LAB.num(meter.getAttribute("max")) : subtasks.length;
    var done = meter ? LAB.num(meter.getAttribute("value")) : subtasks.filter(function (s) { return s.done; }).length;
    var comments = LAB.tq(root, "card-comments"), draft = LAB.q(root, "card-draft");
    return {
      state: "task",
      title: LAB.t(title),
      tags: Array.prototype.slice.call(root.querySelectorAll(".card-head .tag")).map(function (t) { return LAB.t(t); }),
      status: sel ? LAB.t(sel) : status ? LAB.t(status.querySelector("option")) : "",
      level: / high /.test(prCls) ? "high" : / medium /.test(prCls) ? "medium" : / low /.test(prCls) ? "low" : "",
      prio: pr ? LAB.t(pr) : "",
      due: due ? LAB.t(due) : "",
      over: !!due && / over /.test(" " + (due.getAttribute("class") || "") + " "),
      who: who ? LAB.t(who) : "",
      desc: LAB.tq(root, "card-desc"),
      subtasks: subtasks,
      total: total || 0,
      done: done || 0,
      comments: comments,
      draft: draft ? LAB.t(draft) : "",
      placeholder: (draft && draft.getAttribute("placeholder")) || "Add a comment",
      actions: ["card-complete", "card-snooze", "card-delete"].map(function (id) { return actionOf(root, id); }).filter(Boolean)
    };
  }

  /* ---------- small nodes, each gated by its field ---------- */
  function statusVal(d, ctx) { return h("span.cd-select", d.status || "no status", ctx.ic("chevron-down", { size: 12 })); }
  function prioVal(d, ctx) { return d.prio ? h("span.cd-prio", { class: "cd-p-" + d.level }, ctx.ic("flag", { size: 13 }), d.prio) : h("span.bv-mute", "no priority"); }
  function dueVal(d, ctx) {
    return d.due ? h("span.cd-due", { class: d.over ? "bv-bad" : "" }, ctx.ic("calendar", { size: 12 }), d.due, d.over ? h("b", " · overdue") : null) : h("span.bv-mute", "no due date");
  }
  function whoVal(d) { return d.who ? h("span.cd-who", h("span.cd-ava", d.who.charAt(0)), d.who) : h("span.bv-mute", "unassigned"); }
  function titleNode(d, ctx) { return ctx.f("title", h("h3.cd-title", d.title)); }
  function tagsNode(d, ctx) {
    return ctx.f("tags", d.tags.length ? h("div.cd-tags", d.tags.map(function (t) { return h("span.cd-tag", ctx.ic("tag", { size: 10 }), t); })) : h("span.bv-mute", "no tags"));
  }
  function descNode(d, ctx, clamp) { return ctx.f("description", d.desc ? h("p.cd-desc", { class: clamp ? "cd-clamp" : "" }, d.desc) : h("p.bv-mute", "no description")); }
  function nextNode(d, ctx) {
    var open = d.subtasks.filter(function (s) { return !s.done; })[0];
    var body = !d.subtasks.length ? h("div.bv-callout.cd-next", h("span.bv-mute", "no subtasks, so no next step"))
      : open ? h("div.bv-callout.cd-next", h("span.bv-k", "Next"), " ", h("b", open.text))
      : h("div.bv-callout.bv-ok.cd-next", h("b", "All subtasks done"));
    return ctx.f("next-step", body);
  }
  function commentsNode(d, ctx) { return ctx.f("comments", h("div.cd-comments", ctx.ic("message-square", { size: 13 }), d.comments || "no comments")); }
  function draftNode(d, ctx) { return ctx.f("draft", h("div.cd-draft", { class: d.draft ? "" : "cd-ph", role: "textbox", "aria-readonly": "true" }, d.draft || d.placeholder)); }
  /* a section the variant lets you fold (data-bl-fold on its header, data-bl-foldbox on the box); null when it holds nothing */
  function foldable(key, title, ctx, kids) {
    var xs = kids.filter(Boolean), shut = LAB.folded(key);
    if (!xs.length) return null;
    return h("div.cd-fold", { "data-bl-foldbox": key, class: shut ? "bl-folded" : "" },
      h("button.cd-fold-h", { type: "button", "data-bl-fold": key, "aria-expanded": shut ? "false" : "true" }, h("span", title), h("span.bv-chev", ctx.ic("chevron-down", { size: 13, always: true, bare: true }))), xs);
  }
  function stateBody(d, ctx) {
    if (d.state === "busy") {
      var bars = [h("i", { style: "width:70%;height:20px" }), h("i", { style: "width:40%" })];
      for (var i = 0; i < Math.max(0, d.bars - 2); i++) bars.push(h("i", { style: "width:" + (90 - i * 15) + "%" }));
      return h("div.cd-skel", { "aria-busy": "true" }, bars);
    }
    return h("div.cd-empty", ctx.ic("inbox", { size: 30 }), h("span", d.emptyText || "Select a task to see its details."));
  }

  /* ---------- the parts: each draws a task card piece in its look; null on a state with no task ---------- */
  function compact(list) { var xs = list.filter(Boolean); return xs.length ? xs : null; }
  function drawMeta(d, ctx) {
    if (d.state !== "task") return null;
    var look = ctx.c("meta"), parts;
    if (look === "chips") {
      parts = compact([
        ctx.f("status", U.chip(d.status || "no status", null, ctx.ic("circle-check", { size: 12 }))),
        ctx.f("priority", d.prio ? U.chip(d.prio, TONE[d.level]) : U.chip("no priority")),
        ctx.f("due", U.chip(d.due ? d.due + (d.over ? " · overdue" : "") : "no due date", d.over ? "bad" : null, ctx.ic("calendar", { size: 11 }))),
        ctx.f("assignee", U.chip(d.who || "unassigned", null, ctx.ic("user", { size: 11 })))
      ]);
      return parts && h("div.bv-chips.cd-chips", parts);
    }
    if (look === "tiles") {
      parts = compact([
        ctx.f("status", U.tile("Status", d.status || "no status")),
        ctx.f("priority", U.tile("Priority", d.prio || "no priority", null, TONE[d.level])),
        ctx.f("due", U.tile("Due", d.due || "no due date", d.over ? "overdue" : null, d.over ? "bad" : null)),
        ctx.f("assignee", U.tile("Assignee", d.who || "unassigned"))
      ]);
      return parts && h("div.bv-tiles.cd-tiles", parts);
    }
    parts = compact([
      ctx.f("status", U.kv("Status", statusVal(d, ctx))),
      ctx.f("priority", U.kv("Priority", prioVal(d, ctx))),
      ctx.f("due", U.kv("Due", dueVal(d, ctx))),
      ctx.f("assignee", U.kv("Assignee", whoVal(d)))
    ]);
    return parts && h("div.cd-kvs", parts);
  }
  function drawSubtasks(d, ctx) {
    if (d.state !== "task") return null;
    var look = ctx.c("subtasks"), n = d.subtasks.length, frac = d.total ? d.done / d.total : 0;
    var item = function (s) { return h("li", { class: s.done ? "cd-done" : "" }, h("span.cd-box", { class: s.done ? "on" : "" }, s.done ? ctx.ic("check", { size: 10, always: true, bare: true }) : null), h("span", s.text)); };
    var word = d.done + " of " + d.total + " done";
    if (look === "meter") {
      return ctx.f("progress", n ? h("div.cd-prog", U.meter(frac, "ok"), h("span", word)) : h("span.bv-mute", "no subtasks"));
    }
    if (look === "ring") {
      var open = d.subtasks.filter(function (s) { return !s.done; });
      return compact([
        ctx.f("progress", n ? h("div.cd-prog.cd-ringrow", U.ring(frac, "ok", 30), h("span", word)) : h("span.bv-mute", "no subtasks")),
        ctx.f("subtasks", n && open.length ? h("ul.cd-list", open.map(item)) : null)
      ]);
    }
    return compact([
      ctx.f("subtasks", n ? [h("h3.cd-h3", "Subtasks"), h("ul.cd-list", d.subtasks.map(item))] : h("span.bv-mute", "no subtasks")),
      ctx.f("progress", n ? h("div.cd-prog", h("span.cd-track", h("i", { style: "width:" + (frac * 100).toFixed(0) + "%" })), h("span", d.done + "/" + d.total)) : null)
    ]);
  }
  function drawActions(d, ctx) {
    if (d.state !== "task" || !d.actions.length) return null;
    var look = ctx.c("actions"), size = look === "icons" ? 15 : 13;
    var btn = function (a, icon) {
      return h("button.bv-btn", { class: a.ghost ? "" : "bv-pri", type: "button" }, ctx.ic(a.icon, { size: size }), icon ? null : h("span", a.label));
    };
    var main = d.actions.filter(function (a) { return !a.ghost; }), rest = d.actions.filter(function (a) { return a.ghost; });
    var nodes;
    if (look === "icons") {
      nodes = main.map(function (a) { return btn(a); }).concat(rest.map(function (a) {
        return h("button.bv-btn.bv-ghost", { type: "button", title: a.label, "aria-label": a.label }, ctx.ic(a.icon, { size: 15, always: true }));
      }));
    } else if (look === "split") {
      nodes = main.map(function (a) { return btn(a); }).concat(rest.length ? [h("button.bv-btn", { type: "button", title: rest.map(function (a) { return a.label; }).join(", ") }, ctx.ic("ellipsis", { size: 14, always: true }), h("span", "More"))] : []);
    } else nodes = d.actions.map(function (a) { return btn(a); });
    return ctx.f("actions", h("div.cd-actions", nodes));
  }
  /* the next step, in its look: only the variants that name what to do next place it */
  function drawNext(d, ctx) {
    if (d.state !== "task") return null;
    var look = ctx.c("next"), open = d.subtasks.filter(function (s) { return !s.done; })[0], done = d.subtasks.length && !open;
    if (look === "line") {
      return ctx.f("next-step", h("p.cd-nextline", ctx.ic("arrow-right", { size: 12 }),
        !d.subtasks.length ? h("span.bv-mute", "no subtasks, so no next step") : done ? h("b", "All subtasks done") : h("span", h("span.bv-k", "Next"), " ", h("b", open.text))));
    }
    if (look === "chip") {
      return ctx.f("next-step", !d.subtasks.length ? U.chip("no next step") : U.chip(done ? "All subtasks done" : "Next: " + open.text, done ? "ok" : "info", ctx.ic("arrow-right", { size: 11 })));
    }
    return nextNode(d, ctx);
  }
  /* the comment box, in its look: the box as the app draws it, one line, or a button that opens it */
  function drawReply(d, ctx) {
    if (d.state !== "task") return null;
    var look = ctx.c("reply");
    if (look === "line") return ctx.f("draft", h("div.cd-replyline", ctx.ic("pencil", { size: 12 }), h("span", { class: d.draft ? "" : "cd-ph" }, d.draft || d.placeholder)));
    if (look === "button") return ctx.f("draft", h("button.bv-btn.cd-replybtn", { type: "button" }, ctx.ic("message-square", { size: 13 }), h("span", d.draft ? "Continue the draft" : d.placeholder)));
    return draftNode(d, ctx);
  }
  /* the Send button of the reply box, in its look; the word on it is the part's own option (send-word) */
  function drawSend(d, ctx) {
    if (d.state !== "task") return null;
    var look = ctx.c("send"), word = ctx.o("send-word") === "post" ? "Post" : ctx.o("send-word") === "reply" ? "Reply" : "Send";
    if (look === "icon") return ctx.f("draft", h("button.bv-btn.bv-pri.cd-send", { type: "button", title: word, "aria-label": word }, ctx.ic("send", { size: 14, always: true })));
    if (look === "keys") return ctx.f("draft", h("span.cd-sendkeys", h("kbd.bv-kbd", "Ctrl"), "+", h("kbd.bv-kbd", "Enter"), " " + word.toLowerCase() + "s"));
    return ctx.f("draft", h("button.bv-btn.bv-pri.cd-send", { type: "button" }, ctx.ic("send", { size: 13 }), h("span", word)));
  }
  /* the fields the reply box draws: on its screen the rail lists only these (def.unlisted) */
  var REPLY_FIELDS = ["title", "comments", "draft", "description"];
  /* the sections of the card as tabs: details, subtasks, comments. Only the Tabbed layout draws them */
  function drawSections(d, ctx) {
    if (d.state !== "task") return null;
    var look = ctx.c("sections");
    return U.tabs([
      { id: "about", label: "Details", body: compact([descNode(d, ctx)]) },
      { id: "work", label: "Subtasks", body: ctx.part("subtasks") },
      { id: "talk", label: "Comments", body: compact([commentsNode(d, ctx), ctx.part("reply")]) }
    ], look === "segmented" ? "" : look, { key: "card-tabs", open: "about" });
  }
  /* the actions node honours the placement option: above the details or below them */
  function placed(ctx, acts, where) { return ctx.o("actions-at") === where ? acts : null; }

  /* a state of the card built from the typical one, the way the app can draw it */
  function dropAll(doc, sel) { Array.prototype.slice.call(doc.querySelectorAll(sel)).forEach(function (e) { e.parentNode.removeChild(e); }); }

  LAB.block({
    id: "card",
    title: "Task card",
    what: "The side panel for the selected task: its title and facts, the description, the subtasks, the comment box and the actions.",
    icon: "layout-grid",
    width: 340,
    todayWidth: 340,
    mxCols: 3,
    /* two screens: the card itself, and the reply box the card opens. The second draws its own variant (composer), so
       Shape keeps picking among the card's four layouts */
    screens: [
      { id: "card", name: "Card", icon: "layout-grid", step: true, what: "The side panel on the selected task.", how: "Click a task in the list: its card opens beside it." },
      { id: "reply", name: "Reply", icon: "message-square", step: true, variant: "composer", what: "The reply box, opened over the card.", how: "Click the card's comment box: it opens as a box of its own, the task's title above it." }
    ],
    unlisted: function (kind, id, layout, screen) {
      if (screen !== "reply") return false;
      return (kind === "field" && REPLY_FIELDS.indexOf(id) < 0) || (kind === "option" && id === "actions-at");
    },
    lookGroups: [
      { id: "facts", name: "Facts", icon: "list", screen: "card", parts: ["meta"] },
      { id: "work", name: "Work", icon: "list-checks", screen: "card", parts: ["subtasks", "next", "sections"] },
      { id: "talk", name: "Talk", icon: "message-square", screen: "card", parts: ["reply", "actions"] },
      { id: "box", name: "Reply box", icon: "pencil", screen: "reply", parts: ["reply", "send"] }
    ],

    states: [
      { key: "typical", label: "A task is selected", group: "Capture", icon: "eye" },
      { key: "empty", label: "Nothing selected", group: "Capture", icon: "inbox" },
      { key: "busy", label: "Loading", group: "Capture", icon: "loader" },
      { key: "error", label: "The list failed, so nothing is selected", group: "Capture", icon: "alert-triangle" },
      { key: "long-title", label: "Typical, a very long title and many tags", group: "Derived", icon: "type", base: "typical",
        derive: function (doc) {
          var t = LAB.q(doc, "card-title"), tags = doc.querySelector(".card-head .tags");
          if (t) t.textContent = "Reply to Marta about the Q4 budget, the travel line, the offsite deposit and the invoice that Northwind sent twice last week";
          if (tags) ["roadmap", "customer", "review", "q4"].forEach(function (name) {
            var tag = doc.createElement("span"); tag.setAttribute("class", "tag"); tag.textContent = name; tags.appendChild(tag);
          });
        } },
      { key: "bare", label: "A task with nothing filled in", group: "Derived", icon: "file-text", base: "typical",
        derive: function (doc) {
          dropAll(doc, ".card-head .tag");
          ["card-due", "card-desc", "card-comments", "card-priority"].forEach(function (id) { var e = LAB.q(doc, id); if (e) e.parentNode.removeChild(e); });
          dropAll(doc, ".card-meta .assignee, .subtasks-block");
          var ta = LAB.q(doc, "card-draft");
          if (ta) ta.textContent = "";
        } }
    ],

    /* Today: the captured card as the app ships it. In the app the card sits in the second column of a two-column grid, so
       it is re-seated in a one-column wrapper first; the island clones the wrapper's tag, class and style around it. */
    today: function (doc) {
      var card = LAB.q(doc, "task-card");
      if (!card) return null;
      var seat = doc.querySelector("[data-lab-seat]");
      if (!seat) {
        seat = doc.createElement("div");
        seat.setAttribute("class", "main");
        seat.setAttribute("style", "display:block;padding:0");
        seat.setAttribute("data-lab-seat", "1");
        seat.appendChild(card.cloneNode(true));
        doc.body.appendChild(seat);
      }
      return seat.firstElementChild;
    },

    extract: extractCard,

    fields: [
      { id: "title", label: "Task title", short: "Title", group: "Identity", prio: 1 },
      { id: "tags", label: "Tags", group: "Identity", prio: 3, about: "\"no tags\" when there are none." },
      { id: "status", label: "Status", group: "Facts", prio: 1 },
      { id: "priority", label: "Priority", group: "Facts", prio: 2 },
      { id: "due", label: "Due date", group: "Facts", prio: 2, about: "\"no due date\" when there is none; a late date says \"overdue\" in words in the chip and tile looks." },
      { id: "assignee", label: "Assignee", group: "Facts", prio: 3, about: "\"unassigned\" when nobody owns it." },
      { id: "description", label: "Description", group: "Detail", prio: 2 },
      { id: "subtasks", label: "Subtask list", group: "Detail", prio: 2 },
      { id: "progress", label: "Progress", group: "Detail", prio: 2, about: "How many subtasks are done." },
      { id: "next-step", label: "Next step", group: "Detail", prio: 2, isNew: true, about: "Not in the app yet: the first subtask not done, said as one line." },
      { id: "comments", label: "Comment count", group: "Detail", prio: 3 },
      { id: "draft", label: "Comment box", group: "Detail", prio: 3 },
      { id: "actions", label: "Actions", group: "Actions", prio: 1, about: "Complete, Snooze and Delete." }
    ],
    /* the facts are drawn alike (chips, tiles or rows), so the Fields tab sets their size and face at once (0.8.1) */
    lists: [{ group: "Facts", cols: [["label", "Label", "the name a tile or a row of facts draws"], ["value", "Value", "what it says: a chip draws only this"]] }],

    parts: [
      {
        id: "meta", name: "Facts", field: "status", what: "How status, priority, date and owner are laid out.", width: 320,
        styles: [
          { id: "table", name: "Table", today: true, summary: "A label and its value on each line: as the app draws it.", sketch: [[1, 3], [1, 3], [1, 3]] },
          { id: "chips", name: "Chips", rec: true, summary: "One wrapping row of chips, each with a shape mark or icon.", sketch: [[2, 2, 2]] },
          { id: "tiles", name: "Tiles", since: "2026-10-20", summary: "A tile per fact with its label above: the loud version.", sketch: [[3, 3], [3, 3]] }
        ],
        draw: drawMeta
      },
      {
        id: "subtasks", name: "Subtasks", field: "subtasks", spot: "pane", what: "How the subtasks and their progress are shown.", width: 320, minD: 2,
        styles: [
          { id: "checklist", name: "Checklist", today: true, summary: "Every subtask with a box and a progress bar: as the app draws it.", sketch: [[1, 4], [1, 4], [1, 4], [5]] },
          { id: "meter", name: "Meter", rec: true, summary: "Only a meter and \"2 of 4 done\".", sketch: [[5], [3]] },
          { id: "ring", name: "Ring", summary: "A ring with the count, then just the subtasks still open.", sketch: [[1, 3], [0, 4], [0, 4]] }
        ],
        draw: drawSubtasks
      },
      {
        id: "actions", name: "Actions", field: "actions", what: "How Complete, Snooze and Delete are offered.", width: 320,
        styles: [
          { id: "buttons", name: "Buttons", today: true, summary: "Three labelled buttons in a row: as the app draws it.", sketch: [[2, 2, 2]] },
          { id: "icons", name: "Icons", summary: "Complete labelled; Snooze and Delete as icon buttons with names on hover.", sketch: [[3, 1, 1]] },
          { id: "split", name: "Split", rec: true, summary: "Complete, and a More button that holds Snooze and Delete.", sketch: [[4, 2]] }
        ],
        draw: drawActions
      },
      {
        id: "next", name: "Next step", field: "next-step", only: ["summary", "brief"], what: "How the one thing to do next is called out.", width: 320,
        styles: [
          { id: "callout", name: "Callout", rec: true, summary: "A tinted box with \"Next\" and the first open subtask.", sketch: [[5]] },
          { id: "line", name: "Line", summary: "One quiet line with an arrow.", sketch: [[1, 4]] },
          { id: "chip", name: "Chip", summary: "A single chip: \"Next: ...\".", sketch: [[3]] }
        ],
        draw: drawNext
      },
      {
        id: "reply", name: "Reply", field: "draft", what: "How the comment box is offered.", width: 320,
        styles: [
          { id: "box", name: "Box", today: true, rec: true, summary: "The comment box as the app draws it.", sketch: [[5], [5]] },
          { id: "line", name: "Line", summary: "One line that shows the draft or the prompt.", sketch: [[5]] },
          { id: "button", name: "Button", summary: "A button that opens the box.", sketch: [[3]] }
        ],
        draw: drawReply
      },
      {
        id: "sections", name: "Sections", field: "description", spot: "tabbar", only: ["tabbed"], what: "The tabs that split the card into details, subtasks and comments.", width: 320,
        styles: [
          { id: "segmented", name: "Segmented", rec: true, summary: "A joined strip of tabs.", sketch: [[2, 2, 2], [5]] },
          { id: "underline", name: "Underline", summary: "Plain tabs on a rule.", sketch: [[1, 1, 1], [5]] },
          { id: "pills", name: "Pills", summary: "A round pill per tab.", sketch: [[2, 2, 2], [5]] }
        ],
        draw: drawSections
      },
      {
        id: "send", name: "Send", field: "draft", only: ["composer"], what: "How the reply is sent.", width: 320,
        styles: [
          { id: "button", name: "Button", rec: true, summary: "A labelled button.", sketch: [[3]] },
          { id: "icon", name: "Icon", summary: "An icon button, its word on hover.", sketch: [[1]] },
          { id: "keys", name: "Keys", summary: "No button: the keys that send it.", sketch: [[1, 1, 2]] }
        ],
        draw: drawSend
      }
    ],

    variants: [
      {
        id: "panel", name: "Panel", today: true, summary: "The card as the app draws it: title and tags, a facts table, the description, subtasks, comments, the actions below.",
        about: "Closest to what ships. A long single column in the order the app uses.",
        parts: { meta: "table", subtasks: "checklist", actions: "buttons", reply: "box" },
        sketch: [[4], [1, 3], [1, 3], [5], [1, 4], [1, 4], [2, 2, 2]],
        render: function (d, ctx) {
          if (d.state !== "task") return stateBody(d, ctx);
          var acts = ctx.part("actions");
          return h("div.cd", h("div.cd-head", titleNode(d, ctx), tagsNode(d, ctx)), placed(ctx, acts, "top"), ctx.part("meta"), descNode(d, ctx),
            ctx.part("subtasks"), commentsNode(d, ctx), ctx.part("reply"), placed(ctx, acts, "bottom"));
        }
      },
      {
        id: "summary", name: "Summary", rec: true, summary: "A short card: facts as chips, the next step called out, progress as a meter, one reply line.",
        about: "Reads in three seconds. The facts wrap into one row, the next step answers \"what do I do\", and the long parts shrink.",
        prio: { "next-step": 1 },
        sketch: [[4], [2, 2, 2], [5], [4], [5], [3, 2]],
        render: function (d, ctx) {
          if (d.state !== "task") return stateBody(d, ctx);
          var acts = ctx.part("actions");
          return h("div.cd", h("div.cd-head", titleNode(d, ctx), tagsNode(d, ctx)), placed(ctx, acts, "top"), ctx.part("meta"), ctx.part("next"), descNode(d, ctx, true),
            ctx.part("subtasks"), h("div.cd-reply", commentsNode(d, ctx), ctx.part("reply")), placed(ctx, acts, "bottom"));
        }
      },
      {
        id: "brief", name: "Brief", summary: "A tinted heading band, big tiles for the facts, the ring for progress, icon buttons.",
        about: "The bold take: the facts are the first thing you see. Costs height, so it wants the Standard detail level or leaner.",
        prio: { priority: 1, due: 1 }, parts: { meta: "tiles", subtasks: "ring", actions: "icons", next: "callout", reply: "box" },
        sketch: [[5], [3, 3], [3, 3], [1, 3], [4], [3, 1, 1]],
        render: function (d, ctx) {
          if (d.state !== "task") return stateBody(d, ctx);
          var acts = ctx.part("actions");
          return h("div.cd.cd-brief", h("div.cd-band", titleNode(d, ctx), tagsNode(d, ctx)), placed(ctx, acts, "top"), ctx.part("meta"), ctx.part("next"),
            descNode(d, ctx), ctx.part("subtasks"), foldable("card-activity", "Activity", ctx, [commentsNode(d, ctx), ctx.part("reply")]), placed(ctx, acts, "bottom"));
        }
      },
      {
        id: "tabbed", name: "Tabbed", summary: "The facts on top, then tabs for the details, the subtasks and the comments.",
        about: "Keeps the card short: one section at a time. The subtasks and the comments sit behind their tabs.",
        parts: { meta: "chips", subtasks: "checklist", actions: "split", sections: "segmented", reply: "line" },
        sketch: [[4], [2, 2, 2], [2, 2, 2], [5], [5]],
        render: function (d, ctx) {
          if (d.state !== "task") return stateBody(d, ctx);
          var acts = ctx.part("actions");
          return h("div.cd", h("div.cd-head", titleNode(d, ctx), tagsNode(d, ctx)), placed(ctx, acts, "top"), ctx.part("meta"), ctx.part("sections"), placed(ctx, acts, "bottom"));
        }
      },
      {
        id: "composer", name: "Composer", summary: "The reply box opened: the task's title, how many comments, the box and Send.",
        about: "What the card opens when you reply. It is drawn on the Reply screen whatever the layout.",
        parts: { reply: "box" },
        sketch: [[4], [2], [5], [5], [3]],
        render: function (d, ctx) {
          if (d.state !== "task") return stateBody(d, ctx);
          /* a fold stays where it was drawn: ctx.take() hands over the head's folds, ctx.more(word, taken) draws them in the
             head; the rest fold at the foot as usual */
          var head = [titleNode(d, ctx), commentsNode(d, ctx)], headFolds = ctx.take();
          return h("div.cd.cd-composer", h("div.cd-head", head, ctx.more("about the task", headFolds)),
            ctx.part("reply"), h("div.cd-sendrow", ctx.part("send")), descNode(d, ctx, true), ctx.more("details"));
        }
      }
    ],

    options: [
      /* tab "shape": where the actions sit is the Shape tab's "The block" band, not Look's */
      /* this block's own latest round (2026-10-20, the Tiles look and the Above value): the list's newer round does not move it */
      { id: "actions-at", name: "Actions placement", def: "bottom", tab: "shape", valuesSince: { top: "2026-10-20" }, values: [
        ["bottom", "Below", "Under the details, as the app draws it."],
        ["top", "Above", "Right under the title, so Complete is within reach."]
      ] },
      { id: "send-word", name: "Send says", part: "send", def: "send", values: [
        ["send", "Send", "The button says Send."],
        ["post", "Post", "The button says Post."],
        ["reply", "Reply", "The button says Reply."]
      ] }
    ]
  });
})();
