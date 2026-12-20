/* Zgram v5.1 — in-app t.me links, unified Back, profile cover (chat-wallpaper backdrop), ⋮ menus,
   avatar viewer, 3D tilt, collapsing hero, settings search, staggered entrances */
(function () {
  'use strict';
  const t = (k, v) => ZG.t(k, v), E = s => ZG.esc(s);
  const toast_ = m => { try { toast(m); } catch (_) {} };

  /* ───────────── in-app Telegram links ───────────── */
  const HOSTS = /^(www\.)?(t\.me|telegram\.me|telegram\.dog)$/i;
  function parseTme(url) {
    url = String(url || '').trim();
    let m = url.match(/^tg:\/\/resolve\?(?:.*&)?domain=([\w]+)(?:&post=(\d+))?/i);
    if (m) return { kind: 'user', name: m[1], msg: m[2] || null };
    m = url.match(/^tg:\/\/join\?invite=([\w-]+)/i); if (m) return { kind: 'invite', hash: m[1] };
    let u; try { u = new URL(/^[a-z]+:/i.test(url) ? url : 'https://' + url); } catch (_) { return null; }
    if (!HOSTS.test(u.hostname)) return null;
    const p = u.pathname.split('/').filter(Boolean);
    if (!p.length) return null;
    if (/^\+/.test(p[0])) return { kind: 'invite', hash: p[0].slice(1) };
    if (p[0] === 'joinchat' && p[1]) return { kind: 'invite', hash: p[1] };
    if (p[0] === 'c') return { kind: 'private' };
    if (['addstickers', 'addemoji', 'proxy', 'socks', 'share', 'login', 'iv', 'setlanguage', 'addtheme', 'bg', 'invoice', 'boost', 'giftcode', 'm'].includes(p[0])) return null;
    if (!/^[A-Za-z][\w]{3,31}$/.test(p[0])) return null;
    return { kind: 'user', name: p[0], msg: /^\d+$/.test(p[1] || '') ? p[1] : null };
  }
  ZG.parseTme = parseTme;
  ZG.openTme = async function (url) {
    const p = parseTme(url);
    if (!p) { window.open(url, '_blank', 'noopener'); return false; }
    try { if (ZG.closeLightbox) ZG.closeLightbox(); } catch (_) {}
    if (document.querySelector('.modal.show')) closeModal();
    if (p.kind === 'private') { toast_(t('s_notfound')); return true; }
    if (p.kind === 'invite') {
      const ok = await ZG.confirm(t('s_joinq'), 't.me/+' + p.hash, t('s_joinbtn'));
      if (!ok) return true;
      const r = await ZG.act('join', { target: 'https://t.me/+' + p.hash }); if (!r) return true;
      ZG.closeRp(); await ZG.refreshDialogs(); if (r.chat && r.chat.id) openChat(String(r.chat.id));
      return true;
    }
    toast_('…');
    const r = await ZG.act('resolve', { username: p.name }, true);
    if (!r || !r.id) { toast_(t('s_notfound')); return true; }
    ZG.closeRp(); ZG.openCard(r, p.msg);
    return true;
  };
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[href]'); if (!a) return;
    const h = a.getAttribute('href') || ''; if (!/t\.me|telegram\.(me|dog)|^tg:/i.test(h)) return;
    if (!parseTme(h)) return;
    e.preventDefault(); e.stopPropagation(); ZG.openTme(h);
  }, true);
  const _wo = window.open;
  window.open = function (u) { if (u && parseTme(u)) { ZG.openTme(u); return null; } return _wo.apply(window, arguments); };

  /* ───────────── unified Back (Android hardware button + Esc) ───────────── */
  ZG.viewer = null;
  function closeViewer() { const v = document.querySelector('.zs-view'); if (!v) return false; v.classList.remove('in'); setTimeout(() => v.remove(), 220); return true; }
  window.zgBack = ZG.back = function () {
    try {
      if (document.querySelector('.zs-crop')) { const x = $('zcX'); x && x.click(); return true; }
      if (closeViewer()) return true;
      if (ZG.closeLightbox && ZG.closeLightbox()) return true;
      if (document.querySelector('.modal.show')) { closeModal(); return true; }
      const ctx = $('ctxOverlay'); if (ctx && ctx.classList.contains('show')) { hideCtx(); return true; }
      const em = $('emojiPanel'); if (em && !em.classList.contains('hidden')) { hideEmojiPanel(); return true; }
      const at = $('attachMenu'); if (at && !at.classList.contains('hidden')) { hideAttach(); return true; }
      if (ZG.rpOpen && ZG.rpOpen()) { ZG.rpBack(); return true; }
      if (ZG.ms && ZG.ms.selMode) { const x = document.querySelector('.sel-bar [data-s="x"],#selCancel'); if (x) { x.click(); return true; } }
      if (S.activeChat) { ZG.closeChat(); renderDialogs(); return true; }
      const si = $('searchInput'); if (si && si.value) { $('searchClear').click(); return true; }
      const f = document.querySelector('.pill.on'); if (f && f.dataset.f && f.dataset.f !== 'all') { const all = document.querySelector('.pill[data-f="all"]'); if (all) { all.click(); return true; } }
    } catch (_) {}
    return false;
  };

  /* ───────────── ⋮ menu inside the side panel header ───────────── */
  function ensureMore() {
    let b = $('rpMore'); if (b) return b;
    const h = document.querySelector('.rp-hdr'); if (!h) return null;
    b = document.createElement('button'); b.className = 'ib'; b.id = 'rpMore'; b.style.cssText = 'display:none;color:rgba(255,255,255,.92)'; b.setAttribute('aria-label', 'More'); b.innerHTML = IC.more;
    h.appendChild(b); return b;
  }
  ZG.hideMore = function () { const b = $('rpMore'); if (b) { b.style.display = 'none'; b.onclick = null; } };
  function setMore(items) { const b = ensureMore(); if (!b) return; b.style.display = 'flex'; b.onclick = e => { e.stopPropagation(); ZG.menu({ currentTarget: b, clientX: e.clientX, clientY: e.clientY }, items); }; }
  const top = () => (ZG.rpTop ? ZG.rpTop() : null);
  function moreFor(page, arg) {
    const u = S.user || {}, FN = ZG.FN, go = p => () => openRp(p);
    if (page === 'settings' || page === 'profile') {
      const it = [
        { id: 'e', icon: IC.edit, label: t('s_editprofile'), run: go('editProfile') },
        { id: 'p', icon: IC.camera || IC.photo, label: t('s_setphoto'), run: () => FN.photo() },
        { id: 'u', icon: IC.id, label: u.username ? t('s_copyuser') : t('s_nousername'), run: () => u.username ? navigator.clipboard.writeText('@' + u.username).then(() => toast_(t('i_copied'))) : openRp('username') },
        { id: 'sh', icon: IC.link, label: t('s_share'), run: () => FN.share() },
        '-', { id: 'lo', icon: IC.logout, label: t('s_logout'), danger: true, run: () => doLogout() }];
      return it;
    }
    if ((page === 'peer' || page === 'info') && (arg || S.activeChatObj)) {
      const c = arg && arg.id ? arg : S.activeChatObj, lv = c.type === 'group' || c.type === 'channel', it = [];
      if (c.username) { it.push({ id: 'cu', icon: IC.id, label: t('s_copyuser'), run: () => navigator.clipboard.writeText('@' + c.username).then(() => toast_(t('i_copied'))) });
        it.push({ id: 'cl', icon: IC.link, label: t('s_copylink'), run: () => navigator.clipboard.writeText('https://t.me/' + c.username).then(() => toast_(t('i_copied'))) }); }
      it.push({ id: 'm', icon: c.muted ? IC.unmute : IC.mute, label: c.muted ? t('m_unmute') : t('m_mute'), run: async () => { await ZG.chatActions.mute(c); renderChatInfo(c); } });
      it.push('-');
      it.push({ id: 'd', icon: IC.trash, label: lv ? t('m_leave') : t('m_delete'), danger: true, run: () => { ZG.closeRp(); ZG.chatActions.del(c); } });
      return it;
    }
    return null;
  }

  /* ───────────── cover decoration, scroll collapse, entrances ───────────── */
  let scrollBound = false;
  function bindScroll() {
    const b = $('rpBody'); if (!b || scrollBound) return; scrollBound = true;
    let raf = 0;
    b.addEventListener('scroll', () => { if (raf) return; raf = requestAnimationFrame(() => { raf = 0; b.style.setProperty('--sp', Math.min(1, b.scrollTop / 190).toFixed(3)); }); }, { passive: true });
  }
  ZG.decorate = function () {
    const body = $('rpBody'); if (!body) return;
    bindScroll(); body.style.setProperty('--sp', 0);
    // peer / chat info hero → cover
    const zh = body.querySelector('.zi-hero');
    if (zh && !zh.classList.contains('zs-cover')) {
      const nm = (zh.querySelector('.zi-name') || {}).textContent || '';
      zh.classList.add('zs-cover'); zh.style.setProperty('--hc', aColor(nm));
      zh.insertAdjacentHTML('afterbegin', '<div class="zs-cover-bg"></div><div class="zs-cover-scrim"></div>');
      const acts = body.querySelector('.zi-acts'); if (acts) { acts.classList.add('on-cover'); zh.appendChild(acts); }
    }
    const wp = ZG.wpGet();
    body.querySelectorAll('.zs-cover').forEach(c => { const bg = c.querySelector('.zs-cover-bg'); if (bg) { ZG.paintWp(bg, wp); c.classList.toggle('has-wp', bg.classList.contains('zs-wp-on')); } });
    let i = 0; body.querySelectorAll('.zs-grp,.zs-block,.zs-gh,.zi-sec,.zs-search').forEach(el => { el.style.setProperty('--i', Math.min(i++, 12)); el.classList.add('zs-rise'); });
    const tp = top(); const page = tp ? tp.page : null;
    const items = moreFor(page, tp && tp.arg);
    if (items) setMore(items); else ZG.hideMore();
  };
  const _rci = window.renderChatInfo;
  window.renderChatInfo = function () { const p = _rci.apply(this, arguments); try { ZG.decorate(); } catch (_) {} return p; };

  /* ───────────── avatar viewer + 3D tilt ───────────── */
  document.addEventListener('click', e => {
    if (!e.target.closest('#rpBody')) return;
    if (e.target.closest('.zs-cam,.zs-link,[data-fn="photo"]')) return;
    const av = e.target.closest('.zs-av:not(.big),.zs-prof-av,.zi-av'); if (!av) return;
    const img = av.querySelector('img'); if (!img) { av.classList.remove('zs-wig'); void av.offsetWidth; av.classList.add('zs-wig'); return; }
    e.stopPropagation();
    const v = document.createElement('div'); v.className = 'zs-view';
    v.innerHTML = `<div class="zs-view-bg"></div><img src="${E(img.src)}" alt=""><button class="ib" aria-label="close">${IC.close}</button>`;
    v.onclick = () => closeViewer(); document.body.appendChild(v); requestAnimationFrame(() => v.classList.add('in'));
  }, true);
  let tiltEl = null;
  document.addEventListener('pointermove', e => {
    if (ZG.reduced && ZG.reduced()) return;
    const el = e.target.closest && e.target.closest('.zs-av:not(.big),.zs-prof-av,.zi-av');
    if (tiltEl && tiltEl !== el) { tiltEl.style.transform = ''; tiltEl = null; }
    if (!el) return; tiltEl = el;
    const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    el.style.transform = `perspective(520px) rotateY(${(x * 22).toFixed(1)}deg) rotateX(${(-y * 22).toFixed(1)}deg) scale(1.04)`;
  }, { passive: true });
  document.addEventListener('pointerup', () => { if (tiltEl) { tiltEl.style.transform = ''; tiltEl = null; } }, { passive: true });
  document.addEventListener('pointerleave', () => { if (tiltEl) { tiltEl.style.transform = ''; tiltEl = null; } }, true);

  /* ───────────── settings search ───────────── */
  document.addEventListener('input', e => {
    if (e.target.id !== 'zsSS') return;
    const q_ = e.target.value.trim().toLowerCase(), body = $('rpBody'); let any = false;
    body.querySelectorAll('.zs-grp').forEach(g => {
      let vis = 0; g.querySelectorAll('.zs-row').forEach(r => { const m = !q_ || r.textContent.toLowerCase().includes(q_); r.style.display = m ? '' : 'none'; if (m) vis++; });
      g.style.display = vis ? '' : 'none'; if (g.previousElementSibling && g.previousElementSibling.classList.contains('zs-gh')) g.previousElementSibling.style.display = vis ? '' : 'none'; any = any || !!vis;
    });
    let n = body.querySelector('.zs-nores'); if (!n) { n = document.createElement('div'); n.className = 'zs-nores'; body.appendChild(n); }
    n.textContent = any ? '' : t('s_nores');
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeViewer(); });
})();
