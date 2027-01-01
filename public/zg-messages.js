/* Zgram v4 — messages: rich bubbles, media, polls, reactions, edit/pin/forward/delete, history paging */
(function () {
  'use strict';
  const t = (k, v) => ZG.t(k, v), E = s => ZG.esc(s);
  const fa = () => S.lang === 'fa';

  ZG.addStrings({
    en: {
      reply: 'Reply', copy: 'Copy text', copied: 'Copied', edit: 'Edit', forward: 'Forward', pin_msg: 'Pin', unpin_msg: 'Unpin', select: 'Select', translate: 'Translate',
      copy_link: 'Copy link', delete: 'Delete', edited: 'edited', fwd_from: 'Forwarded from', editing: 'Edit message', pinned_msg: 'Pinned message',
      deleted_ok: 'Deleted', del_title: 'Delete message?', del_text: 'This will delete it for everyone where possible.', del_n: 'Delete {n} messages?',
      forward_to: 'Forward to…', sent_fwd: 'Forwarded', selected: '{n} selected', cancel: 'Cancel', photo_video: 'Photo or video', file: 'File', poll: 'Poll',
      poll_q: 'Question', poll_opt: 'Option', poll_add: 'Add option', poll_anon: 'Anonymous voting', poll_multi: 'Multiple answers', poll_quiz: 'Quiz mode',
      poll_send: 'Create poll', poll_votes: '{n} votes', poll_vote1: '1 vote', poll_quiz_lbl: 'Quiz', poll_anon_lbl: 'Anonymous poll', poll_public_lbl: 'Poll', poll_closed: 'Final results',
      vote: 'Vote', uploading: 'Uploading…', too_big: 'File is too large (20 MB max in the web client)', sent_ok: 'Sent', new_msgs: 'New messages', open_chat: 'Open',
      loading: 'Loading…', retry: 'Retry', download: 'Download', mention_nf: 'Not found', day_today: 'Today', day_yday: 'Yesterday', no_msgs: 'No messages yet', say_hi: 'Say hello 👋',
      voice_na: 'Voice recording is not supported by this browser', views: 'views', send_photo: 'Send this photo?', send: 'Send',
    },
    fa: {
      reply: 'پاسخ', copy: 'کپی متن', copied: 'کپی شد', edit: 'ویرایش', forward: 'فوروارد', pin_msg: 'سنجاق', unpin_msg: 'برداشتن سنجاق', select: 'انتخاب', translate: 'ترجمه',
      copy_link: 'کپی لینک', delete: 'حذف', edited: 'ویرایش‌شده', fwd_from: 'فوروارد از', editing: 'ویرایش پیام', pinned_msg: 'پیام سنجاق‌شده',
      deleted_ok: 'حذف شد', del_title: 'حذف پیام؟', del_text: 'در صورت امکان برای همه حذف می‌شود.', del_n: '{n} پیام حذف شود؟',
      forward_to: 'فوروارد به…', sent_fwd: 'فوروارد شد', selected: '{n} انتخاب‌شده', cancel: 'انصراف', photo_video: 'عکس یا ویدیو', file: 'فایل', poll: 'نظرسنجی',
      poll_q: 'سؤال', poll_opt: 'گزینه', poll_add: 'افزودن گزینه', poll_anon: 'رأی‌گیری ناشناس', poll_multi: 'چند پاسخ', poll_quiz: 'حالت مسابقه',
      poll_send: 'ساخت نظرسنجی', poll_votes: '{n} رأی', poll_vote1: '۱ رأی', poll_quiz_lbl: 'مسابقه', poll_anon_lbl: 'نظرسنجی ناشناس', poll_public_lbl: 'نظرسنجی', poll_closed: 'نتیجه نهایی',
      vote: 'رأی', uploading: 'در حال ارسال…', too_big: 'فایل خیلی بزرگ است (حداکثر ۲۰ مگابایت)', sent_ok: 'ارسال شد', new_msgs: 'پیام‌های جدید', open_chat: 'باز کردن',
      loading: 'در حال بارگذاری…', retry: 'تلاش دوباره', download: 'دانلود', mention_nf: 'پیدا نشد', day_today: 'امروز', day_yday: 'دیروز', no_msgs: 'هنوز پیامی نیست', say_hi: 'سلام کنید 👋',
      voice_na: 'ضبط صدا در این مرورگر پشتیبانی نمی‌شود', views: 'بازدید', send_photo: 'این عکس ارسال شود؟', send: 'ارسال',
    },
  });

  const ms = ZG.ms = { detached: false, exhausted: {}, loadingOld: false, sel: new Set(), selMode: false, editing: null, pinned: {}, unseen: 0, blobs: new Map() };
  const area = () => $('msgs');
  const curMsgs = () => S.messages[S.activeChat] || [];
  const fmtN = n => n >= 1e6 ? (n / 1e6).toFixed(1).replace(/\.0$/, '') + 'M' : n >= 1e3 ? (n / 1e3).toFixed(1).replace(/\.0$/, '') + 'K' : String(n);
  const bytes = n => n > 1048576 ? (n / 1048576).toFixed(1) + ' MB' : n > 1024 ? Math.round(n / 1024) + ' KB' : n + ' B';
  const dur = s => { s = Math.round(s || 0); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  const dayLabel = ts => {
    const d = new Date(ts * 1000), n = new Date();
    if (d.toDateString() === n.toDateString()) return t('day_today');
    if (new Date(n - 864e5).toDateString() === d.toDateString()) return t('day_yday');
    return d.toLocaleDateString(fa() ? 'fa' : 'en', { weekday: 'long', month: 'long', day: 'numeric', year: d.getFullYear() === n.getFullYear() ? undefined : 'numeric' });
  };

  /* ───── rich text from Telegram entities ───── */
  const escH = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const safeUrl = u => { u = String(u || '').trim(); if (/^(https?:|tg:|mailto:|tel:)/i.test(u)) return escH(u); if (/^[\w.-]+\.[a-z]{2,}/i.test(u)) return 'https://' + escH(u); return '#'; };
  function wrapEnt(e, inner, raw) {
    switch (e.t) {
      case 'Bold': return `<b>${inner}</b>`; case 'Italic': return `<i>${inner}</i>`; case 'Underline': return `<u>${inner}</u>`;
      case 'Strike': return `<s>${inner}</s>`; case 'Code': return `<code>${inner}</code>`;
      case 'Pre': return `<pre class="pre"><code>${inner}</code></pre>`; case 'Blockquote': return `<blockquote${e.c ? ' class="zg-quote-c" onclick="this.classList.toggle(\'open\')"' : ''}>${inner}</blockquote>`;
      case 'TextUrl': return `<a href="${safeUrl(e.u)}" target="_blank" rel="noopener noreferrer">${inner}</a>`;
      case 'Url': return `<a href="${safeUrl(raw)}" target="_blank" rel="noopener noreferrer">${inner}</a>`;
      case 'Email': return `<a href="mailto:${escH(raw)}">${inner}</a>`; case 'Phone': return `<a href="tel:${escH(raw)}">${inner}</a>`;
      case 'Mention': return `<a class="ent-m" data-un="${escH(raw.replace(/^@/, ''))}">${inner}</a>`;
      case 'Hashtag': case 'Cashtag': case 'BotCommand': return `<span class="ent-h">${inner}</span>`;
      case 'Spoiler': return `<span class="spoil">${inner}</span>`;
      default: return inner;
    }
  }
  function fmtText(text, ents) {
    text = text || '';
    if (!ents || !ents.length) return linkify(text).replace(/(^|[\s>])@([A-Za-z]\w{3,31})/g, '$1<a class="ent-m" data-un="$2">@$2</a>');
    const pts = new Set([0, text.length]);
    ents.forEach(e => { pts.add(Math.min(text.length, e.o)); pts.add(Math.min(text.length, e.o + e.l)); });
    const P = [...pts].sort((a, b) => a - b); let out = '';
    for (let i = 0; i < P.length - 1; i++) {
      const a = P[i], b = P[i + 1]; if (a === b) continue;
      let seg = escH(text.slice(a, b));
      ents.filter(e => e.o <= a && e.o + e.l >= b).forEach(e => { seg = wrapEnt(e, seg, text.slice(e.o, e.o + e.l)); });
      out += seg;
    }
    return out.replace(/\n/g, '<br>');
  }
  ZG.fmtText = fmtText;
  const EMOJI_ONLY = /^(?:\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic}|\p{Emoji_Modifier})*\s*){1,3}$/u;

  /* ───── thumbnails (lazy, cached) ───── */
  const thumbCache = new Map(), thumbPending = new Map();
  function getThumb(chatId, msgId, big) {
    const k = chatId + ':' + msgId + (big ? 'b' : 's');
    if (thumbCache.has(k)) return Promise.resolve(thumbCache.get(k));
    if (thumbPending.has(k)) return thumbPending.get(k);
    const p = api('media-thumb', { chatId, msgId, big: !!big }).then(r => { thumbPending.delete(k); const d = r && r.data ? r : null; if (d) { thumbCache.set(k, d); if (thumbCache.size > 120) thumbCache.delete(thumbCache.keys().next().value); } return d; }).catch(() => { thumbPending.delete(k); return null; });
    thumbPending.set(k, p); return p;
  }
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(en => {
    if (!en.isIntersecting) return; const el = en.target; io.unobserve(el); loadThumbInto(el);
  }), { root: null, rootMargin: '300px' }) : null;
  async function loadThumbInto(el) {
    const mid = el.dataset.mid, cid = el.dataset.cid;
    if (el.classList.contains('mm-photo') && !el.dataset.force && localStorage.getItem('zg_autodl_photos') === '0') {
      el.classList.add('zg-tapdl');
      el.addEventListener('click', function tap(e) { e.stopPropagation(); e.preventDefault(); el.removeEventListener('click', tap, true); el.classList.remove('zg-tapdl'); el.dataset.force = 1; loadThumbInto(el); }, true);
      return;
    }
    const r = await getThumb(cid, mid, false);
    if (!el.isConnected) return;
    if (r) {
      const img = new Image(); img.alt = ''; img.decoding = 'async';
      img.onload = () => { el.classList.add('loaded'); };
      img.src = r.data; el.prepend(img);
      if (r.width && r.height && !el.style.aspectRatio) el.style.aspectRatio = r.width + '/' + r.height;
    } else el.classList.add('nothumb');
  }
  ZG.fetchBlob = (c, m) => fetchBlob(c, m);
  function observeThumbs(root) { root.querySelectorAll('[data-thumb]:not([data-obs])').forEach(el => { el.dataset.obs = 1; io ? io.observe(el) : loadThumbInto(el); }); }

  /* ───── media blocks ───── */
  const PLAY = '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M8 5v14l11-7z"/></svg>';
  const PAUSE = '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M6 5h4v14H6zm8 0h4v14h-4z"/></svg>';
  const DL = '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M5 20h14v-2H5v2zM19 9h-4V3H9v6H5l7 7 7-7z"/></svg>';
  const FILE_ICO = '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6zm-1 7V3.5L18.5 9H13z"/></svg>';
  function sizeBox(m, max) {
    let w = m.width || 0, h = m.height || 0; if (!w || !h) { w = 4; h = 3; }
    const r = w / h; let pw = Math.min(max || 320, m.width || (max || 320)); if (pw < 180) pw = Math.max(pw, 180);
    if (pw / r > 420) pw = 420 * r;
    return `width:${Math.round(pw)}px;aspect-ratio:${w}/${h}`;
  }
  function mediaHTML(msg) {
    const m = msg.media; if (!m) return '';
    const cid = E(S.activeChat), id = E(msg.id);
    switch (m.kind) {
      case 'photo': return `<div class="mm mm-photo" data-open="photo" data-thumb data-cid="${cid}" data-mid="${id}" style="${sizeBox(m, 340)}"><i class="shim"></i></div>`;
      case 'video': case 'gif': case 'round':
        return `<div class="mm mm-video${m.kind === 'round' ? ' round' : ''}" data-open="video" data-kind="${m.kind}" data-thumb data-cid="${cid}" data-mid="${id}" style="${m.kind === 'round' ? 'width:200px;aspect-ratio:1' : sizeBox(m, 340)}"><i class="shim"></i>
          <button class="mm-play" aria-label="Play">${PLAY}</button><span class="mm-tag">${m.kind === 'gif' ? 'GIF' : dur(m.duration) + (m.size ? ' · ' + bytes(m.size) : '')}</span></div>`;
      case 'sticker': return `<div class="mm mm-sticker" data-anim="${m.anim || ''}" data-thumb data-cid="${cid}" data-mid="${id}" style="width:150px;aspect-ratio:1"><span class="st-emoji">${E(m.emoji || '🙂')}</span></div>`;
      case 'voice': case 'audio': {
        const isV = m.kind === 'voice', wf = (m.waveform && m.waveform.length ? m.waveform : Array.from({ length: 32 }, (_, i) => 6 + ((i * 7) % 20)));
        const mx = Math.max(...wf, 1);
        const bars = isV ? `<div class="wf">${wf.map(v => `<i style="height:${Math.max(12, Math.round(v / mx * 100))}%"></i>`).join('')}</div>` : `<div class="au-title"><b>${E(m.title || m.fileName || 'Audio')}</b><small>${E(m.performer || bytes(m.size))}</small></div><div class="au-bar"><i></i></div>`;
        return `<div class="mm mm-voice${isV ? '' : ' audio'}" data-cid="${cid}" data-mid="${id}" data-dur="${m.duration || 0}"><button class="vp-btn" data-open="voice">${PLAY}</button>${bars}<span class="vp-time">${dur(m.duration)}</span></div>`;
      }
      case 'file': {
        const ext = (m.fileName.split('.').pop() || '').slice(0, 4).toUpperCase();
        return `<div class="mm mm-file" data-open="file" data-cid="${cid}" data-mid="${id}" data-name="${E(m.fileName)}"><div class="mf-ico">${FILE_ICO}<b>${E(ext)}</b></div><div class="mf-info"><b>${E(m.fileName || 'File')}</b><small>${bytes(m.size)}</small></div><span class="mf-dl">${DL}</span></div>`;
      }
      case 'webpage': return `<a class="mm mm-web" href="${safeUrl(m.url)}" target="_blank" rel="noopener noreferrer">${m.hasThumb ? `<div class="mw-img" data-thumb data-cid="${cid}" data-mid="${id}"></div>` : ''}<div class="mw-t"><small>${E(m.siteName || '')}</small><b>${E(m.title || '')}</b><span>${E(m.description || '')}</span></div></a>`;
      default: return m.label ? `<div class="mm mm-other">${E(m.label)}</div>` : '';
    }
  }
  function pollHTML(msg) {
    const p = msg.poll; if (!p) return '';
    const voted = p.answers.some(a => a.chosen), show = voted || p.closed;
    const tot = p.answers.reduce((n, a) => n + a.voters, 0) || 0;
    const sel = msg._sel || new Set();
    const ans = p.answers.map((a, i) => {
      const pct = tot ? Math.round(a.voters / tot * 100) : 0;
      const cls = show ? (p.quiz ? (a.correct ? ' ok' : (a.chosen ? ' bad' : '')) : (a.chosen ? ' mine' : '')) : (sel.has(i) ? ' pick' : '');
      return `<button class="pl-a${cls}${show ? ' shown' : ''}" data-i="${i}" ${show ? 'disabled' : ''}><span class="pl-chk">${show ? (a.chosen || (p.quiz && a.correct) ? '✓' : '') : ''}</span><span class="pl-bar" style="width:${show ? pct : 0}%"></span><span class="pl-t">${E(a.text)}</span>${show ? `<b class="pl-p">${pct}%</b>` : ''}</button>`;
    }).join('');
    const lbl = p.quiz ? t('poll_quiz_lbl') : p.publicVoters ? t('poll_public_lbl') : t('poll_anon_lbl');
    const btn = !show && p.multipleChoice ? `<button class="pl-vote" ${sel.size ? '' : 'disabled'}>${t('vote')}</button>` : '';
    return `<div class="mm mm-poll" data-mid="${E(msg.id)}"><div class="pl-q">${E(p.question)}</div><div class="pl-l">${p.closed ? t('poll_closed') : lbl}</div>${ans}${btn}
      <div class="pl-f">${p.totalVoters || tot ? t(((p.totalVoters || tot) === 1) ? 'poll_vote1' : 'poll_votes', { n: (p.totalVoters || tot).toLocaleString(fa() ? 'fa' : 'en') }) : ''}</div></div>`;
  }
  function reactsHTML(msg) {
    const r = msg.reactions; if (!r || !r.length) return '';
    return `<div class="reacts">${r.map(x => `<button class="rc${x.mine ? ' mine' : ''}" data-e="${E(x.emoji)}"><span>${E(x.emoji === '❤' ? '❤️' : x.emoji)}</span><b>${fmtN(x.count)}</b></button>`).join('')}</div>`;
  }

  /* ───── single message row ───── */
  const VIEWS = '<svg viewBox="0 0 24 24" width="12" height="12"><path fill="currentColor" d="M12 5C7 5 2.7 8.1 1 12.5 2.7 16.9 7 20 12 20s9.3-3.1 11-7.5C21.3 8.1 17 5 12 5zm0 12.5a5 5 0 110-10 5 5 0 010 10zm0-8a3 3 0 100 6 3 3 0 000-6z"/></svg>';
  function replyHTML(msg) {
    if (!msg.replyToMsgId) return '';
    const orig = curMsgs().find(m => String(m.id) === String(msg.replyToMsgId));
    const mine = msg.out;
    const nm = orig ? (orig.out ? (S.user && S.user.firstName) || t('reply') : orig.senderName || '') : '';
    const col = orig ? aColor(orig.out ? 'me' : (orig.senderName || 'x')) : 'var(--blue)';
    const label = orig ? (orig.text ? orig.text.slice(0, 90) : mediaLabel(orig)) : '…';
    return `<div class="bubble-reply" style="border-color:${col}" data-jump="${E(msg.replyToMsgId)}"><div class="bubble-reply-name" style="color:${col}">${E(nm)}</div><div class="bubble-reply-text">${E(label)}</div></div>`;
  }
  function mediaLabel(m) {
    if (m.poll) return '📊 ' + m.poll.question;
    const k = m.media && m.media.kind;
    return ({ photo: '📷 Photo', video: '🎞 Video', voice: '🎤 Voice', round: '⭕ Video message', audio: '🎵 Audio', gif: 'GIF', sticker: (m.media && m.media.emoji || '') + ' Sticker', file: '📎 ' + (m.media && m.media.fileName || 'File') })[k] || '[media]';
  }
  ZG.mediaLabel = mediaLabel;

  function fillRow(row, msg, isGroup, isConsec) {
    row._msg = msg; row.dataset.id = msg.id;
    if (msg.service) { row.className = 'msg-row service'; row.innerHTML = `<span class="svc">${E(msg.service)}</span>`; return; }
    const m = msg.media, sticker = m && m.kind === 'sticker', round = m && m.kind === 'round';
    const emojiOnly = !m && !msg.poll && msg.text && msg.text.length < 24 && EMOJI_ONLY.test(msg.text.trim());
    row.className = `msg-row ${msg.out ? 'out' : 'in'}${isConsec ? ' consec' : ' ' + (msg.out ? 'first-out' : 'first-in')}${row._new ? ' enter' : ''}`;
    let av = '', sender = '';
    if (!msg.out && isGroup) {
      if (!isConsec && msg.senderName) av = `<div class="msg-av" data-open-profile="${E(msg.senderId || '')}" data-open-profile-name="${E(msg.senderName)}">${avatarBlock(msg.senderId || msg.senderName, msg.senderName)}</div>`;
      else av = '<div class="msg-av invisible"></div>';
      if (!isConsec && msg.senderName) sender = `<div class="bubble-sender" style="color:${aColor(msg.senderName)}" data-open-profile="${E(msg.senderId || '')}" data-open-profile-name="${E(msg.senderName)}">${E(msg.senderName)}</div>`;
    }
    const fwd = msg.fwdFrom ? `<div class="fwd-h">${t('fwd_from')} <b>${E(msg.fwdFrom.name)}</b></div>` : '';
    const filterHit = !msg.out && S.messageFilters && S.messageFilters.length && msg.text && (ZG.filterHit ? ZG.filterHit(msg.text) : S.messageFilters.some(k => k && msg.text.toLowerCase().includes(k.toLowerCase())));
    let txt = '';
    if (msg.text) {
      const body = fmtText(msg.text, msg.entities);
      txt = filterHit ? `<div class="bubble-text filtered-msg"><span class="fm-hidden">${IC.filter} ${fa() ? 'پیام فیلترشده — لمس کنید' : 'Filtered message — tap to reveal'}</span><span class="fm-real">${body}</span></div>`
        : `<div class="bubble-text${emojiOnly ? ' big-emoji' : ''}" dir="auto">${body}</div>`;
    }
    const tick = msg.out ? (msg.pending ? '<span class="msg-tick pend">🕓</span>' : msg.read ? '<span class="msg-tick read">✓✓</span>' : '<span class="msg-tick">✓</span>') : '';
    const meta = `<div class="bubble-meta">${msg.views != null ? `<span class="b-views">${VIEWS}${fmtN(msg.views)}</span>` : ''}${msg.edited ? `<span class="b-edit">${t('edited')}</span>` : ''}<span class="bubble-time">${fmtTime(msg.date)}</span>${tick}</div>`;
    const bareMedia = (sticker || round) && !msg.text;
    row.classList.toggle('sel', ms.sel.has(String(msg.id)));
    row.innerHTML = `${ms.selMode ? '<span class="sel-ck"></span>' : ''}${av}<div class="bubble${m ? ' has-media' : ''}${bareMedia ? ' bare' : ''}${emojiOnly ? ' emo' : ''}${msg.poll ? ' has-poll' : ''}"><div class="bubble-inner">${sender}${fwd}${replyHTML(msg)}${mediaHTML(msg)}${pollHTML(msg)}${txt}${meta}</div>${reactsHTML(msg)}</div>`;
    observeThumbs(row); hydrateAvatars(row);
    if (ZG.afterFill) { try { ZG.afterFill(row, msg); } catch (e) { console.error(e); } }
  }
  ZG.fillRow = fillRow; ZG.observeThumbs = observeThumbs; ZG.getThumb = getThumb;
  function rowFor(msg, isGroup, isConsec, isNew) { const row = document.createElement('div'); row._new = isNew; fillRow(row, msg, isGroup, isConsec); row._new = false; return row; }
  ZG.refreshRow = function (msg) {
    const row = q(`.msg-row[data-id="${CSS.escape(String(msg.id))}"]`); if (!row) return;
    const chat = S.activeChatObj, g = chat && (chat.type === 'group' || chat.type === 'channel');
    fillRow(row, msg, g, row.classList.contains('consec'));
  };

  function dateSep(ts) { const s = document.createElement('div'); s.className = 'date-sep'; s.innerHTML = `<div class="date-sep-inner">${E(dayLabel(ts))}</div>`; return s; }
  window.renderMessages = function (chatId, keepAnchor) {
    const a = area(), msgs = S.messages[chatId] || [];
    const prevH = a.scrollHeight, prevTop = a.scrollTop;
    const chat = S.dialogs.find(c => c.id === chatId) || ZG.findChat(chatId);
    const isGroup = chat && (chat.type === 'group' || chat.type === 'channel');
    a.innerHTML = '';
    S.renderedMsgIds[chatId] = new Set(msgs.map(m => m.id));
    if (!msgs.length) { a.innerHTML = `<div class="msg-empty"><div class="me-ico">${IC.chat}</div><b>${t('no_msgs')}</b><span>${t('say_hi')}</span></div>`; return; }
    const frag = document.createDocumentFragment();
    let lastDay = null, lastSender = null, lastOut = null;
    msgs.forEach(msg => {
      const day = new Date(msg.date * 1000).toDateString();
      if (day !== lastDay) { lastDay = day; frag.appendChild(dateSep(msg.date)); lastSender = null; lastOut = null; }
      const consec = !msg.service && msg.out === lastOut && msg.senderName === lastSender;
      lastOut = msg.service ? null : msg.out; lastSender = msg.service ? null : msg.senderName;
      frag.appendChild(rowFor(msg, isGroup, consec, false));
    });
    a.appendChild(frag);
    if (keepAnchor) a.scrollTop = prevTop + (a.scrollHeight - prevH); else a.scrollTop = a.scrollHeight;
    updateFab();
  };
  window.appendMsgEl = function (msg, isGroup, isConsec, scroll = true) {
    const a = area(); if (!a) return;
    a.querySelector('.msg-empty, .msg-loading, .msg-skel')?.remove();
    const near = a.scrollHeight - a.scrollTop - a.clientHeight < 180 || msg.out;
    const last = a.querySelector('.msg-row:last-of-type');
    const lm = last && last._msg;
    if (!a.querySelector('.date-sep') || (lm && new Date(lm.date * 1000).toDateString() !== new Date(msg.date * 1000).toDateString())) a.appendChild(dateSep(msg.date));
    else if (lm && (lm.service || lm.out !== msg.out || lm.senderName !== msg.senderName)) isConsec = false;
    else if (lm) isConsec = true;
    const row = rowFor(msg, isGroup, isConsec, true);
    a.appendChild(row);
    if (scroll) { if (near) a.scrollTo({ top: a.scrollHeight, behavior: ZG.reduced() ? 'auto' : 'smooth' }); else { ms.unseen++; updateFab(); } }
  };
  window.scrollToMsg = id => ZG.jumpToMsg(id);
  ZG.jumpToMsg = async function (id) {
    id = String(id);
    let el = q(`.msg-row[data-id="${CSS.escape(id)}"]`);
    if (!el) {
      const chatId = S.activeChat; const r = await api('messages', { chatId, limit: 50, offsetId: Number(id) + 26 });
      if (r.error || !r.messages || !r.messages.length || S.activeChat !== chatId) { toast(t('mention_nf')); return; }
      S.messages[chatId] = r.messages; (S.gap || (S.gap = {}))[chatId] = true; ms.detached = true; ms.exhausted[chatId] = false;
      renderMessages(chatId); el = q(`.msg-row[data-id="${CSS.escape(id)}"]`);
      area().scrollTop = 0; if (!el) return;
    }
    el.scrollIntoView({ behavior: ZG.reduced() ? 'auto' : 'smooth', block: 'center' });
    el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash'); setTimeout(() => el.classList.remove('flash'), 1800);
    updateFab();
  };

  /* ───── scroll FAB / history paging ───── */
  function updateFab() {
    const f = $('zgDown'), a = area(); if (!f || !a) return;
    const away = a.scrollHeight - a.scrollTop - a.clientHeight > 320 || ms.detached;
    f.classList.toggle('show', away);
    const b = f.querySelector('.zd-n'); b.textContent = ms.unseen > 99 ? '99+' : ms.unseen; b.style.display = ms.unseen ? '' : 'none';
    if (!away) ms.unseen = 0;
  }
  async function loadOlder() {
    const chatId = S.activeChat; if (!chatId || ms.loadingOld || ms.exhausted[chatId]) return;
    const arr = S.messages[chatId] || []; if (!arr.length) return;
    const oldest = arr.find(m => typeof m.id === 'number' || /^\d+$/.test(String(m.id))); if (!oldest) return;
    ms.loadingOld = true;
    const a = area(); const sp = document.createElement('div'); sp.className = 'old-spin'; sp.innerHTML = '<div class="spin2"></div>'; a.prepend(sp);
    const r = await api('messages', { chatId, limit: 40, offsetId: Number(oldest.id) });
    sp.remove(); ms.loadingOld = false;
    if (S.activeChat !== chatId || r.error) return;
    const have = new Set(arr.map(m => String(m.id))), add = (r.messages || []).filter(m => !have.has(String(m.id)));
    if (!add.length) { ms.exhausted[chatId] = true; return; }
    S.messages[chatId] = add.concat(arr); renderMessages(chatId, true);
  }
  async function reloadLatest() {
    const chatId = S.activeChat; ms.detached = false;
    const r = await api('messages', { chatId, limit: 50 }); if (r.error || S.activeChat !== chatId) return;
    S.messages[chatId] = r.messages || []; if (S.gap) delete S.gap[chatId]; renderMessages(chatId); updateFab();
  }

  /* ───── polling: new, edited, reacted, deleted, read ───── */
  const sig = x => JSON.stringify([x.text, x.edited, x.reactions, x.poll && x.poll.answers.map(a => a.voters + ':' + a.chosen), x.views, x.read]);
  /* Merge a fresh page (newest messages) into the open chat. Anything not on screen yet is added —
     also messages older than our own last sent one, which used to be skipped forever. */
  function mergeLatest(chatId, fresh, prune, askedAt) {
    const arr = S.messages[chatId] || (S.messages[chatId] = []), seen = renderedSetFor(chatId);
    const chat = S.activeChatObj, isGroup = chat && (chat.type === 'group' || chat.type === 'channel');
    const byId = new Map(arr.map(m => [String(m.id), m]));
    const real = arr.filter(m => typeof m.id === 'number'), maxId = real.length ? Math.max(...real.map(m => m.id)) : 0, minId = real.length ? Math.min(...real.map(m => m.id)) : 0;
    const pending = arr.filter(m => m.pending);
    let resort = false;
    fresh.forEach(m => {
      const old = byId.get(String(m.id));
      if (!old) {
        if (m.id < minId) return;                                           // older history: handled by loadOlder
        if (m.out && pending.some(p => p.text === (m.text || ''))) return;   // our own message, send() will reconcile it
        arr.push(m); byId.set(String(m.id), m); seen.add(m.id);
        if (m.id > maxId && !pending.length) appendMsgEl(m, isGroup); else resort = true;
        return;
      }
      if (old.pending || sig(old) === sig(m)) return;
      const wasRead = old.read; Object.assign(old, m, { _sel: old._sel });
      if (m.out && m.read && !wasRead) { const tk = q(`.msg-row[data-id="${CSS.escape(String(m.id))}"] .msg-tick`); if (tk) { tk.textContent = '✓✓'; tk.classList.add('read'); } }
      else ZG.refreshRow(old);
    });
    if (prune && fresh.length) {
      const ids = fresh.map(m => Number(m.id)).filter(Boolean), lo = Math.min(...ids), got = new Set(ids);
      // a reply that was requested before our send finished cannot contain it: never treat that as a deletion
      const gone = arr.filter(m => typeof m.id === 'number' && m.id >= lo && !got.has(m.id) && !(m.sentAt && (askedAt || 0) < m.sentAt + 1500));
      gone.forEach(m => { const el = q(`.msg-row[data-id="${m.id}"]`); if (el) { el.classList.add('leaving'); setTimeout(() => el.remove(), 220); } });
      if (gone.length) { const g = new Set(gone); S.messages[chatId] = arr.filter(m => !g.has(m)); }
    }
    const cur = S.messages[chatId];
    const last = cur.length ? Math.max(...cur.map(m => Number(m.id) || 0)) : 0;
    S.lastMsgIds[chatId] = Math.max(S.lastMsgIds[chatId] || 0, last);
    if (resort) {
      cur.sort((a, b) => (a.pending ? 1 : 0) - (b.pending ? 1 : 0) || Number(a.id) - Number(b.id) || 0);
      const a = area(), atEnd = a.scrollHeight - a.scrollTop - a.clientHeight < 180, top = a.scrollTop;
      renderMessages(chatId); if (!atEnd) a.scrollTop = top;
    }
  }
  ZG.mergeLatest = mergeLatest;
  let polling = 0;
  async function pollOnce() {
    const chatId = S.activeChat; if (!chatId || document.hidden || ms.detached || Date.now() - polling < 15000) return;
    polling = Date.now(); const askedAt = polling;
    try {
      const res = await api('messages', { chatId, limit: 30 });
      if (!res.error && res.messages && S.activeChat === chatId) mergeLatest(chatId, res.messages, true, askedAt);
    } finally { polling = 0; }
  }
  window.startPolling = function () { clearInterval(S.pollTimer); S.pollTimer = setInterval(pollOnce, 2500); };
  ZG.pollNow = function () { polling = 0; return pollOnce(); };
  document.addEventListener('visibilitychange', () => { if (!document.hidden) ZG.pollNow(); });
  window.addEventListener('online', () => ZG.pollNow());

  /* ───── actions ───── */
  function copyPlain(s) { navigator.clipboard.writeText(s).then(() => toast(t('copied'))).catch(() => toast('⚠️')); }
  const REACTIONS = '👍 ❤️ 🔥 🥰 👏 😁 🎉 😢 👎 🤔 🤯 😱 🤬 🤩 🤮 💩 🙏 👌 🕊 🤡 🥱 🥴 😍 🐳 🌚 🌭 💯 🤣 ⚡️ 🍌 🏆 💔 🤨 😐 🍓 🍾 💋 😈 😴 😭 🤓 👻 👀 🎃 🙈 😇 😨 🤝 ✍️ 🤗 🫡 🎅 🎄 ☃️ 💅 🤪 🗿 🆒 💘 🙉 🦄 😘 💊 🙊 😎 👾 😡'.split(' ');
  function burst(msg, emoji) {
    if (ZG.reduced()) return;
    const row = q(`.msg-row[data-id="${CSS.escape(String(msg.id))}"] .bubble`); if (!row) return;
    const r = row.getBoundingClientRect(), box = document.createElement('div'); box.className = 'rx-burst';
    box.style.left = (r.left + Math.min(r.width, 120) / 2) + 'px'; box.style.top = (r.bottom - 14) + 'px';
    const ch = emoji === '❤' ? '❤️' : emoji;
    box.innerHTML = `<b>${E(ch)}</b>` + Array.from({ length: 7 }, (_, i) => `<i style="--a:${i * 51}deg;--r:${38 + (i % 3) * 12}px">${E(ch)}</i>`).join('');
    document.body.appendChild(box); setTimeout(() => box.remove(), 900);
  }
  async function doReact(msg, emoji) {
    emoji = emoji.replace(/\uFE0F/g, ''); // Telegram reaction ids carry no variation selector
    const rs = (msg.reactions || (msg.reactions = []));
    const mine = rs.find(r => r.mine);
    const prev = JSON.stringify(rs);
    const remove = mine && mine.emoji === emoji;
    if (mine) { mine.mine = false; mine.count--; if (mine.count <= 0) rs.splice(rs.indexOf(mine), 1); }
    if (!remove) { const ex = rs.find(r => r.emoji === emoji); if (ex) { ex.count++; ex.mine = true; } else rs.push({ emoji, count: 1, mine: true }); }
    ZG.refreshRow(msg); if (!remove) { ZG.vibrate(8); burst(msg, emoji); }
    const r = await ZG.act('react', { chatId: S.activeChat, msgId: msg.id, emoji: remove ? '' : emoji });
    if (!r) { msg.reactions = JSON.parse(prev); ZG.refreshRow(msg); return; }
    if (r.reactions) { msg.reactions = r.reactions; ZG.refreshRow(msg); }
  }
  ZG.react = doReact;
  async function doDelete(list) {
    const chatId = S.activeChat; const real = list.filter(m => !m.pending);
    const ok = await ZG.confirm(list.length > 1 ? t('del_n', { n: list.length }) : t('del_title'), t('del_text'), t('delete'), true); if (!ok) return;
    if (real.length && ZG.undoDelete) { ZG.undoDelete(chatId, real.map(m => m.id), () => { for (const m of list) { const el = area().querySelector(`.msg-row[data-id="${CSS.escape(String(m.id))}"]`); el && el.classList.add('zg-gone'); } }); exitSelect(); return; }
    else if (real.length) { const r = await ZG.act('delete', { chatId, msgIds: real.map(m => m.id) }); if (!r) return; }
    const gone = new Set(list.map(m => String(m.id)));
    S.messages[chatId] = curMsgs().filter(m => !gone.has(String(m.id)));
    gone.forEach(id => { const el = q(`.msg-row[data-id="${CSS.escape(id)}"]`); if (el) { el.classList.add('leaving'); setTimeout(() => el.remove(), 220); } });
    exitSelect(); toast(t('deleted_ok'));
  }
  window.delMsg = id => { const m = curMsgs().find(x => String(x.id) === String(id)); if (m) doDelete([m]); };
  async function doPin(msg) {
    const info = ZG.st.info[S.activeChat] || {}, unpin = String(info.pinnedMsgId) === String(msg.id);
    const r = await ZG.act('pin', { chatId: S.activeChat, msgId: msg.id, unpin }); if (!r) return;
    info.pinnedMsgId = unpin ? null : msg.id; ZG.st.info[S.activeChat] = info; loadPinned(S.activeChat, info.pinnedMsgId);
    toast(unpin ? t('unpin_msg') : t('pin_msg'));
  }
  function startEdit(msg) {
    ms.editing = msg; S.replyTo = null;
    $('replyBar').style.background = 'var(--blue)'; $('replyName').style.color = 'var(--blue)';
    $('replyName').textContent = t('editing'); $('replyText').textContent = (msg.text || '').slice(0, 90);
    $('replyPreview').classList.remove('hidden'); $('replyPreview').classList.add('editing');
    const inp = $('msgInput'); inp.value = msg.text || ''; inp.dispatchEvent(new Event('input')); inp.focus();
  }
  window.cancelReply = function () {
    S.replyTo = null; $('replyPreview').classList.add('hidden'); $('replyPreview').classList.remove('editing');
    if (ms.editing) { ms.editing = null; const i = $('msgInput'); i.value = ''; i.style.height = 'auto'; }
  };
  const _sendMsg = window.sendMsg;
  window.sendMsg = async function () {
    if (!ms.editing) return _sendMsg.apply(this, arguments);
    const msg = ms.editing, text = $('msgInput').value.trim(); if (!text) return;
    if (text === msg.text) { cancelReply(); return; }
    const r = await ZG.act('edit', { chatId: S.activeChat, msgId: msg.id, text }); if (!r) return;
    msg.text = text; msg.edited = true; delete msg.entities; cancelReply(); ZG.refreshRow(msg);
  };
  window.setReply = function (msg) {
    ms.editing = null; S.replyTo = msg;
    const name = msg.out ? (S.user && S.user.firstName || t('reply')) : (msg.senderName || 'User'), c = aColor(name);
    $('replyBar').style.background = c; $('replyName').style.color = c; $('replyName').textContent = name;
    $('replyText').textContent = msg.text ? msg.text.slice(0, 90) : mediaLabel(msg);
    $('replyPreview').classList.remove('hidden', 'editing'); $('msgInput').focus({ preventScroll: true });
  };
  ZG.openForward = function (msgs) {
    const list = S.dialogs.slice().sort((a, b) => b.date - a.date); const pick = new Set();
    openModal(t('forward_to'), `<input class="inp" id="fwQ" placeholder="🔍" autocomplete="off" style="margin-bottom:8px"/><div class="fw-list" id="fwList"></div>`, `<button class="modal-btn secondary" onclick="closeModal()">${t('cancel')}</button><button class="modal-btn" id="fwGo" disabled>${t('forward')}</button>`);
    const draw = () => { const f = $('fwQ').value.trim().toLowerCase(); $('fwList').innerHTML = list.filter(c => !f || c.name.toLowerCase().includes(f)).map(c => `<label class="mem-row"><input type="checkbox" value="${E(c.id)}" ${pick.has(c.id) ? 'checked' : ''}><div class="ci-av sm">${avatarBlock(c.id, c.name)}</div><span>${E(c.name)}</span></label>`).join(''); hydrateAvatars($('fwList')); };
    draw(); $('fwQ').oninput = draw;
    $('fwList').onchange = e => { e.target.checked ? pick.add(e.target.value) : pick.delete(e.target.value); $('fwGo').disabled = !pick.size; };
    $('fwGo').onclick = async () => { $('fwGo').disabled = true; const r = await ZG.act('forward', { fromChatId: S.activeChat, toChatIds: [...pick], msgIds: msgs.map(m => m.id) }); if (r) { closeModal(); exitSelect(); toast('✓ ' + t('sent_fwd')); } else $('fwGo').disabled = false; };
  };
  function msgLink(msg) { const c = S.activeChatObj; return c && c.username ? `https://t.me/${c.username}/${msg.id}` : null; }

  window.msgCtxMenu = function (e, msg) {
    if (e.preventDefault) e.preventDefault();
    if (msg.service) return;
    const ctx = $('ctxMenu'), info = ZG.st.info[S.activeChat] || {}, pinned = String(info.pinnedMsgId) === String(msg.id);
    const chat = S.activeChatObj, canWrite = !(chat && chat.type === 'channel' && info.canWrite === false) && !(chat && chat.preview && !info.isMember && !chat.isMember);
    const link = msgLink(msg), rx = REACTIONS;
    const isReal = !msg.pending;
    ctx.className = 'ctx-menu msg-ctx';
    ctx.innerHTML = `${isReal ? `<div class="rx-bar"><div class="rx-list">${rx.map((x, i) => `<button data-rx="${x}" style="--d:${Math.min(i, 8) * 22}ms">${x}</button>`).join('')}</div><button class="rx-more" aria-label="more">⌄</button></div>` : ''}
      ${canWrite ? `<button class="ctx-item" data-a="reply">${IC.reply}${t('reply')}</button>` : ''}
      ${msg.text ? `<button class="ctx-item" data-a="copy">${IC.copy}${t('copy')}</button>` : ''}
      ${msg.out && isReal && msg.text && (!msg.media || msg.media.kind === 'webpage') ? `<button class="ctx-item" data-a="edit">${IC.edit}${t('edit')}</button>` : ''}
      ${isReal ? `<button class="ctx-item" data-a="fwd">${IC.forward}${t('forward')}</button>` : ''}
      ${isReal && canWrite ? `<button class="ctx-item" data-a="pin">${IC.pin}${pinned ? t('unpin_msg') : t('pin_msg')}</button>` : ''}
      ${link ? `<button class="ctx-item" data-a="link">${IC.link}${t('copy_link')}</button>` : ''}
      ${msg.text && typeof msg.id === 'number' ? `<button class="ctx-item" data-a="tr">${IC.globe}${t('translate')}</button>` : ''}
      <button class="ctx-item" data-a="sel">${IC.mark}${t('select')}</button>
      ${msg.out || (info.canDelete) || (chat && chat.type === 'user') ? `<div class="ctx-sep"></div><button class="ctx-item danger" data-a="del">${IC.trash}${t('delete')}</button>` : ''}`;
    ctx.onclick = ev => {
      if (ev.target.closest('.rx-more')) { ev.stopPropagation(); ctx.classList.toggle('rx-open'); const b = ctx.getBoundingClientRect(); if (b.bottom > innerHeight - 8) ctx.style.top = Math.max(8, innerHeight - 8 - b.height) + 'px'; return; }
      const rb = ev.target.closest('[data-rx]'); if (rb) { hideCtx(); doReact(msg, rb.dataset.rx); return; }
      const b = ev.target.closest('[data-a]'); if (!b) return; hideCtx();
      ({ reply: () => setReply(msg), copy: () => copyPlain(msg.text), edit: () => startEdit(msg), fwd: () => ZG.openForward([msg]), pin: () => doPin(msg), link: () => copyPlain(link), tr: () => translateMessage(msg.id), sel: () => enterSelect(msg), del: () => doDelete([msg]) })[b.dataset.a]();
    };
    ctx.classList.remove('hidden'); ctx.style.visibility = 'hidden'; $('ctxOverlay').classList.add('show');
    const w = ctx.offsetWidth, h = ctx.offsetHeight, x = e.clientX != null ? e.clientX : innerWidth / 2, y = e.clientY != null ? e.clientY : innerHeight / 2;
    ctx.style.left = Math.max(8, Math.min(innerWidth - w - 8, x - (x > innerWidth / 2 ? w : 0))) + 'px';
    ctx.style.top = Math.max(8, Math.min(innerHeight - h - 8, y)) + 'px'; ctx.style.visibility = '';
  };

  /* ───── selection mode ───── */
  function enterSelect(msg) { ms.selMode = true; ms.sel = new Set(msg ? [String(msg.id)] : []); document.body.classList.add('sel-mode'); area().querySelectorAll('.msg-row:not(.service)').forEach(r => { if (!r.querySelector('.sel-ck')) r.prepend(Object.assign(document.createElement('span'), { className: 'sel-ck' })); r.classList.toggle('sel', ms.sel.has(r.dataset.id)); }); selBar(); }
  function exitSelect() { if (!ms.selMode) return; ms.selMode = false; ms.sel.clear(); document.body.classList.remove('sel-mode'); area().querySelectorAll('.sel-ck').forEach(x => x.remove()); area().querySelectorAll('.msg-row.sel').forEach(r => r.classList.remove('sel')); $('selBar')?.classList.remove('show'); }
  function toggleSel(row) { const id = row.dataset.id; ms.sel.has(id) ? ms.sel.delete(id) : ms.sel.add(id); row.classList.toggle('sel', ms.sel.has(id)); if (!ms.sel.size) exitSelect(); else selBar(); ZG.vibrate(5); }
  function selBar() {
    let b = $('selBar');
    if (!b) { b = document.createElement('div'); b.id = 'selBar'; b.className = 'sel-bar'; $('chatView').appendChild(b); }
    b.innerHTML = `<button class="ib" data-s="x">${IC.close}</button><b>${t('selected', { n: ms.sel.size })}</b><span style="flex:1"></span><button class="ib" data-s="f">${IC.forward}</button><button class="ib dng" data-s="d">${IC.trash}</button>`;
    b.classList.add('show');
    b.onclick = e => { const x = e.target.closest('[data-s]'); if (!x) return; const list = curMsgs().filter(m => ms.sel.has(String(m.id))); ({ x: exitSelect, f: () => list.length && ZG.openForward(list), d: () => list.length && doDelete(list) })[x.dataset.s](); };
  }
  ZG.enterSelect = enterSelect;
  ZG.exitSelect = exitSelect;

  /* ───── pinned bar ───── */
  async function loadPinned(chatId, pid) {
    const bar = $('pinBar'); if (!bar) return;
    if (!pid) { bar.classList.remove('show'); bar.dataset.id = ''; return; }
    let m = (S.messages[chatId] || []).find(x => String(x.id) === String(pid));
    if (!m) { const r = await api('messages', { chatId, limit: 1, offsetId: Number(pid) + 1 }); m = r && r.messages && r.messages[0]; if (m && String(m.id) !== String(pid)) m = null; }
    if (S.activeChat !== chatId) return;
    if (!m) { bar.classList.remove('show'); return; }
    bar.dataset.id = pid; bar.querySelector('.pb-t').textContent = m.text ? m.text.slice(0, 100) : mediaLabel(m); bar.classList.add('show');
  }

  /* ───── media actions ───── */
  async function fetchBlob(cid, mid) {
    const k = cid + ':' + mid; if (ms.blobs.has(k)) return ms.blobs.get(k);
    const r = await api('media-file', { chatId: cid, msgId: mid }); if (r.error) throw new Error(r.error);
    const bin = atob(r.data), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
    const url = URL.createObjectURL(new Blob([u8], { type: r.mime })); ms.blobs.set(k, url);
    if (ms.blobs.size > 12) { const f = ms.blobs.keys().next().value; URL.revokeObjectURL(ms.blobs.get(f)); ms.blobs.delete(f); }
    return url;
  }
  let curAudio = null, curVP = null;
  async function toggleVoice(el) {
    const btn = el.querySelector('.vp-btn');
    if (curVP === el && curAudio) { curAudio.paused ? curAudio.play() : curAudio.pause(); return; }
    if (curAudio) { curAudio.pause(); resetVP(curVP); }
    btn.classList.add('busy');
    try {
      const url = await fetchBlob(el.dataset.cid, el.dataset.mid);
      const a = new Audio(url); curAudio = a; curVP = el;
      a.onplay = () => { btn.innerHTML = PAUSE; el.classList.add('playing'); };
      a.onpause = () => { btn.innerHTML = PLAY; el.classList.remove('playing'); };
      a.ontimeupdate = () => { const p = a.currentTime / (a.duration || +el.dataset.dur || 1); el.style.setProperty('--p', Math.min(1, p)); el.querySelector('.vp-time').textContent = dur(a.currentTime); const bs = el._bars || (el._bars = [...el.querySelectorAll('.wf i')]), kk = Math.round(p * bs.length); bs.forEach((b, i) => b.classList.toggle('on', i < kk)); };
      a.onended = () => resetVP(el);
      await a.play();
    } catch (e) { toast('⚠️ ' + e.message); }
    btn.classList.remove('busy');
  }
  function resetVP(el) { if (!el) return; el.classList.remove('playing'); el.style.setProperty('--p', 0); el.querySelector('.vp-btn').innerHTML = PLAY; el.querySelector('.vp-time').textContent = dur(el.dataset.dur); (el._bars || []).forEach(b => b.classList.remove('on')); }
  async function playVideo(el) {
    el.classList.add('busy');
    try {
      const url = await fetchBlob(el.dataset.cid, el.dataset.mid), gif = el.dataset.kind === 'gif', v = document.createElement('video');
      v.src = url; v.playsInline = true; v.autoplay = true; v.loop = gif; v.muted = gif; v.controls = !gif;
      el.querySelectorAll('.mm-play,.mm-tag').forEach(x => x.remove()); el.appendChild(v); el.classList.add('playing');
      if (gif) v.addEventListener('click', () => v.paused ? v.play() : v.pause());
    } catch (e) { toast('⚠️ ' + e.message); }
    el.classList.remove('busy');
  }
  async function downloadFile(el) {
    el.classList.add('busy');
    try {
      const url = await fetchBlob(el.dataset.cid, el.dataset.mid);
      await ZG.saveFile(url, el.dataset.name || 'file'); }
    catch (e) { toast('⚠️ ' + e.message); }
    el.classList.remove('busy');
  }

  /* lightbox */
  function openLightbox(row) {
    const photos = qA('.msg-row .mm-photo'), idx = photos.indexOf(row.querySelector('.mm-photo') || row);
    let lb = $('zgLb');
    if (!lb) { lb = document.createElement('div'); lb.id = 'zgLb'; lb.className = 'lb'; lb.innerHTML = '<div class="lb-bg"></div><img class="lb-img" alt=""/><button class="lb-x">✕</button><button class="lb-n prev">‹</button><button class="lb-n next">›</button><div class="lb-cap"></div>'; document.body.appendChild(lb); }
    let i = idx;
    const show = async () => {
      const el = photos[i]; if (!el) return; const img = lb.querySelector('.lb-img'), small = el.querySelector('img');
      img.classList.remove('hd'); img.src = small ? small.src : ''; lb.querySelector('.lb-cap').textContent = `${i + 1} / ${photos.length}`;
      lb.querySelector('.prev').style.display = i > 0 ? '' : 'none'; lb.querySelector('.next').style.display = i < photos.length - 1 ? '' : 'none';
      const my = i, r = await getThumb(el.dataset.cid, el.dataset.mid, true); if (r && my === i && lb.classList.contains('show')) { img.src = r.data; img.classList.add('hd'); }
    };
    lb.classList.add('show'); document.body.classList.add('lb-open'); show();
    lb._go = d => { const n = i + d; if (n >= 0 && n < photos.length) { i = n; show(); } };
    lb._close = () => { lb.classList.remove('show'); document.body.classList.remove('lb-open'); };
    lb.onclick = e => { if (e.target.closest('.lb-x') || e.target.classList.contains('lb-bg') || e.target.classList.contains('lb-img')) lb._close(); else if (e.target.closest('.prev')) lb._go(-1); else if (e.target.closest('.next')) lb._go(1); };
  }
  ZG.closeLightbox = () => { const lb = $('zgLb'); if (lb && lb.classList.contains('show')) { lb._close(); return true; } return false; };
  document.addEventListener('keydown', e => { const lb = $('zgLb'); if (!lb || !lb.classList.contains('show')) return; if (e.key === 'Escape') lb._close(); else if (e.key === 'ArrowLeft') lb._go(ZG.isRTL() ? 1 : -1); else if (e.key === 'ArrowRight') lb._go(ZG.isRTL() ? -1 : 1); });

  /* polls */
  async function pollClick(row, btn) {
    const msg = row._msg; if (!msg || !msg.poll) return;
    const p = msg.poll;
    if (btn.classList.contains('pl-vote')) { const opts = [...(msg._sel || [])].map(i => p.answers[i].option); return submitVote(msg, opts); }
    const a = btn.closest('.pl-a'); if (!a || a.disabled) return; const i = +a.dataset.i;
    if (p.multipleChoice) { msg._sel = msg._sel || new Set(); msg._sel.has(i) ? msg._sel.delete(i) : msg._sel.add(i); ZG.refreshRow(msg); }
    else submitVote(msg, [p.answers[i].option]);
  }
  async function submitVote(msg, options) {
    const r = await ZG.act('poll-vote', { chatId: S.activeChat, msgId: msg.id, options }); if (!r) return;
    if (r.poll) msg.poll = r.poll; msg._sel = null; ZG.refreshRow(msg); ZG.vibrate(10);
  }

  async function openUsername(un) {
    const known = S.dialogs.find(c => (c.username || '').toLowerCase() === un.toLowerCase()); if (known) return openChat(known.id);
    const r = await ZG.act('resolve', { username: un }, true); if (!r) return toast(t('mention_nf'));
    ZG.openCard(r);
  }

  /* ───── delegated events on #msgs ───── */
  function bindMsgEvents() {
    const a = area(); let lastTap = { t: 0, row: null };
    a.addEventListener('click', e => {
      const row = e.target.closest('.msg-row'); if (!row || !row._msg) return;
      if (a._longFired) { a._longFired = false; return; }
      if (ms.selMode && !row.classList.contains('service')) { toggleSel(row); return; }
      const msg = row._msg, T = e.target;
      const spoil = T.closest('.spoil'); if (spoil) { spoil.classList.toggle('on'); return; }
      const fm = T.closest('.filtered-msg'); if (fm) { fm.classList.toggle('revealed'); return; }
      const mn = T.closest('.ent-m'); if (mn) { openUsername(mn.dataset.un); return; }
      const jp = T.closest('[data-jump]'); if (jp) { ZG.jumpToMsg(jp.dataset.jump); return; }
      const op = T.closest('[data-open-profile]'); if (op && op.dataset.openProfile) { openUserProfile(op.dataset.openProfile, op.dataset.openProfileName); return; }
      const rc = T.closest('.rc'); if (rc) { doReact(msg, rc.dataset.e); return; }
      const pl = T.closest('.pl-a,.pl-vote'); if (pl) { pollClick(row, pl); return; }
      const mo = T.closest('[data-open]');
      if (mo) { const k = mo.dataset.open; if (k === 'photo') openLightbox(row); else if (k === 'voice') toggleVoice(mo.closest('.mm-voice')); else if (k === 'video') { if (!mo.classList.contains('playing') && !mo.classList.contains('busy')) playVideo(mo); } else if (k === 'file') downloadFile(mo); return; }
      if (T.closest('a')) return;
      const now = Date.now();
      if (lastTap.row === row && now - lastTap.t < 320 && !msg.service && !msg.pending) { lastTap = { t: 0, row: null }; doReact(msg, '❤️'); const h = document.createElement('span'); h.className = 'heart-pop'; h.textContent = '❤️'; row.querySelector('.bubble').appendChild(h); setTimeout(() => h.remove(), 800); return; }
      lastTap = { t: now, row };
    });
    a.addEventListener('contextmenu', e => { const row = e.target.closest('.msg-row'); if (row && row._msg) msgCtxMenu(e, row._msg); });
    a.addEventListener('scroll', () => { if (a.scrollTop < 140) loadOlder(); updateFab(); }, { passive: true });
    $('zgDown').addEventListener('click', async () => { if (ms.detached) await reloadLatest(); a.scrollTo({ top: a.scrollHeight, behavior: ZG.reduced() ? 'auto' : 'smooth' }); ms.unseen = 0; updateFab(); });
    $('pinBar').addEventListener('click', () => { const id = $('pinBar').dataset.id; if (id) ZG.jumpToMsg(id); });
    $('pinBar').querySelector('.pb-x').addEventListener('click', e => { e.stopPropagation(); $('pinBar').classList.remove('show'); });
    // seek on voice waveform
    a.addEventListener('pointerdown', e => { const wf = e.target.closest('.wf'); if (!wf) return; const el = wf.closest('.mm-voice'); if (curVP !== el || !curAudio) return; const r = wf.getBoundingClientRect(); let p = (e.clientX - r.left) / r.width; if (ZG.isRTL()) p = 1 - p; curAudio.currentTime = Math.max(0, Math.min(1, p)) * (curAudio.duration || 0); e.stopPropagation(); });
  }
  ZG.setLongFired = () => { area()._longFired = true; setTimeout(() => { if (area()) area()._longFired = false; }, 400); };

  /* ───── attach: photo/file/poll, paste & drop ───── */
  function readFile(file) { return new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.onerror = rej; fr.readAsDataURL(file); }); }
  async function sendFileObj(file, kind) {
    if (!S.activeChat) return;
    if (file.size > 20 * 1024 * 1024) { toast('⚠️ ' + t('too_big')); return; }
    toast(t('uploading'), 60000);
    try {
      const data = await readFile(file); const cap = $('msgInput').value.trim();
      const r = await ZG.act('send-file', { chatId: S.activeChat, data, fileName: file.name || 'image.png', kind: kind || (file.type.startsWith('image/') ? 'photo' : file.type.startsWith('video/') ? 'video' : 'file'), caption: cap, replyToId: S.replyTo && S.replyTo.id || undefined });
      if (r) { toast('✓ ' + t('sent_ok')); if (cap) { $('msgInput').value = ''; $('msgInput').style.height = 'auto'; } cancelReply(); setTimeout(() => ZG.pollNow && ZG.pollNow(), 600); }
      else $('toast')?.classList.remove('show');
    } catch (e) { toast('⚠️ ' + e.message); }
  }
  function pickFile(accept, kind) { const i = document.createElement('input'); i.type = 'file'; i.accept = accept; i.onchange = () => i.files[0] && sendFileObj(i.files[0], kind); i.click(); }
  window.showAttachMenu = function () {
    const menu = $('attachMenu'), r = $('attachBtn').getBoundingClientRect(), rtl = ZG.isRTL();
    menu.style.bottom = (innerHeight - r.top + 6) + 'px';
    if (rtl) { menu.style.right = Math.max(8, innerWidth - r.right) + 'px'; menu.style.left = 'auto'; } else { menu.style.left = Math.max(8, r.left) + 'px'; menu.style.right = 'auto'; }
    menu.innerHTML = `<button class="attach-item" data-k="photo"><div class="attach-icon" style="background:#E3F2FD;color:#1565C0">${IC.photo}</div>${t('photo_video')}</button>
      <button class="attach-item" data-k="file"><div class="attach-icon" style="background:#E8F5E9;color:#2E7D32">${IC.file}</div>${t('file')}</button>
      <button class="attach-item" data-k="poll"><div class="attach-icon" style="background:#E0F2F1;color:#004D40">${IC.poll}</div>${t('poll')}</button>
      <button class="attach-item" data-k="geo"><div class="attach-icon" style="background:#FFF3E0;color:#E65100">📍</div>${fa() ? 'موقعیت' : 'Location'}</button>
      <button class="attach-item" data-k="me"><div class="attach-icon" style="background:#F3E5F5;color:#6A1B9A">👤</div>${fa() ? 'مخاطب من' : 'My contact'}</button>`;
    menu.onclick = e => { const b = e.target.closest('[data-k]'); if (!b) return; hideAttach(); ({ photo: () => pickFile('image/*,video/*'), file: () => pickFile('*/*', 'file'), poll: openPoll, geo: shareGeo, me: shareMe })[b.dataset.k](); };
    menu.classList.remove('hidden');
    /* keep the whole menu on screen whichever side the clip button sits */
    const w = menu.offsetWidth, x = Math.min(Math.max(8, (rtl ? r.left : r.right - w)), innerWidth - w - 8);
    menu.style.left = x + 'px'; menu.style.right = 'auto';
  };
  async function shareGeo() {
    const chatId = S.activeChat; if (!chatId) return;
    if (!await ZG.confirm(fa() ? 'ارسال موقعیت' : 'Send location', fa() ? 'موقعیت فعلی شما در این چت ارسال شود؟' : 'Send your current location to this chat?', fa() ? 'ارسال' : 'Send')) return;
    navigator.geolocation.getCurrentPosition(async p => { if (await ZG.act('send-geo', { chatId, lat: p.coords.latitude, lng: p.coords.longitude })) ZG.pollNow(); }, () => toast(fa() ? '⚠️ اجازه‌ی موقعیت داده نشد' : '⚠️ Location not available'), { timeout: 10000 });
  }
  async function shareMe() {
    const chatId = S.activeChat; if (!chatId) return;
    if (!await ZG.confirm(fa() ? 'اشتراک شماره' : 'Share contact', fa() ? 'شماره و نام شما در این چت ارسال شود؟' : 'Send your name and phone number to this chat?', fa() ? 'ارسال' : 'Send')) return;
    if (await ZG.act('send-contact', { chatId })) ZG.pollNow();
  }
  function openPoll() {
    const opt = i => `<div class="po-row"><input class="inp po" placeholder="${t('poll_opt')} ${i}" maxlength="100"/></div>`;
    openModal(t('poll'), `<label class="lbl">${t('poll_q')}</label><input class="inp" id="poQ" maxlength="255" autocomplete="off"/>
      <div id="poOpts" style="margin-top:10px">${opt(1)}${opt(2)}</div><button class="po-add" id="poAdd">+ ${t('poll_add')}</button>
      <label class="po-sw"><input type="checkbox" id="poAnon" checked><span>${t('poll_anon')}</span></label>
      <label class="po-sw"><input type="checkbox" id="poMulti"><span>${t('poll_multi')}</span></label>
      <label class="po-sw"><input type="checkbox" id="poQuiz"><span>${t('poll_quiz')}</span></label><div id="poCorrect" class="hidden"></div>`,
      `<button class="modal-btn secondary" onclick="closeModal()">${t('cancel')}</button><button class="modal-btn" id="poGo">${t('poll_send')}</button>`);
    const n = () => qA('#poOpts .po').length;
    $('poAdd').onclick = () => { if (n() >= 10) return; $('poOpts').insertAdjacentHTML('beforeend', opt(n() + 1)); qA('#poOpts .po')[n() - 1].focus(); };
    $('poQuiz').onchange = () => { $('poMulti').disabled = $('poQuiz').checked; if ($('poQuiz').checked) $('poMulti').checked = false; $('poCorrect').classList.toggle('hidden', !$('poQuiz').checked); if ($('poQuiz').checked) { $('poCorrect').innerHTML = '<div class="lbl" style="margin-top:8px">✓</div>' + qA('#poOpts .po').map((x, i) => `<label class="po-sw"><input type="radio" name="poc" value="${i}" ${i === 0 ? 'checked' : ''}><span>${E(x.value || t('poll_opt') + ' ' + (i + 1))}</span></label>`).join(''); } };
    $('poGo').onclick = async () => {
      const answers = qA('#poOpts .po').map(x => x.value.trim()).filter(Boolean), question = $('poQ').value.trim();
      if (!question || answers.length < 2) { toast('⚠️ ' + (fa() ? 'سؤال و حداقل دو گزینه لازم است' : 'Add a question and at least 2 options')); return; }
      const quiz = $('poQuiz').checked, cor = quiz ? q('input[name=poc]:checked') : null;
      $('poGo').disabled = true;
      const r = await ZG.act('poll-create', { chatId: S.activeChat, question, answers, anonymous: $('poAnon').checked, multiple: $('poMulti').checked, quiz, correct: cor ? +cor.value : undefined });
      $('poGo').disabled = false; if (!r) return; closeModal(); setTimeout(() => ZG.pollNow(), 500);
    };
  }
  function bindDrop() {
    const cv = $('chatView');
    ['dragenter', 'dragover'].forEach(ev => cv.addEventListener(ev, e => { if (e.dataTransfer && [...e.dataTransfer.types].includes('Files')) { e.preventDefault(); cv.classList.add('dropping'); } }));
    ['dragleave', 'drop'].forEach(ev => cv.addEventListener(ev, e => { if (ev === 'dragleave' && cv.contains(e.relatedTarget)) return; cv.classList.remove('dropping'); }));
    cv.addEventListener('drop', e => { const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]; if (f) { e.preventDefault(); sendFileObj(f); } });
    $('msgInput').addEventListener('paste', e => { const f = [...(e.clipboardData && e.clipboardData.files || [])].find(x => x.type.startsWith('image/')); if (f) { e.preventDefault(); sendFileObj(f, 'photo'); } });
  }

  /* ───── scaffolding: pin bar, FAB; hook into chat events ───── */
  function scaffold() {
    const cv = $('chatView'), hdr = cv.querySelector('.chat-hdr'), a = $('msgs');
    const pb = document.createElement('div'); pb.id = 'pinBar'; pb.className = 'pin-bar';
    pb.innerHTML = `<i class="pb-line"></i>${IC.pin}<div class="pb-b"><b>${t('pinned_msg')}</b><span class="pb-t"></span></div><button class="pb-x">✕</button>`;
    hdr.after(pb);
    const f = document.createElement('button'); f.id = 'zgDown'; f.className = 'zg-down'; f.setAttribute('aria-label', 'Down');
    f.innerHTML = '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M7.4 8.6L12 13.2l4.6-4.6L18 10l-6 6-6-6z"/></svg><span class="zd-n"></span>';
    a.after(f);
    /* voice button is driven by zg-voice.js */
  }
  const _bind = window.bindEvents;
  window.bindEvents = function () { _bind.apply(this, arguments); scaffold(); bindMsgEvents(); bindDrop(); };
  ZG.onChatOpen(chat => { ms.detached = false; ms.unseen = 0; exitSelect(); ms.editing = null; $('replyPreview') && $('replyPreview').classList.add('hidden'); $('pinBar') && $('pinBar').classList.remove('show'); if (curAudio) { curAudio.pause(); curAudio = null; } });
  ZG.onChatInfo((chat, info) => loadPinned(chat.id, info.pinnedMsgId));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { exitSelect(); if (ms.editing) cancelReply(); } });
})();
