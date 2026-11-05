#!/usr/bin/env python3
"""The battery's checks on a scaffolded page that need more than a grep (gabe-skill-guide 0.8.0).

  python3 checks.py header <body.html> <narration.json>   the status labels, the verdict and the cost flags
  python3 checks.py glance <body.html>                    «At a glance»: five cued rows, the flow, the bars, the reach table
  python3 checks.py uses <body.html>                      the asks: the in-use strip, the cues, the slots, the run that tried each
  python3 checks.py wrap <page.css>                       no region scrolls sideways: the capability tabs wrap

Exit 0 when the page is as the fixture's ledger says; 1 with what differs.
"""
import json
import re
import sys


def fig(b: str, fid: str) -> str:
    i = b.index(f"<!-- fig:{fid} -->")
    return b[i:b.index("<!-- /fig -->", i)]


def header(b: str, n: dict) -> None:
    h = b[b.index('<div class="facts gl-status">'):b.index("</header>")]
    assert '<span class="gl-lab">{{ICON:flask-conical}}<b>Lab only</b></span>' in h and "{{ICON:x}}Not installed" in h, h
    assert "Verdict: <b>Keep</b>" in h, h
    assert '<li class="gl-nofee">{{ICON:check}}<b>Free</b><span>free, MIT</span></li>' in h, h
    assert "<b>Claude, a run</b><span>USD 0.04 a figure</span>" in h and "<b>Time</b><span>10.0 min a figure</span>" in h, h
    assert re.search(r"<b>Every session</b><span>about \d[\d,]* tokens once installed</span>", h) and "Data, a call" not in h, h
    assert {"flask-conical", "wallet", "star", "info"} <= set(n["icons"]), sorted(n["icons"])
    assert n["sections"][0]["title"] == "At a glance" and n["sections"][0]["clip"] == "00-glance", n["sections"][0]


def glance(b: str) -> None:
    gl = fig(b, "glance")
    assert re.findall(r'<section class="gl-row[^"]*" data-k="(\d)"', gl) == ["1", "2", "3", "4", "5"], gl[:400]
    assert '<div class="gl" data-fx="glance">' in gl
    assert '<ol class="gl-flow" style="--n:3">' in gl and gl.count(" data-key>") == 1 and '<li style="--i:2" data-key>' in gl, gl[:900]
    assert ('<p class="gl-span" style="grid-template-columns:2fr 1fr"><span class="gl-free">Tried here</span>'
            '<span class="gl-paidspan">Not tried here</span></p>') in gl, gl[:1200]
    bars = re.findall(r'<li class="gl-bar( gl-yard)?">.*?--w:([\d.]+).*?<b>USD ([\d.]+)</b>', gl)
    assert bars == [("", "0.401", "0.04"), (" gl-yard", "1.000", "0.09")], bars
    assert "Sonnet 5.5 at API rates of 2026-10-06, from each run&#x27;s tokens" in gl, re.findall(r'<p class="gl-sub">.*?</p>', gl)
    assert '<div class="gl-cols" style="--c:1">' in gl and "<h4>Once installed</h4>" in gl and "Node, to check" in gl
    assert '<td data-ok="false">{{ICON:x}}flat</td><td data-ok="true">{{ICON:check}}drawn</td>' in gl
    assert '<p class="gl-lead">A figure that <b>explains</b>.</p>' in gl and "<b>Not for</b>a chart" in gl and "**" not in gl


def uses(b: str) -> None:
    u = fig(b, "uses")
    assert ('<p class="gl-inuse" data-k="1"><span class="gl-lab">{{ICON:flask-conical}}<b>In use: one page</b></span>'
            '<span>The <b>gauge page</b> uses it.</span></p>') in u, u[:400]
    assert '<li data-k="2 3 4">' in u and u.count('contenteditable="plaintext-only"') == 2, u[:900]
    assert re.findall(r'data-was="([^"]+)" data-k="(\d)"', u) == [("the object", "3"), ("the page", "4")], u
    assert ('<span class="g-tag" data-from="here">Tried here</span><b>«A still»</b>'
            '<span>reached · 10.0 min · USD 0.04 of Claude · nothing bought</span>') in u, re.findall(r'<p class="gl-ran">.*?</p>', u)
    assert '<p class="gl-back"><em>Came back</em>a gauge, at rest</p>' in u and "&#123;&#123;ICON:leak&#125;&#125;" in u
    assert "under each ask tried here is the run that tried it" in u


def wrap(css: str) -> None:
    seg = re.search(r"\.g-seg \{[^}]*\}", css).group(0)
    assert "flex-wrap: wrap" in seg and "overflow-x" not in css, seg


if __name__ == "__main__":
    what, path = sys.argv[1], sys.argv[2]
    text = open(path, encoding="utf-8").read()
    try:
        if what == "header":
            header(text, json.load(open(sys.argv[3], encoding="utf-8")))
        else:
            {"glance": glance, "uses": uses, "wrap": wrap}[what](text)
    except AssertionError as err:
        print(f"    {what}: {str(err)[:1500]}")
        sys.exit(1)
