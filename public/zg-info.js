/* Zgram v4 — chat info panel: hero, actions, shared media/files/links/voice, members */
(function () {
  'use strict';
  const t = (k, v) => ZG.t(k, v), E = s => ZG.esc(s), fa = () => S.lang === 'fa';
  ZG.addStrings({
    en: { i_info: 'Info', i_msg: 'Message', i_username: 'Username', i_link: 'Invite link', i_about: 'About', i_phone: 'Phone', i_members: 'Members', i_media: 'Media', i_files: 'Files', i_links: 'Links', i_voice: 'Voice', i_more: 'Load more', i_none: 'Nothing here yet', i_search: 'Search', i_notif: 'Notifications', i_leave: 'Leave', i_delete: 'Delete', i_owner: 'owner', i_admin: 'admin', i_online: 'online', i_copied: 'Copied', i_join: 'Join', i_type_channel: 'Channel', i_type_group: 'Group', i_type_bot: 'Bot', i_type_user: 'Private chat', i_subs: 'subscribers', i_mem: 'members', i_msg: 'Message' },
    fa: { i_info: 'اطلاعات', i_msg: 'پیام', i_username: 'نام‌کاربری', i_link: 'لینک دعوت', i_about: 'درباره', i_phone: 'تلفن', i_members: 'اعضا', i_media: 'رسانه', i_files: 'فایل‌ها', i_links: 'لینک‌ها', i_voice: 'صدا', i_more: 'بیشتر', i_none: 'هنوز چیزی نیست', i_search: 'جستجو', i_notif: 'اعلان‌ها', i_leave: 'ترک', i_delete: 'حذف', i_owner: 'مالک', i_admin: 'ادمین', i_online: 'آنلاین', i_copied: 'کپی شد', i_join: 'عضویت', i_type_channel: 'کانال', i_type_group: 'گروه', i_type_bot: 'ربات', i_type_user: 'چت خصوصی', i_subs: 'مشترک', i_mem: 'عضو', i_msg: 'پیام' },
  });
  const KINDS = { media: 'photo', files: 'file', links: 'link', voice: 'voice' };
  const bytes = n => n > 1048576 ? (n / 1048576).toFixed(1) + ' MB' : n > 1024 ? Math.round(n / 1024) + ' KB' : n + ' B';
  let tab = 'media', cache = {}, curId = null, curChat = null;

  window.renderChatInfo = async function (arg) {
    const chat = (arg && arg.id) ? arg : S.activeChatObj; if (!chat) { renderSettings(); return; }
    curChat = chat;
    const id = chat.id, st = ZG.st.info[id] || {};
    curId = id; cache = {}; tab = 'media';
    $('rpTitle').textContent = t('i_info');
    const body = $('rpBody'), sub = st.membersCount || chat.membersCount;
    const typeLbl = t('i_type_' + chat.type);
    body.innerHTML = `<div class="zi-hero"><div class="zi-av" id="ziAv">${avatarBlock(chat.id, chat.name)}</div><div class="zi-name">${E(chat.name)}</div>
      <div class="zi-sub">${sub ? Number(sub).toLocaleString(fa() ? 'fa' : 'en') + ' ' + t(chat.type === 'channel' ? 'i_subs' : 'i_mem') : E(typeLbl)}</div></div>
      <div class="zi-acts">${chat !== S.activeChatObj ? `<button class="zi-act" data-a="msg">${IC.chat}${t('i_msg')}</button>` : `<button class="zi-act" data-a="search">${IC.search}${t('i_search')}</button>`}<button class="zi-act" data-a="mute">${chat.muted ? IC.unmute : IC.mute}${chat.muted ? t('unmute') : t('mute')}</button>
      ${chat.preview && !(st.isMember || chat.isMember) ? `<button class="zi-act" data-a="join">${IC.link}${t('i_join')}</button>` : `<button class="zi-act dng" data-a="leave">${IC.trash}${chat.type === 'channel' || chat.type === 'group' ? t('i_leave') : t('i_delete')}</button>`}</div>
      <div class="zi-sec" id="ziRows"></div><div class="zi-sec" id="ziTabsWrap"></div>`;
    hydrateAvatars(body);
    body.onclick = onClick;
    paintRows(chat, st); paintTabs(chat);
    if (!ZG.st.info[id]) { await ZG.loadInfo(chat); if (curId === id && curChat === chat) { const s2 = ZG.st.info[id] || {}; paintRows(chat, s2); } }
  };
  function row(icon, val, lbl, copy) { return `<div class="zi-row" ${copy ? `data-copy="${E(copy)}"` : ''}><span class="zi-i">${icon}</span><div><div class="zi-v" dir="auto">${E(val)}</div><div class="zi-l">${lbl}</div></div></div>`; }
  function paintRows(chat, st) {
    const el = $('ziRows'); if (!el) return; let h = '';
    if (st.about) h += row(IC.info, st.about, t('i_about'));
    if (st.username || chat.username) { const u = st.username || chat.username; h += row(IC.id, '@' + u, t('i_username'), '@' + u); }
    if (st.inviteLink) h += row(IC.link, st.inviteLink.replace(/^https?:\/\//, ''), t('i_link'), st.inviteLink);
    if (st.phone) h += row(IC.phone, '+' + st.phone.replace(/^\+/, ''), t('i_phone'), '+' + st.phone);
    el.innerHTML = h; el.style.display = h ? '' : 'none';
  }
  function paintTabs(chat) {
    const w = $('ziTabsWrap'); if (!w) return;
    const tabs = [['media', 'i_media'], ['files', 'i_files'], ['links', 'i_links'], ['voice', 'i_voice']];
    if (chat.type === 'group' || chat.type === 'channel') tabs.unshift(['members', 'i_members']);
    if (!tabs.some(x => x[0] === tab)) tab = tabs[0][0];
    w.innerHTML = `<div class="zi-tabs">${tabs.map(([k, l]) => `<button class="zi-tab${k === tab ? ' on' : ''}" data-tab="${k}">${t(l)}</button>`).join('')}<i class="zi-ind"></i></div><div id="ziBody"></div>`;
    moveInd(); loadTab(chat);
  }
  function moveInd() { const on = q('.zi-tab.on'), ind = q('.zi-ind'); if (!on || !ind) return; ind.style.width = on.offsetWidth + 'px'; ind.style.transform = `translateX(${on.offsetLeft}px)`; }
  async function loadTab(chat, more) {
    const id = chat.id, b = $('ziBody'); if (!b) return; const key = tab;
    const c = cache[key] || (cache[key] = { items: [], done: false });
    if (!more) { b.innerHTML = c.items.length ? '' : '<div class="zi-empty"><div class="spin2" style="margin:0 auto"></div></div>'; if (c.items.length) return render(chat); }
    if (key === 'members') {
      const r = await ZG.act('chat-members', { chatId: id, limit: 120 }, true); if (curId !== id || tab !== key) return;
      c.items = (r && r.members) || []; c.done = true; return render(chat);
    }
    const last = c.items[c.items.length - 1];
    const r = await ZG.act('chat-media', { chatId: id, kind: KINDS[key], limit: 30, offsetId: last ? last.msgId : 0 }, true);
    if (curId !== id || tab !== key) return;
    const add = (r && r.items) || []; c.items = c.items.concat(add); if (add.length < 30) c.done = true; render(chat);
  }
  function render(chat) {
    const b = $('ziBody'), c = cache[tab]; if (!b) return;
    if (!c.items.length) { b.innerHTML = `<div class="zi-empty">${t('i_none')}</div>`; return; }
    const cid = E(chat.id); let h = '';
    if (tab === 'media') h = `<div class="zi-media">${c.items.map(i => `<div class="zi-m" data-thumb data-cid="${cid}" data-mid="${i.msgId}" data-j="${i.msgId}">${i.kind === 'video' ? `<span class="zi-d">▶ ${Math.floor(i.duration / 60)}:${String(i.duration % 60).padStart(2, '0')}</span>` : ''}</div>`).join('')}</div>`;
    else if (tab === 'files') h = `<div class="zi-list">${c.items.map(i => `<div class="zi-file" data-j="${i.msgId}"><div class="ico">${E((i.fileName.split('.').pop() || 'FILE').slice(0, 4).toUpperCase())}</div><div><b>${E(i.fileName || 'File')}</b><small>${bytes(i.size)}</small></div></div>`).join('')}</div>`;
    else if (tab === 'links') h = `<div class="zi-list">${c.items.map(i => `<a class="zi-link-row" href="${E(i.url || '#')}" target="_blank" rel="noopener noreferrer"><div><b>${E(i.title || i.url || '')}</b><small>${E(i.url || '')}</small></div></a>`).join('')}</div>`;
    else if (tab === 'voice') h = `<div class="zi-list">${c.items.map(i => `<div class="zi-file" data-j="${i.msgId}"><div class="ico">🎤</div><div><b>${Math.floor(i.duration / 60)}:${String(i.duration % 60).padStart(2, '0')}</b><small>${fmtDate(i.date)}</small></div></div>`).join('')}</div>`;
    else if (tab === 'members') h = `<div class="zi-list">${c.items.map(m => `<div class="zi-mem" data-u="${E(m.id)}" data-n="${E(m.name)}"><div class="ci-av">${avatarBlock(m.id, m.name)}</div><div><b>${E(m.name)} ${m.role !== 'member' ? `<small style="color:var(--blue)">· ${t('i_' + m.role)}</small>` : ''}</b><small>${m.online ? t('i_online') : (m.username ? '@' + E(m.username) : '')}</small></div></div>`).join('')}</div>`;
    if (!c.done && tab !== 'members') h += `<button class="zi-more" data-more="1">${t('i_more')}</button>`;
    b.innerHTML = h; ZG.observeThumbs(b); hydrateAvatars(b);
  }
  async function onClick(e) {
    const chat = curChat; if (!chat) return;
    const tb = e.target.closest('.zi-tab'); if (tb) { tab = tb.dataset.tab; qA('.zi-tab').forEach(x => x.classList.toggle('on', x === tb)); moveInd(); loadTab(chat); return; }
    if (e.target.closest('[data-more]')) { loadTab(chat, true); return; }
    const cp = e.target.closest('[data-copy]'); if (cp) { navigator.clipboard.writeText(cp.dataset.copy).then(() => toast(t('i_copied'))).catch(() => {}); return; }
    const mem = e.target.closest('.zi-mem'); if (mem) { openUserProfile(mem.dataset.u, mem.dataset.n); return; }
    const j = e.target.closest('[data-j]'); if (j) { (ZG.closeRp||(()=>$('rpClose').click()))(); setTimeout(() => ZG.jumpToMsg(j.dataset.j), 380); return; }
    const a = e.target.closest('.zi-act'); if (!a) return;
    const k = a.dataset.a;
    if (k === 'msg') { (ZG.closeRp||(()=>$('rpClose').click()))(); const id = chat.id; setTimeout(() => { try { ZG.closeChat && 0; } catch (_) {} openChat(id); }, 120); }
    else if (k === 'search') { (ZG.closeRp||(()=>$('rpClose').click()))(); setTimeout(() => $('searchChatBtn').click(), 300); }
    else if (k === 'mute') { await ZG.chatActions.mute(chat); renderChatInfo(chat); }
    else if (k === 'leave') { (ZG.closeRp||(()=>$('rpClose').click()))(); ZG.chatActions.del(chat); }
    else if (k === 'join') { const r = await ZG.act('join', chat.username ? { target: '@' + chat.username } : { chatId: chat.apiId || chat.id }); if (r) { chat.isMember = true; toast('✓'); ZG.refreshDialogs(); ZG.loadInfo(chat); renderChatInfo(); } }
  }
  const _open = window.openChatOrUserInfo;
  window.openChatOrUserInfo = function () { const c = S.activeChatObj; if (!c) return; if (c.type === 'user') return openUserProfile(c.id, c.name); openRp('info'); };
})();
