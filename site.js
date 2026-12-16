// Project10k — page interactions (forms, filters, menu tabs, review carousel).
(function () {
  'use strict';
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  // Show one branch of a sent / not-sent pair that sit side by side.
  function showSent(fromEl, sent) {
    var wrap = fromEl.closest('.dc-if');
    if (!wrap || !wrap.parentElement) return;
    $$('.dc-if', wrap.parentElement).forEach(function (w) {
      if (w.parentElement !== wrap.parentElement) return;
      if (w.dataset.if === 'sent') w.classList.toggle('dc-hide', !sent);
      if (w.dataset.if === 'notSent') w.classList.toggle('dc-hide', sent);
    });
  }

  // Forms: show the thank-you message. Forms marked data-lead (the contact page)
  // are sent first to /api/lead, which emails them to leads@project10k.dev.
  $$('form[data-on-submit]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.hasAttribute('data-lead')) { showSent(form, true); return; }
      var btn = form.querySelector('[type="submit"]');
      var err = form.querySelector('[data-lead-error]');
      var label = btn ? btn.textContent : '';
      if (err) err.hidden = true;
      if (btn) { btn.disabled = true; btn.textContent = 'SENDING…'; }
      var data = {};
      new FormData(form).forEach(function (v, k) { data[k] = v; });
      fetch('/api/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      }).then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        showSent(form, true);
      }).catch(function () {
        if (err) err.hidden = false;
      }).then(function () {
        if (btn) { btn.disabled = false; btn.textContent = label; }
      });
    });
  });
  $$('[data-on-click="reset"]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      showSent(btn, false);
      var wrap = btn.closest('.dc-if');
      var form = wrap && wrap.parentElement.querySelector('form');
      if (form) form.reset();
    });
  });

  // Portfolio filters.
  var filters = $$('[data-on-click="f.pick"]');
  if (filters.length) {
    var pick = function (id) {
      filters.forEach(function (b) {
        var on = b.dataset.key === id;
        b.style.background = on ? '#0a0a0a' : '#fff';
        b.style.color = on ? '#fff' : '#0a0a0a';
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      $$('.dc-if[data-if="showWeb"]').forEach(function (w) { w.classList.toggle('dc-hide', !(id === 'all' || id === 'web')); });
      $$('.dc-if[data-if="showWorkflow"]').forEach(function (w) { w.classList.toggle('dc-hide', !(id === 'all' || id === 'web' || id === 'content')); });
      $$('.dc-if[data-if="showRenders"]').forEach(function (w) { w.classList.toggle('dc-hide', !(id === 'all' || id === 'renders' || id === 'demo')); });
      $$('.dc-if[data-if="showDemos"]').forEach(function (w) { w.classList.toggle('dc-hide', !(id === 'all' || id === 'demo' || id === 'content')); });
    };
    filters.forEach(function (b) { b.addEventListener('click', function () { pick(b.dataset.key); }); });
    pick('all');
  }

  // Restaurant menu tabs.
  var tabs = $$('[data-on-click="t.pick"]');
  var dataEl = document.getElementById('dc-data');
  if (tabs.length && dataEl) {
    var menus = JSON.parse(dataEl.textContent).menus;
    var list = document.querySelector('#menu ul');
    var template = list && list.querySelector('li');
    var show = function (key) {
      tabs.forEach(function (t) {
        var on = t.dataset.key.toLowerCase() === key;
        t.style.background = on ? '#1A1614' : 'transparent';
        t.style.color = on ? '#F3EBDD' : '#1A1614';
        t.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      if (!template) return;
      list.innerHTML = '';
      (menus[key] || []).forEach(function (item) {
        var li = template.cloneNode(true);
        var spans = li.querySelectorAll('span');
        spans[0].textContent = item.name;
        spans[1].textContent = item.price;
        li.children[1].textContent = item.desc;
        list.appendChild(li);
      });
    };
    tabs.forEach(function (t) { t.addEventListener('click', function () { show(t.dataset.key.toLowerCase()); }); });
  }

  // Home page review carousel.
  var prev = document.querySelector('[data-on-click="prev"]');
  var next = document.querySelector('[data-on-click="next"]');
  if (prev && next) {
    var cards = $$('figure', document.querySelector('blockquote') ? document.querySelector('blockquote').closest('section') : document);
    var track = cards.length ? cards[0].parentElement : null;
    var idx = 0, max = cards.length - 1;
    var update = function () {
      if (track) track.style.transform = 'translateX(-' + (idx * 380) + 'px)';
      [[prev, idx > 0], [next, idx < max]].forEach(function (pair) {
        pair[0].style.borderColor = pair[1] ? '#0a0a0a' : '#d4d4d4';
        pair[0].style.color = pair[1] ? '#0a0a0a' : '#9ca3af';
        pair[0].disabled = !pair[1];
      });
    };
    prev.addEventListener('click', function () { if (idx > 0) { idx--; update(); } });
    next.addEventListener('click', function () { if (idx < max) { idx++; update(); } });
    update();
  }
})();
