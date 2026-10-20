#!/usr/bin/env python3
"""The element lab's chassis shim: the frozen page's own helpers, lifted so its piece files run as plain scripts.

The frozen page pastes its twelve piece files (_ae-*.js) into one IIFE whose top lines define the helpers they share
(D, W, el, fill, esc, the hover text ...). A lab page loads each piece as its own script, so those helpers must be
globals first. This writes lib/ae-shim.js: the assembler that rebuilds window.AE_DATA from data/*.js, a scratch #sec-ex
the bench draws into, the template's helper lines copied verbatim, and six stubs for helpers whose closures reach parts
of the page the lab leaves out. Every run proves the copy: the template and the page match their pins, each lifted
block sits verbatim in the pinned page, and so does each piece file the lab loads.

  python3 gen/shim.py           write lib/ae-shim.js
  python3 gen/shim.py --check   prove lib/ae-shim.js is what this would write, write nothing
"""
import hashlib
import pathlib
import sys

LAB = pathlib.Path(__file__).resolve().parent.parent
PANEL = LAB.parent / "workflow-panel"
PAGE, TPL = PANEL / "all-endpoints.html", PANEL / "all-endpoints.tpl.html"
PAGE_PIN = "6d3e3cc58b6edad0e61767daac8068fe6e2bd6db683e3606f8519c911c3ec8e2"   # D-142: the page as frozen at D-141 (cc53e9ab)
TPL_PIN = "41619820dfa6a9bcacd7837e2ea3125aacc77dfb01a8240781d8215d631e1c5c"    # its template, same commit
OUT = LAB / "lib" / "ae-shim.js"
# the order the pieces load in as separate scripts (each one's top statements read the ones before it)
PIECES = ("parts", "bench", "pat", "card", "dgm", "mach", "fn", "port", "knob", "run", "fnx", "gate")
# template lines copied verbatim: (first, last, what the first line starts with)
LIFT = (
    (840, 840, "var D = window.AE_DATA"), (844, 844, "function el("), (851, 851, "function fill("), (855, 855, "var S = {"),
    (864, 866, "var BLK = {}"), (872, 872, "var SK = D.sk"), (902, 905, "function svgOf("), (1170, 1170, "var LAST ="),
    (1247, 1247, "var EN = D.enc"), (1803, 1803, "var MW = W.mo"), (1806, 1807, "BLK.security ="), (1895, 1898, "function moDup("),
    (1955, 1958, "var IOW = MW.io"), (1959, 1969, "function ioParts("), (1970, 1970, "function ioLn("), (1973, 1976, "function ioHtml("),
    (2082, 2084, "function jyAsserts("), (2087, 2091, "function jyParts("), (2106, 2107, "var TL = W.terms.life"),
    (2281, 2281, "function kName("), (2365, 2365, "function ilName("), (2803, 2803, "function keysOf("), (2812, 2814, "function elName("),
    (3097, 3097, "function esc("), (3103, 3104, "var TIPH = null"), (3115, 3124, "function tipShow("), (3132, 3135, "function copyText("),
    (3137, 3137, "function optLine("),
)
# template lines replaced by a stub: (line, what it starts with, the stub, why)
STUB = (
    (843, "var $ = function (id)", 'var $ = function (id) { return (window.__elabScratch && window.__elabScratch.querySelector("#" + id)) || document.getElementById(id); };',
     "the lab page has none of the page's ids: look in the scratch #sec-ex first"),
    (2932, 'var tip = $("tip")', 'var tip = document.createElement("div");', "the page's hover card; the lab draws its own"),
    (863, "var COL = {}", "var COL = {};", "D.cols is not in the harvest and no piece reads COL"),
    (2933, "function tipFor(t)", "function tipFor(t) { return null; }", "a 66-name closure over the page's other sections; the bench's own hovers do not need it"),
    (3146, "function writeOut(L, GS)", "function writeOut(L, GS) {}", "the page's #out lines; the lab writes its own"),
    (1979, "function cntOf(node)", 'function cntOf(node) { return ""; }', "reads row fields the harvest leaves out; the bench always passes null"),
)
ASSEMBLE = """/* window.AE_DATA, rebuilt from the data/*.js parts (gen/harvest.py cut it; the kinds not loaded come back empty) */
(function () {
  var E = window.ELAB_DATA, C = E.core, KS = ["end", "table", "schema", "fn", "test", "gate", "hook", "inf"], D = {}, k;
  for (k in C.top) D[k] = C.top[k];
  D.ex = {}; for (k in C.ex) D.ex[k] = C.ex[k];
  D.ex.cat = {};
  KS.forEach(function (kd) { var c = E[kd + ".cat"], K; if (c) for (K in c) D.ex.cat[K] = c[K]; });
  D.ex.run = E["fn.run"] ? E["fn.run"].run : {};
  D.cols = []; D.elLabels = {};
  D.rows = C.rows.map(function (c, i) {
    var r = { id: c.id, ent: c.ent, ex: {}, mo: { el: [] }, d: { exits: E["fn.run"] ? E["fn.run"].dexits[i] : {} }, xd: { exits: E["fn.run"] ? E["fn.run"].xdexits[i] : [] } };
    KS.forEach(function (kd) { var x = E[kd + ".ex"], m = E[kd + ".moel"]; r.ex[kd] = x ? x[i] : []; if (m && m[i]) m[i].forEach(function (p) { r.mo.el[p[0]] = p[1]; }); });
    r.ex.paths = E.paths ? E.paths[i] : {};
    return r;
  });
  window.AE_DATA = D;
})();
"""
NODOM = """/* the kit's node loader (tools/lines.mjs) runs block files with no DOM: give the pieces a document that draws nothing */
if (typeof document === "undefined") (function () {
  var none = function () { return null; }, node = function () { return { setAttribute: none, appendChild: none, classList: { add: none, toggle: none }, style: {} }; };
  window.document = { createElement: node, getElementById: none, querySelector: none, querySelectorAll: function () { return []; },
    addEventListener: none, documentElement: node(), body: node() };
})();
"""
SCRATCH = """/* the page's #sec-ex (tpl:792-796) as a detached scratch tree: the bench draws into it, the block lifts what it drew */
if (document.createElement("div").querySelector) {
  window.__elabScratch = document.createElement("div");
  window.__elabScratch.innerHTML = '<section class="sec" id="sec-ex"><div class="ainfo" id="info-ex"></div><div class="exbar" id="exbar"></div><div class="exgrid" id="exgrid"></div></section>';
}
"""


def die(msg):
    sys.stderr.write("shim: " + msg + "\n")
    sys.exit(1)


def pinned(path, pin):
    blob = path.read_bytes()
    sha = hashlib.sha256(blob).hexdigest()
    if sha != pin:
        die(f"{path.name} is not the file frozen at D-141 (sha256 {sha[:12]}…, pinned {pin[:12]}…): the lab reads the pin only")
    return blob.decode("utf-8")


def build():
    page, tpl = pinned(PAGE, PAGE_PIN), pinned(TPL, TPL_PIN)
    lines = tpl.split("\n")
    out = ["/* Generated by gen/shim.py from all-endpoints.tpl.html (pinned with the page at D-141) - do not edit; rerun it. */",
           ASSEMBLE, NODOM, SCRATCH]
    for line, starts, stub, why in STUB:
        if not lines[line - 1].strip().startswith(starts):
            die(f"tpl:{line} no longer starts with {starts!r}")
    out.append("/* stub of tpl:843 - " + STUB[0][3] + " */\n" + STUB[0][2])
    lifted = 0
    for a, b, starts in LIFT:
        block = "\n".join(lines[a - 1:b])
        if not lines[a - 1].strip().startswith(starts):
            die(f"tpl:{a} no longer starts with {starts!r}")
        if page.count(block) != 1:
            die(f"tpl:{a}-{b} is in the pinned page {page.count(block)} times, not once")
        out.append(f"/* tpl:{a}-{b} */\n{block}")
        lifted += b - a + 1
    for line, starts, stub, why in STUB[1:]:
        out.append(f"/* stub of tpl:{line} - {why} */\n{stub}")
    for p in PIECES:
        src = (PANEL / f"_ae-{p}.js").read_text("utf-8").strip("\n").replace("</", "<\\/")   # the page's one paste escape
        if page.count(src) != 1:
            die(f"_ae-{p}.js is not in the pinned page verbatim (found {page.count(src)} times)")
    return "\n".join(out) + "\n", lifted


def main():
    text, lifted = build()
    if "--check" in sys.argv[1:]:
        if not OUT.exists() or OUT.read_text("utf-8") != text:
            die(f"{OUT.relative_to(LAB)} is not what gen/shim.py writes: rerun it")
        print(f"shim: OK {OUT.relative_to(LAB)} ({lifted} template lines, {len(STUB)} stubs; {len(PIECES)} pieces verbatim in the pin)")
        return
    OUT.parent.mkdir(exist_ok=True)
    OUT.write_text(text, "utf-8")
    print(f"shim: wrote {OUT.relative_to(LAB)} ({len(text):,} bytes, {lifted} template lines, {len(STUB)} stubs; {len(PIECES)} pieces verbatim in the pin)")


if __name__ == "__main__":
    main()
