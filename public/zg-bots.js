/* Zgram 6.5 — bots: inline keyboards, reply keyboards, START, menu/commands, Web Apps, contact & location */
(function () {
  'use strict';
  const ZG = window.ZG || (window.ZG = {});
  const $ = id => document.getElementById(id);
  const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fa = () => typeof S !== 'undefined' && S.lang === 'fa';
  const L = (en, f) => (fa() ? f : en);
  const vib = ms => { try { if ((ZG.pro && ZG.pro.prefs.haptic) !== false) navigator.vibrate && navigator.vibrate(ms); } catch (_) {} };
  const chatNow = () => (typeof S !== 'undefined' && S.activeChat ? (ZG.findChat ? ZG.findChat(S.activeChat) : null) : null);
  const infoCache = {};

  /* ───────── inline keyboard under a bubble ───────── */
  function btnHtml(b, r, c, mid) {
    const cls = 'kb-btn' + (b.style ? (b.style.primary ? ' kb-primary' : b.style.danger ? ' kb-danger' : b.style.success ? ' kb-success' : '') : '');
    const ico = { url: '↗', web: '▣', sw: '⌕', copy: '⧉', buy: '₿', user: '☺' }[b.t] || '';
    return `<button class="${cls}" data-r="${r}" data-c="${c}" data-mid="${mid}">${ico ? `<i class="kb-i">${ico}</i>` : ''}<span>${E(b.text)}</span></button>`;
  }
  ZG.afterFill = function (row, msg) {
    const old = row.querySelector('.kb-inline'); if (old) old.remove();
    const mk = msg && msg.markup;
    if (!mk || mk.kind !== 'inline' || !mk.rows.length) return;
    const host = row.querySelector('.bubble'); if (!host) return;
    const kb = document.createElement('div'); kb.className = 'kb-inline';
    kb.innerHTML = mk.rows.map((rw, r) => `<div class="kb-row">${rw.map((b, c) => btnHtml(b, r, c, msg.id)).join('')}</div>`).join('');
    host.appendChild(kb);
  };
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('.kb-inline .kb-btn'); if (!b) return;
    const row = b.closest('.msg-row'); const msg = row && row._msg; if (!msg) return;
    const btn = msg.markup.rows[+b.dataset.r][+b.dataset.c];
    press(btn, msg, b);
  });

  async function press(btn, msg, el) {
    vib(8);
    const chatId = S.activeChat;
    switch (btn.t) {
      case 'cb': {
        if (el) { el.classList.add('kb-loading'); }
        try {
          const r = await api('bot-callback', { chatId, msgId: msg.id, data: btn.data });
          if (r.error) toast('⚠️ ' + r.error);
          else if (r.url) ZG.openUrl(r.url);
          else if (r.message) { if (r.alert) alertBox(btn.text, r.message); else toast(r.message); }
          else if (r.timeout) toast(L('The bot did not respond', 'ربات پاسخ نداد'));
        } finally { el && el.classList.remove('kb-loading'); }
        break;
      }
      case 'url': ZG.openUrl(btn.url); break;
      case 'web': openWebApp({ chatId, url: btn.url, simple: btn.simple, title: btn.text }); break;
      case 'sw': { const ch = chatNow(); const u = ch && ch.username; const inp = $('msgInput'); if (inp) { inp.value = (u ? '@' + u + ' ' : '') + (btn.query || ''); inp.dispatchEvent(new Event('input', { bubbles: true })); inp.focus(); } break; }
      case 'copy': try { await navigator.clipboard.writeText(btn.copy); toast(L('Copied', 'کپی شد')); } catch (_) { toast(btn.copy); } break;
      case 'user': if (window.openUserProfile) openUserProfile(btn.userId); break;
      case 'phone': if (await ZG.confirm(L('Share phone number', 'اشتراک شماره'), L('Send your phone number to this bot?', 'شماره‌ی شما برای این ربات ارسال شود؟'), L('Share', 'ارسال'))) { const r = await api('send-contact', { chatId }); if (r.error) toast('⚠️ ' + r.error); } break;
      case 'geo': {
        if (!navigator.geolocation) return toast(L('Location is not available', 'موقعیت در دسترس نیست'));
        if (!(await ZG.confirm(L('Share location', 'اشتراک موقعیت'), L('Send your current location?', 'موقعیت فعلی شما ارسال شود؟'), L('Share', 'ارسال')))) return;
        navigator.geolocation.getCurrentPosition(async p => { const r = await api('send-geo', { chatId, lat: p.coords.latitude, lng: p.coords.longitude }); if (r.error) toast('⚠️ ' + r.error); }, () => toast(L('Location permission denied', 'اجازه‌ی موقعیت داده نشد')));
        break;
      }
      case 'off': break;
      case 'text': { const inp = $('msgInput'); if (!inp) return; inp.value = btn.text; inp.dispatchEvent(new Event('input', { bubbles: true })); $('sendBtn').click(); if (msg && msg.markup && msg.markup.once) hideReplyKb(true); break; }
      default: toast(L('Not supported in the web client yet', 'در نسخه‌ی وب هنوز پشتیبانی نمی‌شود'));
    }
  }
  function alertBox(title, text) {
    const ov = document.createElement('div'); ov.className = 'zgb-alert';
    ov.innerHTML = `<div class="zgb-alert-box"><div class="zgb-alert-t">${E(title || '')}</div><div class="zgb-alert-m">${E(text)}</div><button>OK</button></div>`;
    ov.addEventListener('click', ev => { if (ev.target === ov || ev.target.tagName === 'BUTTON') ov.remove(); });
    document.body.appendChild(ov);
  }

  /* open links: t.me links are intercepted by zg-extras, everything else opens externally */
  ZG.openUrl = function (url) {
    const a = document.createElement('a'); a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.style.display = 'none';
    document.body.appendChild(a); a.click(); a.remove();
  };

  /* ───────── Web Apps (Telegram.WebApp host) ───────── */
  const THEME = { bg_color: '#17212b', text_color: '#f5f5f5', hint_color: '#708499', link_color: '#6ab3f3', button_color: '#5288c1', button_text_color: '#ffffff', secondary_bg_color: '#232e3c', header_bg_color: '#17212b', accent_text_color: '#6ab3f3', section_bg_color: '#17212b', destructive_text_color: '#ec3942' };
  let wa = null;
  async function openWebApp(o) {
    closeWebApp();
    const ch = chatNow();
    const ov = document.createElement('div'); ov.className = 'zgb-wa';
    ov.innerHTML = `<div class="zgb-wa-hdr"><button class="zgb-wa-x" title="Close">✕</button><div class="zgb-wa-t">${E(o.title || (ch && ch.name) || 'Web App')}</div><button class="zgb-wa-r" title="Reload">⟳</button></div><div class="zgb-wa-load"><div class="zgb-spin"></div></div><iframe class="zgb-wa-f" allow="clipboard-write; geolocation; camera; microphone" sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-modals allow-downloads"></iframe><button class="zgb-wa-main" style="display:none"></button>`;
    document.body.appendChild(ov); requestAnimationFrame(() => ov.classList.add('show'));
    const r = await api('bot-webview', { chatId: o.chatId, botId: o.chatId, url: o.url, simple: o.simple, menu: o.menu, startParam: o.startParam });
    if (r.error || !r.url) { ov.remove(); return toast('⚠️ ' + (r.error || 'Web App')); }
    const f = ov.querySelector('iframe'); wa = { ov, f, url: r.url };
    f.addEventListener('load', () => { const l = ov.querySelector('.zgb-wa-load'); l && l.remove(); });
    f.src = r.url;
    ov.querySelector('.zgb-wa-x').onclick = closeWebApp;
    ov.querySelector('.zgb-wa-r').onclick = () => { f.src = wa.url; };
  }
  function closeWebApp() { if (!wa) return; const ov = wa.ov; wa = null; ov.classList.remove('show'); setTimeout(() => ov.remove(), 250); }
  ZG.openWebApp = openWebApp; ZG.closeWebApp = closeWebApp;
  const post = (type, data) => { if (wa && wa.f.contentWindow) wa.f.contentWindow.postMessage(JSON.stringify({ eventType: type, eventData: data || {} }), '*'); };
  window.addEventListener('message', e => {
    if (!wa || e.source !== wa.f.contentWindow) return;
    let d = e.data; try { if (typeof d === 'string') d = JSON.parse(d); } catch (_) { return; }
    if (!d || !d.eventType) return; const v = d.eventData || {};
    const vp = () => post('viewport_changed', { height: wa.ov.clientHeight - 48, is_state_stable: true, is_expanded: true });
    switch (d.eventType) {
      case 'web_app_ready': break;
      case 'web_app_close': closeWebApp(); break;
      case 'web_app_expand': vp(); break;
      case 'web_app_request_theme': post('theme_changed', { theme_params: THEME }); break;
      case 'web_app_request_viewport': vp(); break;
      case 'web_app_open_link': if (v.url) ZG.openUrl(v.url); break;
      case 'web_app_open_tg_link': if (v.path_full) ZG.openUrl('https://t.me' + v.path_full); break;
      case 'web_app_set_header_color': case 'web_app_set_background_color': if (v.color) wa.ov.querySelector('.zgb-wa-hdr').style.background = v.color; break;
      case 'web_app_setup_main_button': {
        const b = wa.ov.querySelector('.zgb-wa-main'); b.style.display = v.is_visible ? 'block' : 'none'; b.textContent = v.text || ''; if (v.color) b.style.background = v.color; if (v.text_color) b.style.color = v.text_color;
        b.disabled = v.is_active === false; b.onclick = () => post('main_button_pressed'); break;
      }
      case 'web_app_trigger_haptic_feedback': vib(v.type === 'impact' ? 12 : 20); break;
      case 'web_app_data_send': closeWebApp(); break;
      case 'web_app_request_phone': case 'web_app_request_write_access': post(d.eventType === 'web_app_request_phone' ? 'phone_requested' : 'write_access_requested', { status: 'cancelled' }); break;
      case 'web_app_read_text_from_clipboard': if (v.req_id) navigator.clipboard.readText().then(t => post('clipboard_text_received', { req_id: v.req_id, data: t })).catch(() => post('clipboard_text_received', { req_id: v.req_id, data: null })); break;
      default: break;
    }
  });

  /* ───────── reply keyboard panel ───────── */
  let kbHidden = false;
  function ensureKbEls() {
    if ($('zgReplyKb')) return;
    const bar = document.querySelector('.input-bar'); if (!bar) return;
    const kb = document.createElement('div'); kb.id = 'zgReplyKb'; kb.className = 'zgb-rkb'; bar.parentNode.insertBefore(kb, bar);
    const tg = document.createElement('button'); tg.className = 'ib'; tg.id = 'zgKbToggle'; tg.style.display = 'none'; tg.title = 'Keyboard';
    tg.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M20 5H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2zm-9 3h2v2h-2V8zm0 3h2v2h-2v-2zM8 8h2v2H8V8zm0 3h2v2H8v-2zM5 8h2v2H5V8zm0 3h2v2H5v-2zm2 5H5v-2h2v2zm9 0H8v-2h8v2zm3 0h-2v-2h2v2zm0-5h-2v-2h2v2zm0-3h-2V8h2v2z"/></svg>';
    tg.onclick = () => { kbHidden = !kbHidden; renderKb(); };
    const inp0 = $('msgInput'), att = $('attachBtn');
    if (inp0) { const wrap = inp0.parentNode; wrap.classList.add('zg-inwrap'); wrap.parentNode.insertBefore(tg, wrap.nextSibling); att && wrap.parentNode.insertBefore(att, tg.nextSibling); }
  }
  /* soft keyboard and reply keyboard never stack (same as Telegram) */
  document.addEventListener('focusin', e => { if (e.target.id === 'msgInput' && curKb && !kbHidden && matchMedia('(pointer:coarse)').matches) { kbHidden = true; renderKb(); } });
  document.addEventListener('input', e => { if (e.target.id !== 'msgInput') return; const bar = e.target.closest('.input-bar'); bar && bar.classList.toggle('zg-typing', !!e.target.value.trim()); });
  /* keep the newest message visible when the keyboards change the list height */
  const atEnd = new WeakMap(), watched = new WeakSet();
  const ro = window.ResizeObserver ? new ResizeObserver(list => list.forEach(x => { if (atEnd.get(x.target) !== false) x.target.scrollTop = x.target.scrollHeight; })) : null;
  function watchList() { const a = document.querySelector('.msgs'); if (!a || !ro || watched.has(a)) return; watched.add(a); a.addEventListener('scroll', () => atEnd.set(a, a.scrollHeight - a.scrollTop - a.clientHeight < 80), { passive: true }); ro.observe(a); }
  let curKb = null;
  function hideReplyKb(force) { if (force) { curKb = null; kbHidden = false; } renderKb(); }
  function scanKb() {
    const rows = [...document.querySelectorAll('.msgs .msg-row')];
    for (let i = rows.length - 1; i >= 0; i--) {
      const m = rows[i]._msg; if (!m || !m.markup) continue;
      if (m.markup.kind === 'reply') { return { msg: m, mk: m.markup }; }
      if (m.markup.kind === 'hide') return null;
      if (m.markup.kind === 'force') { const inp = $('msgInput'); inp && (inp.placeholder = m.markup.placeholder || inp.placeholder); return null; }
    }
    return null;
  }
  function renderKb() {
    ensureKbEls(); const box = $('zgReplyKb'), tg = $('zgKbToggle'); if (!box) return;
    const inp = $('msgInput');
    if (!curKb) { box.classList.remove('open'); box.innerHTML = ''; tg && (tg.style.display = 'none'); if (inp && inp.dataset.ph) { inp.placeholder = inp.dataset.ph; delete inp.dataset.ph; } return; }
    tg && (tg.style.display = '');
    if (inp) { if (!inp.dataset.ph) inp.dataset.ph = inp.placeholder; if (curKb.mk.placeholder) inp.placeholder = curKb.mk.placeholder; }
    box.innerHTML = curKb.mk.rows.map((rw, r) => `<div class="kb-row">${rw.map((b, c) => btnHtml(b, r, c, curKb.msg.id)).join('')}</div>`).join('');
    box.classList.toggle('open', !kbHidden);
    box.querySelectorAll('.kb-btn').forEach(el => el.onclick = () => press(curKb.mk.rows[+el.dataset.r][+el.dataset.c], curKb.msg, el));
  }
  let scanT = 0;
  function schedule() { clearTimeout(scanT); scanT = setTimeout(() => { const n = scanKb(); const same = n && curKb && n.msg.id === curKb.msg.id; if (!same) { curKb = n; kbHidden = false; renderKb(); } watchList(); updateStart(); }, 160); }
  new MutationObserver(schedule).observe(document.documentElement, { childList: true, subtree: true });

  /* ───────── START button, bot description, menu & command suggestions ───────── */
  async function botInfo(chat) {
    const id = String(chat.id); if (infoCache[id]) return infoCache[id];
    const p = api('bot-info', { chatId: chat.apiId || id }).then(r => r).catch(() => ({ isBot: false }));
    infoCache[id] = p; return p;
  }
  async function updateStart() {
    const ch = chatNow(); const bar = document.querySelector('.input-bar'); if (!bar) return;
    let st = $('zgStart');
    if (!ch || ch.type !== 'bot') { st && st.remove(); bar.classList.remove('zg-starting'); const mb = $('zgBotMenu'); mb && mb.remove(); const d = $('zgBotDesc'); d && d.remove(); return; }
    const msgs = document.querySelectorAll('.msgs .msg-row').length;
    const info = await botInfo(ch);
    if (!chatNow() || String(chatNow().id) !== String(ch.id)) return;
    if (msgs === 0 && !document.querySelector('.msgs .msg-skel, .msgs .msg-loading')) {
      if (!st) { st = document.createElement('button'); st.id = 'zgStart'; st.className = 'zgb-start'; bar.parentNode.insertBefore(st, bar); }
      st.textContent = L('START', 'شروع'); bar.classList.add('zg-starting');
      st.onclick = () => { vib(12); st.remove(); bar.classList.remove('zg-starting'); const inp = $('msgInput'); inp.value = '/start' + (ZG.startParam && ZG.startParam[String(ch.id)] ? ' ' + ZG.startParam[String(ch.id)] : ''); inp.dispatchEvent(new Event('input', { bubbles: true })); $('sendBtn').click(); };
      if (info && info.description && !$('zgBotDesc')) { const d = document.createElement('div'); d.id = 'zgBotDesc'; d.className = 'zgb-desc'; d.innerHTML = `<b>${L('What can this bot do?', 'این ربات چه کاری می‌تواند انجام دهد؟')}</b><div>${E(info.description).replace(/\n/g, '<br>')}</div>`; const host = document.querySelector('.msgs'); host && host.parentNode.insertBefore(d, host); }
    } else { st && st.remove(); bar.classList.remove('zg-starting'); const d = $('zgBotDesc'); d && d.remove(); }
    // Menu button
    if (info && info.isBot && (info.commands.length || info.menu) && !$('zgBotMenu')) {
      const b = document.createElement('button'); b.id = 'zgBotMenu'; b.className = 'zgb-menu';
      b.innerHTML = `<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M3 6h18v2H3zm0 5h18v2H3zm0 5h18v2H3z"/></svg><span>${E(info.menu ? info.menu.text || 'Menu' : L('Menu', 'منو'))}</span>`;
      b.onclick = () => { vib(8); if (info.menu && info.menu.url) openWebApp({ chatId: ch.apiId || ch.id, url: info.menu.url, menu: true, title: ch.name }); else openCommands(ch, info); };
      const emo = $('emojiBtn'); emo && emo.parentNode.insertBefore(b, emo);
    }
  }
  function openCommands(ch, info) {
    const ov = document.createElement('div'); ov.className = 'zgb-sheet-ov';
    ov.innerHTML = `<div class="zgb-sheet"><div class="zgb-sheet-t">${E(ch.name)}</div>${info.commands.map(c => `<div class="zgb-cmd" data-c="${E(c.command)}"><b>/${E(c.command)}</b><span>${E(c.description)}</span></div>`).join('')}</div>`;
    ov.addEventListener('click', e => { const c = e.target.closest('.zgb-cmd'); if (c) { const inp = $('msgInput'); inp.value = '/' + c.dataset.c; inp.dispatchEvent(new Event('input', { bubbles: true })); $('sendBtn').click(); } if (c || e.target === ov) { ov.classList.remove('show'); setTimeout(() => ov.remove(), 200); } });
    document.body.appendChild(ov); requestAnimationFrame(() => ov.classList.add('show'));
  }
  // "/" autocomplete
  document.addEventListener('input', async e => {
    if (!e.target || e.target.id !== 'msgInput') return;
    const ch = chatNow(); let pop = $('zgCmdPop');
    const v = e.target.value;
    if (!ch || !/^\/[\w]*$/.test(v)) { pop && pop.remove(); return; }
    const info = ch.type === 'bot' ? await botInfo(ch) : null; if (!info || !info.commands || !info.commands.length) { pop && pop.remove(); return; }
    const q = v.slice(1).toLowerCase(); const list = info.commands.filter(c => c.command.toLowerCase().startsWith(q)).slice(0, 6);
    if (!list.length) { pop && pop.remove(); return; }
    if (!pop) { pop = document.createElement('div'); pop.id = 'zgCmdPop'; pop.className = 'zgb-cmdpop'; const bar = document.querySelector('.input-bar'); bar.parentNode.insertBefore(pop, bar); }
    pop.innerHTML = list.map(c => `<div class="zgb-cmd" data-c="${E(c.command)}"><b>/${E(c.command)}</b><span>${E(c.description)}</span></div>`).join('');
    pop.onclick = ev => { const c = ev.target.closest('.zgb-cmd'); if (!c) return; e.target.value = '/' + c.dataset.c; pop.remove(); e.target.focus(); };
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { const p = $('zgCmdPop'); if (p) { p.remove(); e.stopPropagation(); } if (wa) closeWebApp(); } }, true);

  ZG.onChatOpen && ZG.onChatOpen(() => { curKb = null; kbHidden = false; const m = $('zgBotMenu'); m && m.remove(); const s = $('zgStart'); s && s.remove(); const d = $('zgBotDesc'); d && d.remove(); const p = $('zgCmdPop'); p && p.remove(); renderKb(); schedule(); });
  ZG.startParam = ZG.startParam || {};
})();
