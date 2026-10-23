/* gabe-lab kit - lab-stage-views.js: what the stage draws (part 1 of 2; lab-stage.js owns the page, the events and the redraw).
 *
 * Three views of a block, each a pure function of (def, V) that returns markup:
 *   Matrix      every variant at every density, Today above, a tag on the cell each layout mode uses
 *   Focus       Today beside the live variant, with what it shows, folds and hides, and what needs code
 *   Components  every look of every part, side by side, drawn inside the current variant's frame
 * Today and any captured piece are drawn inside isolation islands (a shadow root with the app's own CSS), so the app's
 * element-level styles never touch the lab; lab-stage.js calls LAB.hydrate after every write. Internals: LAB._.stage.
 * Needs lab-core.js, lab-core-lines.js, lab-capture.js and lab-rail-cards.js first. ES5 on purpose: pages open from disk. */
(function () {
  "use strict";
  var W = typeof window !== "undefined" ? window : globalThis;
  var LAB = W.LAB, _ = LAB && LAB._;
  if (!_ || !_.rail || !LAB.island) throw new Error("lab-stage-views.js needs lab-core.js, lab-capture.js and lab-rail-cards.js loaded before it");
  var h = LAB.h, find = _.find, S = (_.stage = _.stage || {});
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var dn = function (n) { return LAB.densityName(n); };
  /* the variant the stage draws: a screen's own, else the layout picked */
  var variantOf = function (def, V) { return _.shown(def, V); };

  S.data = function (def, V, key, rec) { return LAB.extractWith(def.id, V, key, rec); };
  /* the block's own star: the ruled variant once the owner has ruled, else the one marked rec */
  S.starred = function (def, V, v) { return LAB.ruling(def.id) ? v.id === LAB.markedVariant(def.id, V.mode) : !!v.rec; };
  S.starWord = function (def) { return LAB.ruling(def.id) ? LAB.str("ruled").toLowerCase() : "recommended"; };
  var star = function (def, V, v) { return S.starred(def, V, v) ? h("span.bl-rec", { title: S.starWord(def) }, " ★") : null; };
  var widthIn = function (def, V, w, d) { return _.pickWidth(w, d, V.opts) || _.pickWidth(def.width, d, V.opts) || 360; };
  var todayWidth = function (def, V) { return _.pickWidth(def.todayWidth, V.density, V.opts) || _.pickWidth(def.width, V.density, V.opts) || 360; };

  /* Today: the captured piece as the app ships it, in an island at the app's own width */
  S.today = function (def, V, key) {
    var t = LAB.todayOf(def.id, V, key);
    if (!t) return h("p.bl-dim", "This capture has no " + def.title.toLowerCase() + ".");
    var w = todayWidth(def, V);
    return h("div.bl-today-frame", { class: "bl-today-" + def.id, style: "width:" + w + "px" }, LAB.island(t.el, { chain: t.chain }));
  };
  /* a drawn piece scaled into its box; inside a matrix cell (itself the control that opens Focus) it is inert, so its own
     buttons take no tab stop of their own */
  S.fit = function (inner, pieceWidth, still) { return h("div.bl-fit", { "data-w": pieceWidth, inert: still ? true : null }, inner); };
  var fit = S.fit;

  /* ---------- Matrix ---------- */
  S.matrix = function (def, V) {
    var cfg = LAB.config(), dens = LAB.densities(), d0 = S.data(def, V, V.state), cols = Math.min(def.mxCols, cfg.N);
    var rowWide = function (v) { return dens.some(function (n) { return _.widthOf(def, v, n, V.opts) > 640; }); };
    /* a block with screens: the screen on show's variants (every layout, or its own) */
    var rows = def.screens ? _.screenSet(def, _.screenOf(def, V)).map(function (id) { return find(def.variants, id); }) : def.variants, vid = variantOf(def, V).id;
    var anyWide = rows.some(rowWide);
    var cur = find(def.states.map(function (x) { return { id: x.key, label: x.label }; }), V.state) || { label: V.state };
    return h("div.bl-mx", { class: "bl-cols-" + cols },
      h("p.bl-dim.bl-cap-line", (def.screens ? _.screenOf(def, V).name + ": " : "") + rows.length + " variant" + (rows.length > 1 ? "s" : "") + " × " + cfg.N + " densities, drawn from " + (cur.label || V.state) + " in the " + (find(cfg.iconSets, V.icons) || { name: V.icons }).name.toLowerCase() +
        " icons. Click a cell to open it in " + LAB.str("focus") + "."),
      h("div.bl-mx-today", h("div.bl-mx-label", h("b", LAB.str("todayWord")), h("span.bl-dim", LAB.str("todayCaption"))),
        h("div.bl-cell.bl-cell-today", fit(S.today(def, V, V.state), todayWidth(def, V)))),
      !anyWide && cols >= cfg.N ? h("div.bl-mx-head", h("span"), dens.map(function (n) { return h("span", n + " · " + dn(n)); })) : null,
      rows.map(function (v) {
        var wide = rowWide(v), k = wide ? Math.min(cols, 2) : cols, own = !!_.screenAt(def, v.id);
        return h("div.bl-mx-row", { "data-variant": v.id, class: "bl-cols-" + k },
          h("div.bl-mx-label", h("b", v.name, star(def, V, v)), h("span.bl-dim", v.summary || "")),
          dens.map(function (n) {
            var on = v.id === vid && n === V.density;
            /* each mode's pick is tagged; the mode being set is the lit cell. A screen's own variant is every mode's there */
            var tags = cfg.single ? [] : cfg.modes.filter(function (m) { return (own || V.modes[m.id].variant === v.id) && V.modes[m.id].density === n; });
            /* a div, not a button: the variants draw buttons, and a button inside a button breaks the markup */
            return h("div.bl-cell", { role: "button", tabindex: 0, class: (on ? "on" : "") + (tags.length && !on ? " bl-cell-other" : ""), "data-bl-cell": v.id, "data-d": n,
              title: v.name + " at " + dn(n) + " — open in " + LAB.str("focus") },
              /* the caption and the mode tags share one band above the piece, so a tag never covers what the piece draws */
              tags.length || wide || k < cfg.N ? h("div.bl-cell-head", wide || k < cfg.N ? h("span.bl-cell-cap", n + " · " + dn(n)) : null,
                tags.length ? h("span.bl-modetags", tags.map(function (m) { return h("span.bl-modetag", { class: m.id === V.mode ? "on" : "" }, m.name); })) : null) : null,
              fit(_.drawPiece(def, v, n, V, d0), _.widthOf(def, v, n, V.opts), true));
          }));
      }));
  };

  /* ---------- Focus ---------- */
  S.focus = function (def, V) {
    var v = variantOf(def, V), scr = _.screenOf(def, V), d0 = S.data(def, V, V.state), c = _.counts(def, v, V.density, V);
    var newOn = def.fields.filter(function (f) { return f.isNew && _.fieldState(def, v, V.density, V, f.id) !== "hide" && (!f.only || f.only.indexOf(v.id) >= 0); });
    var gallery = def.gallery && d0 && !d0.__error ? def.gallery(LAB.doc(V.state), V) : null;
    var piece = _.drawPiece(def, v, V.density, V, d0);
    /* a part whose field folds or hides at this density is not drawn here, though Components draws it in its look */
    var away = { fold: " (folded at " + dn(V.density) + ": in “+ " + LAB.str("more") + "”)", hide: " (hidden at " + dn(V.density) + ")" };
    var wideV = _.widthOf(def, v, V.density, V.opts) > 640 || todayWidth(def, V) > 640;
    return h("div.bl-focus", { class: wideV ? "bl-focus-wide" : "" },
      V.today ? h("figure.bl-fig", h("figcaption", h("b", LAB.str("todayWord")), " · " + LAB.str("todayCaption")), fit(S.today(def, V, V.state), todayWidth(def, V))) : null,
      h("figure.bl-fig", h("figcaption", scr ? h("span.bl-fig-screen", scr.name + " · ") : null, h("b", v.name, star(def, V, v)), " · " + V.density + " " + dn(V.density) + " · shows " + c.show + " · folds " + c.fold + " · hides " + c.hide),
        h("div.bl-live", fit(piece, _.widthOf(def, v, V.density, V.opts))),
        h("div.bl-why", h("p", v.about || v.summary || ""),
          scr && scr.how ? h("p", h("b", "This screen: "), scr.how) : null,
          (def.parts || []).length ? h("p", h("b", "Components: "), def.parts.filter(function (p) { return !p.only || p.only.indexOf(v.id) >= 0; }).map(function (p) {
            return p.name + " · " + find(p.styles, _.styleOf(def, v, V, p.id)).name + (p.field ? away[_.fieldState(def, v, V.density, V, p.field)] || "" : "");
          }).join(" — ")) : null,
          /* a piece with tabs draws one pane: the looks in the others show when their tab is clicked */
          /data-bl-tabs=/.test(piece.__html) ? h("p", h("b", "One tab at a time: "), "the panel opens on one tab; the looks under the others show when you click their tab above.") : null,
          newOn.length ? h("p.bl-needs", h("b", LAB.str("needsCode") + ": "), newOn.map(function (f) { return f.label; }).join(" · ")) : null)),
      gallery && gallery.length ? h("figure.bl-fig.bl-gallery", h("figcaption", h("b", "Every " + (def.galleryWord || "instance")), " · the same variant and density"),
        h("div.bl-grid", gallery.map(function (g) { return h("div.bl-gitem", h("span.bl-dim", g.label), _.drawPiece(def, v, V.density, V, g.data)); }))) : null);
  };

  /* ---------- Components: every part, every look ---------- */
  /* A part the current state lacks is drawn from the first state that has it, and says so. A part def: { id, name, field,
     what, width?, only?, has?(d), minD?, styles: [{ id, name, summary, rec? }], draw(d, ctx) } */
  S.partsView = function (def, V) {
    var cfg = LAB.config(), N = cfg.N, v = variantOf(def, V), scr = _.screenOf(def, V), cache = {}, read = {}, failed = {}, ruled = !!LAB.ruling(def.id);
    var dataOf = function (key) {
      if (!(key in cache)) { read[key] = {}; var x = S.data(def, V, key, read[key]); cache[key] = x && !x.__error ? x : null; if (x && x.__error) failed[key] = x; }
      return cache[key];
    };
    var keys = [V.state].concat(def.states.map(function (s) { return s.key; }).filter(function (k) { return k !== V.state && LAB.doc(k); }));
    var sets = LAB.iconSetsFor(def), dens = LAB.densities();
    return h("div.bl-parts",
      h("p.bl-dim.bl-parts-head", "Each part of the " + def.title.toLowerCase() + (scr ? " on " + scr.name : "") + " in every look, drawn inside ", h("b", v.name), " at " + V.density + " · " + dn(V.density) +
        ". Click a look to use it — the matrix, focus and your line follow. ★ is the " + (ruled ? "ruled" : "recommended") + " look; a dot marks this variant's own default. Hover a look and the rail lights everything that changes it." +
        (scr ? " The Screen row picks the other screens' parts." : "")),
      def.parts.filter(function (p) { return _.partListed(def, V, p); }).map(function (p) {
        var used = !p.only || p.only.indexOf(v.id) >= 0, cur = _.styleOf(def, v, V, p.id), base = _.baseStyle(v, p), mk = ruled ? LAB.markedLook(def.id, p.id, V.mode) : null;
        /* a part whose fields fold at this density draws as a bare "+N more", and one with minD needs that much room to show
           what its looks differ by: either is drawn at the density it needs, and says so */
        var den0 = Math.max(V.density, p.minD || 1);
        var draws = keys.filter(function (k) { return dataOf(k) && LAB.drawPart(def, v, p, cur, dataOf(k), den0, V); });
        /* has(d) lets a part say a state shows it only in passing - prefer a state where it is real */
        var key = draws.filter(function (k) { return !p.has || p.has(dataOf(k)); })[0] || draws[0];
        /* the density it draws at for a density on the rail and an icon set (a look whose only words were icons is bare
           without them); then the other densities it would draw at, and whether the icon set moves it */
        var bareAt = {};
        var denAt = function (d, icons) {
          var m = Math.max(d, p.minD || 1), k = m + ":" + icons;
          if (!key || m >= N) return m;
          if (!(k in bareAt)) { var was = V.icons; V.icons = icons; var t = LAB.drawPart(def, v, p, cur, dataOf(key), m, V); V.icons = was; bareAt[k] = !!(t && t.bare); }
          return bareAt[k] ? N : m;
        };
        var den = denAt(V.density, V.icons);
        var others = dens.map(function (d) { return d === V.density ? den : denAt(d, V.icons); }).filter(function (x, i, a) { return x !== den && a.indexOf(x) === i; });
        var icoMoves = sets.some(function (k) { return k.id !== V.icons && denAt(V.density, k.id) !== den; });
        var from = key && key !== V.state ? find(def.states.map(function (s) { return { id: s.key, label: s.label }; }), key) : null;
        var pw = widthIn(def, V, p.width, den), wide = pw > 440, K = wide ? 2 : Math.min(p.styles.length, 4);
        return h("div.bl-pt-row", { "data-part": p.id, class: "bl-cols-" + K },
          h("div.bl-mx-label", h("b", p.name), h("span.bl-dim", p.what || ""),
            from ? h("span.bl-pt-note", "Drawn from " + from.label + " — this state has none") : null,
            den !== V.density ? h("span.bl-pt-note", "Drawn at " + den + " · " + dn(den) + " — at " + V.density + " · " + dn(V.density) + " its fields fold") : null,
            used ? null : h("span.bl-pt-note", v.name + " draws its own; these looks apply to " + def.variants.filter(function (x) { return !p.only || p.only.indexOf(x.id) >= 0; }).map(function (x) { return x.name; }).join(", "))),
          p.styles.map(function (s) {
            var piece = key ? LAB.drawPart(def, v, p, s.id, dataOf(key), den, V) : null;
            var dp = piece ? LAB.depsOf(def, v, p, s.id, piece.deps, read[key], V) : null;
            if (dp && icoMoves && dp.x.indexOf("icons") < 0) dp.x.push("icons");
            /* a part every density draws the same way does not follow the density */
            if (dp && !others.length) dp.x = dp.x.filter(function (k) { return k !== "density"; });
            var starL = ruled ? s.id === mk : !!s.rec;
            return h("div.bl-cell.bl-pcell", { role: "button", tabindex: 0, class: s.id === cur ? "on" : "", "data-bl-pcell": p.id, "data-v": s.id,
              "data-bl-deps": dp ? JSON.stringify(dp) : null, "data-bl-dens": piece && others.length ? others.join(",") : null, title: s.summary || s.name },
              h("span.bl-cell-cap", s.name, starL ? h("span.bl-rec", " ★") : s.id === base ? h("span.bl-dim", " · default here") : null),
              piece ? fit(piece, pw, true) : _.noneNote(def, V, failed[V.state] || null, "bl-dim bl-pt-empty", p.name),
              h("p.bl-pt-sum", s.summary || ""));
          }));
      }));
  };

  /* ---------- fit: zoom a piece into its box ---------- */
  /* The parent's content box (clientWidth counts its padding, and a piece zoomed to that ran into the padding and was cut).
     A piece its box is sized to fits as it is; zoomed only when the room is less, and then to 2 px under it. */
  S.fit1 = function (f) {
    f.style.zoom = "";
    var ps = getComputedStyle(f.parentNode), w = f.parentNode.clientWidth - parseFloat(ps.paddingLeft) - parseFloat(ps.paddingRight), pw = +f.getAttribute("data-w") || f.scrollWidth;
    if (w > 0 && pw > w) f.style.zoom = String(Math.max(0.2, (w - 2) / pw).toFixed(3));
  };
  /* A cell holds what fits its box and cuts the rest: the ones that do get a fade in their own background and a "cut" mark,
     so a tall piece never loses its tail without saying so. Measured after the fit, since the zoom changes the height */
  S.clip1 = function (c) {
    var cut = c.scrollHeight > c.clientHeight + 1, mark = c.querySelector(":scope > .bl-cutmark");
    c.classList.toggle("bl-clipped", cut);
    if (cut && !mark) { mark = document.createElement("span"); mark.className = "bl-cutmark"; mark.textContent = LAB.str("cut"); c.appendChild(mark); }
    else if (!cut && mark) c.removeChild(mark);
  };
  S.fitAll = function (root) {
    $$(".bl-fit", root).forEach(S.fit1);
    $$(".bl-cell", root).forEach(S.clip1);
  };
})();
