/* Zgram v4 — touch gestures: row swipe actions, edge-swipe back, swipe-to-reply, long-press, panel & lightbox swipe, history back */
(function () {
  'use strict';
  const mobile = () => matchMedia('(max-width:720px)').matches;
  const rtl = () => ZG.isRTL();
  const dirS = () => (rtl() ? -1 : 1);
  const raf = f => requestAnimationFrame(f);

  /* overlay click right after a long-press must not instantly close the menu */
  let ctxAt = 0;
  const _hide = window.hideCtx;
  window.hideCtx = function (ev) { if (ev && ev.type === 'click' && Date.now() - ctxAt < 420) return; return _hide(); };

  function tween(el, from, to, ms, cb) { /* tiny helper not needed; css transitions handle snapping */ }

  /* generic horizontal drag helper bound on a root with a selector */
  function bindTouch(root, opts) {
    let st = null;
    root.addEventListener('touchstart', e => {
      if (e.touches.length !== 1) { st = null; return; }
      const tg = opts.pick(e); if (!tg) { st = null; return; }
      const t = e.touches[0];
      st = { x: t.clientX, y: t.clientY, tg, lock: null, t0: Date.now(), dx: 0, lx: t.clientX, lt: Date.now(), v: 0 };
      opts.start && opts.start(st, e);
    }, { passive: true });
    root.addEventListener('touchmove', e => {
      if (!st) return; const t = e.touches[0], dx = t.clientX - st.x, dy = t.clientY - st.y;
      if (!st.lock) {
        if (Math.abs(dx) > 9 || Math.abs(dy) > 9) { st.lock = Math.abs(dx) > Math.abs(dy) * 1.2 && opts.accept(st, dx) ? 'x' : 'y'; if (st.lock === 'x') opts.begin && opts.begin(st); }
        else return;
      }
      if (st.lock !== 'x') return;
      const now = Date.now(); st.v = (t.clientX - st.lx) / Math.max(1, now - st.lt); st.lx = t.clientX; st.lt = now; st.dx = dx;
      if (e.cancelable) e.preventDefault();
      opts.move(st, dx);
    }, { passive: false });
    const end = e => { if (!st) return; const s = st; st = null; if (s.lock === 'x') opts.end(s, s.dx); else opts.cancel && opts.cancel(s); };
    root.addEventListener('touchend', end); root.addEventListener('touchcancel', end);
  }

  /* ───── 1. chat-list swipe actions ───── */
  function initListSwipe() {
    const list = $('chatList'); if (!list) return;
    const W = { r: 216, l: 76 };
    bindTouch(list, {
      pick: e => { const ci = e.target.closest('.ci-wrap:not(.arch-row) > .ci'); return ci ? { ci, wrap: ci.parentElement } : null; },
      start: (st) => { qA('.ci-wrap.open').forEach(w => { if (w !== st.tg.wrap) { w.classList.remove('open'); w.querySelector('.ci').style.transform = ''; } }); st.base = st.tg.wrap.classList.contains('open') ? (st.tg.wrap._side === 'r' ? -W.r : W.l) * dirS() : 0; },
      accept: () => true,
      begin: st => { st.tg.ci.style.transition = 'none'; st.tg.wrap.classList.add('swiping'); },
      move: (st, dx) => {
        let x = st.base + dx; const ld = x * dirS();
        let l = ld; const max = ld < 0 ? W.r * 1.5 : W.l * 1.6;
        if (Math.abs(l) > max) l = Math.sign(l) * (max + (Math.abs(l) - max) * .15);
        st.tg.wrap._side = l < 0 ? 'r' : 'l'; st.tg.wrap.dataset.side = st.tg.wrap._side;
        st.tg.ci.style.transform = `translate3d(${l * dirS()}px,0,0)`; st.cur = l;
      },
      end: (st) => {
        const { ci, wrap } = st.tg; ci.style.transition = ''; wrap.classList.remove('swiping');
        list._swiped = 1; setTimeout(() => { list._swiped = 0; }, 350);
        const l = st.cur || 0, chat = ZG.findChat(wrap.dataset.id);
        if (l > W.l * .7 && chat) { ci.style.transform = ''; wrap.classList.remove('open'); ZG.vibrate(12); ZG.chatActions.pin(chat); return; }
        if (l < -W.r * .45 || (st.v * dirS() < -.5 && l < -30)) { wrap.classList.add('open'); ci.style.transform = `translate3d(${-W.r * dirS()}px,0,0)`; wrap._side = 'r'; ZG.vibrate(6); }
        else { wrap.classList.remove('open'); ci.style.transform = ''; }
      },
      cancel: () => {},
    });
    /* long-press on a row (iOS has no contextmenu event) */
    let tm = null, sx = 0, sy = 0;
    list.addEventListener('touchstart', e => { const ci = e.target.closest('.ci[data-id]'); if (!ci || e.touches.length !== 1) return; sx = e.touches[0].clientX; sy = e.touches[0].clientY; clearTimeout(tm); tm = setTimeout(() => { ctxAt = Date.now(); list._swiped = 1; setTimeout(() => { list._swiped = 0; }, 500); ZG.vibrate(14); chatCtxMenu({ clientX: sx, clientY: sy, preventDefault() {} }, ci.dataset.id); }, 480); }, { passive: true });
    ['touchmove', 'touchend', 'touchcancel'].forEach(ev => list.addEventListener(ev, e => { if (ev === 'touchmove') { const t = e.touches[0]; if (Math.abs(t.clientX - sx) < 9 && Math.abs(t.clientY - sy) < 9) return; } clearTimeout(tm); }, { passive: true }));
  }

  /* ───── 2. edge swipe back (chat → list), follows the finger ───── */
  function initEdgeBack() {
    const ca = $('ca'), sb = $('sb'); if (!ca) return;
    const edge = 34;
    bindTouch(document.body, {
      pick: e => {
        if (!mobile() || !S.activeChat || document.body.classList.contains('lb-open') || ZG.ms.selMode) return null;
        if ($('rp').classList.contains('open') || q('.modal.show') || !$('ctxMenu').classList.contains('hidden')) return null;
        const t = e.touches[0], x = rtl() ? innerWidth - t.clientX : t.clientX;
        if (x > edge && !e.target.closest('.chat-hdr')) return null;
        if (!e.target.closest('#ca')) return null;
        if (e.target.closest('.mm-voice,.mm-photo') && x > edge) return null;
        return { ca, sb };
      },
      accept: (st, dx) => dx * dirS() > 0,
      begin: st => { ca.style.transition = sb.style.transition = 'none'; document.body.classList.add('dragging-nav'); $('msgInput').blur(); },
      move: (st, dx) => {
        const W = innerWidth, d = Math.max(0, dx * dirS()), p = Math.min(1, d / W); st.p = p;
        ca.style.transform = `translate3d(${d * dirS()}px,0,0)`;
        sb.style.transform = `translate3d(${(-0.28 + 0.28 * p) * W * dirS()}px,0,0)`;
        ca.style.setProperty('--shade', (1 - p) * .25);
      },
      end: st => {
        document.body.classList.remove('dragging-nav');
        ca.style.transition = sb.style.transition = ''; void ca.offsetWidth;
        const close = st.p > .33 || st.v * dirS() > .55;
        if (close) { ZG.vibrate(8); ca.style.transform = sb.style.transform = ''; ZG.closeChat(); renderDialogs(); }
        else { ca.style.transform = sb.style.transform = ''; }
        ca.style.removeProperty('--shade');
        setTimeout(() => { ca.style.transition = sb.style.transition = ''; }, 320);
      },
    });
  }

  /* ───── 3. swipe-to-reply + 4. long-press on messages ───── */
  function canReply() {
    const c = S.activeChatObj, info = (ZG.st && ZG.st.info[S.activeChat]) || {};
    return !(c && c.type === 'channel' && info.canWrite !== true) && !(c && c.preview && !info.isMember && !c.isMember);
  }
  function initMsgGestures() {
    const a = $('msgs'); if (!a) return;
    const TH = 64;
    bindTouch(a, {
      pick: e => { if (ZG.ms.selMode) return null; const r = e.target.closest('.msg-row:not(.service)'); if (!r || !r._msg || r._msg.pending) return null; if (e.target.closest('.wf,.mm-video.playing,video,.pl-a,.spoil')) return null; const t = e.touches[0], x = rtl() ? innerWidth - t.clientX : t.clientX; if (mobile() && x < 34) return null; if (!canReply()) return null; return { row: r, b: r.querySelector('.bubble') }; },
      accept: (st, dx) => dx < 0,
      begin: st => { st.tg.b.style.transition = 'none'; if (!st.tg.row.querySelector('.rep-ico')) st.tg.row.insertAdjacentHTML('beforeend', `<span class="rep-ico">${IC.reply}</span>`); },
      move: (st, dx) => {
        const l = Math.max(-110, Math.min(0, dx)) * (1 - Math.min(.5, Math.abs(dx) / 400)), ic = st.tg.row.querySelector('.rep-ico');
        st.tg.b.style.transform = `translate3d(${l}px,0,0)`;
        if (ic) { const p = Math.min(1, Math.abs(l) / TH); ic.style.opacity = p; ic.style.transform = `scale(${.5 + p * .5})`; ic.classList.toggle('hit', p >= 1); }
        if (Math.abs(l) >= TH && !st.hit) { st.hit = true; ZG.vibrate(10); } else if (Math.abs(l) < TH) st.hit = false; st.cur = l;
      },
      end: st => {
        const b = st.tg.b, row = st.tg.row; b.style.transition = ''; b.style.transform = '';
        row.querySelector('.rep-ico')?.remove();
        a._longFired = true; setTimeout(() => { a._longFired = false; }, 250);
        if (Math.abs(st.cur || 0) >= TH) setReply(row._msg);
      },
    });
    let tm = null, sx = 0, sy = 0, row = null;
    a.addEventListener('touchstart', e => {
      row = e.target.closest('.msg-row:not(.service)'); if (!row || !row._msg || e.touches.length !== 1 || ZG.ms.selMode) return;
      sx = e.touches[0].clientX; sy = e.touches[0].clientY; clearTimeout(tm);
      tm = setTimeout(() => { ctxAt = Date.now(); ZG.setLongFired(); ZG.vibrate(14); window.getSelection && getSelection().removeAllRanges(); msgCtxMenu({ clientX: sx, clientY: sy, preventDefault() {} }, row._msg); }, 460);
    }, { passive: true });
    ['touchmove', 'touchend', 'touchcancel'].forEach(ev => a.addEventListener(ev, e => { if (ev === 'touchmove') { const t = e.touches[0]; if (Math.abs(t.clientX - sx) < 9 && Math.abs(t.clientY - sy) < 9) return; } clearTimeout(tm); }, { passive: true }));
    a.addEventListener('contextmenu', () => { ctxAt = Date.now(); }, true);
  }

  /* ───── 5. right panel: swipe to close ───── */
  function initPanelSwipe() {
    const rp = $('rp'); if (!rp) return;
    bindTouch(rp, {
      pick: e => { if (!mobile() || !rp.classList.contains('open')) return null; const t = e.touches[0], x = rtl() ? innerWidth - t.clientX : t.clientX; return x < 34 ? { rp } : null; },
      accept: (st, dx) => dx * dirS() > 0,
      begin: st => { rp.style.transition = 'none'; },
      move: (st, dx) => { const d = Math.max(0, dx * dirS()); st.p = d / innerWidth; rp.style.transform = `translate3d(${d * dirS()}px,0,0)`; },
      end: st => { rp.style.transition = ''; void rp.offsetWidth; rp.style.transform = ''; if (st.p > .3 || st.v * dirS() > .55) $('rpClose').click(); },
    });
  }

  /* ───── 6. lightbox swipe down/up to dismiss, left/right to navigate ───── */
  function initLightbox() {
    document.addEventListener('touchstart', e => {
      const img = e.target.closest && e.target.closest('.lb-img'); if (!img) return; const lb = $('zgLb'); const t = e.touches[0];
      let sx = t.clientX, sy = t.clientY, mode = null, dy = 0, dx = 0;
      const mv = ev => { const p = ev.touches[0]; dx = p.clientX - sx; dy = p.clientY - sy; if (!mode && (Math.abs(dx) > 10 || Math.abs(dy) > 10)) mode = Math.abs(dy) > Math.abs(dx) ? 'y' : 'x'; if (mode === 'y') { ev.preventDefault(); img.style.transition = 'none'; img.style.transform = `translate3d(0,${dy}px,0) scale(${1 - Math.min(.25, Math.abs(dy) / 900)})`; lb.style.setProperty('--bgo', 1 - Math.min(1, Math.abs(dy) / 320)); } };
      const en = () => { document.removeEventListener('touchmove', mv); document.removeEventListener('touchend', en); img.style.transition = ''; if (mode === 'y' && Math.abs(dy) > 100) { lb._close(); } else if (mode === 'x' && Math.abs(dx) > 60) lb._go(dx * dirS() < 0 ? 1 : -1); img.style.transform = ''; lb.style.removeProperty('--bgo'); };
      document.addEventListener('touchmove', mv, { passive: false }); document.addEventListener('touchend', en);
    }, { passive: true });
  }

  /* ───── 7. history: hardware/browser back closes chat → panel → viewer ───── */
  function initHistory() {
    let pushed = false, ignore = 0;
    ZG.onChatOpen(() => { if (mobile() && !pushed) { pushed = true; if (!ignore) history.pushState({ zg: 1 }, ''); } });
    const orig = ZG.closeChat;
    ZG.closeChat = function () { orig(); if (pushed) { pushed = false; ignore++; history.back(); } };
    window.addEventListener('popstate', () => {
      if (ignore) { ignore--; if (pushed && !ignore) history.pushState({ zg: 1 }, ''); return; } // a chat opened meanwhile keeps its entry
      if (ZG.closeLightbox && ZG.closeLightbox()) { history.pushState({ zg: 1 }, ''); return; }
      if (q('.modal.show')) { closeModal(); history.pushState({ zg: 1 }, ''); return; }
      if ($('rp').classList.contains('open')) { $('rpClose').click(); history.pushState({ zg: 1 }, ''); return; }
      if (S.activeChat) { pushed = false; orig(); renderDialogs(); }
    });
  }

  /* the keyboard must stay open while sending, cancelling a reply or picking an emoji */
  function keepKeyboard() {
    document.addEventListener('mousedown', e => { if (document.activeElement === $('msgInput') && e.target.closest('#sendBtn,#replyPreview button,#emojiPanel')) e.preventDefault(); }, true);
    const a = $('msgs'); let atEnd = true;
    a.addEventListener('scroll', () => { atEnd = a.scrollHeight - a.scrollTop - a.clientHeight < 90; }, { passive: true });
    if (window.ResizeObserver) new ResizeObserver(() => { if (atEnd) a.scrollTop = a.scrollHeight; }).observe(a); // stay on the last message
  }

  const _bind = window.bindEvents;
  window.bindEvents = function () {
    _bind.apply(this, arguments);
    initListSwipe(); initEdgeBack(); initMsgGestures(); initPanelSwipe(); keepKeyboard();
    new MutationObserver(() => { if ($('ctxOverlay').classList.contains('show')) ctxAt = Date.now(); }).observe($('ctxOverlay'), { attributes: true, attributeFilter: ['class'] });
    document.addEventListener('click', e => { if (!e.target.closest('.ci-wrap')) ZG.closeSwipe && ZG.closeSwipe(); }, true);
  };
  initLightbox(); initHistory();
})();
