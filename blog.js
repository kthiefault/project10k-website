// Blog, articles, free tools and the audit page. No dependencies, nothing leaves the browser except the audit form.
(() => {
  'use strict';
  const $ = i => document.getElementById(i), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const store = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)) } catch {} } };
  const copy = (text, btn) => navigator.clipboard.writeText(text).then(() => { const t = btn.textContent; btn.textContent = t === t.toUpperCase() ? 'COPIED' : 'Copied'; setTimeout(() => btn.textContent = t, 1600) }).catch(() => {});
  $$('[data-copy]').forEach(b => b.onclick = () => copy(b.parentElement.querySelector('code').textContent, b));

  // Charts draw themselves when they scroll into view. Without script they are simply complete.
  if (!calm && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('js');
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) } }), { threshold: .3 });
    $$('.fig').forEach(f => io.observe(f));
  }

  // Article: progress bar and contents.
  const bar = $('bar');
  if (bar) {
    const art = document.querySelector('.txt'), links = $$('.toc a'), heads = links.map(a => $(a.hash.slice(1)));
    const f = () => {
      const r = art.getBoundingClientRect(), p = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight * .6)));
      bar.firstElementChild.style.transform = `scaleX(${p})`;
      let k = 0; heads.forEach((h, i) => { if (h && h.getBoundingClientRect().top < 180) k = i });
      links.forEach((a, i) => a.classList.toggle('on', i === k));
    };
    addEventListener('scroll', f, { passive: true }); f();
  }

  // Blog index: topic filter, search and the two-then-three layout.
  const grid = $('grid');
  if (grid) {
    const cards = $$('.card', grid), cats = $$('#cats button'), find = $('find'); let cat = 'ALL';
    const f = () => {
      const q = find.value.trim().toLowerCase().split(/\s+/).filter(Boolean); let n = 0;
      cards.forEach(c => { const ok = (cat === 'ALL' || c.dataset.t === cat) && q.every(w => c.dataset.s.includes(w)); c.hidden = !ok; if (ok) c.classList.toggle('big', n++ % 5 < 2) });
      $('none').hidden = n > 0;
    };
    cats.forEach(b => b.onclick = () => { cat = b.textContent; cats.forEach(x => x.setAttribute('aria-pressed', x === b)); f() });
    find.oninput = f; f();
  }

  // Example questions that type themselves.
  const type = (el, box, cls, qs) => {
    if (!el || calm) return; let i = 0;
    const next = () => { i = (i + 1) % qs.length; let n = 0; box.classList.add(cls); const t = setInterval(() => { el.textContent = qs[i].slice(0, ++n); if (n >= qs[i].length) { clearInterval(t); setTimeout(() => box.classList.remove(cls), 1000) } }, 32) };
    setInterval(() => { if (!document.hidden) next() }, 8500);
  };
  type($('askq'), $('ask'), 'go', ['Who’s a good accountant for a small business near me?', 'Which dentist nearby is good with nervous patients?', 'Who can fix a leaking flat roof this week?', 'What’s the best law firm for a business dispute?']);
  type($('cq'), $('chat'), 'wait', ['Who’s the best roofer in Coeur d’Alene for storm damage?', 'Which accountant in Spokane works with restaurants?', 'Where can I book a private dining room for twelve?', 'Who’s a good injury lawyer that won’t pressure me?']);

  // Tool 1: which AI bots does this robots.txt allow?
  const rb = $('rb');
  if (rb) {
    const BOTS = [['Googlebot', 'Google Search, AI Overviews and AI Mode', 1], ['Bingbot', 'Bing and Copilot', 1], ['OAI-SearchBot', 'ChatGPT search answers', 1], ['PerplexityBot', 'Perplexity search', 1], ['Claude-SearchBot', 'Claude search', 1], ['ChatGPT-User', 'Opens a page for a person', 1], ['GPTBot', 'Trains OpenAI models', 0], ['ClaudeBot', 'Trains Anthropic models', 0], ['Google-Extended', 'Gemini training and grounding', 0], ['CCBot', 'Public archive used for training', 0]];
    const parse = t => { const g = []; let c = null, rules = false; t.split(/\r?\n/).forEach(l => { const m = l.replace(/#.*/, '').match(/^\s*([\w-]+)\s*:\s*(.*?)\s*$/); if (!m) return; const k = m[1].toLowerCase(); if (k === 'user-agent') { if (!c || rules) { c = { a: [], r: [] }; g.push(c); rules = false } c.a.push(m[2].toLowerCase()) } else if (c && (k === 'allow' || k === 'disallow')) { rules = true; if (m[2]) c.r.push([k === 'allow', m[2]]) } }); return g };
    // The home page decides the verdict: the longest matching rule wins, and allow wins a tie.
    const home = r => { let best = null; r.forEach(([ok, p]) => { const re = new RegExp('^' + p.replace(/[.+?^{}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\\?\$$/, '$')); if (re.test('/') && (!best || p.length > best[1] || (p.length === best[1] && ok))) best = [ok, p.length] }); return !best || best[0] };
    const f = () => {
      const g = parse(rb.value), out = $('rbo'); out.textContent = ''; let lost = [];
      const rows = BOTS.map(([n, what, need]) => {
        let m = g.filter(x => x.a.includes(n.toLowerCase())); const own = m.length > 0; if (!own) m = g.filter(x => x.a.includes('*'));
        const r = m.flatMap(x => x.r), ok = home(r), some = ok && r.some(x => !x[0]); if (need && !ok) lost.push(n);
        const d = document.createElement('div'), pill = !ok ? ['Blocked', need ? 'n' : ''] : some ? ['Allowed, some pages blocked', 'y'] : ['Allowed', 'y'];
        [['code', n], ['span', what], ['span', pill[0]]].forEach(([t, x], i) => { const e = document.createElement(t); e.textContent = x; if (i === 2) e.className = 'pill ' + pill[1]; d.append(e) }); return d;
      });
      const v = document.createElement('div'); v.className = 've';
      v.textContent = lost.length ? `Fix this: ${lost.join(', ')} can’t read your home page, so ${lost.length > 1 ? 'those services' : 'that service'} may leave you out.` : g.length ? 'Good. The main search crawlers can read your home page.' : 'No rules found, so every bot is allowed.';
      out.append(v, ...rows);
    };
    rb.oninput = f; f();
  }

  // Tool 2: question builder.  Tool 3: scorecard.
  const qo = $('qo');
  if (qo) {
    const build = () => {
      const w = $('qw').value.trim() || 'business', fo = $('qf').value.trim() || 'small businesses', c = $('qc').value.trim() || 'my town', n = $('qn').value.trim() || 'your business', an = /^[aeiou]/i.test(w) ? 'an' : 'a';
      const q = [`Who’s a good ${w} for ${fo} in ${c}?`, `I need ${an} ${w} near ${c}. Who should I call first?`, `Which ${w} in ${c} is best for a tight budget?`, `How much does ${an} ${w} in ${c} usually charge?`, `How quickly can ${an} ${w} in ${c} start?`, `What should I ask before I hire ${an} ${w}?`, `Do I need ${an} ${w}, or can I do it myself?`, `What do ${fo} look for in ${an} ${w}?`, `What do people say about ${n} in ${c}?`, `Is ${n} a good choice for ${fo}?`];
      qo.textContent = ''; q.forEach((t, i) => { const li = document.createElement('li'), inp = document.createElement('textarea'); inp.rows = 1; inp.value = t; inp.id = 'qx' + i; inp.setAttribute('aria-label', 'Question ' + (i + 1)); li.append(inp); qo.append(li) });
    };
    ['qw', 'qf', 'qc', 'qn'].forEach(i => $(i).oninput = build); build();
    const list = () => $$('textarea', qo).map(x => x.value.trim()).filter(Boolean);
    $('qcp').onclick = e => copy(list().join('\n'), e.currentTarget);
    let s = store.get('p10k-score', null) || list().slice(0, 5).map(q => ({ q, v: [-1, -1, -1] }));
    const draw = () => {
      const tb = document.querySelector('#sct tbody'); tb.textContent = ''; let hit = 0, all = 0;
      s.forEach((r, i) => { const tr = tb.insertRow(); tr.insertCell().textContent = r.q; r.v.forEach((v, k) => { if (v >= 0) { all += 2; hit += v } const b = document.createElement('button'); b.type = 'button'; b.dataset.v = v; b.textContent = v < 0 ? '–' : v; b.setAttribute('aria-label', `${r.q} ${['ChatGPT', 'Gemini', 'Perplexity'][k]}: ${v < 0 ? 'not asked' : v + ' of 2'}`); b.onclick = () => { r.v[k] = v === 2 ? -1 : v + 1; store.set('p10k-score', s); draw(); document.querySelectorAll('#sct button')[i * 3 + k].focus() }; tr.insertCell().append(b) }) });
      $('scn').textContent = (all ? Math.round(hit / all * 100) : 0) + '%'; $('scl').textContent = all ? `of answers named you (${hit} of ${all})` : 'of answers named you. Tap a circle to start.';
    };
    draw();
    $('qsc').onclick = () => { s = list().map(q => ({ q, v: [-1, -1, -1] })); store.set('p10k-score', s); draw(); $('scorecard').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }) };
    $('scr').onclick = () => { s.forEach(r => r.v = [-1, -1, -1]); store.set('p10k-score', s); draw() };
    $('scc').onclick = e => copy(['Question\tChatGPT\tGemini\tPerplexity', ...s.map(r => [r.q, ...r.v.map(v => v < 0 ? 'not asked' : v + ' of 2')].join('\t')), $('scn').textContent + ' ' + $('scl').textContent].join('\n'), e.currentTarget);
    // Tool 4: facts sheet.
    const F = [['f-n', ''], ['f-d', ''], ['f-a', 'Address: '], ['f-p', 'Phone: '], ['f-u', 'Website: '], ['f-h', 'Hours: '], ['f-s', 'Serving: ']], saved = store.get('p10k-facts', {});
    const facts = () => { const o = {}; F.forEach(([i]) => o[i] = $(i).value.trim()); store.set('p10k-facts', o); $('fo').textContent = F.filter(([i]) => o[i]).map(([i, l]) => l + o[i]).join('\n') || 'Your facts will appear here.' };
    F.forEach(([i]) => { if (saved[i]) $(i).value = saved[i]; $(i).oninput = facts }); facts();
  }

  // Audit form: posts to the same /api/lead endpoint as the contact page.
  const aud = $('aud');
  if (aud) {
    aud.onsubmit = async e => {
      e.preventDefault(); const b = aud.querySelector('[type=submit]'), t = b.textContent; b.disabled = true; b.textContent = 'SENDING…'; $('aerr').hidden = true;
      const v = i => $(i).value.trim();
      const message = [`Website: ${v('a-site')}`, `Area served: ${v('a-city') || '-'}`, '', 'Questions customers ask:', ...['a-q1', 'a-q2', 'a-q3'].map(v).filter(Boolean).map((q, i) => `${i + 1}. ${q}`)].join('\n');
      try {
        const r = await fetch('/api/lead', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: v('a-name'), email: v('a-email'), company: v('a-co'), service: 'Free AIEO audit', message, website: aud.elements.website.value }) });
        if (!r.ok) throw 0; aud.hidden = true; $('aok').hidden = false; $('aok').focus();
      } catch { $('aerr').hidden = false }
      b.disabled = false; b.textContent = t;
    };
    const st = $('stick'), io = new IntersectionObserver(es => { st.dataset.f = es.some(e => e.isIntersecting) ? 1 : ''; show() }), show = () => st.classList.toggle('show', scrollY > 500 && !st.dataset.f);
    io.observe($('start')); addEventListener('scroll', show, { passive: true });
  }
})();
