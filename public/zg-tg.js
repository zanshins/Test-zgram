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
