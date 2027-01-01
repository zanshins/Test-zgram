/* 7.0 — animated stickers, undo delete, plain chat style, voice-to-text, stories, news */
(function () {
  'use strict';
  const L = (en, fa) => (S.lang === 'fa' ? fa : en);
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const blobUrl = (b64, mime) => { const bin = atob(b64), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return URL.createObjectURL(new Blob([u], { type: mime })); };

  /* ── animated (.tgs) and video (.webm) stickers ── */
  let lottieP = null;
  const lottieLib = () => lottieP || (lottieP = new Promise((ok, no) => { const s = el('script'); s.src = '/vendor/lottie.js'; s.onload = () => ok(window.lottie); s.onerror = () => { lottieP = null; no(new Error('lottie')); }; document.head.appendChild(s); }));
  const playing = new WeakMap();
  const vis = new IntersectionObserver(es => es.forEach(async en => {
    const box = en.target, p = playing.get(box);
    if (p) { en.isIntersecting ? p.play() : p.pause(); return; }
    if (!en.isIntersecting || box.dataset.busy || S.powerSaving) return;
    box.dataset.busy = '1';
    try {
      const url = await ZG.fetchBlob(box.dataset.cid, box.dataset.mid);
      if (box.dataset.anim === 'webm') {
        const v = el('video'); v.muted = true; v.loop = true; v.playsInline = true; v.autoplay = true; v.src = url;
        v.onloadeddata = () => box.classList.add('zg-live');
        box.appendChild(v); v.play().catch(() => {});
        playing.set(box, { play: () => v.play().catch(() => {}), pause: () => v.pause() });
      } else {
        const lib = await lottieLib();
        const raw = await (await fetch(url)).blob();
        const json = await new Response(raw.stream().pipeThrough(new DecompressionStream('gzip'))).json();
        const host = el('div', 'zg-lottie'); box.appendChild(host);
        const a = lib.loadAnimation({ container: host, renderer: 'svg', loop: true, autoplay: true, animationData: json });
        box.classList.add('zg-live');
        playing.set(box, { play: () => a.play(), pause: () => a.pause() });
      }
    } catch (_) { delete box.dataset.busy; } /* the still thumbnail stays */
  }), { rootMargin: '80px' });

  /* a message that is a single emoji plays Telegram's animation; tap to replay */
  const emojiData = new Map();
  const getEmoji = e => { if (!emojiData.has(e)) emojiData.set(e, (async () => {
    const r = await api('anim-emoji', { emoji: e }); if (!r || !r.data) return null;
    const bin = Uint8Array.from(atob(r.data), c => c.charCodeAt(0));
    return new Response(new Blob([bin]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
  })().catch(() => { emojiData.delete(e); return null; })); return emojiData.get(e); };
  const emojiSeen = new IntersectionObserver(es => es.forEach(async en => {
    if (!en.isIntersecting || S.powerSaving || !window.DecompressionStream) return;
    const box = en.target; emojiSeen.unobserve(box);
    const json = await getEmoji(box.textContent.trim()); if (!json || !box.isConnected) return;
    const lib = await lottieLib(), host = el('div', 'zg-aemoji'); box.appendChild(host);
    const a = lib.loadAnimation({ container: host, renderer: 'svg', loop: false, autoplay: true, animationData: JSON.parse(json) });
    box.classList.add('zg-live');
    box.addEventListener('click', e => { e.stopPropagation(); a.goToAndPlay(0); ZG.vibrate && ZG.vibrate(8); });
  }), { threshold: .6 });
  const ONE = /^\p{Extended_Pictographic}(\uFE0F|\u200D\p{Extended_Pictographic}|\p{Emoji_Modifier})*$/u;
  const scan = () => document.querySelectorAll('#msgs .big-emoji:not([data-ae])').forEach(b => { b.dataset.ae = '1'; if (ONE.test(b.textContent.trim())) emojiSeen.observe(b); });
  new MutationObserver(scan).observe(document.getElementById('msgs') || document.body, { childList: true, subtree: true });

  /* GIFs start by themselves when they scroll into view, as in Telegram */
  const gifs = new IntersectionObserver(es => es.forEach(en => {
    const g = en.target, v = g.querySelector('video');
    if (v) { en.isIntersecting ? v.play().catch(() => {}) : v.pause(); return; }
    if (en.isIntersecting && g.classList.contains('loaded') && !g.classList.contains('busy') && !S.powerSaving && localStorage.getItem('zg_autodl_photos') !== '0') g.click();
  }), { threshold: 0.5 });
  new MutationObserver(list => list.forEach(x => { const g = x.target; if (g.matches && g.matches('.mm-video[data-kind="gif"].loaded:not([data-zg])')) { g.dataset.zg = '1'; gifs.observe(g); } }))
    .observe(document.getElementById('msgs') || document.body, { subtree: true, attributes: true, attributeFilter: ['class'] });

  /* ── undo delete (5 s, like Telegram) ── */
  let pending = null;
  async function commit() {
    const p = pending; if (!p) return; pending = null; clearTimeout(p.t); p.bar.remove();
    const r = await api('delete', { chatId: p.chatId, msgIds: p.ids });
    if (r && r.error) { toast('⚠️ ' + r.error); p.rows().forEach(x => x.classList.remove('zg-gone')); }
    else { p.rows().forEach(x => x.remove()); if (S.messages[p.chatId]) S.messages[p.chatId] = S.messages[p.chatId].filter(m => !p.ids.includes(m.id)); }
  }
  ZG.undoDelete = function (chatId, ids, hide) {
    commit(); hide();
    const rows = () => (String(S.activeChat) === String(chatId) ? ids.map(i => document.querySelector('#msgs .msg-row[data-id="' + i + '"]')).filter(Boolean) : []);
    const bar = el('div', 'zg-undo'), undo = el('button', '', L('UNDO', 'واگرد'));
    bar.append(el('span', '', L('Message deleted', 'پیام حذف شد')), undo);
    undo.onclick = () => { const p = pending; pending = null; clearTimeout(p.t); bar.remove(); p.rows().forEach(x => x.classList.remove('zg-gone')); };
    document.body.appendChild(bar);
    pending = { chatId, ids, bar, rows, t: setTimeout(commit, 5000) };
  };
  window.addEventListener('pagehide', () => { if (pending) commit(); });

  /* ── plain chat style ("no bubbles") ── */
  const applyPlain = () => document.body.classList.toggle('zg-plain', localStorage.getItem('zg_plain') === '1');
  function plainSwitch() {
    const fs = document.getElementById('zsFS'); if (!fs || document.getElementById('zgPlainRow')) return;
    const row = el('label', 'zg-plain-row'); row.id = 'zgPlainRow';
    const cb = el('input'); cb.type = 'checkbox'; cb.checked = localStorage.getItem('zg_plain') === '1';
    cb.onchange = () => { localStorage.setItem('zg_plain', cb.checked ? '1' : '0'); applyPlain(); };
    row.append(el('span', '', L('Plain chat style', 'حالت ساده‌ی چت (بدون حباب)')), cb);
    const anchor = fs.parentElement; anchor.parentElement.insertBefore(row, anchor);
  }

  /* ── voice to text ── */
  async function transcribe(box, btn) {
    const host = box.parentElement; let out = host.querySelector('.zg-tr');
    if (out) { out.hidden = !out.hidden; return; }
    out = el('div', 'zg-tr', L('Transcribing…', 'در حال تبدیل…')); out.dir = 'auto'; box.after(out); btn.disabled = true;
    for (let i = 0; i < 8; i++) {
      const r = await api('transcribe', { chatId: box.dataset.cid, msgId: box.dataset.mid });
      if (r.error) { out.textContent = /PREMIUM/.test(r.error) ? L('Telegram allows this only with Premium', 'تلگرام این را فقط با پرمیوم اجازه می‌دهد') : r.error; break; }
      if (r.text) out.textContent = r.text;
      if (!r.pending) { if (!r.text) out.textContent = L('No speech found', 'گفتاری پیدا نشد'); break; }
      await new Promise(z => setTimeout(z, 2000));
    }
    btn.disabled = false;
  }

  function decorate() {
    if (pending) pending.rows().forEach(x => x.classList.add('zg-gone'));
    document.querySelectorAll('#msgs .mm-sticker[data-anim]:not([data-anim=""]):not([data-zv])').forEach(b => { b.dataset.zv = '1'; vis.observe(b); });
    document.querySelectorAll('#msgs .mm-voice:not(.audio):not([data-ztr])').forEach(b => {
      b.dataset.ztr = '1';
      const t = el('button', 'zg-tr-btn', '→A'); t.type = 'button'; t.title = L('Transcribe', 'تبدیل به متن');
      t.onclick = e => { e.stopPropagation(); transcribe(b, t); };
      b.appendChild(t);
    });
  }

  /* ── full-screen sheet shared by stories and news ── */
  function sheet(cls) {
    const o = el('div', 'zg-sheet ' + cls), x = el('button', 'zg-x', '✕'); x.type = 'button';
    x.onclick = () => o.close(); o.close = () => { o.remove(); o.onclose && o.onclose(); };
    o.appendChild(x); document.body.appendChild(o); return o;
  }
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { const o = document.querySelector('.zg-sheet'); o && o.close(); } });

  /* ── stories ── */
  function playStories(peer) {
    const o = sheet('zg-story'), bars = el('div', 'zg-sbars'), name = el('div', 'zg-sname', peer.name), stage = el('div', 'zg-stage'), cap = el('div', 'zg-scap');
    cap.dir = 'auto'; peer.stories.forEach(() => bars.appendChild(el('i'))); o.prepend(bars, name); o.append(stage, cap);
    let i = 0, timer = 0, url = '', turn = 0;
    const stop = () => { clearTimeout(timer); url && URL.revokeObjectURL(url); url = ''; };
    o.onclose = () => { turn++; stop(); };
    async function show(n) {
      if (n < 0) n = 0;
      if (n >= peer.stories.length) return o.close();
      i = n; const mine = ++turn; stop(); stage.textContent = '…'; cap.textContent = peer.stories[i].caption;
      [...bars.children].forEach((b, k) => b.className = k < i ? 'done' : k === i ? 'now' : '');
      const r = await api('story-media', { peerId: peer.id, storyId: peer.stories[i].id });
      if (mine !== turn) return;
      if (r.error) { stage.textContent = r.error; timer = setTimeout(() => show(i + 1), 2500); return; }
      if (r.caption) cap.textContent = r.caption;
      url = blobUrl(r.data, r.mime); stage.textContent = '';
      if (/^video/.test(r.mime)) { const v = el('video'); v.autoplay = true; v.playsInline = true; v.src = url; v.onended = () => show(i + 1); stage.appendChild(v); v.play().catch(() => { v.muted = true; v.play(); }); }
      else { const im = el('img'); im.src = url; stage.appendChild(im); timer = setTimeout(() => show(i + 1), 6000); }
    }
    stage.onclick = e => show(i + (e.clientX < innerWidth / 3 ? -1 : 1));
    show(Math.max(0, peer.stories.findIndex(s => s.id > peer.maxReadId)));
  }
  let storiesFor = '';
  async function loadStories() {
    const filters = document.getElementById('filtersBar'); if (!filters || !S.session || storiesFor === S.session) return;
    storiesFor = S.session;
    document.getElementById('zgStories')?.remove();
    const r = await api('stories', {}); if (!r || r.error || !r.peers || !r.peers.length) return;
    const bar = el('div', 'zg-stories'); bar.id = 'zgStories';
    r.peers.forEach(p => {
      const b = el('button'); b.type = 'button';
      const ring = el('span', 'zg-ring' + (p.stories.some(s => s.id > p.maxReadId) ? ' new' : ''), Array.from(p.name)[0] || '?');
      if (typeof avatarBlock === 'function') { ring.innerHTML = avatarBlock(p.id, p.name); hydrateAvatars(ring); }
      b.append(ring, el('small', '', p.name)); b.onclick = () => playStories(p); bar.appendChild(b);
    });
    filters.parentElement.insertBefore(bar, filters);
  }

  /* ── news feed ── */
  async function openNews() {
    const o = sheet('zg-news'), list = el('div', 'zg-nlist', L('Loading…', 'در حال بارگذاری…'));
    o.append(el('h2', '', L('News', 'اخبار')), list);
    const r = await api('news', {});
    if (r.error) { list.textContent = r.error; return; }
    list.textContent = r.posts.length ? '' : L('No channel posts yet', 'هنوز پستی از کانال‌ها نیست');
    r.posts.forEach(p => {
      const c = el('article'), head = el('b', '', p.title), body = el('p', '', p.text || L('📎 Media', '📎 رسانه'));
      body.dir = 'auto';
      const when = new Date(p.date * 1000).toLocaleString(S.lang === 'fa' ? 'fa-IR' : 'en-GB', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
      c.append(head, body, el('small', '', when + (p.views ? ' · 👁 ' + p.views : '')));
      c.onclick = () => { o.close(); openChat(p.chatId); };
      list.appendChild(c);
    });
  }
  function newsButton() {
    const bar = document.getElementById('filtersBar'); if (!bar || bar.querySelector('#zgNewsBtn')) return;
    const b = el('button', 'zg-news-btn', L('News', 'اخبار')); b.id = 'zgNewsBtn'; b.type = 'button';
    b.onclick = e => { e.stopPropagation(); openNews(); };
    bar.appendChild(b);
  }

  let queued = 0;
  new MutationObserver(() => {
    if (queued) return;
    queued = requestAnimationFrame(() => { queued = 0; decorate(); plainSwitch(); if (document.querySelector('#chatList .ci')) { newsButton(); loadStories(); } });
  }).observe(document.body, { childList: true, subtree: true });
  applyPlain();
})();
