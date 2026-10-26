#!/usr/bin/env node
/* gabe-lab build-icons: regenerate kit/lab-icons.js from an installed lucide-react package.
 *
 *   node build-icons.mjs <lucide-react-dir> [--add name,name] [--out <file>]
 *
 * <lucide-react-dir> is the package folder (it holds package.json, LICENSE and dist/esm/icons/<name>.js).
 * The icon set is the built-in list below, plus every name already present in the current kit/lab-icons.js,
 * plus --add. A name that is only a lucide alias (home, edit, alert-triangle ...) follows the alias file to
 * the real icon and is stored under the name asked for. Without --out the file is written to ../kit/lab-icons.js
 * next to this script. Node >= 18, no dependencies. Exit 1 when a requested icon cannot be found. */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

var here = dirname(fileURLToPath(import.meta.url));

/* the lab chrome's own icons first, then the common UI icons a block draws with ctx.ic */
var DEFAULT_NAMES = [
  /* chrome */
  "chevron-down", "chevron-up", "chevron-left", "chevron-right", "chevrons-up-down", "chevrons-down-up", "copy", "eye", "eye-off",
  "grip-vertical", "grip-horizontal", "info", "layout-grid", "plus", "minus", "x", "check", "square-dashed", "rows-3", "columns-3",
  "image", "paintbrush", "palette", "shapes", "layers", "list-checks", "app-window", "history", "type", "link", "unlink",
  "panel-top", "panel-bottom", "panel-left", "panel-right", "panel-left-open", "panel-left-close", "panel-right-open", "panel-right-close", "scan", "scan-search", "scan-eye", "puzzle",
  "sun", "moon", "monitor", "laptop", "smartphone", "tablet", "move", "expand", "shrink", "maximize-2", "minimize-2",
  "arrow-up", "arrow-down", "arrow-left", "arrow-right", "arrow-up-down", "rotate-ccw", "undo-2", "redo-2", "refresh-cw",
  "layout-template", "layout-list", "list", "list-todo", "list-filter", "sliders-horizontal", "sliders-vertical",
  "feather", "ruler", "signpost", "square-mouse-pointer", "signal-low", "signal-medium", "signal-high", "settings",
  /* common UI */
  "search", "bell", "bell-off", "bell-ring", "user", "users", "user-round", "circle-user", "menu", "ellipsis", "ellipsis-vertical",
  "triangle-alert", "circle-alert", "circle-check", "circle-x", "circle-help", "check-check", "funnel", "star", "heart",
  "calendar", "clock", "timer", "hourglass", "folder", "folder-open", "file", "file-text", "inbox", "archive", "tag", "tags",
  "trash-2", "pencil", "square-pen", "house", "clipboard", "bookmark", "flag", "pin", "paperclip", "mail", "message-square",
  "phone", "globe", "map-pin", "lock", "lock-open", "shield", "shield-check", "key-round", "log-in", "log-out", "download",
  "upload", "external-link", "save", "send", "share-2", "play", "pause", "square", "circle", "loader-circle", "zap", "sparkles",
  "wand-sparkles", "lightbulb", "book-open", "award", "trophy", "flame", "wallet", "credit-card", "shopping-cart", "receipt",
  "chart-column", "chart-no-axes-column", "chart-line", "chart-pie", "activity", "gauge", "box", "boxes", "package", "blocks",
  "route", "network", "server", "database", "cpu", "code", "terminal", "hash", "at-sign", "sigma", "wrench", "scissors", "ban",
  "thumbs-up", "smile", "badge-check", "dot"
];

/* names lucide renamed: asked-for name -> canonical file, tried when the asked-for file is missing */
var ALIASES = {
  "alert-triangle": "triangle-alert", "alert-circle": "circle-alert", "check-circle": "circle-check", "x-circle": "circle-x",
  "help-circle": "circle-help", "filter": "funnel", "home": "house", "edit": "square-pen", "trash": "trash-2",
  "more-horizontal": "ellipsis", "more-vertical": "ellipsis-vertical", "cog": "settings", "unlock": "lock-open",
  "bar-chart": "chart-no-axes-column", "loader": "loader-circle", "layout": "panels-top-left"
};

function die(msg) { console.error("build-icons: " + msg); process.exit(1); }

var args = process.argv.slice(2), dir = null, add = [], out = join(here, "..", "kit", "lab-icons.js");
for (var i = 0; i < args.length; i++) {
  if (args[i] === "--help" || args[i] === "-h") { console.log("usage: node build-icons.mjs <lucide-react-dir> [--add name,name] [--out <file>]\n  rewrites kit/lab-icons.js (or --out) from a lucide-react package folder: the curated list plus --add names"); process.exit(0); }
  else if (args[i] === "--add") add = add.concat(String(args[++i] || "").split(",").map(function (s) { return s.trim(); }).filter(Boolean));
  else if (args[i] === "--out") out = resolve(args[++i] || "");
  else if (!dir) dir = resolve(args[i]);
}
if (!dir) die("usage: node build-icons.mjs <lucide-react-dir> [--add name,name] [--out <file>]");
var iconsDir = join(dir, "dist", "esm", "icons");
if (!existsSync(iconsDir)) die("no dist/esm/icons under " + dir + " (is it the lucide-react package folder?)");
var pkg = JSON.parse(readFileSync(join(dir, "package.json"), "utf8"));
var licence = existsSync(join(dir, "LICENSE")) ? readFileSync(join(dir, "LICENSE"), "utf8").trim() : null;
if (!licence) die("no LICENSE file in " + dir + " (the ISC text must travel with the icons)");
var copyright = licence.split(/\r?\n/).filter(function (l) { return /^Copyright/.test(l.trim()); });
if (!copyright.length) die("no Copyright line in " + join(dir, "LICENSE"));

var names = DEFAULT_NAMES.slice();
if (existsSync(out)) {
  var prev = readFileSync(out, "utf8"), re = /^ {2}"([a-z0-9-]+)":/gm, m;
  while ((m = re.exec(prev))) names.push(m[1]);
}
names = names.concat(add);
var seen = {};
names = names.filter(function (n) { if (seen[n]) return false; seen[n] = true; return true; }).sort();

/* the icon node array of one lucide icon file; an alias file only re-exports the real one */
function nodeOf(name, depth) {
  var file = join(iconsDir, name + ".js");
  if (!existsSync(file)) return null;
  var src = readFileSync(file, "utf8");
  var re = /export\s*\{\s*default\s*\}\s*from\s*'\.\/([a-z0-9-]+)\.js'/.exec(src);
  if (re && (depth || 0) < 4) return nodeOf(re[1], (depth || 0) + 1);
  var at = src.indexOf("const __iconNode = ");
  if (at < 0) return null;
  var end = src.indexOf("\nconst ", at + 10);
  var lit = src.slice(at + "const __iconNode = ".length, end < 0 ? src.length : end).trim().replace(/;$/, "");
  try { return (new Function("return " + lit))(); } catch (e) { return null; }
}
function attr(v) { return String(v).replace(/&/g, "&amp;").replace(/"/g, "&quot;"); }
function innerOf(nodes) {
  return nodes.map(function (n) {
    var tag = n[0], a = n[1] || {};
    var s = Object.keys(a).filter(function (k) { return k !== "key"; }).map(function (k) { return " " + k + '="' + attr(a[k]) + '"'; }).join("");
    return "<" + tag + s + "/>";
  }).join("");
}

var entries = [], missing = [];
names.forEach(function (n) {
  var nodes = nodeOf(n);
  if (!nodes && ALIASES[n]) nodes = nodeOf(ALIASES[n]);
  if (!nodes) { missing.push(n); return; }
  entries.push('  "' + n + '": ' + JSON.stringify(innerOf(nodes)));
});
if (missing.length) die("not found in lucide-react " + pkg.version + ": " + missing.join(", "));

var head = [
  "/* gabe-lab kit - lab-icons.js: window.LAB_ICONS, a curated subset of the lucide icon set.",
  " * Generated by tools/build-icons.mjs from lucide-react " + pkg.version + " - do not edit by hand; rerun the tool",
  " * (node build-icons.mjs <lucide-react-dir> [--add name,name]). " + entries.length + " icons; each value is the inner markup of a 24x24",
  " * outline icon (stroke currentColor, width 2) that LAB.svg wraps in an <svg>.",
  " *",
  " * lucide is licensed under the ISC licence:",
  " *",
  licence.split(/\r?\n/).map(function (l) { return (" * " + l).replace(/\s+$/, "").replace(/\*\//g, "* /"); }).join("\n"),
  " */"
].join("\n");

var body = "(function () {\n  \"use strict\";\n  var W = typeof window !== \"undefined\" ? window : globalThis;\n  W.LAB_ICONS = {\n" + entries.join(",\n") + "\n  };\n})();\n";
writeFileSync(out, head + "\n" + body);
console.log("build-icons: wrote " + entries.length + " icons (lucide-react " + pkg.version + ") to " + out);
