/* 6.8 — phone emoji panel behaves like Telegram's: it replaces the keyboard instead of floating over the chat */
(function () {
  'use strict';
  const phone = () => window.innerWidth <= 600;
  document.addEventListener('click', e => {
    const p = document.getElementById('emojiPanel'), bar = document.querySelector('.input-bar');
    if (!p || !bar || !e.target.closest || !e.target.closest('#emojiBtn')) return;
    if (!phone()) { p.classList.remove('zg-dock'); return; }
    if (bar.nextElementSibling !== p) bar.after(p);
    p.classList.add('zg-dock');
    const i = document.getElementById('msgInput'); i && i.blur();
    const k = document.getElementById('zgReplyKb'), t = document.getElementById('zgKbToggle');
    if (k && t && k.offsetParent) t.click();
  }, true);
  document.addEventListener('focusin', e => { if (e.target.id === 'msgInput' && phone()) { const p = document.getElementById('emojiPanel'); p && p.classList.add('hidden'); } });
})();

/* Saved Messages looks like Telegram's: own title and bookmark avatar, no "last seen"/typing line */
(function () {
  'use strict';
  const BM = '<span class="zg-saved-av"><svg viewBox="0 0 24 24" width="55%" height="55%" fill="#fff"><path d="M17 3H7a2 2 0 0 0-2 2v16l7-3 7 3V5a2 2 0 0 0-2-2z"/></svg></span>';
  const me = () => (typeof S !== 'undefined' && S.user ? String(S.user.id) : '');
  function paint() {
    const id = me(); if (!id) return;
    const d = (S.dialogs || []).find(c => String(c.id) === id);
    const name = S.lang === 'fa' ? 'پیام‌های ذخیره‌شده' : 'Saved Messages';
    if (d && d.name !== name) { d.name = name; const n = document.querySelector('.ci[data-id="' + id + '"] .ci-name'); if (n) n.textContent = name; }
    const av = document.querySelector('.ci[data-id="' + id + '"] [class*=av]');
    if (av && !av.querySelector('.zg-saved-av')) av.insertAdjacentHTML('beforeend', BM);
    const self = String(S.activeChat) === id, v = document.getElementById('chatView');
    if (!v) return;
    v.classList.toggle('zg-self', self);
    const h = document.getElementById('chatHdrAv'), t = document.getElementById('chatHdrName');
    if (self) { if (t && t.textContent !== name) t.textContent = name; if (h && !h.querySelector('.zg-saved-av')) h.insertAdjacentHTML('beforeend', BM); }
    else { const x = h && h.querySelector('.zg-saved-av'); x && x.remove(); }
  }
  // Telegram does not flag your own saved notes as outgoing; every official client shows them as sent
  const _api = window.api;
  if (typeof _api === 'function') window.api = async function (route, body) {
    const r = await _api.apply(this, arguments);
    try { if (r && Array.isArray(r.messages) && body && String(body.chatId) === me()) r.messages.forEach(m => { if (!m.fwdFrom) { m.out = true; m.read = true; } }); } catch (_) {}
    return r;
  };
  let queued = 0;
  const mo = new MutationObserver(() => { if (!queued) queued = requestAnimationFrame(() => { queued = 0; paint(); }); });
  mo.observe(document.body, { childList: true, subtree: true });
})();

/* Emoji panel tabs: Emoji / Stickers / GIFs, like Telegram's */
(function () {
  'use strict';
  const L = (en, fa) => (typeof S !== 'undefined' && S.lang === 'fa' ? fa : en);
  const thumbs = new Map();
  let data = null, dataFor = '';
  const thumb = id => { if (!thumbs.has(id)) thumbs.set(id, api('sticker-thumb', { id }).then(r => (r && r.data) || '').catch(() => '')); return thumbs.get(id); };
  const io = new IntersectionObserver(es => es.forEach(async en => {
    if (!en.isIntersecting) return;
    const el = en.target; io.unobserve(el);
    const src = await thumb(el.dataset.id);
    if (src) { const i = new Image(); i.alt = el.dataset.emoji; i.src = src; el.textContent = ''; el.appendChild(i); }
  }), { rootMargin: '150px' });
  function cells(list, host) {
    list.forEach(d => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'zg-stk-i'; b.dataset.id = d.id; b.dataset.emoji = d.emoji; b.textContent = d.emoji || '·';
      b.onclick = async () => {
        const chat = S.activeChat; if (!chat) return;
        document.getElementById('emojiPanel').classList.add('hidden');
        const replyToId = S.replyTo && S.replyTo.id || undefined; if (replyToId) cancelReply();
        const r = await api('sticker-send', { id: d.id, chatId: chat, replyToId });
        if (r.error) toast('⚠️ ' + r.error); else if (window.ZG && ZG.pollNow) ZG.pollNow();
      };
      host.appendChild(b); io.observe(b);
    });
  }
  function section(box, title, list) {
    if (!list || !list.length) return;
    const h = document.createElement('div'); h.className = 'zg-stk-h'; h.textContent = title;
    const g = document.createElement('div'); g.className = 'zg-stk-g'; box.append(h, g); cells(list, g);
  }
  async function fill(box, kind) {
    box.innerHTML = '<div class="msg-loading"><div class="spin2"></div></div>';
    if (!data || dataFor !== S.session) { const r = await api('stickers', {}); if (r.error) { box.textContent = r.error; return; } data = r; dataFor = S.session; thumbs.clear(); }
    if (box.dataset.kind !== kind) return;
    box.innerHTML = '';
    box.classList.toggle('gifs', kind === 'gif');
    if (kind === 'gif') section(box, L('Saved GIFs', 'گیف‌های ذخیره‌شده'), data.gifs);
    else {
      section(box, L('Favorites', 'محبوب‌ها'), data.faved);
      section(box, L('Recently used', 'اخیر'), data.recent);
      data.sets.forEach(set => {
        const h = document.createElement('div'); h.className = 'zg-stk-h'; h.textContent = set.title;
        const g = document.createElement('div'); g.className = 'zg-stk-g lazy'; box.append(h, g);
        const so = new IntersectionObserver(async es => { if (!es[0].isIntersecting) return; so.disconnect(); const r = await api('sticker-set', set); g.classList.remove('lazy'); cells(r.stickers || [], g); }, { rootMargin: '150px' });
        so.observe(g);
      });
    }
    if (!box.children.length) box.innerHTML = '<div class="zg-stk-empty">' + L('Nothing here yet', 'هنوز چیزی اینجا نیست') + '</div>';
  }
  function tabs() {
    const p = document.getElementById('emojiPanel');
    if (!p || p.querySelector('.zg-tabs')) return;
    const box = document.createElement('div'); box.className = 'zg-stk';
    const bar = document.createElement('div'); bar.className = 'zg-tabs';
    [['emoji', L('Emoji', 'ایموجی')], ['stk', L('Stickers', 'استیکر')], ['gif', 'GIF']].forEach(([k, name], i) => {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = name; if (!i) b.className = 'on';
      b.onclick = e => {
        e.stopPropagation();
        bar.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
        p.classList.toggle('zg-alt', k !== 'emoji'); box.dataset.kind = k;
        if (k !== 'emoji') fill(box, k);
      };
      bar.appendChild(b);
    });
    p.classList.remove('zg-alt'); p.append(box, bar);
  }
  document.addEventListener('click', e => { if (e.target.closest && e.target.closest('#emojiBtn')) setTimeout(tabs, 0); }, true);
})();
