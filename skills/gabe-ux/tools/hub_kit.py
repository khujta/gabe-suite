"""The hub every gabe-ux review opens in: a left nav of pages in groups (each flow with its section links), a top bar
with a breadcrumb and "Open alone", and an iframe stage. It is the shape a command-center sidebar gives these pages
once the center grows the sections they need (references/center-target.md); until then the hub stands in for it.

The page sets `window.__HUB = {"name": "UX review", "brand": "<product>", "groups": [{"label", "pages": [{"slug",
"title", "file", "built"}]}]}` before JS runs. Routes: `#<slug>` opens a page, `#<slug>/<section>` deep-links into it.
"""
from __future__ import annotations

CSS = r"""
:root{
  --bg:#f6f7f9; --surface:#ffffff; --panel:#fbfcfd; --line:#e7e9ee; --line-2:#eef0f4;
  --ink:#141a24; --ink-2:#3d4756; --muted:#6b7686; --faint:#98a2b0;
  --accent:#4f46e5; --accent-soft:#eef0fe; --accent-ink:#4338ca; --good:#16794c;
  --sidebar:#101726; --sidebar-2:#1b2436; --sidebar-ink:#c7cfdd; --sidebar-muted:#8792a8;
  --radius:10px; --shadow:0 1px 2px rgba(16,24,40,.05),0 1px 3px rgba(16,24,40,.05); --shadow-lift:0 4px 14px rgba(16,24,40,.10);
  --font-ui:'Inter',system-ui,-apple-system,'Segoe UI',sans-serif;
  --font-content:Menlo,Consolas,'DejaVu Sans Mono',ui-monospace,monospace;
  --mono:ui-monospace,'Cascadia Mono',Consolas,monospace;
  --side-w:264px; --bar-bg:rgba(246,247,249,.9);
  color-scheme: light;
}
@media (prefers-color-scheme: dark){ :root:not([data-theme="light"]){
  --bg:#0f141c; --surface:#161d29; --panel:#1b2433; --line:#2a3547; --line-2:#242e40;
  --ink:#e6ebf3; --ink-2:#b7c1d1; --muted:#93a0b4; --faint:#6b7a90;
  --accent:#818cf8; --accent-soft:#272e4d; --accent-ink:#a5b0ff; --good:#4ade80;
  --shadow:none; --shadow-lift:0 6px 18px rgba(0,0,0,.5); --bar-bg:rgba(15,20,28,.9); color-scheme: dark; } }
:root[data-theme="dark"]{
  --bg:#0f141c; --surface:#161d29; --panel:#1b2433; --line:#2a3547; --line-2:#242e40;
  --ink:#e6ebf3; --ink-2:#b7c1d1; --muted:#93a0b4; --faint:#6b7a90;
  --accent:#818cf8; --accent-soft:#272e4d; --accent-ink:#a5b0ff; --good:#4ade80;
  --shadow:none; --shadow-lift:0 6px 18px rgba(0,0,0,.5); --bar-bg:rgba(15,20,28,.9); color-scheme: dark; }
html{font-size:14px}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font:0.9375rem/1.55 var(--font-ui);-webkit-font-smoothing:antialiased}
a{color:inherit}
svg{flex:none}
[hidden]{display:none !important}
.app{display:grid;grid-template-columns:var(--side-w) minmax(0,1fr);height:100vh}
/* ── the sidebar: the command center's, verbatim in shape ── */
.side{background:var(--sidebar);color:var(--sidebar-ink);padding:16px 12px;height:100vh;overflow:auto;display:flex;flex-direction:column;gap:3px;
  scrollbar-width:thin;scrollbar-color:#2c3850 transparent}
.side::-webkit-scrollbar{width:8px}.side::-webkit-scrollbar-thumb{background:#2c3850;border-radius:8px}
.side::-webkit-scrollbar-button{display:none}
.brand{display:flex;align-items:center;gap:10px;padding:6px 8px 12px;text-decoration:none}
.brand .logo{width:30px;height:30px;border-radius:8px;background:#fff;display:grid;place-items:center;flex:none}
.brand b{font-size:.92rem;color:#fff;letter-spacing:-.01em;display:block;line-height:1.2}
.brand small{font-size:.875rem;color:var(--sidebar-muted);text-transform:uppercase;letter-spacing:.08em}
.navlabel{font-size:.875rem;text-transform:uppercase;letter-spacing:.1em;color:var(--sidebar-muted);padding:12px 10px 4px;font-weight:600}
.navlabel.g-now{color:#3bb3bd}.navlabel.g-board{color:#6aa6f5}.navlabel.g-ent{color:#4fc3a8}.navlabel.g-docs{color:#c98bbb}.navlabel.g-code{color:#9b93e6}
.navitem{display:flex;align-items:center;gap:10px;padding:7px 10px;border-radius:8px;color:var(--sidebar-ink);text-decoration:none;font-size:.86rem;font-weight:500}
.navitem:hover{background:var(--sidebar-2);color:#fff}
.navitem:focus-visible,.navsub a:focus-visible,.card:focus-visible,.navbtn:focus-visible{outline:2px solid #a5b0ff;outline-offset:2px}
.navitem.on{background:#4f46e5;color:#fff}
.navitem svg{color:var(--sidebar-muted)}
.navitem.on svg{color:#fff}
.navitem .count{margin-left:auto;font:.875rem/1.4 var(--mono);background:rgba(255,255,255,.08);border-radius:20px;padding:1px 8px;color:var(--sidebar-ink)}
.navitem.on .count{background:rgba(255,255,255,.18);color:#fff}
.navitem.off{opacity:.5;cursor:default}.navitem.off:hover{background:none;color:var(--sidebar-ink)}
.navsub{display:flex;flex-direction:column;gap:1px;margin:1px 0 4px 8px;padding-left:14px;border-left:1px solid #26314a}
.navsub a{display:flex;align-items:center;gap:8px;color:var(--sidebar-muted);text-decoration:none;font-size:.875rem;padding:4px 10px;border-radius:6px}
.navsub a svg{width:13px;height:13px}
.navsub a:hover{color:#fff;background:var(--sidebar-2)}
.navsub a.on{color:#fff}
.brandrow{display:flex;align-items:center;gap:8px}
.navbtn{display:none}
.navlist{display:flex;flex-direction:column;gap:3px;flex:1}
.side .foot{margin-top:auto;font:.875rem/1.5 var(--mono);color:var(--sidebar-muted);padding:12px 10px 2px;border-top:1px solid #26314a}
/* ── the main pane ── */
.main{min-width:0;display:flex;flex-direction:column;height:100vh}
.topbar{display:flex;align-items:center;gap:14px;padding:10px 24px;background:var(--bar-bg);border-bottom:1px solid var(--line);flex:none}
.crumb{font-size:.86rem;color:var(--muted);display:flex;align-items:center;gap:7px;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.crumb a{color:var(--muted);text-decoration:none}.crumb a:hover{color:var(--accent)}
.crumb b{color:var(--ink)}
.crumb .sep{color:var(--faint)}
.spacer{flex:1}
.pill{display:inline-flex;align-items:center;gap:6px;font-size:.875rem;font-weight:600;padding:4px 11px;border-radius:20px;border:1px solid var(--line);color:var(--ink-2);text-decoration:none;white-space:nowrap}
.pill:hover{border-color:var(--accent);color:var(--accent)}
.stage{flex:1;min-height:0;position:relative}
.stage iframe{position:absolute;inset:0;width:100%;height:100%;border:0;background:var(--bg)}
/* ── the landing: a map of the guide ── */
.home{overflow:auto;flex:1;scrollbar-width:thin;scrollbar-color:color-mix(in srgb,var(--accent) 45%,transparent) transparent}
.home::-webkit-scrollbar{width:9px}.home::-webkit-scrollbar-thumb{background:color-mix(in srgb,var(--accent) 45%,transparent);border-radius:9px}
.home::-webkit-scrollbar-button{display:none}
.wrap{max-width:68rem;margin:0 auto;padding:28px 28px 60px}
.kicker{font:.875rem/1.4 var(--mono);text-transform:uppercase;letter-spacing:.1em;color:var(--accent-ink)}
.wrap h1{font-size:1.9rem;letter-spacing:-.02em;margin:6px 0 8px}
.lead{max-width:46em;color:var(--ink-2);font-family:var(--font-content);font-size:.95rem;line-height:1.65;margin:0 0 14px}
.facts{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 26px}
.facts span{display:inline-flex;align-items:center;gap:7px;padding:5px 12px;border-radius:999px;background:var(--surface);border:1px solid var(--line);font-size:.86rem;color:var(--ink-2)}
.facts b{color:var(--ink)}
.grp{margin:0 0 26px}
.grp h2{display:flex;align-items:center;gap:8px;font-size:.875rem;text-transform:uppercase;letter-spacing:.1em;margin:0 0 10px;color:var(--muted)}
.grp h2 i{width:10px;height:10px;border-radius:50%;background:var(--t)}
.cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(19rem,1fr));gap:12px}
.card{display:flex;flex-direction:column;gap:8px;padding:14px 16px;border-radius:var(--radius);background:var(--surface);border:1px solid var(--line);box-shadow:var(--shadow);text-decoration:none;color:inherit;min-width:0}
a.card:hover{box-shadow:var(--shadow-lift);border-color:color-mix(in srgb,var(--t) 50%,var(--line))}
.card .hd{display:flex;align-items:center;gap:10px}
.card .ic{width:32px;height:32px;border-radius:8px;display:grid;place-items:center;background:color-mix(in srgb,var(--t) 16%,transparent);color:var(--t)}
.card .hd b{font-size:1rem}
.card .rt{margin-left:auto;font:.875rem/1.4 var(--mono);color:var(--muted)}
.card p{margin:0;color:var(--ink-2);font-size:.88rem;line-height:1.5}
.card ol{margin:0;padding:0;list-style:none;display:flex;flex-wrap:wrap;gap:5px}
.card li{font-size:.875rem;padding:1px 9px;border-radius:999px;background:var(--panel);border:1px solid var(--line-2);color:var(--ink-2)}
.card.off{opacity:.6}
.note{font-size:.875rem;color:var(--muted);max-width:52em;line-height:1.6}
/* a phone: the sidebar folds to a bar, its pages open as a sheet over the page and close on a pick */
@media (max-width:820px){
  .app{grid-template-columns:1fr;grid-template-rows:auto minmax(0,1fr);height:100vh;height:100dvh}
  .side{height:auto;overflow:visible;position:relative;z-index:10;padding:8px 12px}
  .brand{padding:4px 8px}
  .navbtn{display:inline-flex;align-items:center;gap:7px;margin-left:auto;font:600 .875rem/1 var(--font-ui);color:var(--sidebar-ink);
    background:var(--sidebar-2);border:1px solid #26314a;border-radius:999px;padding:8px 14px;cursor:pointer}
  .navbtn[aria-expanded="true"]{background:#4f46e5;border-color:#4f46e5;color:#fff}
  .navlist{display:none;position:absolute;top:100%;left:0;right:0;max-height:calc(100dvh - 60px);overflow:auto;
    background:var(--sidebar);padding:4px 12px 14px;box-shadow:0 18px 40px rgba(0,0,0,.35)}
  .side.open .navlist{display:flex}
  .main{height:auto;min-height:0}
  .topbar{padding:10px 16px}
  .wrap{padding:20px 16px 48px}
}
"""

JS = r"""
(function(){
  var G = window.__HUB, pages = {}, order = [];
  G.groups.forEach(function(g){ g.pages.forEach(function(p){ p.group = g; pages[p.slug] = p; order.push(p.slug); }); });
  var frame = document.getElementById('page'), stage = document.getElementById('stage'), home = document.getElementById('home');
  var crumb = document.getElementById('crumb'), solo = document.getElementById('solo');
  var side = document.querySelector('.side'), navbtn = document.getElementById('navbtn');
  function setNav(open){ side.classList.toggle('open', open); navbtn.setAttribute('aria-expanded', open ? 'true' : 'false'); }
  navbtn.addEventListener('click', function(){ setNav(!side.classList.contains('open')); });
  document.getElementById('navlist').addEventListener('click', function(e){ if (e.target.closest('a')) setNav(false); });
  document.addEventListener('click', function(e){ if (side.classList.contains('open') && !side.contains(e.target)) setNav(false); });
  document.addEventListener('keydown', function(e){ if (e.key === 'Escape' && side.classList.contains('open')) { setNav(false); navbtn.focus(); } });
  function esc(s){ return String(s).replace(/[&<>"]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
  function route(){
    var h = decodeURIComponent(location.hash.replace(/^#/, '')), slug = h.split('/')[0], sec = h.split('/')[1] || '';
    var p = pages[slug];
    setNav(false);
    document.querySelectorAll('.navitem[data-slug]').forEach(function(a){
      var on = a.getAttribute('data-slug') === slug; a.classList.toggle('on', on);
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    document.querySelectorAll('.navsub').forEach(function(n){ n.hidden = n.getAttribute('data-for') !== slug; });
    document.querySelectorAll('.navsub a').forEach(function(a){ a.classList.toggle('on', a.getAttribute('href') === '#' + h); });
    if (!p || !p.built){
      stage.hidden = true; home.hidden = false; solo.hidden = true;
      crumb.innerHTML = '<b>' + esc(G.name) + '</b>'; document.title = G.brand + ' ' + G.name;
      if (frame.getAttribute('src')) frame.removeAttribute('src');
      return;
    }
    home.hidden = true; stage.hidden = false;
    var src = p.file + (sec ? '#' + sec : '');
    if (frame.getAttribute('data-slug') !== slug) { frame.setAttribute('data-slug', slug); frame.src = src; }
    else if (sec) { try { frame.contentWindow.location.hash = sec; } catch (e) { frame.src = src; } }
    solo.hidden = false; solo.href = src;
    crumb.innerHTML = '<a href="#">' + esc(G.name) + '</a><span class="sep">›</span>' + esc(p.group.label) + '<span class="sep">›</span><b>' + esc(p.title) + '</b>';
    document.title = p.title + ' · ' + G.brand + ' ' + G.name;
  }
  window.addEventListener('hashchange', route);
  route();
})();
"""


def svg(icons: dict, name: str, size: int = 17) -> str:
    inner = icons.get(name) or icons.get("file-text", "")
    return (f'<svg viewBox="0 0 24 24" width="{size}" height="{size}" fill="none" stroke="currentColor" stroke-width="2" '
            f'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{inner}</svg>')
