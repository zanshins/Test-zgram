/* Zgram FX 6.1 — ripple, haptics, 3D bubble entrance, avatar tilt, streamer mode */
(function () {
  'use strict';
  const ZG = window.ZG || (window.ZG = {});
  const prefs = () => (ZG.pro && ZG.pro.prefs) || {};
  const vib = ms => { if (prefs().haptic === false) return; try { navigator.vibrate && navigator.vibrate(ms); } catch (_) {} };
  ZG.fxApply = function () {
    const p = prefs();
    document.body.classList.toggle('zg-fx', p.fx !== false);
    document.body.classList.toggle('zg-streamer', !!p.streamer);
  };
  document.addEventListener('DOMContentLoaded', ZG.fxApply);
  setTimeout(ZG.fxApply, 400);

  /* ripple + tick haptic on tap */
  document.addEventListener('pointerdown', e => {
    const t = e.target.closest && e.target.closest('.ci,.set-row,.zgd-item,.zgp-row,button,.pill,.menu-item,.ctx-item');
    if (!t) return;
    if (t.matches('button,.pill,.menu-item,.ctx-item,.ci,.set-row,.zgd-item,.zgp-row')) vib(t.matches('.send-btn') ? 12 : 5);
    if (prefs().fx === false || !document.body.classList.contains('zg-fx')) return;
    if (!t.matches('.ci,.set-row,.zgd-item,.zgp-row')) return;
    const r = t.getBoundingClientRect(), d = Math.max(r.width, r.height) * 2;
    const s = document.createElement('span'); s.className = 'zg-ripple';
    s.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
    t.appendChild(s); setTimeout(() => s.remove(), 600);
  }, { passive: true });

  /* long-press haptic */
  let lp = 0;
  document.addEventListener('touchstart', e => { clearTimeout(lp); if (e.target.closest && e.target.closest('.msg-row,.ci')) lp = setTimeout(() => vib(18), 420); }, { passive: true });
  ['touchend', 'touchmove', 'touchcancel'].forEach(n => document.addEventListener(n, () => clearTimeout(lp), { passive: true }));

  /* send button pop + haptic */
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('#sendBtn'); if (!b) return;
    b.classList.remove('zg-pop'); void b.offsetWidth; b.classList.add('zg-pop'); vib([10, 30, 8]);
  }, true);

  /* 3D entrance for NEW bubbles only (not the initial history render) */
  function watch() {
    const host = document.getElementById('msgList') || document.querySelector('.msgs');
    if (!host || host._zgfx) return; host._zgfx = 1;
    let ready = false; setTimeout(() => ready = true, 900);
    new MutationObserver(ms => {
      if (!ready) return;
      ms.forEach(r => r.addedNodes.forEach(n => {
        if (n.nodeType === 1 && n.classList.contains('msg-row')) { n.classList.add('zg-in'); setTimeout(() => n.classList.remove('zg-in'), 600); if (!n.classList.contains('out')) vib(6); }
      }));
    }).observe(host, { childList: true });
  }
  const _open = window.openChat;
  if (typeof _open === 'function') window.openChat = async function () { const r = await _open.apply(this, arguments); const h = document.querySelector('.msgs'); if (h) { h._zgfx = 0; } setTimeout(watch, 50); return r; };
  setInterval(watch, 2000);

  /* drawer avatar follows the finger / pointer in 3D */
  document.addEventListener('pointermove', e => {
    const h = e.target.closest && e.target.closest('.zgd-head'); if (!h || prefs().fx === false) return;
    const r = h.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    h.style.setProperty('--zg-ry', (x * 28).toFixed(1) + 'deg'); h.style.setProperty('--zg-rx', (-y * 28).toFixed(1) + 'deg');
  }, { passive: true });
  document.addEventListener('pointerup', () => document.querySelectorAll('.zgd-head').forEach(h => { h.style.setProperty('--zg-ry', '0deg'); h.style.setProperty('--zg-rx', '0deg'); }), { passive: true });

  /* error shake for failed login/code inputs */
  ZG.shake = el => { if (!el) return; el.classList.remove('zg-shake'); void el.offsetWidth; el.classList.add('zg-shake'); vib([20, 40, 20]); };
  const _toast = window.toast;
  if (typeof _toast === 'function') window.toast = function (m) { try { if (/error|failed|خطا|نشد/i.test(String(m))) vib([15, 30, 15]); } catch (_) {} return _toast.apply(this, arguments); };
})();

/* ───────── Desktop niceties (wide screens): resizable chat list + Telegram-Desktop shortcuts ───────── */
(function () {
  'use strict';
  const ZG = window.ZG || (window.ZG = {});
  const KEY = 'zg_sbw';
  function applyW(w) { document.documentElement.style.setProperty('--sb-w', w + 'px'); }
  function initResize() {
    const sb = document.querySelector('.sb'); if (!sb || sb._zgr) return; sb._zgr = 1;
    let saved = +localStorage.getItem(KEY) || 0; if (saved && innerWidth > 900) applyW(saved);
    const h = document.createElement('div'); h.className = 'zg-resizer'; sb.appendChild(h);
    let down = false;
    h.addEventListener('pointerdown', e => { if (innerWidth <= 900) return; down = true; h.setPointerCapture(e.pointerId); document.body.classList.add('zg-resizing'); e.preventDefault(); });
    h.addEventListener('pointermove', e => { if (!down) return; const w = Math.max(280, Math.min(560, e.clientX - sb.getBoundingClientRect().left)); applyW(w); saved = w; });
    const end = () => { if (!down) return; down = false; document.body.classList.remove('zg-resizing'); try { localStorage.setItem(KEY, String(Math.round(saved))); } catch (_) {} };
    h.addEventListener('pointerup', end); h.addEventListener('pointercancel', end);
    h.addEventListener('dblclick', () => { document.documentElement.style.removeProperty('--sb-w'); try { localStorage.removeItem(KEY); } catch (_) {} });
  }
  setInterval(initResize, 1500);

  function stepChat(dir) {
    const rows = [...document.querySelectorAll('#chatList .ci')].filter(r => r.dataset.act !== 'arch-open' && r.offsetParent);
    if (!rows.length) return;
    const cur = rows.findIndex(r => r.classList.contains('active') || r.classList.contains('on') || r.classList.contains('sel'));
    const next = rows[Math.max(0, Math.min(rows.length - 1, (cur < 0 ? (dir > 0 ? 0 : rows.length - 1) : cur + dir)))];
    next && next.click();
  }
  document.addEventListener('keydown', e => {
    const mod = e.ctrlKey || e.metaKey, t = e.target, typing = t && /^(INPUT|TEXTAREA)$/.test(t.tagName) || (t && t.isContentEditable);
    if (mod && (e.key === 'k' || e.key === 'K' || e.key === 'f' || e.key === 'F') && !e.shiftKey) { const s = document.getElementById('searchInput'); if (s) { e.preventDefault(); s.focus(); s.select(); } return; }
    if ((e.altKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) || (mod && (e.key === 'PageUp' || e.key === 'PageDown'))) { e.preventDefault(); stepChat(e.key === 'ArrowDown' || e.key === 'PageDown' ? 1 : -1); return; }
    if (mod && e.key === ',') { e.preventDefault(); const b = document.querySelector('[data-nav="settings"]'); b && b.click(); return; }
    if (e.key === 'Escape' && !typing && !document.querySelector('.modal-ov.show,.zg-sheet,#zgDrawer.open') && ZG.closeChat && typeof S !== 'undefined' && S.activeChat && innerWidth > 720) ZG.closeChat();
  });
})();

/* Only one sticky date pill: hide earlier stuck separators once the next one arrives */
(function () {
  let raf = 0;
  function fix(host) {
    const seps = [...host.querySelectorAll('.date-sep')]; if (seps.length < 2) return;
    const top = host.getBoundingClientRect().top;
    seps.forEach((s, i) => {
      const n = seps[i + 1]; if (!n) { s.classList.remove('zg-dh'); return; }
      const stuck = s.getBoundingClientRect().top <= top + 14;
      const nextNear = n.getBoundingClientRect().top <= top + 64;
      s.classList.toggle('zg-dh', stuck && nextNear);
    });
  }
  document.addEventListener('scroll', e => {
    const h = e.target; if (!h || !h.classList || !h.classList.contains('msgs')) return;
    cancelAnimationFrame(raf); raf = requestAnimationFrame(() => fix(h));
  }, true);
})();
