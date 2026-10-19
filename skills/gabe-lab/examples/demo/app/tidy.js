/* Tidy: vanilla JS, no network. State comes from the URL hash: #typical #empty #busy #error. */
(function () {
  var ICONS = {
    'check-circle': '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
    'search': '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    'filter': '<polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/>',
    'chevron-down': '<path d="m6 9 6 6 6-6"/>',
    'bell': '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
    'plus': '<path d="M5 12h14"/><path d="M12 5v14"/>',
    'alert-triangle': '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
    'refresh-cw': '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
    'inbox': '<polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>',
    'calendar': '<rect width="18" height="18" x="3" y="4" rx="2"/><path d="M16 2v4"/><path d="M8 2v4"/><path d="M3 10h18"/>',
    'tag': '<path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z"/><circle cx="7.5" cy="7.5" r=".5" fill="currentColor"/>',
    'flag': '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" x2="4" y1="22" y2="15"/>',
    'message-square': '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
    'check': '<path d="M20 6 9 17l-5-5"/>',
    'clock': '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    'trash': '<path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
    'user': '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    'settings': '<circle cx="12" cy="12" r="3"/><path d="M12 2v3"/><path d="M12 19v3"/><path d="M2 12h3"/><path d="M19 12h3"/><path d="m4.9 4.9 2.1 2.1"/><path d="m17 17 2.1 2.1"/><path d="m4.9 19.1 2.1-2.1"/><path d="m17 7 2.1-2.1"/>',
    'log-out': '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/>'
  };

  var TASKS = [
    { id: 1, title: 'Reply to Marta about the Q4 budget', tags: ['finance'], due: 'Oct 20', over: true, prio: 'high', who: 'Ana', done: false },
    { id: 2, title: 'Review onboarding checklist copy', tags: ['docs', 'ux'], due: 'Oct 21', over: false, prio: 'medium', who: 'Ana', done: false },
    { id: 3, title: 'Fix flaky export test', tags: ['bug'], due: 'Oct 22', over: false, prio: 'high', who: 'Ben', done: false },
    { id: 4, title: 'Draft release notes for 2.4', tags: ['docs'], due: 'Oct 23', over: false, prio: 'medium', who: 'Ana', done: true },
    { id: 5, title: 'Book venue for team offsite', tags: ['ops'], due: 'Oct 24', over: false, prio: 'low', who: 'Cleo', done: false },
    { id: 6, title: 'Send invoice to Northwind', tags: ['finance'], due: 'Oct 25', over: false, prio: 'medium', who: 'Ana', done: false },
    { id: 7, title: 'Update the onboarding video', tags: ['ux', 'video'], due: 'Oct 28', over: false, prio: 'low', who: 'Ben', done: false },
    { id: 8, title: 'Renew the domain certificate', tags: ['ops'], due: 'Oct 30', over: false, prio: 'high', who: 'Cleo', done: false }
  ];
  var MORE = 4;

  function $(sel, root) { return (root || document).querySelector(sel); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function ic(name, size) {
    var inner = ICONS[name] || '';
    var s = size ? ' width="' + size + '" height="' + size + '"' : '';
    return '<svg class="ic" data-icon="' + name + '" viewBox="0 0 24 24"' + s + ' fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + inner + '</svg>';
  }
  function hydrateIcons(root) {
    var slots = (root || document).querySelectorAll('[data-ic]');
    for (var i = 0; i < slots.length; i++) {
      var tmp = document.createElement('span');
      tmp.innerHTML = ic(slots[i].getAttribute('data-ic'));
      slots[i].parentNode.replaceChild(tmp.firstChild, slots[i]);
    }
  }

  function rowHtml(t, selected) {
    var tags = '';
    for (var i = 0; i < t.tags.length; i++) tags += '<span class="tag" data-qa="task-tag">' + ic('tag') + esc(t.tags[i]) + '</span>';
    return '<div class="row' + (t.done ? ' done' : '') + '" data-qa="task-row" data-id="' + t.id + '" aria-selected="' + (selected ? 'true' : 'false') + '">' +
      '<input type="checkbox" aria-label="Done" data-qa="task-check">' +
      '<span class="row-title" data-qa="task-title">' + esc(t.title) + '</span>' +
      '<span class="tags" data-qa="task-tags">' + tags + '</span>' +
      '<span class="due' + (t.over ? ' over' : '') + '" data-qa="task-due">' + ic('calendar') + esc(t.due) + '</span>' +
      '<span class="assignee" data-qa="task-assignee"><span class="assignee-dot"></span>' + esc(t.who) + '</span>' +
      '<span class="prio ' + t.prio + '" data-qa="task-priority">' + ic('flag') + esc(t.prio.charAt(0).toUpperCase() + t.prio.slice(1)) + '</span>' +
      '</div>';
  }
  function skeletonRows(n) {
    var out = '';
    for (var i = 0; i < n; i++) {
      out += '<div class="row skeleton" data-qa="task-skeleton"><span class="skel" style="width:16px"></span><span class="skel" style="width:' + (55 + (i * 13) % 35) + '%"></span><span class="skel" style="width:48px"></span><span class="skel" style="width:52px"></span><span class="skel" style="width:44px"></span><span class="skel" style="width:50px"></span></div>';
    }
    return out;
  }

  function cardHtml(t) {
    return '<div class="card-head">' +
      '<h2 data-qa="card-title">' + esc(t.title) + '</h2>' +
      '<div class="tags">' + t.tags.map(function (g) { return '<span class="tag">' + ic('tag') + esc(g) + '</span>'; }).join('') + '</div>' +
      '</div>' +
      '<dl class="card-meta">' +
      '<dt>Status</dt><dd><select data-qa="card-status" aria-label="Status"><option>To do</option><option>In progress</option><option>Done</option></select></dd>' +
      '<dt>Priority</dt><dd><span class="prio ' + t.prio + '" data-qa="card-priority">' + ic('flag') + esc(t.prio.charAt(0).toUpperCase() + t.prio.slice(1)) + '</span></dd>' +
      '<dt>Due</dt><dd><span class="due' + (t.over ? ' over' : '') + '" data-qa="card-due">' + ic('calendar') + esc(t.due) + '</span></dd>' +
      '<dt>Assignee</dt><dd><span class="assignee"><span class="assignee-dot"></span>' + esc(t.who) + '</span></dd>' +
      '</dl>' +
      '<p class="desc" data-qa="card-desc">Marta needs a yes or a no on the revised numbers before Friday. Attach the latest sheet and mention the travel line.</p>' +
      '<div class="subtasks-block"><h3>Subtasks</h3>' +
      '<ul class="subtasks" data-qa="card-subtasks"><li class="done"><input type="checkbox" checked><span>Pull the latest sheet</span></li><li class="done"><input type="checkbox" checked><span>Check the travel line</span></li><li><input type="checkbox"><span>Write the reply</span></li><li><input type="checkbox"><span>Send and archive</span></li></ul>' +
      '<div class="progress" data-qa="card-progress"><progress value="2" max="4"></progress><span>2/4</span></div></div>' +
      '<div class="comments" data-qa="card-comments">' + ic('message-square') + '5 comments</div>' +
      '<textarea rows="2" placeholder="Add a comment" aria-label="Add a comment" data-qa="card-draft"></textarea>' +
      '<div class="actions" data-qa="card-actions"><button type="button" data-qa="card-complete">' + ic('check') + 'Complete</button><button type="button" class="ghost" data-qa="card-snooze">' + ic('clock') + 'Snooze</button><button type="button" class="ghost" data-qa="card-delete">' + ic('trash') + 'Delete</button></div>';
  }
  function cardEmpty(text) {
    return '<div class="empty" data-qa="card-empty">' + ic('inbox') + '<p>' + esc(text) + '</p></div>';
  }
  function cardSkeleton() {
    return '<div class="card-head"><span class="skel" style="width:70%;height:20px"></span><span class="skel" style="width:40%"></span></div>' +
      '<span class="skel" style="width:90%"></span><span class="skel" style="width:80%"></span><span class="skel" style="width:60%"></span>';
  }

  function render() {
    var state = (location.hash || '#typical').slice(1);
    if (['typical', 'empty', 'busy', 'error'].indexOf(state) < 0) state = 'typical';
    document.documentElement.setAttribute('data-state', state);
    var list = $('[data-qa="list-body"]');
    var card = $('[data-qa="task-card"]');
    var count = $('[data-qa="list-count"]');
    var banner = $('[data-qa="error-banner"]');
    var badge = $('[data-qa="bell-count"]');
    banner.hidden = state !== 'error';
    badge.hidden = state === 'empty';
    badge.textContent = state === 'error' ? '1' : '3';
    closeMenus();

    if (state === 'typical') {
      var html = '';
      for (var i = 0; i < TASKS.length; i++) html += rowHtml(TASKS[i], i === 0);
      html += '<div class="more"><button type="button" class="ghost" data-qa="list-more">' + MORE + ' more</button></div>';
      list.innerHTML = html;
      count.textContent = (TASKS.length + MORE) + ' open';
      card.innerHTML = cardHtml(TASKS[0]);
      // State set through properties, not attributes: the capture must still see it.
      var boxes = list.querySelectorAll('[data-qa="task-check"]');
      for (var b = 0; b < boxes.length; b++) boxes[b].checked = TASKS[b].done;
      $('[data-qa="card-status"]').value = 'In progress';
      $('[data-qa="card-draft"]').value = 'Thanks Marta, sending the sheet now.';
    } else if (state === 'empty') {
      list.innerHTML = '<div class="empty" data-qa="list-empty">' + ic('inbox') + '<h3>Nothing to do</h3><p>Your inbox is clear. New tasks land here.</p></div>';
      count.textContent = '0 open';
      card.innerHTML = cardEmpty('Select a task to see its details.');
    } else if (state === 'busy') {
      list.innerHTML = skeletonRows(6);
      count.textContent = 'Loading';
      card.innerHTML = cardSkeleton();
    } else {
      list.innerHTML = '';
      count.textContent = '';
      card.innerHTML = cardEmpty('Select a task to see its details.');
    }
    hydrateIcons(document);
  }

  /* overlays */
  var menuEl = null;
  function closeMenus() {
    if (menuEl && menuEl.parentNode) menuEl.parentNode.removeChild(menuEl);
    menuEl = null;
    $('#avatar-btn').setAttribute('aria-expanded', 'false');
    $('#filter-pop').hidden = true;
    $('#filter-btn').setAttribute('aria-expanded', 'false');
  }
  function openUserMenu() {
    closeMenus();
    var btn = $('#avatar-btn');
    var r = btn.getBoundingClientRect();
    var wrap = document.createElement('div');
    wrap.className = 'pop-anchor';
    wrap.setAttribute('data-qa', 'user-menu-anchor');
    wrap.style.top = Math.round(r.bottom + window.scrollY + 6) + 'px';
    wrap.style.left = Math.max(8, Math.round(r.right + window.scrollX - 220)) + 'px';
    wrap.innerHTML = '<div class="menu" role="menu" data-qa="user-menu">' +
      '<div class="menu-who"><strong>Ana Reyes</strong><span data-qa="user-email">ana.reyes@acme-corp.com</span></div>' +
      '<button type="button" role="menuitem" data-qa="menu-profile">' + ic('user') + 'Profile</button>' +
      '<button type="button" role="menuitem" data-qa="menu-settings">' + ic('settings') + 'Settings</button>' +
      '<button type="button" role="menuitem" data-qa="menu-signout">' + ic('log-out') + 'Sign out</button></div>';
    document.body.appendChild(wrap);
    menuEl = wrap;
    btn.setAttribute('aria-expanded', 'true');
  }
  function toggleFilter() {
    var pop = $('#filter-pop');
    var open = pop.hidden;
    closeMenus();
    pop.hidden = !open;
    $('#filter-btn').setAttribute('aria-expanded', open ? 'true' : 'false');
  }

  document.addEventListener('click', function (e) {
    var t = e.target;
    if (t.closest('#avatar-btn')) { if (menuEl) closeMenus(); else openUserMenu(); return; }
    if (t.closest('#filter-btn')) { toggleFilter(); return; }
    if (t.closest('[data-qa="retry"]')) { location.hash = '#typical'; return; }
    var row = t.closest('[data-qa="task-row"]');
    if (row && !t.closest('input')) {
      var rows = document.querySelectorAll('[data-qa="task-row"]');
      for (var i = 0; i < rows.length; i++) rows[i].setAttribute('aria-selected', rows[i] === row ? 'true' : 'false');
    }
    if (!t.closest('.popover') && !t.closest('.menu')) closeMenus();
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenus(); });
  window.addEventListener('hashchange', render);

  hydrateIcons(document);
  render();
})();
