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
