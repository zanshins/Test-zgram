/* ═══════════════════════════════════════════════════════════════
   ZGRAM v6 · "Pro" layer
   • Telegram-style side drawer with multi-account switcher (+ unread badges)
   • Numeric ID chips (header, info panel, profiles, drawer) — tap to copy
   • REAL Ghost Mode (no read receipts / no typing / stay offline)
   • Keeps deleted messages + edit history (captured server-side)
   • Live typing indicator, presence, message details, drafts
   • In-app notifications (banner + sound + vibration + browser notification)
   • Regex message filters
   Loaded last; wraps existing globals, never edits their internals.
═══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (!window.ZG || window.__zgPro) return;
  window.__zgPro = true;

  const E = s => ZG.esc(s);
  const fa = () => (typeof S !== 'undefined' && S.lang === 'fa');
  const L = (en, f) => (fa() ? f : en);
  const $$ = id => document.getElementById(id);
  const VERSION = '7.0';

  /* ───────────────────────── icons ───────────────────────── */
  const ico = p => `<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">${p}</svg>`;
  const I = {
    chev: ico('<path d="M7 10l5 5 5-5z"/>'),
    plus: ico('<path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6z"/>'),
    moon: ico('<path d="M12.3 3a9 9 0 1 0 8.7 11.6A7 7 0 0 1 12.3 3z"/>'),
    sun: ico('<path d="M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM11 1h2v3h-2zM11 20h2v3h-2zM1 11h3v2H1zM20 11h3v2h-3zM4.2 5.6l1.4-1.4 2.1 2.1-1.4 1.4zM16.3 17.7l1.4-1.4 2.1 2.1-1.4 1.4zM4.2 18.4l2.1-2.1 1.4 1.4-2.1 2.1zM16.3 6.3l2.1-2.1 1.4 1.4-2.1 2.1z"/>'),
    ghost: ico('<path d="M12 2C8.14 2 5 5.14 5 9v11l2.5-2 2 2 2.5-2 2.5 2 2-2 2.5 2V9c0-3.86-3.14-7-7-7zm-3 8.5a1.5 1.5 0 110-3 1.5 1.5 0 010 3zm6 0a1.5 1.5 0 110-3 1.5 1.5 0 010 3z"/>'),
    user: ico('<path d="M12 12a4 4 0 100-8 4 4 0 000 8zm0 2c-3.3 0-8 1.7-8 5v1h16v-1c0-3.3-4.7-5-8-5z"/>'),
    group: ico('<path d="M16 11a3 3 0 100-6 3 3 0 000 6zM8 11a3 3 0 100-6 3 3 0 000 6zm0 2c-2.3 0-7 1.2-7 3.5V19h14v-2.5C15 14.2 10.3 13 8 13zm8 0c-.3 0-.6 0-1 .1 1.2.9 2 2 2 3.4V19h6v-2.5c0-2.3-4.7-3.5-7-3.5z"/>'),
    chan: ico('<path d="M3 10v4a1 1 0 001 1h2l5 4V5L6 9H4a1 1 0 00-1 1zm13.5 2A4.5 4.5 0 0014 8v8a4.5 4.5 0 002.5-4zM14 3.2v2.1a7 7 0 010 13.4v2.1a9 9 0 000-17.6z"/>'),
    contacts: ico('<path d="M20 2H4v2h16V2zM4 22h16v-2H4v2zM20 6H4a2 2 0 00-2 2v8a2 2 0 002 2h16a2 2 0 002-2V8a2 2 0 00-2-2zm-8 2.5a2.2 2.2 0 110 4.4 2.2 2.2 0 010-4.4zM17 16H7v-.8c0-1.7 3.3-2.5 5-2.5s5 .8 5 2.5V16z"/>'),
    save: ico('<path d="M17 3H7a2 2 0 00-2 2v16l7-3 7 3V5a2 2 0 00-2-2z"/>'),
    gear: ico('<path d="M19.4 13a7.5 7.5 0 000-2l2.1-1.6a.5.5 0 00.1-.6l-2-3.5a.5.5 0 00-.6-.2l-2.5 1a7.3 7.3 0 00-1.7-1l-.4-2.7a.5.5 0 00-.5-.4h-4a.5.5 0 00-.5.4l-.4 2.7c-.6.3-1.2.6-1.7 1l-2.5-1a.5.5 0 00-.6.2l-2 3.5a.5.5 0 00.1.6L4.6 11a7.5 7.5 0 000 2l-2.1 1.6a.5.5 0 00-.1.6l2 3.5c.1.2.4.3.6.2l2.5-1c.5.4 1.1.7 1.7 1l.4 2.7c0 .2.3.4.5.4h4c.3 0 .5-.2.5-.4l.4-2.7c.6-.3 1.2-.6 1.7-1l2.5 1c.2.1.5 0 .6-.2l2-3.5a.5.5 0 00-.1-.6L19.4 13zM12 15.5a3.5 3.5 0 110-7 3.5 3.5 0 010 7z"/>'),
    logout: ico('<path d="M10 17l1.4-1.4L8.8 13H20v-2H8.8l2.6-2.6L10 7l-5 5 5 5zM4 5h8V3H4a2 2 0 00-2 2v14a2 2 0 002 2h8v-2H4V5z"/>'),
    trash: ico('<path d="M6 19a2 2 0 002 2h8a2 2 0 002-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/>'),
    copy: ico('<path d="M16 1H4a2 2 0 00-2 2v14h2V3h12V1zm3 4H8a2 2 0 00-2 2v14a2 2 0 002 2h11a2 2 0 002-2V7a2 2 0 00-2-2zm0 16H8V7h11v14z"/>'),
    info: ico('<path d="M12 2a10 10 0 100 20 10 10 0 000-20zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/>'),
    eye: ico('<path d="M12 5C7 5 2.7 8.1 1 12.5 2.7 16.9 7 20 12 20s9.3-3.1 11-7.5C21.3 8.1 17 5 12 5zm0 12.5a5 5 0 110-10 5 5 0 010 10zm0-8a3 3 0 100 6 3 3 0 000-6z"/>'),
    hist: ico('<path d="M13 3a9 9 0 00-9 9H1l3.9 3.9.1.1L9 12H6a7 7 0 112.1 5l-1.4 1.4A9 9 0 1013 3zm-1 5v5l4.3 2.5.7-1.2-3.5-2V8H12z"/>'),
    hash: ico('<path d="M10 3L8 9H4v2h3.3l-.7 2H4v2h2l-1 4h2l1-4h4l-1 4h2l1-4h4v-2h-3.3l.7-2H20V9h-2.6l.9-4h-2l-.9 4h-4l1-4h-2zm.3 8h4l-.7 2h-4l.7-2z"/>'),
    bell: ico('<path d="M12 22a2 2 0 002-2h-4a2 2 0 002 2zm6-6v-5c0-3.1-1.6-5.6-4.5-6.3V4a1.5 1.5 0 00-3 0v.7C7.6 5.4 6 7.9 6 11v5l-2 2v1h16v-1l-2-2z"/>'),
  };

  /* ───────────────────────── preferences ───────────────────────── */
  const DEF = { ghost: false, gRead: true, gTyping: true, gOffline: true, keep: true, showId: true, streamer: false, fx: true, haptic: true, delMark: '' };
  let P = Object.assign({}, DEF);
  try { Object.assign(P, JSON.parse(localStorage.getItem('zg_pro') || '{}')); } catch (_) {}
  const saveP = () => { try { localStorage.setItem('zg_pro', JSON.stringify(P)); } catch (_) {} };
  ZG.pro = { prefs: P, save: saveP, version: VERSION };

  /* ───────────────────────── tiny helpers ───────────────────────── */
  function copyText(txt) {
    const done = () => toast(L('Copied', 'کپی شد'));
    try { if (navigator.clipboard && window.isSecureContext) { navigator.clipboard.writeText(txt).then(done, fb); return; } } catch (_) {}
    fb();
    function fb() {
      try { const ta = document.createElement('textarea'); ta.value = txt; ta.style.cssText = 'position:fixed;opacity:0;top:0'; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); done(); } catch (_) { toast(txt); }
    }
  }
  const fmtDT = ts => { try { return new Date(ts * 1000).toLocaleString(fa() ? 'fa-IR' : undefined, { dateStyle: 'medium', timeStyle: 'medium' }); } catch (_) { return String(ts); } };
  const myName = () => (S.user ? [S.user.firstName, S.user.lastName].filter(Boolean).join(' ') || S.user.username || '' : '');
  const nameOfAcc = u => (u ? [u.firstName, u.lastName].filter(Boolean).join(' ') || u.username || String(u.id || '') : '');
  const vib = ms => { try { navigator.vibrate && navigator.vibrate(ms); } catch (_) {} };

  /* ───────────────────────── api wrapper: ghost mode + deleted-message merge ───────────────────────── */
  const _api = window.api;
  const rawApi = (ep, body) => _api(ep, body);
  const tombCache = new Map(); // chatId → { at, p }
  function getTomb(chatId) {
    const c = tombCache.get(chatId);
    if (c && Date.now() - c.at < 2500) return c.p;
    const p = rawApi('tombstones', { chatId }).then(r => (r && !r.error ? r : null)).catch(() => null);
    tombCache.set(chatId, { at: Date.now(), p });
    return p;
  }
  const KIND = { photo: L('Photo', 'عکس'), video: L('Video', 'ویدیو'), voice: L('Voice message', 'پیام صوتی'), audio: L('Audio', 'موسیقی'), file: L('File', 'فایل'), sticker: L('Sticker', 'استیکر'), gif: 'GIF', round: L('Video message', 'ویدیو پیام') };
  function asTomb(t) {
    const m = Object.assign({}, t);
    if (m.media) { const k = KIND[m.media.kind] || L('Media', 'رسانه'); m.text = (m.text ? m.text + '\n' : '') + '📎 ' + k; m.media = null; m.entities = m.entities || []; }
    m.reactions = []; m.pending = false; m.deleted = true;
    return m;
  }
  window.api = async function (ep, body) {
    body = body || {};
    if (P.ghost) {
      if (ep === 'mark-read' && P.gRead && body.unread === undefined) return { success: true, ghost: true };
      if (ep === 'typing' && P.gTyping) return { success: true, ghost: true };
      if (ep === 'go-online' && P.gOffline) return { success: true, ghost: true };
    }
    if (ep === 'messages' && P.keep && body.chatId && (body.limit || 0) >= 10) {
      const [r, tb] = await Promise.all([_api(ep, body), getTomb(String(body.chatId))]);
      return mergeTomb(r, tb, body);
    }
    return _api(ep, body);
  };
  const edits = {}; // chatId → { msgId: [{text,at}] }
  function mergeTomb(r, tb, body) {
    try {
      if (!r || r.error || !Array.isArray(r.messages) || !tb) return r;
      const chatId = String(body.chatId);
      edits[chatId] = tb.edits || {};
      const have = new Set(r.messages.map(m => String(m.id)));
      const nums = r.messages.map(m => Number(m.id)).filter(Boolean);
      if (!nums.length) return r;
      const lo = Math.min.apply(null, nums), hi = Math.max.apply(null, nums), latest = !body.offsetId;
      const extra = (tb.deleted || []).filter(t => !have.has(String(t.id)) && Number(t.id) >= lo && (Number(t.id) <= hi || latest)).map(asTomb);
      // mark messages that were live in the UI but are now deleted
      const live = (S.messages && S.messages[chatId]) || [];
      (tb.deleted || []).forEach(t => { const o = live.find(x => String(x.id) === String(t.id) && !x.deleted); if (o) { Object.assign(o, asTomb(t)); setTimeout(() => { try { ZG.refreshRow && ZG.refreshRow(o); } catch (_) {} }, 0); } });
      r.messages.forEach(m => { if (edits[chatId][m.id]) m._hist = edits[chatId][m.id].length; });
      if (!extra.length) return r;
      r.messages = r.messages.concat(extra).sort((a, b) => Number(a.id) - Number(b.id));
    } catch (_) {}
    return r;
  }

  /* server-side settings (keep-deleted, stay-offline watchdog) */
  function syncServer() {
    if (!S.session) return;
    rawApi('pro-settings', { keepDeleted: !!P.keep, offline: !!(P.ghost && P.gOffline) });
  }

  /* ───────────────────────── presence + typing ───────────────────────── */
  let presTimer = null;
  function presence() {
    clearInterval(presTimer);
    const tick = () => { if (!document.hidden && S.session) window.api('go-online', { offline: false }); };
    tick(); presTimer = setInterval(tick, 55000);
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden && S.session && !P.ghost) rawApi('go-online', { offline: true }); else if (!document.hidden) { presence(); } });

  let lastTypeAt = 0;
  document.addEventListener('input', e => {
    if (!e.target || e.target.id !== 'msgInput') return;
    const chat = S.activeChatObj; if (!chat || !S.activeChat) return;
    if (chat.type === 'channel') return;
    const now = Date.now(); if (now - lastTypeAt < 4500 || !e.target.value) return; lastTypeAt = now;
    window.api('typing', { chatId: S.activeChat, action: 'typing' });
  }, true);

  /* incoming typing + live presence in chat header */
  let actTimer = null, baseSub = null, typingShown = false;
  function stopActivity() { clearInterval(actTimer); actTimer = null; hideTyping(); }
  function hideTyping() { const s = $$('chatHdrSub'); if (s && typingShown) { s.classList.remove('zg-typing'); if (baseSub != null) s.innerHTML = baseSub; } typingShown = false; baseSub = null; }
  function startActivity() {
    clearInterval(actTimer);
    actTimer = setInterval(async () => {
      const chatId = S.activeChat; if (!chatId || document.hidden) return;
      const r = await rawApi('activity', { chatId }); if (!r || r.error || S.activeChat !== chatId) return;
      const s = $$('chatHdrSub'); if (!s) return;
      if (r.typing && r.typing.length) {
        const a = r.typing[0], rec = a.action === 'recording', up = a.action === 'uploading';
        const verb = rec ? L('recording voice', 'در حال ضبط صدا') : up ? L('sending a file', 'در حال ارسال فایل') : L('typing', 'در حال نوشتن');
        const who = r.typing.length > 1 ? L(r.typing.length + ' people', r.typing.length + ' نفر') : (a.name || '');
        if (!typingShown) { baseSub = s.innerHTML; typingShown = true; }
        s.classList.add('zg-typing');
        s.innerHTML = `${who ? E(who) + ' ' : ''}${verb}<span class="zg-dots"><i></i><i></i><i></i></span>`;
      } else if (typingShown) hideTyping();
      else if (r.status && !r.status.kind.includes('Hidden') && S.activeChatObj && S.activeChatObj.type === 'user') {
        if (r.status.online && !/online|آنلاین/.test(s.textContent)) { s.textContent = L('online', 'آنلاین'); s.classList.add('zg-online'); }
      }
    }, 2500);
  }

  /* ───────────────────────── bottom sheet ───────────────────────── */
  let sheetEl = null;
  function sheet(title, html, mount) {
    closeSheet(true);
    const w = document.createElement('div');
    w.className = 'zgs-wrap'; w.id = 'zgSheet';
    w.innerHTML = `<div class="zgs-ov"></div><div class="zgs" role="dialog"><div class="zgs-grab"></div><div class="zgs-hd"><b>${E(title)}</b><button class="zgs-x" aria-label="close">${ico('<path d="M19 6.4L17.6 5 12 10.6 6.4 5 5 6.4 10.6 12 5 17.6 6.4 19 12 13.4 17.6 19 19 17.6 13.4 12z"/>')}</button></div><div class="zgs-bd">${html}</div></div>`;
    document.body.appendChild(w); sheetEl = w;
    requestAnimationFrame(() => w.classList.add('in'));
    w.querySelector('.zgs-ov').onclick = () => closeSheet(); w.querySelector('.zgs-x').onclick = () => closeSheet();
    // drag down to dismiss
    const sh = w.querySelector('.zgs'); let y0 = null, dy = 0;
    sh.addEventListener('touchstart', e => { if (sh.querySelector('.zgs-bd').scrollTop <= 0 && e.touches[0].clientY - sh.getBoundingClientRect().top < 70) { y0 = e.touches[0].clientY; dy = 0; sh.style.transition = 'none'; } }, { passive: true });
    sh.addEventListener('touchmove', e => { if (y0 == null) return; dy = Math.max(0, e.touches[0].clientY - y0); sh.style.transform = `translateY(${dy}px)`; }, { passive: true });
    sh.addEventListener('touchend', () => { if (y0 == null) return; sh.style.transition = ''; sh.style.transform = ''; if (dy > 90) closeSheet(); y0 = null; });
    if (mount) mount(w);
    return w;
  }
  function closeSheet(now) {
    const w = sheetEl; if (!w) return false; sheetEl = null;
    w.classList.remove('in'); if (now) w.remove(); else setTimeout(() => w.remove(), 260);
    return true;
  }

  /* ───────────────────────── Zgram Pro panel (ghost + tools) ───────────────────────── */
  const sw = (id, on) => `<label class="zgp-sw"><input type="checkbox" id="${id}" ${on ? 'checked' : ''}><span></span></label>`;
  function row(ic, title, sub, ctl, cls) { return `<div class="zgp-row ${cls || ''}"><span class="zgp-ic">${ic}</span><div class="zgp-tx"><b>${title}</b>${sub ? `<small>${sub}</small>` : ''}</div>${ctl}</div>`; }
  function openPro() {
    const notifOn = S.notifications !== false, soundOn = S.soundEnabled !== false;
    sheet('Zgram Pro', `
      <div class="zgp-hero${P.ghost ? ' on' : ''}" id="zgpHero"><div class="zgp-g">${I.ghost}</div><div><b>${L('Ghost Mode', 'حالت روح')}</b><small id="zgpHeroT">${P.ghost ? L('Active — you are invisible', 'فعال — نامرئی هستید') : L('Off', 'خاموش')}</small></div>${sw('zgpGhost', P.ghost)}</div>
      <div class="zgp-sec">${L('Ghost options', 'گزینه‌های حالت روح')}</div>
      ${row(I.eye, L('Don’t send read receipts', 'عدم ارسال تیک خوانده‌شدن'), L('Opening a chat won’t mark it as read. Unread counters stay.', 'باز کردن چت آن را «خوانده‌شده» نمی‌کند'), sw('zgpRead', P.gRead))}
      ${row(ico('<path d="M20 5H4a2 2 0 00-2 2v10a2 2 0 002 2h16a2 2 0 002-2V7a2 2 0 00-2-2zm-9 3h2v2h-2zm0 3h2v2h-2zM8 8h2v2H8zm0 3h2v2H8zM5 8h2v2H5zm0 3h2v2H5zm11 6H8v-2h8zm3-4h-2v-2h2zm0-3h-2V8h2z"/>'), L('Don’t send “typing…”', 'عدم نمایش «در حال نوشتن»'), L('Others never see you typing.', 'دیگران نمی‌بینند که در حال تایپ هستید'), sw('zgpType', P.gTyping))}
      ${row(I.moon, L('Stay offline', 'آفلاین ماندن'), L('The server keeps your status “offline” even when the app is closed.', 'وضعیت شما حتی با بسته بودن برنامه آفلاین می‌ماند'), sw('zgpOff', P.gOffline))}
      <div class="zgp-sec">${L('Messages', 'پیام‌ها')}</div>
      ${row(I.trash, L('Keep deleted messages', 'نگه‌داشتن پیام‌های حذف‌شده'), L('Deleted messages stay visible with a 🗑 mark; edits keep their history.', 'پیام‌های حذف‌شده با علامت 🗑 می‌مانند و تاریخچه ویرایش ذخیره می‌شود'), sw('zgpKeep', P.keep))}
      ${row(I.hash, L('Show numeric IDs', 'نمایش آیدی عددی'), L('ID next to usernames in chats and profiles.', 'کنار نام‌کاربری در چت و پروفایل'), sw('zgpId', P.showId))}
      ${row(I.eye, L('Streamer mode', 'حالت استریمر'), L('Blurs names, IDs and phone numbers for screen sharing.', 'نام، آیدی و شماره را برای اشتراک‌صفحه محو می‌کند'), sw('zgpStr', P.streamer))}
      <div class="zgp-sec">${L('Look & feel', 'ظاهر و حس لمسی')}</div>
      ${row(I.hist, L('3D & motion effects', 'افکت‌های سه‌بعدی و حرکتی'), L('Tilt, depth, spring and press animations.', 'انیمیشن‌های عمق، فنری و فشردن'), sw('zgpFx', P.fx))}
      ${row(I.bell, L('Haptic feedback', 'لرزش لمسی'), L('Light vibration on taps, swipes and sending.', 'لرزش ملایم هنگام لمس، کشیدن و ارسال'), sw('zgpHap', P.haptic))}
      <div class="zgp-sec">${L('Custom deleted mark', 'برچسب سفارشی حذف‌شده')}</div>
      <input class="zgp-input" id="zgpMark" maxlength="16" placeholder="${L('Deleted', 'حذف‌شده')}" value="${(P.delMark || '').replace(/"/g, '&quot;')}"/>
      <div class="zgp-sec">${L('Notifications', 'اعلان‌ها')}</div>
      ${row(I.bell, L('In-app notifications', 'اعلان داخل برنامه'), L('Banner, vibration and browser notification for new messages.', 'بنر، لرزش و اعلان مرورگر برای پیام جدید'), sw('zgpNotif', notifOn))}
      ${row(ico('<path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3A4.5 4.5 0 0014 8v8a4.5 4.5 0 002.5-4z"/>'), L('Sound', 'صدا'), '', sw('zgpSnd', soundOn))}
      <div class="zgp-sec">${L('Filters', 'فیلترها')}</div>
      <div class="zgp-note">${L('Message filters now support regular expressions. Wrap a pattern in slashes, e.g. <code>/(airdrop|free\\s?usdt)/i</code>. Plain words still work.', 'فیلتر پیام‌ها از عبارت‌های منظم پشتیبانی می‌کند. الگو را بین اسلش بگذارید، مثل <code>/(airdrop|free\\s?usdt)/i</code>. کلمه ساده هم کار می‌کند.')}</div>
      <button class="zgp-btn" id="zgpClear">${I.trash}<span>${L('Erase saved deleted messages', 'پاک‌کردن پیام‌های حذف‌شده‌ی ذخیره‌شده')}</span></button>
      <div class="zgp-foot">Zgram ${VERSION} · ${L('Saved items live on your own server, never elsewhere.', 'داده‌ها فقط روی سرور خودتان می‌مانند')}</div>`,
    w => {
      const bind = (id, fn) => { const el = w.querySelector('#' + id); el && el.addEventListener('change', () => { fn(el.checked); saveP(); syncServer(); paintGhost(); }); };
      bind('zgpGhost', v => { P.ghost = v; const h = w.querySelector('#zgpHero'); h.classList.toggle('on', v); w.querySelector('#zgpHeroT').textContent = v ? L('Active — you are invisible', 'فعال — نامرئی هستید') : L('Off', 'خاموش'); vib(18); });
      bind('zgpRead', v => { P.gRead = v; }); bind('zgpType', v => { P.gTyping = v; }); bind('zgpOff', v => { P.gOffline = v; });
      bind('zgpKeep', v => { P.keep = v; tombCache.clear(); }); bind('zgpId', v => { P.showId = v; document.body.classList.toggle('zg-noid', !v); decorateAll(); });
      bind('zgpStr', v => { P.streamer = v; ZG.fxApply && ZG.fxApply(); }); bind('zgpFx', v => { P.fx = v; ZG.fxApply && ZG.fxApply(); }); bind('zgpHap', v => { P.haptic = v; if (v) vib(14); });
      const mk = w.querySelector('#zgpMark'); mk && mk.addEventListener('input', () => { P.delMark = mk.value.trim(); saveP(); document.querySelectorAll('.zg-deltag').forEach(t => t.remove()); document.querySelectorAll('.msg-row.zg-deleted').forEach(r => { delete r.dataset.zgd; decorateRow(r); }); });
      bind('zgpNotif', v => { S.notifications = v; try { savePrefs(); } catch (_) {} if (v && window.Notification && Notification.permission === 'default') Notification.requestPermission(); });
      bind('zgpSnd', v => { S.soundEnabled = v; try { savePrefs(); } catch (_) {} if (v) beep(); });
      w.querySelector('#zgpClear').onclick = async () => { tombCache.clear(); await rawApi('pro-settings', { keepDeleted: false }); await rawApi('pro-settings', { keepDeleted: !!P.keep }); toast(L('Erased', 'پاک شد')); };
    });
  }
  ZG.openPro = openPro;

  function setGhost(v) { P.ghost = v; saveP(); S.ghostMode = v; try { localStorage.setItem('zg_ghost_mode', v ? '1' : '0'); } catch (_) {} syncServer(); paintGhost(); vib(v ? 24 : 12); toast(v ? L('👻 Ghost mode on — you are invisible', '👻 حالت روح فعال شد — نامرئی هستید') : L('Ghost mode off', 'حالت روح خاموش شد')); }
  // the old settings toggle called a privacy-based fake; route it to the real thing
  window.toggleGhostMode = async function (v) { setGhost(!!v); return true; };

  function paintGhost() {
    document.body.classList.toggle('zg-ghosting', !!P.ghost);
    const b = $$('zgGhostBtn'); if (b) b.classList.toggle('on', !!P.ghost);
    const t = $$('zgdGhostSw'); if (t) t.classList.toggle('on', !!P.ghost);
  }

  /* ───────────────────────── drawer + accounts ───────────────────────── */
  let drawer = null, accOpen = false, dragX = null;
  const badge = new Map(); // session → { at, n }
  const accAv = new Map(); // userId → dataURL|null
  function buildDrawer() {
    if (drawer) return;
    const ov = document.createElement('div'); ov.id = 'zgdOv'; ov.className = 'zgd-ov';
    const d = document.createElement('aside'); d.id = 'zgDrawer'; d.className = 'zgd';
    document.body.appendChild(ov); document.body.appendChild(d); drawer = d;
    ov.onclick = () => closeDrawer();
    // swipe left on drawer to close
    let x0 = null, w = 0;
    d.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; w = d.offsetWidth; d.style.transition = 'none'; }, { passive: true });
    d.addEventListener('touchmove', e => { if (x0 == null) return; const dx = e.touches[0].clientX - x0, dir = document.dir === 'rtl' ? -1 : 1; const off = Math.max(-w, Math.min(0, dx * dir)); d.style.transform = `translateX(${off * dir}px)`; ov.style.opacity = String(1 + off / w); }, { passive: true });
    d.addEventListener('touchend', e => { if (x0 == null) return; const dx = (e.changedTouches[0].clientX - x0) * (document.dir === 'rtl' ? -1 : 1); x0 = null; d.style.transition = ''; d.style.transform = ''; ov.style.opacity = ''; if (dx < -60) closeDrawer(); });
    // edge swipe from the chat list opens it
    let ex = null, ey = 0, dragging = false;
    document.addEventListener('touchstart', e => {
      const t0 = e.touches[0], rtl = document.dir === 'rtl', edge = rtl ? innerWidth - t0.clientX : t0.clientX;
      if (edge > 18 || S.activeChat || ($$('rp') && $$('rp').classList.contains('open')) || document.querySelector('.modal.show') || sheetEl || !$$('menuBtn')) { ex = null; return; }
      ex = t0.clientX; ey = t0.clientY; dragging = false;
    }, { passive: true });
    document.addEventListener('touchmove', e => {
      if (ex == null) return; const t0 = e.touches[0], rtl = document.dir === 'rtl', dx = (t0.clientX - ex) * (rtl ? -1 : 1);
      if (!dragging) { if (Math.abs(t0.clientY - ey) > 24 && Math.abs(dx) < 24) { ex = null; return; } if (dx > 14) { dragging = true; renderDrawer(); drawer.style.transition = 'none'; ov.style.transition = 'none'; ov.classList.add('show'); } else return; }
      const wd = drawer.offsetWidth, off = Math.min(wd, Math.max(0, dx)); drawer.style.transform = `translateX(${(rtl ? 1 : -1) * (wd - off)}px)`; ov.style.opacity = String(off / wd);
    }, { passive: true });
    document.addEventListener('touchend', e => {
      if (ex == null || !dragging) { ex = null; return; }
      const rtl = document.dir === 'rtl', dx = (e.changedTouches[0].clientX - ex) * (rtl ? -1 : 1), wd = drawer.offsetWidth; ex = null; dragging = false;
      drawer.style.transition = ''; ov.style.transition = ''; drawer.style.transform = ''; ov.style.opacity = '';
      if (dx > wd * 0.4) openDrawer(true); else { ov.classList.remove('show'); }
    });
  }
  function openDrawer(already) {
    buildDrawer(); if (!already) renderDrawer();
    $$('zgdOv').classList.add('show'); drawer.classList.add('open'); drawer.setAttribute('aria-hidden', 'false');
    loadBadges(); setTimeout(paintDrawerAvatar, 400);
  }
  function closeDrawer() {
    if (!drawer || !drawer.classList.contains('open') && !$$('zgdOv').classList.contains('show')) return false;
    drawer.classList.remove('open'); $$('zgdOv').classList.remove('show'); drawer.setAttribute('aria-hidden', 'true'); return true;
  }
  ZG.openDrawer = openDrawer; ZG.closeDrawer = closeDrawer;

  const accountList = () => { try { if (S.user) registerCurrentAccount(); } catch (_) {} return (typeof getAccounts === 'function' ? getAccounts() : []); };
  function avHTML(u, cls) {
    const id = String(u && u.id || ''), nm = nameOfAcc(u);
    const cached = (S.avatarCache && S.avatarCache.get(id)) || accAv.get(id);
    if (cached) return `<img class="${cls || ''}" src="${cached}" alt="">`;
    return typeof avatarBlock === 'function' ? avatarBlock(id, nm) : `<b>${E((nm || '?')[0])}</b>`;
  }
  function renderDrawer() {
    if (!drawer) return;
    const u = S.user || {}, nm = myName(), accs = accountList(), others = accs.filter(a => a.session !== S.session);
    const dark = !!S.dark;
    drawer.innerHTML = `
      <div class="zgd-head">
        <div class="zgd-bg" id="zgdBg"></div><div class="zgd-shade"></div>
        <button class="zgd-theme" id="zgdTheme" aria-label="theme">${dark ? I.sun : I.moon}</button>
        <div class="zgd-av" id="zgdAv">${avHTML(u)}</div>
        <div class="zgd-who" id="zgdWho">
          <div class="zgd-info"><div class="zgd-name" dir="auto">${E(nm)}</div>
            <div class="zgd-sub" dir="ltr">${u.phone ? E('+' + String(u.phone).replace(/^\+/, '')) : (u.username ? '@' + E(u.username) : '')}</div></div>
          <span class="zgd-chev${accOpen ? ' up' : ''}">${I.chev}</span>
        </div>
        <div class="zgd-idline" dir="ltr">${u.username && u.phone ? '<span>@' + E(u.username) + '</span>' : ''}<button class="zg-idchip" data-copy="${E(u.id || '')}">ID ${E(u.id || '')}</button></div>
      </div>
      <div class="zgd-accs${accOpen ? ' open' : ''}" id="zgdAccs"><div class="zgd-accs-in">
        ${accs.map(a => { const active = a.session === S.session, b = badge.get(a.session); return `<div class="zgd-acc${active ? ' on' : ''}" data-s="${E(a.session)}">
            <div class="zgd-aav">${avHTML(a.user)}</div>
            <div class="zgd-atx"><b dir="auto">${E(nameOfAcc(a.user))}</b><small dir="ltr">${a.user && a.user.username ? '@' + E(a.user.username) : 'ID ' + E(a.user && a.user.id)}</small></div>
            ${active ? `<span class="zgd-ck">${ico('<path d="M9 16.2L4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4z"/>')}</span>` : `${b && b.n ? `<span class="zgd-bdg">${b.n > 99 ? '99+' : b.n}</span>` : ''}<button class="zgd-rm" data-rm="${E(a.session)}" aria-label="remove">${I.trash}</button>`}
          </div>`; }).join('')}
        <button class="zgd-add" id="zgdAdd"><span>${I.plus}</span>${L('Add account', 'افزودن حساب')}</button>
      </div></div>
      <nav class="zgd-menu">
        <button data-k="profile">${I.user}<span>${L('My Profile', 'پروفایل من')}</span></button>
        <button data-k="group">${I.group}<span>${L('New Group', 'گروه جدید')}</span></button>
        <button data-k="channel">${I.chan}<span>${L('New Channel', 'کانال جدید')}</span></button>
        <button data-k="contacts">${I.contacts}<span>${L('Contacts', 'مخاطبین')}</span></button>
        <button data-k="saved">${I.save}<span>${L('Saved Messages', 'پیام‌های ذخیره‌شده')}</span></button>
        <div class="zgd-sep"></div>
        <button data-k="ghost">${I.ghost}<span>${L('Ghost Mode', 'حالت روح')}</span><i class="zgd-sw${P.ghost ? ' on' : ''}" id="zgdGhostSw"><u></u></i></button>
        <button data-k="pro">${I.gear}<span>Zgram Pro</span><em>${L('Ghost · Deleted · IDs', 'روح · حذف‌شده · آیدی')}</em></button>
        <button data-k="night">${dark ? I.sun : I.moon}<span>${L('Night Mode', 'حالت شب')}</span><i class="zgd-sw${dark ? ' on' : ''}"><u></u></i></button>
        <div class="zgd-sep"></div>
        <button data-k="settings">${I.gear}<span>${L('Settings', 'تنظیمات')}</span></button>
        <button data-k="logout" class="danger">${I.logout}<span>${L('Log out', 'خروج')}</span></button>
      </nav>
      <div class="zgd-foot">Zgram ${VERSION}${others.length ? ' · ' + (accs.length) + ' ' + L('accounts', 'حساب') : ''}</div>`;
    drawer.querySelector('#zgdWho').onclick = () => { accOpen = !accOpen; drawer.querySelector('#zgdAccs').classList.toggle('open', accOpen); drawer.querySelector('.zgd-chev').classList.toggle('up', accOpen); };
    drawer.querySelector('#zgdTheme').onclick = e => { e.stopPropagation(); ZG.setTheme(S.dark ? 'day' : 'night'); setTimeout(renderDrawer, 80); };
    drawer.onclick = e => {
      const c = e.target.closest('[data-copy]'); if (c) { e.stopPropagation(); copyText(c.dataset.copy); return; }
      const rm = e.target.closest('[data-rm]'); if (rm) { e.stopPropagation(); ZG.confirm(L('Remove account', 'حذف حساب'), L('Remove this account from the switcher? (It will not be logged out of Telegram.)', 'این حساب از لیست حذف شود؟ (از تلگرام خارج نمی‌شود)'), L('Remove', 'حذف'), true).then(ok => { if (ok) { removeAccount(rm.dataset.rm); renderDrawer(); } }); return; }
      const ac = e.target.closest('.zgd-acc'); if (ac && ac.dataset.s !== S.session) { closeDrawer(); vib(15); switchAccount(ac.dataset.s); return; }
      if (e.target.closest('#zgdAdd')) { closeDrawer(); addAccountFlow(); return; }
      const b = e.target.closest('.zgd-menu button'); if (!b) return;
      const k = b.dataset.k;
      if (k === 'ghost') { setGhost(!P.ghost); renderDrawer(); return; }
      if (k === 'night') { ZG.setTheme(S.dark ? 'day' : 'night'); setTimeout(renderDrawer, 80); return; }
      closeDrawer();
      setTimeout(() => ({
        profile: () => openRp('profile'), group: () => ZG.openCreate('group'), channel: () => ZG.openCreate('channel'), contacts: () => openRp('contacts'),
        saved: () => ZG.FN.saved(), pro: openPro, settings: () => openRp('settings'), logout: () => doLogout(),
      })[k](), 160);
    };
    hydrateAvatars(drawer); paintDrawerAvatar();
  }
  function paintDrawerAvatar() {
    const bg = $$('zgdBg'); if (!bg || !S.user) return;
    const src = (S.avatarCache && S.avatarCache.get(String(S.user.id))) || '';
    if (src) bg.style.backgroundImage = `url("${src}")`; else bg.style.backgroundImage = '';
    // refresh avatar inside header if it loaded late
    const av = $$('zgdAv'); if (av && src && !av.querySelector('img')) av.innerHTML = `<img src="${src}" alt="">`;
  }
  async function loadBadges(force) {
    const accs = accountList(); const now = Date.now();
    await Promise.all(accs.filter(a => a.session !== S.session).map(async a => {
      const c = badge.get(a.session);
      if (!force && c && now - c.at < 60000) return;
      try {
        const r = await fetch(API_BASE + '/api/unread-total', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ sessionString: a.session }) }).then(x => x.json());
        badge.set(a.session, { at: Date.now(), n: r && !r.error ? (r.chats || 0) : 0 });
      } catch (_) { badge.set(a.session, { at: Date.now(), n: 0 }); }
      const id = String(a.user && a.user.id);
      if (!accAv.has(id) && !(S.avatarCache && S.avatarCache.get(id))) {
        try { const r = await fetch(API_BASE + '/api/avatars-batch', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ sessionString: a.session, peerIds: [id] }) }).then(x => x.json()); accAv.set(id, (r && r.avatars && r.avatars[id]) || null); } catch (_) { accAv.set(id, null); }
      }
    }));
    paintMenuBadge();
    if (drawer && drawer.classList.contains('open')) renderDrawer();
  }
  function paintMenuBadge() {
    const mb = $$('menuBtn'); if (!mb) return;
    let n = 0; badge.forEach((v, k) => { if (k !== S.session) n += v.n || 0; });
    let b = mb.querySelector('.zg-menubdg');
    if (!n) { b && b.remove(); return; }
    if (!b) { b = document.createElement('span'); b.className = 'zg-menubdg'; mb.appendChild(b); }
    b.textContent = n > 99 ? '99+' : n;
  }
  // hamburger → drawer (window-capture runs before the older document-capture dropdown)
  window.addEventListener('click', e => {
    const m = e.target.closest && e.target.closest('#menuBtn'); if (!m) return;
    e.stopImmediatePropagation(); e.preventDefault(); openDrawer();
  }, true);
  const _zb = window.zgBack;
  window.zgBack = ZG.back = function () {
    if (closeSheet()) return true;
    if (closeDrawer()) return true;
    return _zb ? _zb.apply(this, arguments) : false;
  };

  /* ───────────────────────── ID chips ───────────────────────── */
  const idChip = id => `<button class="zg-idchip" data-copy="${E(id)}" title="${L('Tap to copy', 'برای کپی لمس کنید')}">ID ${E(id)}</button>`;
  document.addEventListener('click', e => { const c = e.target.closest && e.target.closest('.zg-idchip[data-copy]'); if (c) { e.stopPropagation(); e.preventDefault(); copyText(c.dataset.copy); vib(10); } }, true);
  let decorating = false;
  function decorateHeader() {
    const sub = $$('chatHdrSub'), chat = S.activeChatObj; if (!sub || !chat || !P.showId) return;
    if (sub.querySelector('.zg-idchip')) return;
    decorating = true; const has = sub.textContent.trim().length > 0; sub.insertAdjacentHTML('beforeend', `${has ? ' <span class="zg-dot">·</span> ' : ''}${idChip(chat.id)}`); decorating = false;
  }
  function decorateInfo() {
    const el = $$('ziRows'), chat = S.activeChatObj;
    if (el && chat && P.showId && !el.querySelector('.zg-idrow')) {
      el.insertAdjacentHTML('beforeend', `<div class="zi-row zg-idrow" data-copy="${E(chat.id)}"><span class="zi-i">${I.hash}</span><div><div class="zi-v" dir="ltr">${E(chat.id)}</div><div class="zi-l">${L('ID', 'آیدی عددی')}</div></div></div>`);
      el.style.display = '';
    }
    // own profile page: add an ID row under the first info block
    const body = $$('rpBody');
    if (body && S.user && P.showId && body.querySelector('.prof-cover, .profile-hero, #profAvBig, .prof-name') && !body.querySelector('.zg-myid')) {
      const anchor = body.querySelector('.prof-cover-info, .profile-hero-content, .prof-name');
      if (anchor) anchor.insertAdjacentHTML('afterend', `<div class="zg-myid" dir="ltr">${idChip(S.user.id)}</div>`);
    }
  }
  function decorateAll() { try { decorateHeader(); decorateInfo(); } catch (_) {} }
  const _oup = window.openUserProfile;
  if (_oup) window.openUserProfile = async function (peerId) {
    const r = await _oup.apply(this, arguments);
    try { const s = $$('uvSub'); if (s && P.showId && !s.parentNode.querySelector('.zg-uvid')) s.insertAdjacentHTML('afterend', `<div class="zg-uvid" dir="ltr">${idChip(peerId)}</div>`); } catch (_) {}
    return r;
  };
  let raf = 0;
  const kick = () => { if (decorating || raf) return; raf = requestAnimationFrame(() => { raf = 0; decorateAll(); }); };

  /* ───────────────────────── deleted / edited decorations + message details ───────────────────────── */
  function decorateRow(row) {
    const m = row._msg; if (!m || row.dataset.zgd === String(!!m.deleted) + (m._hist || '')) return;
    row.dataset.zgd = String(!!m.deleted) + (m._hist || '');
    row.classList.toggle('zg-deleted', !!m.deleted);
    const meta = row.querySelector('.bubble-meta'); if (!meta) return;
    if (m.deleted && !meta.querySelector('.zg-deltag')) meta.insertAdjacentHTML('afterbegin', `<span class="zg-deltag">${I.trash}${P.delMark || L('Deleted', 'حذف‌شده')}</span>`);
    const eb = meta.querySelector('.b-edit'); if (eb && ((edits[S.activeChat] || {})[m.id] || m.editHistory)) eb.classList.add('zg-hist');
  }
  function observeMessages() {
    const host = $$('msgList') || document.querySelector('.msgs') || $$('messages'); if (!host || host._zgo) return; host._zgo = 1;
    new MutationObserver(ms => { ms.forEach(r => { r.addedNodes.forEach(n => { if (n.nodeType === 1) { if (n.classList.contains('msg-row')) decorateRow(n); else n.querySelectorAll && n.querySelectorAll('.msg-row').forEach(decorateRow); } }); if (r.target && r.target.classList && r.target.classList.contains('msg-row')) decorateRow(r.target); }); }).observe(host, { childList: true, subtree: true });
    host.querySelectorAll('.msg-row').forEach(decorateRow);
  }
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('.b-edit.zg-hist'); if (!b) return;
    const row = b.closest('.msg-row'), m = row && row._msg; if (!m) return; e.stopPropagation(); e.preventDefault(); showHistory(m);
  }, true);
  function showHistory(m) {
    const h = ((edits[S.activeChat] || {})[m.id] || m.editHistory || []).slice();
    const cur = { text: m.text, at: m.editDate || m.date, cur: true };
    sheet(L('Edit history', 'تاریخچه ویرایش'), `<div class="zgh">${h.concat([cur]).reverse().map((x, i) => `<div class="zgh-i${x.cur ? ' cur' : ''}"><small>${x.cur ? L('Current', 'نسخه فعلی') : (L('Before edit', 'قبل از ویرایش') + ' · ' + fmtDT(x.at))}</small><p dir="auto">${E(x.text || '')}</p></div>`).join('')}</div>`);
  }
  function showDetails(m) {
    const chat = S.activeChatObj || {}, rows = [];
    const add = (k, v, copy) => { if (v !== undefined && v !== null && v !== '') rows.push(`<div class="zgm-r" ${copy ? `data-copy="${E(copy === true ? v : copy)}"` : ''}><small>${k}</small><span dir="auto">${E(v)}</span></div>`); };
    add(L('Message ID', 'شناسه پیام'), m.id, true);
    add(L('Chat', 'چت'), chat.name);
    add(L('Chat ID', 'آیدی چت'), S.activeChat, true);
    add(L('Sender', 'فرستنده'), m.out ? myName() : (m.senderName || chat.name || ''));
    add(L('Sender ID', 'آیدی فرستنده'), m.out ? (S.user && S.user.id) : (m.senderId || (chat.type === 'user' ? chat.id : '')), true);
    add(L('Sent', 'ارسال'), fmtDT(m.date));
    if (m.edited) add(L('Edited', 'ویرایش‌شده'), m.editDate ? fmtDT(m.editDate) : L('Yes', 'بله'));
    if (m.deleted) add(L('Deleted', 'حذف‌شده'), m.deletedAt ? fmtDT(m.deletedAt) : L('Yes', 'بله'));
    if (m.views != null) add(L('Views', 'بازدید'), m.views); if (m.forwards != null) add(L('Forwards', 'فوروارد'), m.forwards);
    if (m.fwdFrom) add(L('Forwarded from', 'فوروارد از'), m.fwdFrom.name);
    if (m.replyToMsgId) add(L('Reply to', 'پاسخ به'), '#' + m.replyToMsgId);
    if (m.media) add(L('Media', 'رسانه'), (m.media.kind || '') + (m.media.size ? ' · ' + (m.media.size / 1048576).toFixed(2) + ' MB' : '') + (m.media.name ? ' · ' + m.media.name : ''));
    if (m.groupedId) add(L('Album ID', 'آیدی آلبوم'), m.groupedId, true);
    add(L('Characters', 'تعداد نویسه'), m.text ? m.text.length : '');
    sheet(L('Message details', 'جزئیات پیام'), `<div class="zgm">${rows.join('')}</div>`, w => { w.querySelector('.zgm').onclick = e => { const r = e.target.closest('[data-copy]'); if (r) copyText(r.dataset.copy); }; });
  }
  const _mcm = window.msgCtxMenu;
  window.msgCtxMenu = function (e, msg) {
    if (msg && msg.deleted) {
      if (e.preventDefault) e.preventDefault();
      const ctx = $$('ctxMenu'); ctx.className = 'ctx-menu msg-ctx';
      ctx.innerHTML = `${msg.text ? `<button class="ctx-item" data-a="copy">${I.copy}${L('Copy', 'کپی')}</button>` : ''}<button class="ctx-item" data-a="det">${I.info}${L('Details', 'جزئیات')}</button>${(msg.editHistory && msg.editHistory.length) ? `<button class="ctx-item" data-a="hist">${I.hist}${L('Edit history', 'تاریخچه ویرایش')}</button>` : ''}<div class="ctx-sep"></div><button class="ctx-item danger" data-a="hide">${I.trash}${L('Hide from view', 'پنهان کردن')}</button>`;
      ctx.onclick = ev => { const b = ev.target.closest('[data-a]'); if (!b) return; hideCtx(); ({ copy: () => copyText(msg.text), det: () => showDetails(msg), hist: () => showHistory(msg), hide: () => { const r = document.querySelector(`.msg-row[data-id="${CSS.escape(String(msg.id))}"]`); r && r.remove(); const a = S.messages[S.activeChat]; if (a) { const i = a.indexOf(msg); if (i > -1) a.splice(i, 1); } } })[b.dataset.a](); };
      ctx.classList.remove('hidden'); ctx.style.visibility = 'hidden'; $$('ctxOverlay').classList.add('show');
      const w = ctx.offsetWidth, h = ctx.offsetHeight, x = e.clientX != null ? e.clientX : innerWidth / 2, y = e.clientY != null ? e.clientY : innerHeight / 2;
      ctx.style.left = Math.max(8, Math.min(innerWidth - w - 8, x - (x > innerWidth / 2 ? w : 0))) + 'px'; ctx.style.top = Math.max(8, Math.min(innerHeight - h - 8, y)) + 'px'; ctx.style.visibility = '';
      return;
    }
    _mcm.apply(this, arguments);
    try {
      if (!msg || msg.service) return;
      const ctx = $$('ctxMenu'), prev = ctx.onclick, sep = ctx.querySelector('.ctx-sep');
      const html = `<button class="ctx-item" data-zg="det">${I.info}${L('Details', 'جزئیات')}</button>${(msg._hist || (edits[S.activeChat] || {})[msg.id]) ? `<button class="ctx-item" data-zg="hist">${I.hist}${L('Edit history', 'تاریخچه ویرایش')}</button>` : ''}`;
      if (sep) sep.insertAdjacentHTML('beforebegin', html); else ctx.insertAdjacentHTML('beforeend', html);
      ctx.onclick = ev => { const b = ev.target.closest('[data-zg]'); if (b) { hideCtx(); b.dataset.zg === 'det' ? showDetails(msg) : showHistory(msg); return; } prev && prev.call(ctx, ev); };
      const h = ctx.offsetHeight; ctx.style.top = Math.max(8, Math.min(parseFloat(ctx.style.top) || 8, innerHeight - h - 8)) + 'px';
    } catch (_) {}
  };

  /* ───────────────────────── regex filters ───────────────────────── */
  const reCache = new Map();
  ZG.filterHit = function (text) {
    const list = S.messageFilters || []; if (!text || !list.length) return false;
    const lower = text.toLowerCase();
    return list.some(k => {
      if (!k) return false;
      const m = /^\/(.+)\/([gimsuy]*)$/.exec(k);
      if (m) { let re = reCache.get(k); if (re === undefined) { try { re = new RegExp(m[1], m[2].replace('g', '')); } catch (_) { re = null; } reCache.set(k, re); } return !!(re && re.test(text)); }
      return lower.includes(String(k).toLowerCase());
    });
  };

  /* ───────────────────────── drafts ───────────────────────── */
  let draftChat = null, draftLast = '';
  const dkey = id => 'zg_draft_' + (S.user ? S.user.id : '') + '_' + id;
  function restoreDraft(chat) {
    const inp = $$('msgInput'); if (!inp || !chat) return; draftChat = chat.id;
    let v = ''; try { v = localStorage.getItem(dkey(chat.id)) || ''; } catch (_) {}
    if (v && !inp.value) { inp.value = v; inp.dispatchEvent(new Event('input', { bubbles: true })); }
    draftLast = inp.value;
  }
  setInterval(() => {
    const inp = $$('msgInput'); if (!inp || !S.activeChat || draftChat !== S.activeChat) return;
    const v = inp.value; if (v === draftLast) return; draftLast = v;
    try { v.trim() ? localStorage.setItem(dkey(S.activeChat), v) : localStorage.removeItem(dkey(S.activeChat)); } catch (_) {}
  }, 900);

  /* ───────────────────────── notifications ───────────────────────── */
  let AC = null;
  function beep() {
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const a = AC; if (a.state === 'suspended') a.resume();
      const t0 = a.currentTime, g = a.createGain(); g.connect(a.destination);
      [[880, 0], [1318, 0.09]].forEach(([f, d]) => { const o = a.createOscillator(); o.type = 'sine'; o.frequency.value = f; o.connect(g); o.start(t0 + d); o.stop(t0 + d + 0.16); });
      g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.16, t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.32);
    } catch (_) {}
  }
  let banner = null, bannerT = 0;
  function showBanner(d) {
    if (!banner) { banner = document.createElement('div'); banner.className = 'zgn'; document.body.appendChild(banner); }
    banner.innerHTML = `<div class="zgn-av">${typeof avatarBlock === 'function' ? avatarBlock(d.id, d.name) : ''}</div><div class="zgn-tx"><b dir="auto">${E(d.name)}</b><span dir="auto">${E(String(d.message || '').slice(0, 90))}</span></div>`;
    hydrateAvatars && hydrateAvatars(banner);
    banner.onclick = () => { banner.classList.remove('in'); try { openChat(d.id); } catch (_) {} };
    requestAnimationFrame(() => banner.classList.add('in')); clearTimeout(bannerT); bannerT = setTimeout(() => banner.classList.remove('in'), 4200);
  }
  let prevD = null;
  setInterval(() => {
    const ds = S.dialogs; if (!Array.isArray(ds) || !ds.length) return;
    const cur = new Map(ds.map(d => [d.id, d]));
    if (prevD) {
      let fired = false;
      ds.forEach(d => {
        const p = prevD.get(d.id); if (!p || fired) return;
        const fresh = d.date > p.date && !d.lastOut && (d.unreadCount || 0) > 0 && !d.muted;
        if (!fresh || S.notifications === false) return;
        if ((d.type === 'group' && localStorage.getItem('zg_n_group') === '0') || (d.type === 'channel' && localStorage.getItem('zg_n_channel') === '0')) return;
        const preview = localStorage.getItem('zg_n_preview') !== '0';
        if (!preview) d = Object.assign({}, d, { message: L('New message', 'پیام جدید') });
        if (S.activeChat === d.id && !document.hidden) return;
        fired = true; vib(25);
        if (S.soundEnabled !== false) beep();
        if (document.hidden) { try { if (window.Notification && Notification.permission === 'granted') new Notification(d.name, { body: String(d.message || ''), tag: 'zg-' + d.id }); } catch (_) {} }
        else showBanner(d);
      });
    }
    prevD = cur;
    try { const n = ds.reduce((a, d) => a + (!d.muted && d.unreadCount > 0 ? 1 : 0), 0); document.title = n ? `(${n}) Zgram` : 'Zgram'; } catch (_) {}
  }, 3000);

  /* ───────────────────────── wiring ───────────────────────── */
  function ensureGhostBtn() {
    const hdr = document.querySelector('.sb-hdr'); if (!hdr || $$('zgGhostBtn')) return;
    const b = document.createElement('button'); b.className = 'ib zg-ghost-btn' + (P.ghost ? ' on' : ''); b.id = 'zgGhostBtn'; b.innerHTML = I.ghost; b.title = L('Ghost mode (hold for options)', 'حالت روح (نگه دارید برای تنظیمات)');
    let t = 0, long = false;
    b.addEventListener('touchstart', () => { long = false; t = setTimeout(() => { long = true; vib(20); openPro(); }, 480); }, { passive: true });
    ['touchend', 'touchmove', 'touchcancel'].forEach(ev => b.addEventListener(ev, () => clearTimeout(t), { passive: true }));
    b.addEventListener('contextmenu', e => { e.preventDefault(); openPro(); });
    b.addEventListener('click', () => { if (long) { long = false; return; } setGhost(!P.ghost); });
    hdr.appendChild(b);
  }
  const _init = window.initApp;
  window.initApp = async function () {
    const r = await _init.apply(this, arguments);
    try {
      document.body.classList.toggle('zg-noid', !P.showId); ZG.fxApply && ZG.fxApply();
      ensureGhostBtn(); buildDrawer(); paintGhost(); syncServer(); presence();
      S.ghostMode = !!P.ghost;
      const rp = $$('rp'); if (rp && !rp._zgo) { rp._zgo = 1; new MutationObserver(kick).observe(rp, { childList: true, subtree: true }); }
      const hs = $$('chatHdrSub'); if (hs && !hs._zgo) { hs._zgo = 1; new MutationObserver(kick).observe(hs, { childList: true, characterData: true, subtree: true }); }
      loadBadges(true); clearInterval(window.__zgBadgeT); window.__zgBadgeT = setInterval(() => loadBadges(true), 120000);
      if (S.notifications !== false && window.Notification && Notification.permission === 'default') document.addEventListener('click', function once() { document.removeEventListener('click', once, true); try { Notification.requestPermission(); } catch (_) {} }, true);
    } catch (e) { console.error('[zg-pro init]', e); }
    return r;
  };
  ZG.onChatOpen(chat => {
    stopActivity(); tombCache.clear(); draftChat = null;
    setTimeout(() => { observeMessages(); decorateAll(); restoreDraft(chat); startActivity(); }, 120);
    setTimeout(decorateAll, 700);
  });
  ZG.onChatInfo(() => { kick(); });
  const _cc = ZG.closeChat;
  if (_cc) ZG.closeChat = function () { stopActivity(); draftChat = null; return _cc.apply(this, arguments); };
})();

/* Saved Messages / chats that are not in the loaded dialog list must still open (previously openChat() returned silently) */
(function () {
  'use strict';
  const _oc = window.openChat; if (typeof _oc !== 'function') return;
  window.openChat = function (chatId) {
    try {
      const id = String(chatId);
      if (typeof S !== 'undefined' && S.user && Array.isArray(S.dialogs) && !S.dialogs.find(c => String(c.id) === id) && id === String(S.user.id)) {
        S.dialogs.push({ id, name: (S.lang === 'fa' ? 'پیام‌های ذخیره‌شده' : 'Saved Messages'), type: 'user', unreadCount: 0, message: '', date: Math.floor(Date.now() / 1000), pinned: false, archived: false, muted: false, markedUnread: false, verified: false, isSelf: true, isContact: true, lastOut: false, read: true, fromName: '' });
        arguments[0] = id;
      }
    } catch (_) {}
    return _oc.apply(this, arguments);
  };
})();
