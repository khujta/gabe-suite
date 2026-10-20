"""Writes docs/design/element-lab/capture.config.json from the frozen page's own words (no label typed by hand).
States: one per (kind, role) of the nine moved blocks (Gate 1, D-142), plus one per extra portrait view of the function
(the role state holds the first view), plus four cases the roles do not show, each in all six views. Each state drives the bench through its own API, then prunes the page to the one
column and the portrait, and measures the card at the four widths (the percentages live only in the frozen CSS)."""
import json, re, sys
D = json.load(open(sys.argv[1])); W = D['words']['ex']; enc = D['enc']
ROLES = [  # (kind, role, scope) — scope from the reader's computed picks (wf/capture.md §2)
 ('end','success','here'),('end','refusal','here'),('end','validation','all'),('end','framework','all'),('end','uncaught','here'),
 ('table','r','here'),('table','w','all'),('table','rw','here'),
 ('schema','in','all'),('schema','out','all'),('schema','in-nested','all'),('schema','out-nested','all'),
 ('fn','accessor','here'),('fn','caller','here'),('fn','pure','here'),('fn','gate','all'),('fn','none','here'),
 ('test','act','all'),('test','check','all'),('test','arrange','all'),('test','service','all'),('test','helper','all'),
 ('gate','limiter','here'),('gate','scheme','here'),('gate','login','here'),('gate','rule','all'),('gate','own','all'),
 ('gate','down','all'),('gate','branch','all'),('gate','catch','here'),('gate','switch','here'),
 ('hook','fetcher','all'),('hook','none','all'),
 ('inf','state','here'),('inf','dependency-value','here'),('inf','setting-once','here'),('inf','built-once','here'),('inf','cache','all')]
FN_VIEWS = ['calls', 'data', 'decides', 'record', 'tests']          # PTV.fn after its first view "over" (_ae-port.js:10)
ifk = (enc.get('ifk') or {}).get('vals') or {}
def rname(k, r):
    x = (W['roles'].get(k) or {}).get(r) or {}
    if x.get('name'): return x['name']
    v = ifk.get(r) if k == 'inf' else None
    if isinstance(v, dict) and (v.get('name') or v.get('word')): return v.get('name') or v.get('word')
    if isinstance(v, str): return v
    return r
def vname(v): return ((W['pf'].get('v') or {}).get(v) or {}).get('name') or v
GO = ("window.__elabGo=function(k,role,scope,view,id){var A=window.__allepEx,s=A.state;Object.keys(s.col).forEach(function(q){var c=s.col[q];c.scope='here';c.role=null;c.id=null;c.open=false;c.width='dynamic';});s.active=k;s.pv={};if(view)s.pv[k]=view;s.col[k].scope=scope;s.col[k].role=id?null:role;var it=A.items(k).filter(function(x){return id?x.id===id:x.role===role;})[0];if(!it)throw new Error('no '+k+' element drawn '+(id?'with id '+id:'in role '+role));s.col[k].id=it.id;A.render();return it.id;};"
      'window.__elabPrune=function(k,cardToo){var sec=document.getElementById(\'sec-ex\');var col=sec.querySelector(\'#exgrid .excol[data-k="\'+k+\'"]\'),card=col&&col.querySelector(\':scope > .exw\');if(card){[\'dynamic\',\'shorter\',\'compact\',\'tight\'].forEach(function(w){var o=col.getAttribute(\'data-w\');col.setAttribute(\'data-w\',w);card.setAttribute(\'data-lab-w-\'+w,String(Math.round(card.getBoundingClientRect().width)));col.setAttribute(\'data-w\',o);});card.setAttribute(\'data-lab-col-w\',String(Math.round(col.getBoundingClientRect().width)));}var pf=document.querySelector(\'#exact .exapt .expf\');if(pf)pf.setAttribute(\'data-lab-w\',String(Math.round(pf.getBoundingClientRect().width)));[].slice.call(sec.querySelectorAll(\'#exgrid .excol\')).forEach(function(c){if(!cardToo||c!==col)c.parentNode.removeChild(c);});[\'#exact .exahd\',\'#exact .exactl\',\'#exact .exaleft\',\'#exact .exaptc\',\'#expv\'].forEach(function(q){[].slice.call(document.querySelectorAll(q)).forEach(function(e){e.parentNode.removeChild(e);});});};')
# Cases (Gate 2): a function the five roles do not show, picked by its id. (case, role, scope, id, the page's word for it)
CASES = [('commit', 'accessor', 'all', 'fn:apps/api/services/setup.py::complete_setup', W['pf']['r']['commits']),
         ('through', 'caller', 'all', 'fn:apps/api/api/cooking.py::post_complete', W['pf']['fn']['through']),
         ('saved', 'accessor', 'here', 'fn:apps/api/services/ownership.py::resolve_or_create_user', W['pf']['fn']['saved']),
         ('nokey', 'none', 'all', 'fnname:_load_json', re.sub(r'^\+\{n\}\s*', '', D['words']['panel']['behindNoname']))]
def state(k, r, scope, view=None, case=None):
    c = case and next(x for x in CASES if x[0] == case)
    key = k + '-' + (case or r) + ('.' + view if view else '')
    lab = W['kinds'][k]['name'] + ' · ' + (c[4] if c else rname(k, r)) + (' · ' + vname(view) if view else '')
    steps = [{'eval': "window.__elabGo(%s,%s,%s,%s%s)" % (json.dumps(k), json.dumps(r), json.dumps(scope), json.dumps(view) if view else 'null', ',' + json.dumps(c[3]) if c else '')},
             {'wait': "#exact .exapt .expf"}, {'wait': {'ms': 250}},
             {'eval': "window.__elabPrune(%s,%s)" % (json.dumps(k), 'false' if view else 'true')}]
    tags = {'kind': k, 'role': r, 'scope': scope, 'view': view or 'first'}
    if case: tags['case'] = case
    return {'key': key, 'label': lab, 'tags': tags, 'steps': steps}
states = ([state(*t) for t in ROLES] + [state('fn', r, sc, v) for (k, r, sc) in ROLES if k == 'fn' for v in FN_VIEWS]
          + [state('fn', r, sc, v, c) for (c, r, sc, _, _) in CASES for v in [None] + FN_VIEWS])
cfg = {
 '_doc': 'The element lab captures the FROZEN all-endpoints page (D-141 pin, D-142). Generated by gen/capture_config.py from the page\'s own words; '
         'each state drives the Examples bench through window.__allepEx, prunes #sec-ex to one column and the portrait, and measures the card at the four widths.',
 'app': {'name': 'all-endpoints (frozen at D-141)', 'url': '../workflow-panel/all-endpoints.html'},
 'attr': 'data-lab',
 'root': '#sec-ex',
 'inject': [{'selector': "#exgrid .excol[data-k='%s'] > .exw" % k, 'value': 'card-' + k} for k in D['ex']['kinds']]
         + [{'selector': '#exact', 'value': 'tailor'}, {'selector': '#exact .exapt .expf', 'value': 'portrait'}],
 'setup': [{'eval': GO}],
 'states': states,
 'assert': {'allowSkipped': False}
}
json.dump(cfg, open(sys.argv[2], 'w'), indent=1, ensure_ascii=False)
print(len(states), 'states', len(cfg['inject']), 'inject rules')
