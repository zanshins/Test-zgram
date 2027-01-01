/* Zgram v4 — chat list, folders, archive, global search, chat opening, create/join */
(function () {
  'use strict';
  const t = (k, v) => ZG.t(k, v), E = s => ZG.esc(s);
  const fa = () => S.lang === 'fa';

  ZG.addStrings({
    en: {
      f_all: 'All', f_unread: 'Unread', f_user: 'Personal', f_group: 'Groups', f_channel: 'Channels', f_bot: 'Bots',
      archived: 'Archived chats', archive: 'Archive', unarchive: 'Unarchive', pin: 'Pin', unpin: 'Unpin', mute: 'Mute', unmute: 'Unmute',
      mark_read: 'Mark as read', mark_unread: 'Mark as unread', del_chat: 'Delete chat', leave: 'Leave', clear_hist: 'Clear history',
      no_chats: 'No chats here yet', no_results: 'Nothing found', search_ph: 'Search chats, channels, people…',
      g_chats: 'Your chats', g_channels: 'Channels', g_groups: 'Groups', g_people: 'People', g_bots: 'Bots', g_posts: 'Public posts',
      searching: 'Searching Telegram…', join: 'Join', joined: 'Joined', members: 'members', subscribers: 'subscribers', open: 'Open',
      new_group: 'New group', new_channel: 'New channel', join_link: 'Join by link', create: 'Create', cancel: 'Cancel',
      title: 'Title', about: 'Description (optional)', add_members: 'Add members', link_ph: 'Username or t.me link',
      done: 'Done', online: 'online', last_seen: 'last seen {t}', recently: 'last seen recently', within_week: 'last seen within a week',
      within_month: 'last seen within a month', long_ago: 'last seen a long time ago', bot_lbl: 'bot', sure: 'Are you sure?',
      del_confirm: 'This chat will be removed from your list.', clear_confirm: 'Your message history will be cleared.', delete: 'Delete',
      yes: 'Yes', joined_ok: 'Joined', left_ok: 'Left', created: 'Created', preview_hint: 'You are previewing this chat', typing: 'typing…',
      you: 'You', today: 'today', yesterday: 'yesterday',
    },
    fa: {
      f_all: 'همه', f_unread: 'خوانده‌نشده', f_user: 'شخصی', f_group: 'گروه‌ها', f_channel: 'کانال‌ها', f_bot: 'ربات‌ها',
      archived: 'چت‌های بایگانی‌شده', archive: 'بایگانی', unarchive: 'خروج از بایگانی', pin: 'سنجاق', unpin: 'برداشتن سنجاق', mute: 'بی‌صدا', unmute: 'با صدا',
      mark_read: 'علامت خوانده‌شده', mark_unread: 'علامت خوانده‌نشده', del_chat: 'حذف چت', leave: 'ترک', clear_hist: 'پاک کردن تاریخچه',
      no_chats: 'هنوز چتی اینجا نیست', no_results: 'چیزی پیدا نشد', search_ph: 'جستجوی چت، کانال و افراد…',
      g_chats: 'چت‌های شما', g_channels: 'کانال‌ها', g_groups: 'گروه‌ها', g_people: 'افراد', g_bots: 'ربات‌ها', g_posts: 'پست‌های عمومی',
      searching: 'در حال جستجو در تلگرام…', join: 'عضویت', joined: 'عضو هستید', members: 'عضو', subscribers: 'مشترک', open: 'باز کردن',
      new_group: 'گروه جدید', new_channel: 'کانال جدید', join_link: 'عضویت با لینک', create: 'ساخت', cancel: 'انصراف',
      title: 'عنوان', about: 'توضیحات (اختیاری)', add_members: 'افزودن عضو', link_ph: 'نام‌کاربری یا لینک t.me',
      done: 'انجام شد', online: 'آنلاین', last_seen: 'آخرین بازدید {t}', recently: 'آخرین بازدید به‌تازگی', within_week: 'آخرین بازدید در هفته گذشته',
      within_month: 'آخرین بازدید در ماه گذشته', long_ago: 'آخرین بازدید خیلی وقت پیش', bot_lbl: 'ربات', sure: 'مطمئن هستید؟',
      del_confirm: 'این چت از فهرست شما حذف می‌شود.', clear_confirm: 'تاریخچه پیام‌های شما پاک می‌شود.', delete: 'حذف',
      yes: 'بله', joined_ok: 'عضو شدید', left_ok: 'خارج شدید', created: 'ساخته شد', preview_hint: 'در حال پیش‌نمایش این چت هستید', typing: 'در حال نوشتن…',
      you: 'شما', today: 'امروز', yesterday: 'دیروز',
    },
  });

  const st = ZG.st = { folders: [], arch: [], archView: false, gres: null, gq: '', gLoading: false, previews: {}, info: {}, animate: true, hooks: { open: [], info: [] } };
  ZG.onChatOpen = fn => st.hooks.open.push(fn);
  ZG.onChatInfo = fn => st.hooks.info.push(fn);

  /* ───── helpers ───── */
  ZG.act = async function (ep, body, quiet) {
    const r = await api(ep, body || {});
    if (r && r.error) { if (!quiet) toast('⚠️ ' + r.error); return null; }
    return r || {};
  };
  ZG.confirm = function (title, text, okLabel, danger) {
    return new Promise(res => {
      openModal(title, `<div style="font-size:14.5px;color:var(--text2);line-height:1.6;padding:4px 2px">${E(text)}</div>`,
        `<button class="modal-btn secondary" id="zgNo">${t('cancel')}</button><button class="modal-btn ${danger ? 'danger' : ''}" id="zgYes" style="${danger ? 'background:var(--red);color:#fff' : ''}">${E(okLabel || t('yes'))}</button>`);
      $('zgNo').onclick = () => { closeModal(); res(false); };
      $('zgYes').onclick = () => { closeModal(); res(true); };
    });
  };
  const peerKey = id => String(id);
  const findChat = id => { id = peerKey(id); return S.dialogs.find(c => c.id === id) || st.arch.find(c => c.id === id) || st.previews[id] || null; };
  ZG.findChat = findChat;
  // map preview ids to something the server can resolve
  const _api = window.api;
  window.api = function (ep, body = {}) {
    if (body && body.chatId != null) { const p = st.previews[String(body.chatId)]; if (p && p.apiId) body = { ...body, chatId: p.apiId }; }
    return _api(ep, body);
  };
  const TYPE_ICO = { channel: IC_INLINE.channel, group: IC_INLINE.group, bot: IC_INLINE.bot };
  const VERIFIED = '<svg class="ci-ver" viewBox="0 0 24 24" width="15" height="15"><path fill="var(--blue)" d="M12 1l2.6 2 3.2-.2 1.2 3 2.8 1.6-.8 3.1L22 12l-1.2 1.9.8 3.1-2.8 1.6-1.2 3-3.2-.2L12 23l-2.6-2-3.2.2-1.2-3-2.8-1.6.8-3.1L2 12l1.2-1.9-.8-3.1 2.8-1.6 1.2-3 3.2.2z"/><path fill="#fff" d="M10.6 15.6L7.5 12.5l1.1-1.1 2 2 4.8-4.8 1.1 1.1z"/></svg>';
  const MUTE_ICO = '<svg viewBox="0 0 24 24" width="14" height="14"><path fill="currentColor" d="M16.5 12A4.5 4.5 0 0014 8v2.2l2.5 2.5V12zM19 12c0 .9-.2 1.8-.5 2.6l1.5 1.5A9 9 0 0021 12a9 9 0 00-6-8.5v2.1A7 7 0 0119 12zM3.3 3L2 4.3 6.7 9H3v6h4l5 5v-6.7l4.3 4.3c-.7.5-1.4.9-2.3 1.1v2.1a9 9 0 003.7-1.8l2 2 1.3-1.3L3.3 3zM12 4L9.9 6.1 12 8.2V4z"/></svg>';
  const ARCH_ICO = IC.archive;

  /* ───── folder logic ───── */
  function inFolder(f, c) {
    if (f.excluded.includes(c.id)) return false;
    if (f.peers.includes(c.id)) return true;
    const fl = f.flags || {};
    if (fl.excludeMuted && c.muted) return false;
    if (fl.excludeRead && !c.unreadCount && !c.markedUnread) return false;
    return (fl.contacts && c.type === 'user' && c.isContact) || (fl.nonContacts && c.type === 'user' && !c.isContact) ||
      (fl.groups && c.type === 'group') || (fl.broadcasts && c.type === 'channel') || (fl.bots && c.type === 'bot');
  }
  function filtered(list, filter) {
    if (filter === 'unread') return list.filter(c => c.unreadCount > 0 || c.markedUnread);
    if (['user', 'group', 'channel', 'bot'].includes(filter)) return list.filter(c => c.type === filter);
    if (String(filter).startsWith('folder:')) {
      const f = st.folders.find(x => 'folder:' + x.id === filter);
      if (f) return list.filter(c => inFolder(f, c));
    }
    return list;
  }

  /* ───── filter tabs ───── */
  function buildTabs() {
    const bar = $('filtersBar'); if (!bar) return;
    const base = ['all', 'unread', 'user', 'group', 'channel', 'bot'];
    const unreadAll = S.dialogs.filter(c => c.unreadCount > 0 && !c.muted).length;
    let h = base.map(k => `<button class="pill${S.filter === k ? ' on' : ''}" data-f="${k}">${t('f_' + k)}${k === 'unread' && unreadAll ? `<i class="pill-n">${unreadAll}</i>` : ''}</button>`).join('');
    if (st.folders.length) h += '<span class="pill-sep"></span>';
    h += st.folders.map(f => `<button class="pill${S.filter === 'folder:' + f.id ? ' on' : ''}" data-f="folder:${f.id}">${E(f.emoji && f.emoji.length < 4 ? f.emoji + ' ' : '')}${E(f.title)}</button>`).join('');
    h += '<i class="pill-ind"></i>';
    bar.innerHTML = h;
    moveIndicator();
  }
  function moveIndicator(smooth) {
    const bar = $('filtersBar'); if (!bar) return;
    const on = bar.querySelector('.pill.on'), ind = bar.querySelector('.pill-ind'); if (!on || !ind) return;
    ind.style.transition = smooth ? '' : 'none';
    ind.style.width = on.offsetWidth + 'px'; ind.style.transform = `translateX(${on.offsetLeft}px)`;
    const target = on.offsetLeft - (bar.clientWidth - on.offsetWidth) / 2;
    if (smooth) bar.scrollTo({ left: S.lang === 'fa' ? target : target, behavior: ZG.reduced() ? 'auto' : 'smooth' });
  }

  /* ───── dialog list ───── */
  function rowHTML(ch, i) {
    const badge = ch.unreadCount ? `<span class="badge${ch.muted ? ' muted' : ''}">${ch.unreadCount > 99 ? '99+' : ch.unreadCount}</span>` : (ch.markedUnread ? '<span class="badge dot"></span>' : '');
    const pin = ch.pinned && !ch.unreadCount ? `<span class="ci-pin">${IC.pin}</span>` : '';
    const tick = ch.lastOut ? (ch.read ? '<span class="ci-tick read">✓✓</span>' : '<span class="ci-tick">✓</span>') : '';
    const active = S.activeChat === ch.id;
    const from = ch.fromName ? `<b class="ci-from">${E(ch.fromName)}:</b> ` : (ch.lastOut && ch.message ? `<b class="ci-from">${t('you')}:</b> ` : '');
    const left = `<button class="ci-act a-pin" data-act="pin">${IC.pin}<span>${ch.pinned ? t('unpin') : t('pin')}</span></button>`;
    const right = `<button class="ci-act a-mute" data-act="mute">${ch.muted ? IC.bell : MUTE_ICO.replace('width="14" height="14"','width="22" height="22"')}<span>${ch.muted ? t('unmute') : t('mute')}</span></button>
      <button class="ci-act a-arch" data-act="archive">${ARCH_ICO}<span>${st.archView ? t('unarchive') : t('archive')}</span></button>
      <button class="ci-act a-del" data-act="delete">${IC.trash}<span>${t('delete')}</span></button>`;
    return `<div class="ci-wrap" data-id="${E(ch.id)}" style="--i:${Math.min(i, 14)}">
      <div class="ci-acts l">${left}</div><div class="ci-acts r">${right}</div>
      <div class="ci${active ? ' active' : ''}${ch.unreadCount ? ' has-unread' : ''}" data-id="${E(ch.id)}">
        <div class="ci-av">${avatarBlock(ch.id, ch.name)}${ch.online ? '<div class="online-dot"></div>' : ''}</div>
        <div class="ci-body">
          <div class="ci-top"><span class="ci-name">${TYPE_ICO[ch.type] || ''}<span class="ci-nm">${E(ch.name)}</span>${ch.verified ? VERIFIED : ''}${ch.muted ? `<span class="ci-mute">${MUTE_ICO}</span>` : ''}</span>
            <span class="ci-time${ch.unreadCount ? ' unread' : ''}">${tick}${ch.date ? fmtDate(ch.date) : ''}</span></div>
          <div class="ci-bot"><span class="ci-preview">${from}${E(ch.message || '')}</span><div class="ci-badges">${pin}${badge}</div></div>
        </div></div></div>`;
  }
  function globalHTML() {
    const g = st.gres, q = S.search.trim();
    if (!q) return '';
    if (st.gLoading && !g) return `<div class="g-load"><div class="spin2"></div>${t('searching')}</div>`;
    if (!g) return '';
    const card = c => {
      const sub = c.type === 'user' || c.type === 'bot' ? (c.username ? '@' + c.username : '') :
        [c.username ? '@' + c.username : '', c.membersCount ? c.membersCount.toLocaleString() + ' ' + t(c.type === 'channel' ? 'subscribers' : 'members') : ''].filter(Boolean).join(' · ');
      const btn = (c.type === 'channel' || c.type === 'group') ? (c.joined ? `<span class="g-joined">${t('joined')}</span>` : `<button class="g-join" data-join="${E(c.id)}">${t('join')}</button>`) : '';
      return `<div class="g-item" data-gid="${E(c.id)}"><div class="ci-av">${avatarBlock(c.id, c.name)}</div>
        <div class="g-body"><div class="g-name"><span>${E(c.name)}</span>${c.verified ? VERIFIED : ''}</div><div class="g-sub">${E(sub)}</div></div>${btn}</div>`;
    };
    const sec = (k, items, fn) => items && items.length ? `<div class="g-sec">${t(k)}</div>${items.map(fn || card).join('')}` : '';
    const post = p => `<div class="g-item g-post" data-gid="${E(p.chatId)}" data-post="${p.msgId}"><div class="ci-av">${avatarBlock(p.chatId, p.chatName)}</div>
      <div class="g-body"><div class="g-name"><span>${E(p.chatName)}</span><small>${fmtDate(p.date)}</small></div><div class="g-sub two">${E(p.text)}</div></div></div>`;
    return sec('g_channels', g.channels) + sec('g_groups', g.groups) + sec('g_people', g.people) + sec('g_bots', g.bots) + sec('g_posts', g.posts, post) +
      (!(g.channels.length + g.groups.length + g.people.length + g.bots.length + g.posts.length) ? `<div class="g-empty">${t('no_results')}</div>` : '');
  }
  window.renderDialogs = function (filter = S.filter, search = S.search) {
    const list = $('chatList'); if (!list) return;
    buildTabsIfNeeded();
    const q = (search || '').trim().toLowerCase();
    const src = st.archView ? st.arch : S.dialogs;
    let chats = q ? src.filter(c => c.name.toLowerCase().includes(q) || (c.username || '').toLowerCase().includes(q)) : filtered(src, filter);
    chats = chats.slice().sort((a, b) => (b.pinned - a.pinned) || (b.date - a.date));
    let h = '';
    if (st.archView && !q) h += `<button class="arch-back" data-act="arch-back">${IC.back}<span>${t('archived')}</span></button>`;
    else if (!q && st.arch.length && !String(filter).startsWith('folder:') && ['all', 'unread'].includes(filter)) {
      const unr = st.arch.reduce((n, c) => n + (c.unreadCount && !c.muted ? c.unreadCount : 0), 0);
      h += `<div class="ci-wrap arch-row"><div class="ci" data-act="arch-open"><div class="ci-av arch-av">${ARCH_ICO}</div><div class="ci-body"><div class="ci-top"><span class="ci-name"><span class="ci-nm">${t('archived')}</span></span></div>
        <div class="ci-bot"><span class="ci-preview">${E(st.arch.slice(0, 3).map(c => c.name).join(', '))}</span>${unr ? `<span class="badge muted">${unr}</span>` : ''}</div></div></div></div>`;
    }
    if (q) h += `<div class="g-sec first">${t('g_chats')}</div>`;
    h += chats.length ? chats.map(rowHTML).join('') : (q ? '' : `<div class="empty-list"><div class="el-ico">${IC.chat}</div>${t('no_chats')}</div>`);
    if (q) h += globalHTML();
    if (finger.down && !st.animate) { finger.dirty = true; return; } // redraw after the touch ends
    const keep = list.scrollTop;
    list.classList.toggle('anim', st.animate && !ZG.reduced()); st.animate = false;
    patchList(list, h);
    if (list._q === q) list.scrollTop = keep; list._q = q;
  };
  /* Keep every row whose markup did not change: no avatar flicker, no lost taps. */
  function patchList(list, html) {
    const tpl = document.createElement('template'); tpl.innerHTML = html;
    const key = n => n.classList.contains('ci-wrap') ? 'c:' + (n.dataset.id || 'arch') : '';
    const old = new Map(); [...list.children].forEach(n => { const k = key(n); if (k) old.set(k, n); });
    const fresh = [];
    const next = [...tpl.content.children].map(n => {
      const k = key(n), sig = n.outerHTML.replace(/ style="--i:\d+"/, ''), prev = k && old.get(k);
      if (prev && prev._sig === sig) return prev;
      n._sig = sig; fresh.push(n); return n;
    });
    next.forEach((n, i) => { if (list.children[i] !== n) list.insertBefore(n, list.children[i] || null); });
    while (list.children.length > next.length) list.lastElementChild.remove();
    fresh.forEach(n => hydrateAvatars(n));
  }
  const finger = { down: false, dirty: false, t: 0 };
  document.addEventListener('touchstart', e => { if (e.target.closest && e.target.closest('#chatList')) { finger.down = true; clearTimeout(finger.t); } }, { capture: true, passive: true });
  const lift = () => { if (!finger.down) return; clearTimeout(finger.t); finger.t = setTimeout(() => { finger.down = false; if (finger.dirty) { finger.dirty = false; renderDialogs(); } }, 350); };
  ['touchend', 'touchcancel'].forEach(n => document.addEventListener(n, lift, { capture: true, passive: true }));
  let tabsSig = '';
  function buildTabsIfNeeded() {
    const sig = [S.lang, S.filter, st.folders.map(f => f.id + f.title).join(), S.dialogs.filter(c => c.unreadCount > 0 && !c.muted).length].join('|');
    if (sig !== tabsSig) { tabsSig = sig; buildTabs(); }
  }

  /* ───── loaders ───── */
  async function loadFolders() { const r = await ZG.act('folders', {}, true); if (r && r.folders) { st.folders = r.folders; tabsSig = ''; renderDialogs(); } }
  async function loadArchive() { const r = await ZG.act('dialogs', { archived: true, limit: 60 }, true); if (r && r.dialogs) { st.arch = r.dialogs.map(d => ({ ...d, archived: true })); renderDialogs(); } }
  async function refreshDialogs() {
    if (document.hidden || !S.session || !$('chatList')) return;
    const r = await ZG.act('dialogs', { limit: 60 }, true); if (!r || !r.dialogs) return;
    r.dialogs.forEach(d => { if (S.activeChat === d.id) { d.unreadCount = 0; } });
    const before = S.dialogs.find(d => d.id === S.activeChat), after = r.dialogs.find(d => d.id === S.activeChat);
    S.dialogs = r.dialogs; writeDialogCache(r.dialogs);
    if (after && (!before || after.date > before.date || after.message !== before.message)) ZG.pollNow && ZG.pollNow();
    const l = $('chatList');
    if (l && !l.querySelector('.ci-wrap.swiping') && !S.search) renderDialogs();
  }
  ZG.refreshDialogs = refreshDialogs;

  const _initApp = window.initApp;
  window.initApp = async function () {
    await _initApp.apply(this, arguments);
    loadFolders(); loadArchive();
    clearInterval(st.dlgTimer); st.dlgTimer = setInterval(refreshDialogs, 5000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) refreshDialogs(); });
  };

  /* ───── global search ───── */
  let gTimer = null, gSeq = 0;
  function onSearchInput() {
    const q = S.search.trim();
    clearTimeout(gTimer);
    if (q.length < 2) { st.gres = null; st.gLoading = false; return; }
    st.gLoading = true;
    gTimer = setTimeout(async () => {
      const seq = ++gSeq;
      const r = await ZG.act('search-global', { query: q }, true);
      if (seq !== gSeq) return;
      st.gLoading = false; st.gq = q;
      st.gres = r && !r.error ? r : { people: [], channels: [], groups: [], bots: [], posts: [] };
      if (S.search.trim() === q) renderDialogs();
    }, 380);
  }

  async function previewFromCard(c, msgId) {
    const id = peerKey(c.id);
    if (!findChat(id)) {
      st.previews[id] = { id, name: c.name, type: c.type, username: c.username || '', verified: c.verified, membersCount: c.membersCount, preview: true, unreadCount: 0, apiId: c.username ? '@' + c.username : id, isMember: !!c.joined };
    }
    st.focusMsg = msgId || null;
    $('searchInput').value = ''; S.search = ''; $('searchClear').classList.add('hidden'); st.gres = null;
    renderDialogs();
    openChat(id);
  }
  ZG.openCard = previewFromCard;
  async function joinCard(id, btn) {
    const g = st.gres; let card = null;
    for (const k of ['channels', 'groups', 'people', 'bots']) (g[k] || []).forEach(c => { if (c.id === id) card = c; });
    if (!card) return;
    btn.disabled = true; btn.classList.add('busy');
    const r = await ZG.act('join', card.username ? { target: '@' + card.username } : { chatId: card.apiId || card.id });
    if (r) {
      card.joined = true; toast('✓ ' + t('joined_ok'));
      if (st.previews[id]) { st.previews[id].isMember = true; }
      refreshDialogs(); renderDialogs();
    } else { btn.disabled = false; btn.classList.remove('busy'); }
  }

  /* ───── dialog actions ───── */
  function apiChatId(c) { return c.id; }
  async function doPin(c) { const r = await ZG.act('pin-dialog', { chatId: apiChatId(c), pin: !c.pinned }); if (r) { c.pinned = !c.pinned; renderDialogs(); toast(c.pinned ? t('pin') : t('unpin')); } }
  async function doMute(c) { const r = await ZG.act('mute', { chatId: apiChatId(c), until: c.muted ? 0 : 1 }); if (r) { c.muted = !c.muted; renderDialogs(); toast(c.muted ? t('mute') : t('unmute')); } }
  async function doArchive(c) {
    const to = !c.archived; const r = await ZG.act('archive', { chatId: apiChatId(c), archive: to }); if (!r) return;
    c.archived = to;
    if (to) { S.dialogs = S.dialogs.filter(x => x.id !== c.id); st.arch.unshift(c); if (S.activeChat === c.id) ZG.closeChat(); }
    else { st.arch = st.arch.filter(x => x.id !== c.id); S.dialogs.unshift(c); if (!st.arch.length) st.archView = false; }
    renderDialogs(); toast(to ? t('archive') : t('unarchive'));
  }
  async function doRead(c, unread) {
    const r = await ZG.act(unread ? 'mark-unread' : 'mark-read', { chatId: apiChatId(c), unread: true }); if (!r) return;
    if (unread) c.markedUnread = true; else { c.unreadCount = 0; c.markedUnread = false; }
    renderDialogs();
  }
  async function doDelete(c) {
    const lv = c.type === 'channel' || c.type === 'group';
    if (!await ZG.confirm(lv ? t('leave') : t('del_chat'), t('del_confirm'), lv ? t('leave') : t('delete'), true)) return;
    const r = await ZG.act('delete-chat', { chatId: apiChatId(c) }); if (!r) return;
    S.dialogs = S.dialogs.filter(x => x.id !== c.id); st.arch = st.arch.filter(x => x.id !== c.id);
    if (S.activeChat === c.id) ZG.closeChat();
    renderDialogs(); toast('✓');
  }
  async function doClear(c) {
    if (!await ZG.confirm(t('clear_hist'), t('clear_confirm'), t('clear_hist'), true)) return;
    const r = await ZG.act('clear-history', { chatId: apiChatId(c) }); if (!r) return;
    if (S.activeChat === c.id) { S.messages[c.id] = []; renderMessages(c.id); }
    c.message = ''; renderDialogs(); toast('✓');
  }
  ZG.chatActions = { pin: doPin, mute: doMute, archive: doArchive, read: doRead, del: doDelete, clear: doClear };

  window.chatCtxMenu = function (e, chatId) {
    if (e.preventDefault) e.preventDefault();
    const c = findChat(chatId); if (!c) return;
    const ctx = $('ctxMenu'), id = E(c.id);
    const unreadLike = c.unreadCount > 0 || c.markedUnread;
    ctx.className = 'ctx-menu';
    ctx.innerHTML = `
      <button class="ctx-item" data-a="read">${IC.mark}${unreadLike ? t('mark_read') : t('mark_unread')}</button>
      <button class="ctx-item" data-a="pin">${IC.pin}${c.pinned ? t('unpin') : t('pin')}</button>
      <button class="ctx-item" data-a="mute">${c.muted ? IC.unmute : IC.mute}${c.muted ? t('unmute') : t('mute')}</button>
      <button class="ctx-item" data-a="archive">${ARCH_ICO}${c.archived ? t('unarchive') : t('archive')}</button>
      <div class="ctx-sep"></div>
      <button class="ctx-item" data-a="clear">${IC.trash}${t('clear_hist')}</button>
      <button class="ctx-item danger" data-a="del">${IC.trash}${c.type === 'channel' || c.type === 'group' ? t('leave') : t('del_chat')}</button>`;
    ctx.onclick = ev => {
      const b = ev.target.closest('[data-a]'); if (!b) return; hideCtx();
      ({ read: () => doRead(c, !unreadLike), pin: () => doPin(c), mute: () => doMute(c), archive: () => doArchive(c), clear: () => doClear(c), del: () => doDelete(c) })[b.dataset.a]();
    };
    posCtx(ctx, e.clientX != null ? e : { clientX: e.x, clientY: e.y });
  };
  window.togglePin = id => { const c = findChat(id); if (c) doPin(c); };
  window.toggleMute = id => { const c = findChat(id); if (c) doMute(c); };

  /* ───── open / close chat ───── */
  function fmtSeen(i) {
    if (i.online) return t('online');
    if (i.lastSeenTs) {
      const d = new Date(i.lastSeenTs * 1000), now = new Date(), same = d.toDateString() === now.toDateString();
      const y = new Date(now - 864e5).toDateString() === d.toDateString();
      const hm = fmtTime(i.lastSeenTs);
      return t('last_seen', { t: same ? (fa() ? 'امروز ' : 'today at ') + hm : y ? (fa() ? 'دیروز ' : 'yesterday at ') + hm : d.toLocaleDateString(fa() ? 'fa' : 'en', { month: 'short', day: 'numeric' }) });
    }
    return ({ recently: t('recently'), 'within a week': t('within_week'), 'within a month': t('within_month'), 'long ago': t('long_ago'), bot: t('bot_lbl') })[i.statusText] || '';
  }
  function setSub(chat, info) {
    const el = $('chatHdrSub'); if (!el) return;
    let s = '';
    if (chat.type === 'user' || chat.type === 'bot') s = info ? fmtSeen(info) : '';
    else { const n = (info && info.membersCount) || chat.membersCount; s = n ? n.toLocaleString(fa() ? 'fa' : 'en') + ' ' + t(chat.type === 'channel' ? 'subscribers' : 'members') : (chat.type === 'channel' ? t('f_channel') : t('f_group')); }
    el.textContent = s; el.classList.toggle('online', !!(info && info.online));
  }
  function applyAccess(chat, info) {
    const cv = $('chatView'); if (!cv) return;
    const member = chat.preview ? !!(info ? info.isMember : chat.isMember) : true;
    const canWrite = info ? info.canWrite !== false : true;
    let bar = $('joinBar');
    if (!bar) { bar = document.createElement('div'); bar.id = 'joinBar'; bar.className = 'join-bar hidden'; cv.appendChild(bar); }
    const ib = cv.querySelector('.input-bar');
    if (!member) { bar.innerHTML = `<button class="join-btn" id="joinNow">${t('join')}</button>`; bar.className = 'join-bar'; ib.style.display = 'none'; $('joinNow').onclick = () => joinFromBar(chat); }
    else if (!canWrite && chat.type === 'channel') { bar.innerHTML = `<button class="join-btn ghost" id="muteNow">${chat.muted ? IC.unmute + t('unmute') : IC.mute + t('mute')}</button>`; bar.className = 'join-bar'; ib.style.display = 'none'; $('muteNow').onclick = async () => { await doMute(chat); applyAccess(chat, info); }; }
    else { bar.className = 'join-bar hidden'; ib.style.display = ''; }
  }
  async function joinFromBar(chat) {
    const b = $('joinNow'); b.disabled = true; b.classList.add('busy');
    const r = await ZG.act('join', chat.username ? { target: '@' + chat.username } : { chatId: chat.apiId || chat.id });
    if (!r) { b.disabled = false; b.classList.remove('busy'); return; }
    chat.isMember = true; if (st.info[chat.id]) st.info[chat.id].isMember = true;
    toast('✓ ' + t('joined_ok')); applyAccess(chat, st.info[chat.id]); refreshDialogs();
  }
  async function loadInfo(chat) {
    const id = chat.id, r = await ZG.act('chat-info', { chatId: id }, true);
    if (!r || S.activeChat !== id) return;
    st.info[id] = r; setSub(chat, r); applyAccess(chat, r);
    if (r.verified != null) chat.verified = r.verified;
    st.hooks.info.forEach(fn => { try { fn(chat, r); } catch (e) { console.error(e); } });
  }
  ZG.loadInfo = loadInfo;

  let openSeq = 0;
  window.openChat = async function (chatId) {
    chatId = peerKey(chatId);
    const chat = findChat(chatId); if (!chat) return;
    const seq = ++openSeq, wasOpen = S.activeChat === chatId;
    S.activeChat = chatId; S.activeChatObj = chat;
    if (!chat.preview) { if (chat.unreadCount || chat.markedUnread) ZG.act('mark-read', { chatId }, true); chat.unreadCount = 0; chat.markedUnread = false; }
    qA('.ci.active').forEach(x => x.classList.remove('active')); q(`.ci[data-id="${CSS.escape(chatId)}"]`)?.classList.add('active');
    const av = $('chatHdrAv');
    av.innerHTML = avatarBlock(chat.id, chat.name); hydrateAvatars(av);
    $('chatHdrName').innerHTML = E(chat.name) + (chat.verified ? VERIFIED : '');
    setSub(chat, st.info[chatId]); applyAccess(chat, st.info[chatId]);
    $('emptyState').style.display = 'none';
    $('chatView').classList.add('open'); $('ca').classList.add('slide-in'); $('sb').classList.add('slide-out');
    document.body.classList.add('chat-open');
    const area = $('msgs');
    const cached = !st.focusMsg && !(S.gap && S.gap[chatId]) && (S.messages[chatId] || []).filter(m => !m.pending).slice(-60);
    const instant = !wasOpen && cached && cached.length > 0;
    if (instant) { S.messages[chatId] = cached; renderMessages(chatId); }
    else if (!wasOpen) { area.innerHTML = '<div class="msg-skel">' + Array.from({ length: 7 }, (_, i) => `<div class="sk ${i % 3 === 1 ? 'o' : 'i'}" style="width:${38 + (i * 17) % 40}%"></div>`).join('') + '</div>'; }
    st.hooks.open.forEach(fn => { try { fn(chat); } catch (e) { console.error(e); } });
    loadInfo(chat);
    let askedAt = Date.now(), res = await api('messages', { chatId, limit: 50 });
    if (res.error && S.dialogsReady) { await S.dialogsReady; askedAt = Date.now(); res = await api('messages', { chatId, limit: 50 }); } // right after a cold start
    if (seq !== openSeq) return;
    if (res.error) { if (instant) toast('⚠️ ' + res.error); else area.innerHTML = `<div class="msg-loading" style="color:var(--red)">${E(res.error)}</div>`; return; }
    if (S.gap) delete S.gap[chatId];
    const overlaps = instant && (res.messages || []).some(m => cached.some(c => c.id === m.id));
    if (overlaps) { ZG.mergeLatest(chatId, res.messages, true, askedAt); renderDialogs(); return; }
    S.messages[chatId] = res.messages || [];
    S.lastMsgIds[chatId] = res.messages && res.messages.length ? Math.max(...res.messages.map(m => Number(m.id) || 0)) : 0;
    renderMessages(chatId);
    if (st.focusMsg) { const id = st.focusMsg; st.focusMsg = null; setTimeout(() => ZG.jumpToMsg && ZG.jumpToMsg(id), 120); }
    if (matchMedia('(hover:hover)').matches) $('msgInput').focus();
    renderDialogs();
  };
  function closeChatUIImpl() {
    $('ca').classList.remove('slide-in'); $('sb').classList.remove('slide-out');
    $('chatView').classList.remove('open'); $('emptyState').style.display = '';
    document.body.classList.remove('chat-open');
    S.activeChat = null; S.activeChatObj = null; openSeq++;
    q('.ci.active') && qA('.ci.active').forEach(x => x.classList.remove('active'));
  }
  ZG.closeChat = closeChatUIImpl;

  /* ───── create / join ───── */
  ZG.openCreate = openCreate;
  function openCreate(kind) {
    const isG = kind === 'group';
    const users = S.dialogs.filter(c => c.type === 'user');
    const members = isG ? `<div class="lbl" style="margin-top:12px">${t('add_members')}</div><div class="mem-pick">${users.map(u => `<label class="mem-row"><input type="checkbox" value="${E(u.id)}"><div class="ci-av sm">${avatarBlock(u.id, u.name)}</div><span>${E(u.name)}</span></label>`).join('')}</div>` : '';
    openModal(t(isG ? 'new_group' : 'new_channel'), `<label class="lbl">${t('title')}</label><input class="inp" id="nwTitle" maxlength="128" autocomplete="off"/>
      <label class="lbl" style="margin-top:10px">${t('about')}</label><textarea class="inp" id="nwAbout" rows="2" maxlength="255"></textarea>${members}`,
      `<button class="modal-btn secondary" onclick="closeModal()">${t('cancel')}</button><button class="modal-btn" id="nwGo">${t('create')}</button>`);
    hydrateAvatars($('modalBody'));
    $('nwGo').onclick = async () => {
      const title = $('nwTitle').value.trim(); if (!title) { $('nwTitle').focus(); return; }
      const userIds = qA('.mem-pick input:checked').map(i => i.value);
      $('nwGo').disabled = true;
      const r = await ZG.act(isG ? 'create-group' : 'create-channel', { title, about: $('nwAbout').value.trim(), userIds });
      $('nwGo').disabled = false; if (!r) return;
      closeModal(); toast('✓ ' + t('created')); await refreshDialogs();
      if (r.chat && r.chat.id) openChat(String(r.chat.id));
    };
    setTimeout(() => $('nwTitle').focus(), 80);
  }
  ZG.openJoinLink = openJoinLink;
  function openJoinLink() {
    openModal(t('join_link'), `<input class="inp" id="jlIn" placeholder="${t('link_ph')}" dir="ltr" autocomplete="off"/>`,
      `<button class="modal-btn secondary" onclick="closeModal()">${t('cancel')}</button><button class="modal-btn" id="jlGo">${t('join')}</button>`);
    $('jlGo').onclick = async () => {
      const v = $('jlIn').value.trim(); if (!v) return; $('jlGo').disabled = true;
      const r = await ZG.act('join', { target: v }); $('jlGo').disabled = false; if (!r) return;
      closeModal(); toast('✓ ' + t('joined_ok')); await refreshDialogs();
      if (r.chat && r.chat.id) { const c = findChat(String(r.chat.id)); if (c) openChat(c.id); }
    };
    setTimeout(() => $('jlIn').focus(), 80);
  }
  function fabMenu(btn) {
    const ctx = $('ctxMenu'), r = btn.getBoundingClientRect();
    ctx.className = 'ctx-menu';
    ctx.innerHTML = `<button class="ctx-item" data-a="g">${IC.group}${t('new_group')}</button><button class="ctx-item" data-a="c">${IC.channel}${t('new_channel')}</button>
      <button class="ctx-item" data-a="j">${IC.link}${t('join_link')}</button><button class="ctx-item" data-a="p">${IC.people}${fa() ? 'مخاطبین' : 'Contacts'}</button>`;
    ctx.onclick = ev => { const b = ev.target.closest('[data-a]'); if (!b) return; hideCtx(); ({ g: () => openCreate('group'), c: () => openCreate('channel'), j: openJoinLink, p: () => openRp('contacts') })[b.dataset.a](); };
    ctx.classList.remove('hidden'); ctx.style.visibility = 'hidden';
    const w = ctx.offsetWidth, h = ctx.offsetHeight, rtl = ZG.isRTL();
    ctx.style.left = Math.max(8, Math.min(innerWidth - w - 8, rtl ? r.left : r.right - w)) + 'px';
    ctx.style.top = Math.max(8, r.top - h - 8) + 'px'; ctx.style.visibility = '';
    $('ctxOverlay').classList.add('show');
  }

  /* ───── wrap buildApp / bindEvents ───── */
  function scaffold() {
    const sb = $('sb');
    if (sb && !$('zgFab')) {
      const f = document.createElement('button'); f.id = 'zgFab'; f.className = 'zg-fab'; f.setAttribute('aria-label', 'New'); f.innerHTML = IC.edit;
      sb.appendChild(f);
    }
    $('searchInput').placeholder = t('search_ph');
    tabsSig = '';
  }
  const _bind = window.bindEvents;
  window.bindEvents = function () {
    _bind.apply(this, arguments);
    scaffold();
    // replace legacy handlers we are superseding
    const swap = id => { const n = $(id), c = n.cloneNode(true); n.replaceWith(c); return c; };
    swap('backBtn').addEventListener('click', () => { ZG.closeChat(); renderDialogs(); });
    const si = swap('searchInput');
    si.addEventListener('input', e => { S.search = e.target.value; $('searchClear').classList.toggle('hidden', !S.search); onSearchInput(); renderDialogs(); });
    const sc = swap('searchClear');
    sc.addEventListener('click', () => { si.value = ''; S.search = ''; sc.classList.add('hidden'); st.gres = null; renderDialogs(); si.focus(); });
    const nav = q('.sb-nav'); // chats tab must also leave the archive view
    nav && nav.addEventListener('click', e => { if (e.target.closest('[data-nav="chats"]')) { st.archView = false; renderDialogs(); } });
    const fb = $('filtersBar');
    fb.addEventListener('click', e => { const b = e.target.closest('.pill'); if (!b) return; st.animate = true; setTimeout(() => { tabsSig = ''; renderDialogs(); moveIndicator(true); }, 0); ZG.vibrate(6); }, true);
    const list = $('chatList');
    list.addEventListener('click', e => {
      if (list._swiped) { list._swiped = 0; return; }
      const act = e.target.closest('[data-act]');
      if (act) {
        const wrap = act.closest('.ci-wrap'), c = wrap && findChat(wrap.dataset.id);
        const a = act.dataset.act;
        if (a === 'arch-open') { st.archView = true; st.animate = true; renderDialogs(); return; }
        if (a === 'arch-back') { st.archView = false; st.animate = true; renderDialogs(); return; }
        if (c) { closeSwipe(); ({ pin: doPin, mute: doMute, archive: doArchive, delete: doDelete })[a]?.(c); return; }
      }
      const j = e.target.closest('[data-join]'); if (j) { e.stopPropagation(); joinCard(j.dataset.join, j); return; }
      const g = e.target.closest('.g-item');
      if (g) {
        const id = g.dataset.gid; let card = null;
        const gr = st.gres || {};
        ['channels', 'groups', 'people', 'bots'].forEach(k => (gr[k] || []).forEach(c => { if (c.id === id) card = c; }));
        const post = (gr.posts || []).find(p => p.chatId === id && String(p.msgId) === g.dataset.post);
        if (!card && post) card = { id, name: post.chatName, type: post.chatType, username: post.username };
        if (card) { const ex = findChat(id); if (ex) { st.focusMsg = post ? post.msgId : null; $('searchInput').value = ''; S.search = ''; $('searchClear').classList.add('hidden'); st.gres = null; openChat(id); renderDialogs(); } else previewFromCard(card, post && post.msgId); }
        return;
      }
      const ci = e.target.closest('.ci'); if (ci && ci.dataset.id) { if (list.querySelector('.ci-wrap.open')) { closeSwipe(); return; } openChat(ci.dataset.id); }
    });
    list.addEventListener('contextmenu', e => { const ci = e.target.closest('.ci[data-id]'); if (ci) chatCtxMenu(e, ci.dataset.id); });
    $('zgFab').addEventListener('click', e => { e.stopPropagation(); fabMenu($('zgFab')); });
    window.addEventListener('resize', () => moveIndicator());
  };
  function closeSwipe() { qA('.ci-wrap.open').forEach(w => { w.classList.remove('open'); w.querySelector('.ci').style.transform = ''; }); }
  ZG.closeSwipe = closeSwipe;
})();
