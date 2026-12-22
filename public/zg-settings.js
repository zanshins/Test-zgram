/* Zgram v5 — Telegram-2026 style Settings, My Profile, Edit Profile, Username, Chat Settings,
   Chat Background (gallery / colour / presets with Blur + Motion), peer profile, overflow menus. */
(function () {
  'use strict';
  const t = (k, v) => ZG.t(k, v), E = s => ZG.esc(s), fa = () => S.lang === 'fa';
  const L = {
    s_settings: ['Settings', 'تنظیمات'], s_myprofile: ['My Profile', 'پروفایل من'], s_editprofile: ['Edit Profile', 'ویرایش پروفایل'],
    s_setphoto: ['Set Photo', 'تغییر عکس'], s_edit: ['Edit', 'ویرایش'], s_share: ['Share', 'اشتراک'], s_account: ['Account', 'حساب کاربری'],
    s_phone: ['Phone number', 'شماره تلفن'], s_username: ['Username', 'نام‌کاربری'], s_bio: ['Bio', 'درباره من'], s_nousername: ['Set a username', 'تنظیم نام‌کاربری'],
    s_nobio: ['Add a few words about yourself', 'چند کلمه درباره خودتان بنویسید'], s_chatset: ['Chat Settings', 'تنظیمات چت'],
    s_privacy: ['Privacy and Security', 'حریم خصوصی و امنیت'], s_notif: ['Notifications and Sounds', 'اعلان‌ها و صداها'],
    s_data: ['Data and Storage', 'داده و حافظه'], s_power: ['Power Saving', 'صرفه‌جویی انرژی'], s_folders: ['Chat Folders', 'پوشه‌های چت'],
    s_devices: ['Devices', 'دستگاه‌ها'], s_lang: ['Language', 'زبان'], s_premium: ['Zgram Premium', 'زگرام پریمیوم'], s_filters: ['Message Filters', 'فیلتر پیام‌ها'],
    s_accounts: ['Accounts', 'حساب‌ها'], s_contacts: ['Contacts', 'مخاطبین'], s_backup: ['Backup & Export', 'پشتیبان‌گیری و خروجی'],
    s_help: ['Help', 'راهنما'], s_channel: ['Zgram Channel', 'کانال زگرام'], s_copysess: ['Copy session string', 'کپی رشته نشست'],
    s_logout: ['Log Out', 'خروج از حساب'], s_on: ['On', 'روشن'], s_off: ['Off', 'خاموش'], s_mobile: ['Mobile', 'موبایل'], s_userid: ['User ID', 'شناسه کاربری'],
    s_online: ['online', 'آنلاین'], s_saved: ['Saved Messages', 'پیام‌های ذخیره‌شده'], s_birthday: ['Birthday', 'تاریخ تولد'], s_addbday: ['Add your birthday', 'تاریخ تولد را اضافه کنید'],
    s_first: ['First name (required)', 'نام (الزامی)'], s_last: ['Last name (optional)', 'نام خانوادگی (اختیاری)'], s_biohelp: ['Any details such as age, occupation or city. Example: 23 y.o. designer from Tehran.', 'هر توضیحی مثل سن، شغل یا شهر. مثال: طراح ۲۳ ساله از تهران.'],
    s_bioph: ['Bio', 'درباره من'], s_newphoto: ['Set New Photo', 'انتخاب عکس جدید'], s_saved_ok: ['Profile updated', 'پروفایل به‌روز شد'],
    s_discard: ['Discard changes?', 'تغییرات نادیده گرفته شود؟'], s_discard_t: ['You have unsaved changes.', 'تغییرات ذخیره نشده دارید.'], s_discard_b: ['Discard', 'نادیده گرفتن'],
    s_uname_t: ['Username', 'نام‌کاربری'], s_uname_h: ['You can choose a username on Zgram. If you do, other people will be able to find you by this username and contact you without knowing your phone number.', 'می‌توانید یک نام‌کاربری انتخاب کنید. دیگران با آن شما را پیدا می‌کنند و بدون دانستن شماره تلفن پیام می‌دهند.'],
    s_uname_r: ['You can use a–z, 0–9 and underscores. Minimum length is 5 characters.', 'می‌توانید از a-z، ۰-۹ و زیرخط استفاده کنید. حداقل طول ۵ کاراکتر است.'],
    s_u_free: ['{u} is available.', '{u} در دسترس است.'], s_u_taken: ['This username is already taken.', 'این نام‌کاربری قبلاً گرفته شده است.'],
    s_u_bad: ['This username is invalid.', 'این نام‌کاربری معتبر نیست.'], s_u_chk: ['Checking…', 'در حال بررسی…'], s_u_short: ['A username must have at least 5 characters.', 'نام‌کاربری باید حداقل ۵ کاراکتر باشد.'],
    s_u_link: ['This link opens a chat with you:', 'این لینک گفتگو با شما را باز می‌کند:'], s_u_saved: ['Username saved', 'نام‌کاربری ذخیره شد'],
    s_crop: ['Drag to adjust', 'برای تنظیم بکشید'], s_photo_ok: ['Profile photo updated', 'عکس پروفایل به‌روز شد'], s_photo_fail: ['Could not upload photo', 'آپلود عکس انجام نشد'],
    s_theme: ['Color Theme', 'تم رنگی'], s_accent: ['Accent Color', 'رنگ اصلی'], s_auto: ['Auto', 'خودکار'], s_changebg: ['Change Chat Background', 'تغییر پس‌زمینه چت'],
    s_textsize: ['Message Text Size', 'اندازه متن پیام'], s_corners: ['Message Corners', 'گوشه‌های پیام'], s_anim: ['Animations', 'انیمیشن‌ها'], s_reset: ['Reset to Defaults', 'بازنشانی به پیش‌فرض'],
    s_p_in: ['Hey! Did you see the new chat settings?', 'سلام! تنظیمات جدید چت رو دیدی؟'], s_p_out: ['Yes, the backgrounds look amazing 🔥', 'آره، پس‌زمینه‌ها فوق‌العاده‌ان 🔥'],
    s_p_in2: ['Try blur and motion!', 'بلر و حرکت رو امتحان کن!'],
    s_bg: ['Chat Background', 'پس‌زمینه چت'], s_gallery: ['Choose from Gallery', 'انتخاب از گالری'], s_setcolor: ['Set a Color', 'انتخاب رنگ'],
    s_presets: ['Presets', 'پیش‌فرض‌ها'], s_bgreset: ['Reset to Default Background', 'بازگشت به پس‌زمینه پیش‌فرض'], s_blur: ['Blur', 'محو (Blur)'], s_motion: ['Motion', 'حرکت (Motion)'],
    s_dim: ['Dimming', 'تیرگی'], s_apply: ['Apply', 'اعمال'], s_bg_set: ['Background applied', 'پس‌زمینه اعمال شد'], s_custom: ['Custom color…', 'رنگ دلخواه…'],
    s_pickcolor: ['Choose a Color', 'یک رنگ انتخاب کنید'], s_badimg: ['Please choose an image file', 'لطفاً یک تصویر انتخاب کنید'],
    m_newgroup: ['New Group', 'گروه جدید'], m_newchannel: ['New Channel', 'کانال جدید'], m_join: ['Join by Link', 'عضویت با لینک'], m_night: ['Night Mode', 'حالت شب'],
    m_search: ['Search', 'جستجو'], m_mute: ['Mute', 'بی‌صدا'], m_unmute: ['Unmute', 'صدادار'], m_info: ['View Info', 'مشاهده اطلاعات'], m_sched: ['Scheduled Messages', 'پیام‌های زمان‌بندی‌شده'],
    m_clear: ['Clear History', 'پاک کردن تاریخچه'], m_delete: ['Delete Chat', 'حذف چت'], m_leave: ['Leave', 'ترک کردن'], m_pin: ['Pin', 'سنجاق'], m_unpin: ['Unpin', 'برداشتن سنجاق'],
    m_bg: ['Change Background', 'تغییر پس‌زمینه'], s_search: ['Search settings', 'جستجو در تنظیمات'], s_copyuser: ['Copy username', 'کپی نام‌کاربری'], s_copylink: ['Copy link', 'کپی لینک'],
    s_exit: ['Press back again to exit', 'برای خروج دوباره بزنید'], s_joinq: ['Join this chat?', 'به این چت بپیوندید؟'], s_joinbtn: ['Join', 'عضویت'], s_notfound: ['Chat not found', 'چت پیدا نشد'], s_askq: ['Ask a Question', 'پرسیدن سوال'],
    s_nores: ['Nothing found', 'چیزی پیدا نشد'], s_invite: ['Invite Friends', 'دعوت دوستان'],
  };
  const en = {}, faS = {}; for (const k in L) { en[k] = L[k][0]; faS[k] = L[k][1]; }
  ZG.addStrings({ en, fa: faS });

  const ls = { get: (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : v; } catch (_) { return d; } }, set: (k, v) => { try { localStorage.setItem(k, v); return true; } catch (_) { return false; } }, del: k => { try { localStorage.removeItem(k); } catch (_) {} } };
  // proper glyphs for icons that were wrong/missing in the legacy set
  IC.mute = `<svg viewBox="0 0 24 24"><path d="M12 22a2 2 0 0 0 2-2h-4a2 2 0 0 0 2 2zm6.3-6V11c0-3.1-1.6-5.6-4.5-6.3V4a1.8 1.8 0 0 0-3.6 0v.7C7.3 5.4 5.7 7.9 5.7 11v5L4 17.7V19h16v-1.3L18.3 16zM3.3 3.3 2 4.6l17.4 17.4 1.3-1.3L3.3 3.3z" opacity=".95"/></svg>`;
  IC.unmute = `<svg viewBox="0 0 24 24"><path d="M12 22a2 2 0 0 0 2-2h-4a2 2 0 0 0 2 2zm6-6v-5c0-3.1-1.6-5.6-4.5-6.3V4a1.5 1.5 0 0 0-3 0v.7C7.6 5.4 6 7.9 6 11v5l-2 2v1h16v-1l-2-2z"/></svg>`;
  IC.clock = `<svg viewBox="0 0 24 24"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16zm.5-13H11v6l5.2 3.2.8-1.3-4.5-2.7V7z"/></svg>`;
  const fullName = u => [u && u.firstName, u && u.lastName].filter(Boolean).join(' ');
  const toast_ = m => { try { toast(m); } catch (_) {} };

  /* ───────────── navigation stack inside #rp ───────────── */
  let stack = [], guard = null, legacyOpen = window.openRp;
  const MY = {};
  const RESET = new Set(['settings', 'profile', 'contacts', 'info', 'peer']);
  const NAVOF = p => (p === 'profile' ? 'profile' : p === 'contacts' ? 'contacts' : 'settings');
  function show(page, arg, dir) {
    const rp = $('rp'), body = $('rpBody');
    guard = null; ZG._rpFill = false;
    body.classList.remove('zs-fill'); body.onclick = null;
    $('rpEdit').style.display = 'none'; $('rpEdit').onclick = null; $('rpEdit').classList.remove('zs-save'); ZG.hideMore();
    if (MY[page]) {
      rp.classList.add('open');
      const nav = NAVOF(page); qA('.sb-nav-btn').forEach(b => { const a = b.dataset.nav === nav; b.classList.toggle('on', a); b.setAttribute('aria-current', a ? 'page' : 'false'); });
      MY[page](arg);
    } else legacyOpen(page);
    if (ZG._rpFill) body.classList.add('zs-fill');
    body.scrollTop = 0; ZG.decorate && ZG.decorate();
    if (dir && dir !== 'none' && !ZG.reduced()) {
      body.classList.remove('zs-fwd', 'zs-back'); void body.offsetWidth; body.classList.add(dir === 'back' ? 'zs-back' : 'zs-fwd');
      clearTimeout(show._t); show._t = setTimeout(() => body.classList.remove('zs-fwd', 'zs-back'), 340);
    }
  }
  window.openRp = function (page, arg) {
    const open = $('rp').classList.contains('open');
    if (RESET.has(page) || !open) stack = [{ page, arg }];
    else { const top = stack[stack.length - 1]; if (!top || top.page !== page || top.arg !== arg) stack.push({ page, arg }); }
    show(page, arg, open ? 'fwd' : 'none');
  };
  async function back() {
    if (guard && guard.dirty && guard.dirty()) { const ok = await ZG.confirm(t('s_discard'), t('s_discard_t'), t('s_discard_b'), true); if (!ok) return; }
    guard = null;
    if (stack.length > 1) { stack.pop(); const p = stack[stack.length - 1]; show(p.page, p.arg, 'back'); }
    else { stack = []; $('rp').classList.remove('open'); qA('.sb-nav-btn').forEach(b => { const a = b.dataset.nav === 'chats'; b.classList.toggle('on', a); b.setAttribute('aria-current', a ? 'page' : 'false'); }); }
  }
  function popTo(page) { while (stack.length > 1 && stack[stack.length - 1].page !== page) stack.pop(); const p = stack[stack.length - 1]; show(p.page, p.arg, 'back'); }
  ZG.closeRp = function () { guard = null; stack = []; $('rp').classList.remove('open'); qA('.sb-nav-btn').forEach(b => { const a = b.dataset.nav === 'chats'; b.classList.toggle('on', a); b.setAttribute('aria-current', a ? 'page' : 'false'); }); };
  document.addEventListener('click', e => {
    if (!e.target.closest('#rpClose')) return;
    e.stopImmediatePropagation(); e.preventDefault(); back();
  }, true);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { stack = []; guard = null; } }, true);

  /* ───────────── UI helpers ───────────── */
  const TILE = { blue: ['#4FB3FF', '#1C7CE6'], green: ['#6FD36F', '#2FA84F'], orange: ['#FFB23F', '#F57C00'], red: ['#FF7A70', '#E53935'], violet: ['#B38CFF', '#7C4DFF'], teal: ['#46D6C9', '#139E94'], pink: ['#FF8DB8', '#E5447B'], gold: ['#FFD54F', '#F4A81D'], gray: ['#9AA7B5', '#6B7A8A'] };
  const tile = c => { const g = TILE[c] || TILE.blue; return `background:linear-gradient(145deg,${g[0]},${g[1]})`; };
  const CHEV = `<svg class="zs-chev" viewBox="0 0 24 24"><path d="M9.3 6.3a1 1 0 0 1 1.4 0l5 5a1 1 0 0 1 0 1.4l-5 5a1 1 0 1 1-1.4-1.4l4.3-4.3-4.3-4.3a1 1 0 0 1 0-1.4z"/></svg>`;
  function item(o) {
    const at = (o.go ? ` data-go="${o.go}"` : '') + (o.fn ? ` data-fn="${o.fn}"` : '') + (o.copy ? ` data-copy="${E(o.copy)}"` : '');
    return `<button class="zs-row${o.danger ? ' dng' : ''}"${at}>${o.icon ? `<span class="zs-ic" style="${tile(o.color)}">${o.icon}</span>` : ''}<span class="zs-tx"><b dir="auto">${E(o.title)}</b>${o.sub ? `<small dir="auto">${E(o.sub)}</small>` : ''}</span>${o.val ? `<span class="zs-val">${E(o.val)}</span>` : ''}${o.sw !== undefined ? `<span class="zs-sw${o.sw ? ' on' : ''}"><i></i></span>` : o.nochev ? '' : CHEV}</button>`;
  }
  const grp = (rows, head, foot) => `${head ? `<div class="zs-gh">${E(head)}</div>` : ''}<div class="zs-grp">${rows}</div>${foot ? `<div class="zs-gf">${E(foot)}</div>` : ''}`;
  const hdrEdit = (icon, fn, enabled) => { const b = $('rpEdit'); b.innerHTML = icon; b.style.display = 'flex'; b.onclick = fn; b.classList.toggle('zs-save', true); b.disabled = enabled === false; b.classList.toggle('off', enabled === false); };
  const phoneFmt = p => p ? '+' + String(p).replace(/^\+/, '') : '';

  const FN = {
    logout: () => doLogout(), copysess: () => copySession(),
    channel: () => ZG.openTme('https://t.me/zanshin_channel'),
    invite: () => { const l = location.origin; navigator.clipboard.writeText(l).then(() => toast_(t('i_copied'))).catch(() => {}); },
    photo: () => ZG.pickPhoto(), share: () => { const u = S.user || {}; const link = u.username ? 'https://t.me/' + u.username : ''; if (!link) { openRp('username'); return; } navigator.clipboard.writeText(link).then(() => toast_(t('i_copied'))).catch(() => {}); },
    saved: () => { ZG.closeRp(); try { openChat(String(S.user.id)); } catch (_) {} },
    editbio: () => openRp('editProfile', { focus: 'bio' }),
  };
  document.addEventListener('click', e => {
    const host = e.target.closest('#rpBody'); if (!host) return;
    const g = e.target.closest('[data-go]'); if (g) { openRp(g.dataset.go); return; }
    const f = e.target.closest('[data-fn]'); if (f && FN[f.dataset.fn]) { FN[f.dataset.fn](); return; }
    const c = e.target.closest('[data-copy]'); if (c) navigator.clipboard.writeText(c.dataset.copy).then(() => toast_(t('i_copied'))).catch(() => {});
  });

  /* ───────────── Settings ───────────── */
  window.renderSettings = function () {
    const u = S.user || {}, nm = fullName(u) || '—';
    $('rpTitle').textContent = t('s_settings');
    hdrEdit(IC.edit, () => openRp('editProfile'));
    const ps = S.powerSaving ? t('s_on') : t('s_off');
    $('rpBody').innerHTML = `
      <div class="zs-cover" style="--hc:${aColor(nm)}"><div class="zs-cover-bg"></div><div class="zs-cover-scrim"></div>
        <div class="zs-cover-in">
          <div class="zs-av" data-fn="viewav" role="button"><span class="zs-avi">${avatarBlock(u.id, nm)}</span><button class="zs-cam" data-fn="photo" aria-label="${t('s_setphoto')}">${IC.camera || IC.photo}</button></div>
          <div class="zs-name" dir="auto">${E(nm)}</div>
          <div class="zs-sub" dir="auto">${E([phoneFmt(u.phone), u.username ? '@' + u.username : ''].filter(Boolean).join(' · '))}</div>
          <div class="zs-quick">
            <button data-fn="photo"><span>${IC.camera || IC.photo}</span>${t('s_setphoto')}</button>
            <button data-go="editProfile"><span>${IC.edit}</span>${t('s_edit')}</button>
            <button data-go="profile"><span>${IC.person}</span>${t('s_myprofile')}</button>
          </div>
        </div>
      </div>
      <div class="zs-search"><span>${IC.search}</span><input id="zsSS" placeholder="${t('s_search')}" autocomplete="off"></div>
      ${grp(
        item({ icon: IC.phone, color: 'green', title: phoneFmt(u.phone) || '—', sub: t('s_phone'), copy: phoneFmt(u.phone), nochev: true }) +
        item({ icon: IC.id, color: 'blue', title: u.username ? '@' + u.username : t('s_nousername'), sub: t('s_username'), go: 'username' }) +
        item({ icon: IC.info, color: 'orange', title: u.about || t('s_nobio'), sub: t('s_bio'), fn: 'editbio' }), t('s_account'))}
      ${grp(
        item({ icon: IC.chat, color: 'blue', title: t('s_chatset'), go: 'chatSettings' }) +
        item({ icon: IC.unlock || IC.key, color: 'gray', title: t('s_privacy'), go: 'privacy' }) +
        item({ icon: IC.bell, color: 'red', title: t('s_notif'), go: 'notifications' }) +
        item({ icon: IC.download, color: 'green', title: t('s_data'), go: 'dataStorage' }) +
        item({ icon: IC.speed || IC.sparkle, color: 'orange', title: t('s_power'), val: ps, go: 'powerSaving' }) +
        item({ icon: IC.archive, color: 'teal', title: t('s_folders'), go: 'folders' }) +
        item({ icon: IC.phone, color: 'violet', title: t('s_devices'), go: 'sessions' }) +
        item({ icon: IC.globe, color: 'pink', title: t('s_lang'), val: fa() ? 'فارسی' : 'English', go: 'language' }))}
      ${grp(
        item({ icon: IC.star, color: 'gold', title: t('s_premium'), go: 'premium' }) +
        item({ icon: IC.filter || IC.sparkle, color: 'violet', title: t('s_filters'), go: 'messageFilters' }) +
        item({ icon: IC.people, color: 'blue', title: t('s_accounts'), go: 'accounts' }) +
        item({ icon: IC.contact2 || IC.person, color: 'teal', title: t('s_contacts'), go: 'contacts' }) +
        item({ icon: IC.bookmark, color: 'blue', title: t('s_saved'), fn: 'saved' }) +
        item({ icon: IC.download, color: 'gray', title: t('s_backup'), go: 'backup' }))}
      ${grp(
        item({ icon: IC.link, color: 'blue', title: t('s_channel'), sub: 't.me/zanshin_channel', fn: 'channel' }) +
        item({ icon: IC.chat, color: 'teal', title: t('s_askq'), fn: 'channel' }) +
        item({ icon: IC.people, color: 'pink', title: t('s_invite'), fn: 'invite', nochev: true }) +
        item({ icon: IC.copy, color: 'gray', title: t('s_copysess'), fn: 'copysess', nochev: true }), t('s_help'))}
      ${grp(item({ icon: IC.logout, color: 'red', title: t('s_logout'), fn: 'logout', danger: true, nochev: true }))}
      <div class="zs-foot">Zgram 5.0 · Telegram API</div>`;
    hydrateAvatars($('rpBody'));
  };

  /* ───────────── My Profile ───────────── */
  window.renderProfile = function () {
    const u = S.user || {}, nm = fullName(u) || '—', bd = ls.get('zg_bday', '');
    $('rpTitle').textContent = t('s_myprofile');
    hdrEdit(IC.edit, () => openRp('editProfile'));
    const rows = [];
    if (u.phone) rows.push(item({ icon: IC.phone, color: 'green', title: phoneFmt(u.phone), sub: t('s_mobile'), copy: phoneFmt(u.phone), nochev: true }));
    rows.push(item({ icon: IC.id, color: 'blue', title: u.username ? '@' + u.username : t('s_nousername'), sub: t('s_username'), ...(u.username ? { copy: '@' + u.username, nochev: true } : { go: 'username' }) }));
    if (u.about) rows.push(item({ icon: IC.info, color: 'orange', title: u.about, sub: t('s_bio'), copy: u.about, nochev: true }));
    if (bd) rows.push(item({ icon: IC.clock, color: 'pink', title: bdText(bd), sub: t('s_birthday'), go: 'editProfile', nochev: true }));
    rows.push(item({ icon: IC.key || IC.id, color: 'gray', title: String(u.id || ''), sub: t('s_userid'), copy: String(u.id || ''), nochev: true }));
    $('rpBody').innerHTML = `
      <div class="zs-cover tall" style="--hc:${aColor(nm)}"><div class="zs-cover-bg"></div><div class="zs-cover-scrim"></div>
        <div class="zs-cover-in">
          <div class="zs-prof-av" data-fn="viewav" role="button">${avatarBlock(u.id, nm)}</div>
          <div class="zs-name" dir="auto">${E(nm)}</div>
          <div class="zs-sub">${t('s_online')}</div>
          <div class="zs-quick wide">
            <button data-go="editProfile"><span>${IC.edit}</span>${t('s_edit')}</button>
            <button data-fn="photo"><span>${IC.camera || IC.photo}</span>${t('s_setphoto')}</button>
            <button data-fn="share"><span>${IC.link}</span>${t('s_share')}</button>
            <button data-go="settings"><span>${IC.settings}</span>${t('s_settings')}</button>
          </div>
        </div>
      </div>
      <div class="zs-blocks">${rows.map(r => `<div class="zs-block">${r}</div>`).join('')}</div>
      ${grp(item({ icon: IC.bookmark, color: 'blue', title: t('s_saved'), fn: 'saved' }))}`;
    hydrateAvatars($('rpBody'));
  };
  function bdText(v) { const [y, m, d] = v.split('-').map(Number); try { return new Date(y || 2000, (m || 1) - 1, d || 1).toLocaleDateString(fa() ? 'fa' : 'en', { day: 'numeric', month: 'long', ...(y > 1900 ? { year: 'numeric' } : {}) }); } catch (_) { return v; } }

  /* ───────────── Edit Profile ───────────── */
  window.renderEditProfile = MY.editProfile = function (arg) {
    const u = S.user || {}, nm = fullName(u);
    const init = { f: u.firstName || '', l: u.lastName || '', a: u.about || '', b: ls.get('zg_bday', '') };
    $('rpTitle').textContent = t('s_editprofile');
    $('rpBody').innerHTML = `
      <div class="zs-edit-top"><button class="zs-av big" data-fn="photo"><span class="zs-avi">${avatarBlock(u.id, nm || '?')}</span><span class="zs-cam">${IC.camera || IC.photo}</span></button>
        <button class="zs-link" data-fn="photo">${t('s_newphoto')}</button></div>
      ${grp(`<label class="zs-fld"><input id="zsF" maxlength="64" placeholder="${t('s_first')}" value="${E(init.f)}" autocomplete="off"></label><label class="zs-fld"><input id="zsL" maxlength="64" placeholder="${t('s_last')}" value="${E(init.l)}" autocomplete="off"></label>`)}
      ${grp(`<label class="zs-fld bio"><textarea id="zsA" rows="3" maxlength="70" placeholder="${t('s_bioph')}">${E(init.a)}</textarea><span class="zs-cnt" id="zsCnt">${70 - init.a.length}</span></label>`, '', t('s_biohelp'))}
      ${grp(item({ icon: IC.id, color: 'blue', title: u.username ? '@' + u.username : t('s_nousername'), sub: t('s_username'), go: 'username' }) +
        `<label class="zs-row"><span class="zs-ic" style="${tile('pink')}">${IC.clock}</span><span class="zs-tx"><b>${t('s_birthday')}</b><small id="zsBdT">${init.b ? E(bdText(init.b)) : t('s_addbday')}</small></span><input type="date" id="zsB" class="zs-date" value="${E(init.b)}" max="${new Date().toISOString().slice(0, 10)}"></label>`)}`;
    const F = $('zsF'), Lx = $('zsL'), A = $('zsA'), B = $('zsB');
    const cur = () => ({ f: F.value.trim(), l: Lx.value.trim(), a: A.value.trim(), b: B.value });
    const dirty = () => { const c = cur(); return c.f !== init.f || c.l !== init.l || c.a !== init.a || c.b !== init.b; };
    const upd = () => { const ok = dirty() && cur().f.length > 0; const b = $('rpEdit'); b.disabled = !ok; b.classList.toggle('off', !ok); $('zsCnt').textContent = 70 - A.value.length; $('zsBdT').textContent = B.value ? bdText(B.value) : t('s_addbday'); };
    hdrEdit(IC.mark, save, false);
    [F, Lx, A, B].forEach(x => x.addEventListener('input', upd)); B.addEventListener('change', upd);
    guard = { dirty };
    if (arg && arg.focus === 'bio') setTimeout(() => A.focus(), 380);
    hydrateAvatars($('rpBody'));
    async function save() {
      const c = cur(); if (!c.f) { F.focus(); return; }
      const btn = $('rpEdit'); btn.disabled = true; btn.classList.add('off', 'busy');
      const res = await api('profile/update', { firstName: c.f, lastName: c.l, about: c.a });
      if (res.error) { btn.classList.remove('busy'); upd(); toast_('⚠️ ' + res.error); return; }
      if (c.b !== init.b) {
        const [y, m, d] = (c.b || '').split('-').map(Number);
        ls.set('zg_bday', c.b || ''); if (!c.b) ls.del('zg_bday');
        ZG.act('birthday-set', c.b ? { day: d, month: m, year: y } : {}, true);
      }
      S.user = Object.assign({}, S.user, res.user || { firstName: c.f, lastName: c.l, about: c.a }); ls.set('tg_user', JSON.stringify(S.user));
      btn.classList.remove('busy'); guard = null; toast_(t('s_saved_ok')); refreshSelf();
      back();
    }
  };
  function refreshSelf() { try { if (typeof renderDialogs === 'function') renderDialogs(); } catch (_) {} }

  /* ───────────── Username ───────────── */
  MY.username = function () {
    const u = S.user || {}, init = u.username || '';
    $('rpTitle').textContent = t('s_uname_t');
    $('rpBody').innerHTML = `${grp(`<label class="zs-fld uname"><span class="zs-at">@</span><input id="zsU" maxlength="32" dir="ltr" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="username" value="${E(init)}"></label>`, '', '')}
      <div class="zs-gf zs-status" id="zsUS">${t('s_uname_h')}</div>
      <div class="zs-gf" id="zsUL"></div><div class="zs-gf">${t('s_uname_r')}</div>`;
    const inp = $('zsU'); let ok = false, tm = 0, seq = 0;
    const dirty = () => inp.value.trim().replace(/^@/, '') !== init;
    hdrEdit(IC.mark, save, false); guard = { dirty };
    const set = (cls, msg) => { const s = $('zsUS'); s.className = 'zs-gf zs-status ' + cls; s.textContent = msg; const b = $('rpEdit'); b.disabled = !ok; b.classList.toggle('off', !ok); };
    inp.addEventListener('input', () => {
      const v = inp.value.trim().replace(/^@/, ''); clearTimeout(tm); ok = false; const my = ++seq;
      $('zsUL').textContent = v ? t('s_u_link') + ' t.me/' + v : '';
      if (v === init) { set('', t('s_uname_h')); return; }
      if (!v) { ok = true; set('', t('s_uname_h')); return; }
      if (!/^[a-zA-Z][a-zA-Z0-9_]*$/.test(v)) return set('bad', t('s_u_bad'));
      if (v.length < 5) return set('bad', t('s_u_short'));
      set('', t('s_u_chk'));
      tm = setTimeout(async () => {
        const r = await ZG.act('username-check', { username: v }, true); if (my !== seq) return;
        if (!r) return set('bad', t('s_u_bad'));
        ok = !!r.ok; set(r.ok ? 'good' : 'bad', r.ok ? t('s_u_free', { u: '@' + v }) : r.reason === 'taken' ? t('s_u_taken') : t('s_u_bad'));
      }, 450);
    });
    setTimeout(() => inp.focus(), 380);
    async function save() {
      const v = inp.value.trim().replace(/^@/, ''); const btn = $('rpEdit'); btn.disabled = true; btn.classList.add('off', 'busy');
      const r = await ZG.act('username-set', { username: v });
      btn.classList.remove('busy'); if (!r) { btn.disabled = false; btn.classList.remove('off'); return; }
      S.user = Object.assign({}, S.user, { username: r.username || '' }); ls.set('tg_user', JSON.stringify(S.user));
      guard = null; toast_(t('s_u_saved')); back();
    }
  };

  /* ───────────── photo picker + circular crop editor ───────────── */
  function pickFile(accept, cb) {
    const i = document.createElement('input'); i.type = 'file'; i.accept = accept; i.style.cssText = 'position:fixed;left:-999px;opacity:0';
    i.onchange = () => { const f = i.files && i.files[0]; i.remove(); if (f) cb(f); };
    document.body.appendChild(i); i.click();
    setTimeout(() => { if (!i.files || !i.files.length) { /* leave for GC after focus */ } }, 0);
  }
  function loadImg(file) { return new Promise((res, rej) => { const url = URL.createObjectURL(file), im = new Image(); im.onload = () => res({ im, url }); im.onerror = () => { URL.revokeObjectURL(url); rej(new Error('img')); }; im.src = url; }); }
  ZG.pickPhoto = function () {
    pickFile('image/*', async f => {
      if (!/^image\//.test(f.type || 'image/')) return toast_(t('s_badimg'));
      let r; try { r = await loadImg(f); } catch (_) { return toast_(t('s_badimg')); }
      cropEditor(r.im, async dataUrl => {
        URL.revokeObjectURL(r.url);
        const b64 = dataUrl.split(',')[1], res = await api('profile/photo', { fileBase64: b64 });
        if (res && res.error) return toast_(t('s_photo_fail') + ': ' + res.error);
        const id = S.user && S.user.id; [id, String(id), Number(id)].forEach(k => S.avatarCache.set(k, dataUrl));
        toast_(t('s_photo_ok'));
        qA('.nav-self-av').forEach(el => { el.innerHTML = `<img src="${dataUrl}" alt="">`; });
        const top = stack[stack.length - 1]; if (top && $('rp').classList.contains('open')) show(top.page, top.arg, 'none');
        refreshSelf();
      });
    });
  };
  function cropEditor(im, done) {
    const w = document.createElement('div'); w.className = 'zs-crop';
    w.innerHTML = `<div class="zs-crop-top"><button class="ib" id="zcX">${IC.close}</button><b>${t('s_crop')}</b><button class="ib" id="zcOk">${IC.mark}</button></div>
      <div class="zs-crop-stage" id="zcS"><img id="zcI" alt="" draggable="false"><div class="zs-crop-ring" id="zcR"></div></div>
      <div class="zs-crop-bar"><input type="range" id="zcZ" min="0" max="100" value="0"></div>`;
    document.body.appendChild(w); requestAnimationFrame(() => w.classList.add('in'));
    const st = $('zcS'), img = $('zcI'), ring = $('zcR'), zr = $('zcZ');
    img.src = im.src;
    let S0 = 0, D = 0, base = 1, k = 1, ox = 0, oy = 0; const nw = im.naturalWidth, nh = im.naturalHeight;
    function layout() {
      S0 = Math.min(st.clientWidth, st.clientHeight); D = Math.round(S0 * .8);
      ring.style.width = ring.style.height = D + 'px'; base = D / Math.min(nw, nh);
      img.style.width = nw + 'px'; img.style.height = nh + 'px'; paint();
    }
    const sc = () => base * (1 + (zr.value / 100) * 3);
    function clamp() { const s = sc(), mx = Math.max(0, (nw * s - D) / 2), my = Math.max(0, (nh * s - D) / 2); ox = Math.max(-mx, Math.min(mx, ox)); oy = Math.max(-my, Math.min(my, oy)); }
    function paint() { clamp(); const s = sc(); img.style.transform = `translate(calc(-50% + ${ox}px),calc(-50% + ${oy}px)) scale(${s})`; }
    const pts = new Map(); let pd = 0;
    st.addEventListener('pointerdown', e => { st.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); pd = 0; });
    st.addEventListener('pointermove', e => {
      if (!pts.has(e.pointerId)) return; const p = pts.get(e.pointerId);
      if (pts.size === 1) { ox += e.clientX - p[0]; oy += e.clientY - p[1]; }
      pts.set(e.pointerId, [e.clientX, e.clientY]);
      if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pd) { zr.value = Math.max(0, Math.min(100, +zr.value + (d - pd) * .35)); } pd = d; }
      paint();
    });
    const up = e => { pts.delete(e.pointerId); pd = 0; };
    st.addEventListener('pointerup', up); st.addEventListener('pointercancel', up);
    st.addEventListener('wheel', e => { e.preventDefault(); zr.value = Math.max(0, Math.min(100, +zr.value - e.deltaY * .08)); paint(); }, { passive: false });
    zr.addEventListener('input', paint);
    const close = () => { w.classList.remove('in'); setTimeout(() => w.remove(), 250); window.removeEventListener('resize', layout); };
    window.addEventListener('resize', layout); setTimeout(layout, 30);
    $('zcX').onclick = close;
    $('zcOk').onclick = () => {
      const OUT = 640, s = sc(), kk = OUT / D, c = document.createElement('canvas'); c.width = c.height = OUT;
      const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.fillStyle = '#fff'; g.fillRect(0, 0, OUT, OUT);
      const left = (S0 / 2 + ox - nw * s / 2) - (S0 / 2 - D / 2), top = (S0 / 2 + oy - nh * s / 2) - (S0 / 2 - D / 2);
      g.drawImage(im, left * kk, top * kk, nw * s * kk, nh * s * kk);
      const url = c.toDataURL('image/jpeg', .9); close(); done(url);
    };
  }

  /* ───────────── Chat Background engine ───────────── */
  const GR = [['#a1c4fd', '#c2e9fb'], ['#ffecd2', '#fcb69f'], ['#d4fc79', '#96e6a1'], ['#667eea', '#764ba2'], ['#0f2027', '#2c5364'], ['#f093fb', '#f5576c'], ['#43e97b', '#38f9d7'], ['#141e30', '#243b55'], ['#fa709a', '#fee140'], ['#30cfd0', '#330867'], ['#ff9a9e', '#fad0c4'], ['#232526', '#414345']];
  const DOODLE = ['#0d2137', '#1a3a5c', '#2d1b33', '#1a3a2e'];
  const SOLID = ['#1a1a2e', '#1a0a0a', '#0f3d3e', '#3b2f63', '#e8d5b7', '#cfe8ff', '#ffd6e0', '#d4f1c5', '#222831', '#7a2e4d', '#264653', '#f4a261'];
  const WP = 'zg_wp2';
  function wpGet() {
    try { const o = JSON.parse(ls.get(WP, 'null')); if (o && o.t) return o; } catch (_) {}
    const lg = (typeof S !== 'undefined' && S.wallpaper) || 'default';
    if (lg.startsWith('doodle:')) return { t: 'doodle', v: lg.slice(7) };
    if (lg.startsWith('#')) return { t: 'color', v: lg };
    if (lg.startsWith('data:')) return { t: 'image', v: lg };
    return { t: 'default' };
  }
  const wpSave = o => ls.set(WP, JSON.stringify(o));
  function wpBg(w) {
    if (!w || w.t === 'default') return null;
    if (w.t === 'color') return { backgroundColor: w.v, backgroundImage: 'none' };
    if (w.t === 'grad') return { backgroundImage: `linear-gradient(160deg,${w.v[0]},${w.v[1]})` };
    if (w.t === 'doodle') return { backgroundColor: w.v, backgroundImage: `url("${doodlePatternURI()}")`, backgroundSize: '240px 240px' };
    if (w.t === 'image') return { backgroundImage: `url("${w.v}")` };
    return null;
  }
  const motionEls = new Set(); let motionOn = false;
  function onOri(e) { if (e.gamma == null) return; mv(Math.max(-30, Math.min(30, e.gamma)) / 30, Math.max(-30, Math.min(30, (e.beta || 0) - 40)) / 30); }
  function onPtr() { /* desktop: no mouse parallax — it re-samples the bitmap and makes the wallpaper look soft */ }
  function mv(x, y) { motionEls.forEach(el => { el.style.transform = `translate3d(${Math.round(-x * 22)}px,${Math.round(-y * 22)}px,0)`; }); }
  function motionSync() {
    if (motionEls.size && !motionOn) { motionOn = true; addEventListener('deviceorientation', onOri); }
    else if (!motionEls.size && motionOn) { motionOn = false; removeEventListener('deviceorientation', onOri); }
  }
  function paintWp(el, w) {
    el.removeAttribute('style'); motionEls.delete(el); el.classList.remove('zs-wp-on');
    const bg = wpBg(w); if (bg) {
      el.classList.add('zs-wp-on');
      Object.assign(el.style, { backgroundRepeat: w.t === 'doodle' ? 'repeat' : 'no-repeat', backgroundSize: w.t === 'doodle' ? '240px 240px' : 'cover', backgroundPosition: 'center' }, bg);
      const bl = !!w.blur, mo = !!w.motion;
      if (bl || mo) { el.style.inset = '-40px'; }
      if (bl) el.style.filter = 'blur(9px)';
      if (w.dim) el.style.boxShadow = `inset 0 0 0 100vmax rgba(0,0,0,${w.dim / 100})`;
      if (mo && matchMedia('(pointer:coarse)').matches) { motionEls.add(el); el.style.transition = 'transform .25s ease-out'; }
    }
    motionSync();
  }
  window.applyWallpaper = function () { const bg = $('caBg'); if (bg) paintWp(bg, wpGet()); };

  /* ───────────── Chat Settings ───────────── */
  const FS = 'zg_msgfs', BR = 'zg_msgbr', NA = 'zg_noanim';
  function applyLook() {
    const r = document.documentElement, fs = +ls.get(FS, 0), br = ls.get(BR, '');
    if (fs) r.style.setProperty('--zs-fs', fs + 'px'); else r.style.removeProperty('--zs-fs');
    if (br !== '') { r.style.setProperty('--zs-br', br + 'px'); r.setAttribute('data-zs-br', ''); } else { r.style.removeProperty('--zs-br'); r.removeAttribute('data-zs-br'); }
    if (ls.get(NA, '') === '1') r.setAttribute('data-zs-noanim', ''); else r.removeAttribute('data-zs-noanim');
  }
  applyLook();
  const ACC = ['#2AABEE', '#3D8BFD', '#7C4DFF', '#E5447B', '#FF6B4A', '#F5A524', '#2FB36B', '#14B8A6'];
  function wpTileStyle(w) { const b = wpBg(w); if (!b) return 'background:var(--bg-chat)'; return Object.entries(b).map(([k, v]) => k.replace(/[A-Z]/g, m => '-' + m.toLowerCase()) + ':' + v).join(';') + ';background-size:' + (w.t === 'doodle' ? '120px' : 'cover') + ';background-position:center'; }
  function previewBox() {
    return `<div class="zs-prev" id="zsPrev"><div class="zs-prev-bg" id="zsPrevBg"></div><div class="zs-prev-msgs">
      <div class="zs-b in" dir="auto">${t('s_p_in')}<i>10:41</i></div><div class="zs-b out" dir="auto">${t('s_p_out')}<i>10:42 ✓✓</i></div><div class="zs-b in" dir="auto">${t('s_p_in2')}<i>10:42</i></div></div></div>`;
  }
  MY.chatSettings = function () {
    $('rpTitle').textContent = t('s_chatset');
    const pref = ZG.pref(), w = wpGet(), fs = +ls.get(FS, 0) || 14.5, br = ls.get(BR, '') === '' ? 18 : +ls.get(BR, 18);
    const thCircle = th => `<button class="zs-th${pref.theme === th.id ? ' on' : ''}" data-th="${th.id}" title="${E(t('th_' + th.id))}"><span style="background:${th.v['--bg-chat'] && /^#/.test(th.v['--bg-chat']) ? th.v['--bg-chat'] : th.v['--bg']}"><i style="background:${th.accent}"></i><em style="background:${th.v['--bg-bubble-out'] || th.accent}"></em></span><small>${E(t('th_' + th.id))}</small></button>`;
    $('rpBody').innerHTML = `${previewBox()}
      <div class="zs-gh">${t('s_theme')}</div><div class="zs-scroll">
        <button class="zs-th${pref.theme === 'auto' ? ' on' : ''}" data-th="auto"><span class="auto"><i></i></span><small>${t('s_auto')}</small></button>${ZG.themes.map(thCircle).join('')}</div>
      <div class="zs-gh">${t('s_accent')}</div><div class="zs-scroll sw">${ACC.map(c => `<button class="zs-ac${pref.accent && pref.accent.toLowerCase() === c.toLowerCase() ? ' on' : ''}" data-ac="${c}" style="background:${c}"></button>`).join('')}<button class="zs-ac rst${pref.accent ? '' : ' on'}" data-ac="">∅</button></div>
      ${grp(`<button class="zs-row" data-go="wallpaper"><span class="zs-wpthumb" style="${wpTileStyle(w)}"></span><span class="zs-tx"><b>${t('s_changebg')}</b></span>${CHEV}</button>`)}
      ${grp(`<div class="zs-slide"><div><b>${t('s_textsize')}</b><span id="zsFV">${Math.round(fs)}</span></div><input type="range" id="zsFS" min="12" max="22" step="0.5" value="${fs}"></div>
        <div class="zs-slide"><div><b>${t('s_corners')}</b><span id="zsBV">${Math.round(br)}</span></div><input type="range" id="zsBR" min="0" max="22" step="1" value="${br}"></div>` +
        item({ icon: IC.sparkle, color: 'violet', title: t('s_anim'), sw: ls.get(NA, '') !== '1', fn: 'anim', nochev: false }).replace(CHEV, ''))}
      ${grp(item({ icon: IC.swap || IC.sparkle, color: 'red', title: t('s_reset'), fn: 'resetlook', danger: true, nochev: true }))}`;
    paintWp($('zsPrevBg'), w);
    const body = $('rpBody');
    $('zsFS').oninput = e => { ls.set(FS, e.target.value); $('zsFV').textContent = Math.round(e.target.value); applyLook(); };
    $('zsBR').oninput = e => { ls.set(BR, e.target.value); $('zsBV').textContent = e.target.value; applyLook(); };
    body.onclick = e => {
      const th = e.target.closest('[data-th]'); if (th) { ZG.setTheme(th.dataset.th); setTimeout(() => MY.chatSettings(), 60); return; }
      const ac = e.target.closest('[data-ac]'); if (ac) { ZG.setAccent(ac.dataset.ac); setTimeout(() => MY.chatSettings(), 60); return; }
    };
  };
  FN.anim = () => { ls.set(NA, ls.get(NA, '') === '1' ? '0' : '1'); applyLook(); const s = q('#rpBody .zs-sw'); if (s) s.classList.toggle('on', ls.get(NA, '') !== '1'); };
  FN.resetlook = async () => {
    if (!(await ZG.confirm(t('s_reset'), '', t('s_apply'), true))) return;
    [FS, BR, NA, WP, 'zg_bday_x'].forEach(ls.del); ZG.setAccent(''); ZG.setTheme('auto'); applyLook(); applyWallpaper(); setTimeout(() => MY.chatSettings(), 80);
  };

  /* ───────────── Wallpaper gallery ───────────── */
  function tileHtml(w, key, cur) {
    const on = JSON.stringify({ t: w.t, v: w.v }) === JSON.stringify({ t: cur.t, v: cur.v });
    return `<button class="zs-wt${on ? ' on' : ''}" data-wp='${E(JSON.stringify(w))}' style="${wpTileStyle(w)}"><svg viewBox="0 0 24 24"><path d="M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4z"/></svg></button>`;
  }
  MY.wallpaper = function () {
    $('rpTitle').textContent = t('s_bg');
    const cur = wpGet();
    const defTile = `<button class="zs-wt${cur.t === 'default' ? ' on' : ''}" data-wp='{"t":"default"}' style="background:var(--bg-chat)"><svg viewBox="0 0 24 24"><path d="M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4z"/></svg><em>${t('s_auto')}</em></button>`;
    $('rpBody').innerHTML = `${grp(
      `<button class="zs-row" data-fn="wpgallery"><span class="zs-ic" style="${tile('blue')}">${IC.photo}</span><span class="zs-tx"><b>${t('s_gallery')}</b></span>${CHEV}</button>` +
      `<button class="zs-row" data-go="wpColors"><span class="zs-ic" style="${tile('pink')}">${IC.palette}</span><span class="zs-tx"><b>${t('s_setcolor')}</b></span>${CHEV}</button>`)}
      <div class="zs-gh">${t('s_presets')}</div>
      <div class="zs-wgrid">${defTile}${GR.map(g => tileHtml({ t: 'grad', v: g }, 0, cur)).join('')}${DOODLE.map(c => tileHtml({ t: 'doodle', v: c }, 0, cur)).join('')}${SOLID.map(c => tileHtml({ t: 'color', v: c }, 0, cur)).join('')}</div>
      ${cur.t === 'image' ? `<div class="zs-gh"></div><div class="zs-wgrid"><div style="grid-column:1/-1;display:flex"></div></div>` : ''}
      ${cur.t !== 'default' ? grp(item({ icon: IC.swap || IC.sparkle, color: 'red', title: t('s_bgreset'), fn: 'wpreset', danger: true, nochev: true })) : ''}`;
    $('rpBody').onclick = e => { const x = e.target.closest('[data-wp]'); if (x) { try { openRp('wpPreview', Object.assign(JSON.parse(x.dataset.wp), { blur: cur.blur, motion: cur.motion, dim: cur.dim })); } catch (_) {} } };
  };
  FN.wpgallery = () => pickFile('image/*', async f => {
    if (!/^image\//.test(f.type || 'image/')) return toast_(t('s_badimg'));
    try {
      const { im, url } = await loadImg(f); let max = Math.min(2560, Math.max(1920, Math.round(Math.max(screen.width, screen.height) * (devicePixelRatio || 1)))), q_ = .86, data;
      for (let i = 0; i < 4; i++) {
        const k = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas');
        c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k); { const g2 = c.getContext('2d'); g2.imageSmoothingEnabled = true; g2.imageSmoothingQuality = 'high'; g2.drawImage(im, 0, 0, c.width, c.height); }
        data = c.toDataURL('image/jpeg', q_); if (data.length < 2.2e6) break; max = Math.round(max * .8); q_ -= .06;
      }
      URL.revokeObjectURL(url); openRp('wpPreview', { t: 'image', v: data, blur: false, motion: false, dim: 0 });
    } catch (_) { toast_(t('s_badimg')); }
  });
  FN.wpreset = () => { ls.del(WP); S.wallpaper = 'default'; applyWallpaper(); toast_(t('s_bg_set')); MY.wallpaper(); };
  MY.wpColors = function () {
    $('rpTitle').textContent = t('s_pickcolor');
    const cols = SOLID.concat(['#ffffff', '#000000', '#2AABEE', '#E5447B', '#7C4DFF', '#2FB36B', '#F5A524', '#FF6B4A']);
    $('rpBody').innerHTML = `<div class="zs-wgrid sm" style="margin-top:14px">${cols.map(c => `<button class="zs-wt" data-wp='${E(JSON.stringify({ t: 'color', v: c }))}' style="background:${c}"></button>`).join('')}</div>
      ${grp(`<label class="zs-row"><span class="zs-ic" style="${tile('violet')}">${IC.palette}</span><span class="zs-tx"><b>${t('s_custom')}</b></span><input type="color" id="zsCC" class="zs-color" value="#2AABEE"></label>`)}`;
    $('rpBody').onclick = e => { const x = e.target.closest('[data-wp]'); if (x) openRp('wpPreview', Object.assign(JSON.parse(x.dataset.wp), { blur: false, motion: false, dim: 0 })); };
    $('zsCC').addEventListener('change', e => openRp('wpPreview', { t: 'color', v: e.target.value, blur: false, motion: false, dim: 0 }));
  };
  MY.wpPreview = function (w) {
    w = Object.assign({ blur: false, motion: false, dim: 0 }, w); $('rpTitle').textContent = t('s_bg'); ZG._rpFill = true;
    const can = w.t !== 'default' && w.t !== 'color';
    $('rpBody').innerHTML = `<div class="zs-pv"><div class="zs-prev-bg" id="zsPvBg"></div><div class="zs-prev-msgs pv">
      <div class="zs-b in" dir="auto">${t('s_p_in')}<i>10:41</i></div><div class="zs-b out" dir="auto">${t('s_p_out')}<i>10:42 ✓✓</i></div><div class="zs-b in" dir="auto">${t('s_p_in2')}<i>10:42</i></div></div></div>
      <div class="zs-pv-bar">${can ? `<div class="zs-chk"><label><input type="checkbox" id="zsBl" ${w.blur ? 'checked' : ''}><span class="bx"></span>${t('s_blur')}</label><label><input type="checkbox" id="zsMo" ${w.motion ? 'checked' : ''}><span class="bx"></span>${t('s_motion')}</label></div>
        <div class="zs-slide mini"><div><b>${t('s_dim')}</b><span id="zsDV">${w.dim}%</span></div><input type="range" id="zsDm" min="0" max="70" value="${w.dim}"></div>` : ''}
        <button class="zs-apply" id="zsOk">${t('s_apply')}</button></div>`;
    const bg = $('zsPvBg'), repaint = () => paintWp(bg, w); repaint();
    if (can) {
      $('zsBl').onchange = e => { w.blur = e.target.checked; repaint(); }; $('zsMo').onchange = e => { w.motion = e.target.checked; repaint(); };
      $('zsDm').oninput = e => { w.dim = +e.target.value; $('zsDV').textContent = w.dim + '%'; repaint(); };
    }
    $('zsOk').onclick = () => {
      const out = w.t === 'default' ? { t: 'default' } : { t: w.t, v: w.v, blur: !!w.blur && can, motion: !!w.motion && can, dim: can ? w.dim : 0 };
      if (out.t === 'default') ls.del(WP); else if (!wpSave(out)) return toast_('⚠️ Storage full');
      S.wallpaper = 'default'; applyWallpaper(); toast_(t('s_bg_set')); motionEls.delete(bg); popTo('chatSettings');
    };
  };

  /* ───────────── peer profile ───────────── */
  MY.peer = function (chat) { renderChatInfo(chat); };
  MY.info = function () { renderChatInfo(); };
  window.openUserProfile = function (id, name) {
    const c = ZG.findChat(String(id)) || { id: String(id), name: name || '', type: 'user' };
    openRp('peer', c);
  };

  /* ───────────── overflow menus ───────────── */
  const NIGHT_ICO = `<svg viewBox="0 0 24 24"><path d="M12.3 3a9 9 0 1 0 8.7 11.1A7 7 0 0 1 12.3 3z"/></svg>`;
  function menu(e, items) {
    const ctx = $('ctxMenu');
    ctx.innerHTML = items.map(i => i === '-' ? '<div class="ctx-sep"></div>' : `<button class="ctx-item${i.danger ? ' danger' : ''}" data-i="${i.id}">${i.icon || ''}${E(i.label)}${i.right || ''}</button>`).join('');
    ctx.classList.add('zs-menu');
    ctx.onclick = ev => { const b = ev.target.closest('[data-i]'); if (!b) return; hideCtx(); const it = items.find(x => x.id === b.dataset.i); it && it.run(); };
    const r = e.currentTarget && e.currentTarget.getBoundingClientRect ? e.currentTarget.getBoundingClientRect() : null;
    const x = r ? (r.left + r.right) / 2 < innerWidth / 2 ? r.left : r.right - 230 : e.clientX;
    posCtx(ctx, { clientX: Math.max(8, x), clientY: r ? r.bottom + 4 : e.clientY });
    ctx.style.transformOrigin = r && (r.left + r.right) / 2 < innerWidth / 2 ? 'top left' : 'top right';
  }
  const closeZsMenu = () => $('ctxMenu') && $('ctxMenu').classList.remove('zs-menu');
  const _hide = window.hideCtx; window.hideCtx = function () { _hide.apply(this, arguments); closeZsMenu(); };
  document.addEventListener('click', e => {
    const m = e.target.closest('#menuBtn'), c = e.target.closest('#chatMoreBtn'); if (!m && !c) return;
    e.stopImmediatePropagation(); e.preventDefault();
    const btn = m || c; const ev = { currentTarget: btn, clientX: e.clientX, clientY: e.clientY };
    if (m) topMenu(ev); else chatMenu(ev);
  }, true);
  function topMenu(e) {
    const dark = typeof S !== 'undefined' && S.dark;
    menu(e, [
      { id: 'g', icon: IC.people, label: t('m_newgroup'), run: () => ZG.openCreate('group') },
      { id: 'c', icon: IC.chat, label: t('m_newchannel'), run: () => ZG.openCreate('channel') },
      { id: 'j', icon: IC.link, label: t('m_join'), run: () => ZG.openJoinLink() },
      '-',
      { id: 'ct', icon: IC.contact2 || IC.person, label: t('s_contacts'), run: () => openRp('contacts') },
      { id: 'sv', icon: IC.bookmark, label: t('s_saved'), run: () => FN.saved() },
      { id: 'n', icon: NIGHT_ICO, label: t('m_night'), right: `<span class="zs-sw mini${dark ? ' on' : ''}"><i></i></span>`, run: () => ZG.setTheme(dark ? 'day' : 'night') },
      '-',
      { id: 'pr', icon: IC.person, label: t('s_myprofile'), run: () => openRp('profile') },
      { id: 'st', icon: IC.settings, label: t('s_settings'), run: () => openRp('settings') },
      { id: 'lo', icon: IC.logout, label: t('s_logout'), danger: true, run: () => doLogout() },
    ]);
  }
  function chatMenu(e) {
    const chat = S.activeChatObj; if (!chat) return;
    const lv = chat.type === 'group' || chat.type === 'channel';
    menu(e, [
      { id: 's', icon: IC.search, label: t('m_search'), run: () => $('searchChatBtn').click() },
      { id: 'm', icon: chat.muted ? IC.unmute : IC.mute, label: chat.muted ? t('m_unmute') : t('m_mute'), run: () => ZG.chatActions.mute(chat) },
      { id: 'p', icon: IC.pin, label: chat.pinned ? t('m_unpin') : t('m_pin'), run: () => ZG.chatActions.pin(chat) },
      { id: 'i', icon: IC.info, label: t('m_info'), run: () => openChatOrUserInfo() },
      { id: 'sc', icon: IC.clock, label: t('m_sched'), run: () => openScheduledList() },
      { id: 'bg', icon: IC.palette, label: t('m_bg'), run: () => { openRp('chatSettings'); setTimeout(() => openRp('wallpaper'), 30); } },
      '-',
      { id: 'cl', icon: IC.trash, label: t('m_clear'), run: () => ZG.chatActions.clear(chat) },
      { id: 'd', icon: IC.logout, label: lv ? t('m_leave') : t('m_delete'), danger: true, run: () => ZG.chatActions.del(chat) },
    ]);
  }

  ZG.rpBack = back; ZG.paintWp = paintWp; ZG.wpGet = wpGet; ZG.menu = menu; ZG.FN = FN; ZG.rpTop = () => stack[stack.length - 1]; ZG.rpOpen = () => $('rp').classList.contains('open'); ZG.rpDepth = () => stack.length;
  /* ───────────── wiring ───────────── */
  const _bind = window.bindEvents;
  window.bindEvents = function () {
    _bind.apply(this, arguments); applyWallpaper(); applyLook();
    if ($('rp') && !$('rp')._zs) { $('rp')._zs = 1; new MutationObserver(() => { if (!$('rp').classList.contains('open')) { stack = []; guard = null; } }).observe($('rp'), { attributes: true, attributeFilter: ['class'] }); }
  };
  document.addEventListener('zg-theme', () => { const b = $('zsPrevBg'); if (b) paintWp(b, wpGet()); });
})();
