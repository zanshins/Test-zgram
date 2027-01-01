'use strict';
/* ══════════════════════════════════════════════════════════════
   Zgram extended API  (v4)
   Registered BEFORE the legacy routes in server.js, so /api/dialogs
   and /api/messages below replace the older, thinner versions.
   Every route is wrapped: a failing Telegram call returns
   { error } with HTTP 500 and never crashes the process.
══════════════════════════════════════════════════════════════ */
let CustomFile = null;
try { ({ CustomFile } = require('teleproto/client/uploads')); } catch (_) { /* optional */ }

module.exports = function registerZgramApi(app, { getClient, Api, pro }) {
  const L = n => BigInt(n);
  const bigInt = n => BigInt(n);
  const rnd = () => L(String(Math.floor(Math.random() * 1e15)) + String(Math.floor(Math.random() * 1e3)));
  const TXT = v => (v == null ? '' : typeof v === 'string' ? v : (v.text || ''));
  const TE = t => (Api.TextWithEntities ? new Api.TextWithEntities({ text: t, entities: [] }) : t);

  const route = (name, fn) => app.post('/api/' + name, async (req, res) => {
    try {
      const c = await getClient(String(req.body.sessionString || ''));
      res.json(await fn(c, req.body || {}, req));
    } catch (e) {
      console.error(`[Zgram] /api/${name}:`, e && e.message);
      res.status(500).json({ error: (e && e.message) || String(e) });
    }
  });

  /* ───────── helpers ───────── */
  const idOf = e => {
    if (!e) return '';
    if (e.className === 'User') return String(e.id);
    if (e.className === 'Channel' || e.className === 'ChannelForbidden') return '-100' + String(e.id);
    return '-' + String(e.id);
  };
  const kindOf = e => {
    if (!e) return 'user';
    if (e.className === 'User') return e.bot ? 'bot' : 'user';
    if (e.className === 'Channel') return e.broadcast ? 'channel' : 'group';
    return 'group';
  };
  const nameOf = e => (e ? (e.title || [e.firstName, e.lastName].filter(Boolean).join(' ') || e.username || 'Unknown') : 'Unknown');
  const peerIdStr = p => {
    if (!p) return '';
    if (p.userId != null) return String(p.userId);
    if (p.chatId != null) return '-' + String(p.chatId);
    if (p.channelId != null) return '-100' + String(p.channelId);
    return '';
  };
  const entToCard = e => ({
    id: idOf(e), name: nameOf(e), type: kindOf(e), username: e.username || '',
    membersCount: Number(e.participantsCount || 0), verified: !!e.verified, isContact: !!e.contact,
  });
  const decodeWaveform = (buf, n = 32) => {
    try {
      if (!buf || !buf.length) return [];
      const total = Math.floor((buf.length * 8) / 5), raw = [];
      for (let i = 0; i < total; i++) {
        const bi = i * 5, byte = bi >> 3, off = bi & 7;
        raw.push((((buf[byte] || 0) | ((buf[byte + 1] || 0) << 8)) >> off) & 31);
      }
      if (raw.length <= n) return raw;
      const out = [];
      for (let i = 0; i < n; i++) {
        const a = Math.floor((i * raw.length) / n), z = Math.max(a + 1, Math.floor(((i + 1) * raw.length) / n));
        let m = 0; for (let k = a; k < z; k++) m = Math.max(m, raw[k]);
        out.push(m);
      }
      return out;
    } catch (_) { return []; }
  };
  const pickSize = (sizes, maxW = 800) => {
    const real = (sizes || []).filter(s => s && s.w);
    if (!real.length) return null;
    const fit = real.filter(s => s.w <= maxW);
    return (fit.length ? fit[fit.length - 1] : real[0]);
  };

  function mediaMetaFor(x) {
    const md = x.media;
    if (!md) return null;
    const cn = md.className;
    if (x.photo || cn === 'MessageMediaPhoto') {
      const sizes = (x.photo || md.photo || {}).sizes || [];
      const last = sizes.filter(s => s && s.w).slice(-1)[0] || {};
      return { kind: 'photo', size: Number(last.size || 0), width: last.w || 0, height: last.h || 0, hasThumb: true };
    }
    if (cn === 'MessageMediaWebPage') {
      const w = md.webpage || {};
      if (!w.url) return null;
      return { kind: 'webpage', url: w.url, title: w.title || '', description: (w.description || '').slice(0, 220), siteName: w.siteName || '', hasThumb: !!w.photo };
    }
    if (cn === 'MessageMediaPoll') return null; // handled in `poll`
    if (cn === 'MessageMediaGeo' || cn === 'MessageMediaGeoLive' || cn === 'MessageMediaVenue') return { kind: 'other', label: '📍 Location' };
    if (cn === 'MessageMediaContact') return { kind: 'other', label: '👤 ' + [md.firstName, md.lastName].filter(Boolean).join(' ') };
    const doc = md.document;
    if (doc) {
      const attrs = doc.attributes || [];
      const mimeType = doc.mimeType || 'application/octet-stream';
      const by = n => attrs.find(a => a.className === n);
      const aud = by('DocumentAttributeAudio'), vid = by('DocumentAttributeVideo');
      const fileName = (attrs.find(a => a.fileName) || {}).fileName || '';
      let kind = 'file';
      if (by('DocumentAttributeSticker')) kind = 'sticker';
      else if (by('DocumentAttributeAnimated')) kind = 'gif';
      else if (aud && aud.voice) kind = 'voice';
      else if (vid && vid.roundMessage) kind = 'round';
      else if (mimeType.startsWith('video/')) kind = 'video';
      else if (mimeType.startsWith('audio/') || aud) kind = 'audio';
      const out = { kind, size: Number(doc.size) || 0, mimeType, fileName, hasThumb: !!(doc.thumbs && doc.thumbs.length) };
      if (aud) { out.duration = aud.duration || 0; out.title = aud.title || ''; out.performer = aud.performer || ''; if (aud.waveform) out.waveform = decodeWaveform(aud.waveform); }
      if (vid) { out.duration = vid.duration || 0; out.width = vid.w || 0; out.height = vid.h || 0; }
      const st = by('DocumentAttributeSticker'); if (st) out.emoji = st.alt || '';
      if (kind === 'sticker') out.anim = mimeType === 'application/x-tgsticker' ? 'tgs' : mimeType === 'video/webm' ? 'webm' : '';
      return out;
    }
    return { kind: 'other', label: '📎 Attachment' };
  }

  function pollOf(x) {
    const md = x.media;
    if (!md || md.className !== 'MessageMediaPoll') return null;
    const p = md.poll, r = md.results || {};
    const res = r.results || [];
    return {
      question: TXT(p.question), closed: !!p.closed, multipleChoice: !!p.multipleChoice, quiz: !!p.quiz, publicVoters: !!p.publicVoters,
      totalVoters: Number(r.totalVoters || 0),
      answers: (p.answers || []).map(a => {
        const opt = Buffer.from(a.option);
        const rr = res.find(z => Buffer.from(z.option).equals(opt)) || {};
        return { text: TXT(a.text), option: opt.toString('base64'), voters: Number(rr.voters || 0), chosen: !!rr.chosen, correct: !!rr.correct };
      }),
    };
  }

  function serviceText(x) {
    if (!x.action) return null;
    const who = (x.sender && (x.sender.firstName || x.sender.title || x.sender.username)) || '';
    const cn = x.action.className.replace('MessageAction', '');
    const map = {
      ChatAddUser: 'joined the group', ChatJoinedByLink: 'joined via invite link', ChatJoinedByRequest: 'joined the group',
      ChatDeleteUser: 'left the group', ChatCreate: 'created the group', ChannelCreate: 'created the channel',
      PinMessage: 'pinned a message', ChatEditTitle: 'changed the title', ChatEditPhoto: 'changed the photo',
      ChatDeletePhoto: 'removed the photo', HistoryClear: 'history cleared', ContactSignUp: 'joined Telegram',
      GroupCall: 'started a voice chat', PhoneCall: 'call', GiftPremium: 'gifted Premium', TopicCreate: 'created a topic',
    };
    return ((who ? who + ' ' : '') + (map[cn] || cn.replace(/([A-Z])/g, ' $1').trim().toLowerCase())).trim();
  }

  function reactionsOf(x) {
    const rs = x.reactions && x.reactions.results;
    if (!rs) return [];
    return rs.map(r => ({
      emoji: (r.reaction && r.reaction.emoticon) || (r.reaction && r.reaction.documentId ? '⭐' : '❤️'),
      count: Number(r.count || 0), mine: r.chosenOrder != null || !!r.chosen,
    })).filter(r => r.count > 0);
  }

  function entitiesOf(x) {
    const es = x.entities;
    if (!es || !es.length) return undefined;
    return es.map(e => ({ t: String(e.className || '').replace('MessageEntity', ''), o: e.offset, l: e.length, u: e.url || undefined, lang: e.language || undefined, c: e.collapsed ? 1 : undefined }))
      .filter(e => e.l > 0);
  }


  /* ───────── bot keyboards (inline / reply) ───────── */
  // layer 237: one button class per keyboard kind, behaviour lives in `button.type`
  function btnOf(b) {
    const base = { text: b.text || '' }, ty = b.type || {};
    const st = b.style ? { primary: !!b.style.bgPrimary, danger: !!b.style.bgDanger, success: !!b.style.bgSuccess, icon: b.style.icon != null ? String(b.style.icon) : null } : null;
    if (st && (st.primary || st.danger || st.success || st.icon)) base.style = st;
    switch (ty.className) {
      case 'InlineButtonTypeCallback': return { ...base, t: 'cb', data: Buffer.from(ty.data || []).toString('base64'), pw: !!ty.requiresPassword };
      case 'InlineButtonTypeUrl': case 'InlineButtonTypeUrlAuth': return { ...base, t: 'url', url: ty.url };
      case 'InlineButtonTypeWebView': return { ...base, t: 'web', url: ty.url, simple: false };
      case 'ButtonTypeSimpleWebView': return { ...base, t: 'web', url: ty.url, simple: true };
      case 'InlineButtonTypeSwitchInline': return { ...base, t: 'sw', query: ty.query || '', same: !!ty.samePeer };
      case 'InlineButtonTypeCopy': return { ...base, t: 'copy', copy: ty.copyText || '' };
      case 'InlineButtonTypeBuy': return { ...base, t: 'buy' };
      case 'InlineButtonTypeGame': return { ...base, t: 'game' };
      case 'InlineButtonTypeUserProfile': return { ...base, t: 'user', userId: String(ty.userId) };
      case 'InlineButtonTypeDisabled': return { ...base, t: 'off' };
      case 'ButtonTypeRequestPhone': return { ...base, t: 'phone' };
      case 'ButtonTypeRequestGeoLocation': return { ...base, t: 'geo' };
      case 'ButtonTypeRequestPoll': return { ...base, t: 'poll' };
      case 'ButtonTypeRequestPeer': return { ...base, t: 'peer' };
      default: return { ...base, t: 'text' };
    }
  }
  function markupOf(x) {
    const rm = x && x.replyMarkup; if (!rm) return null;
    const rows = () => (rm.rows || []).map(r => (r.buttons || []).map(btnOf)).filter(r => r.length);
    switch (rm.className) {
      case 'ReplyInlineMarkup': return { kind: 'inline', rows: rows() };
      case 'ReplyKeyboardMarkup': return { kind: 'reply', rows: rows(), resize: !!rm.resize, once: !!rm.singleUse, persistent: !!rm.persistent, placeholder: rm.placeholder || '' };
      case 'ReplyKeyboardHide': return { kind: 'hide' };
      case 'ReplyKeyboardForceReply': return { kind: 'force', placeholder: rm.placeholder || '' };
      default: return null;
    }
  }

  function fmtMsg(x, readOutboxMaxId) {
    const fwd = x.fwdFrom;
    const fwdName = fwd ? (fwd.fromName || (x.forward && ((x.forward.sender && (x.forward.sender.firstName || x.forward.sender.title)) || (x.forward.chat && x.forward.chat.title))) || 'Unknown') : '';
    return {
      id: x.id,
      text: x.message || '',
      date: x.date,
      out: !!x.out,
      read: x.out ? x.id <= (readOutboxMaxId || 0) : undefined,
      senderName: (x.sender && (x.sender.firstName || x.sender.title || x.sender.username)) || '',
      senderId: (x.senderId && x.senderId.toString()) || (x.sender && x.sender.id && x.sender.id.toString()) || '',
      replyToMsgId: (x.replyTo && x.replyTo.replyToMsgId) || null,
      media: mediaMetaFor(x),
      poll: pollOf(x),
      edited: !!x.editDate,
      pinned: !!x.pinned,
      fwdFrom: fwd ? { name: fwdName } : null,
      reactions: reactionsOf(x),
      views: x.views != null ? Number(x.views) : null,
      forwards: x.forwards != null ? Number(x.forwards) : null,
      service: serviceText(x),
      groupedId: x.groupedId ? String(x.groupedId) : null,
      entities: entitiesOf(x),
      markup: markupOf(x),
    };
  }

  async function readOutboxMax(c, chatId) {
    try {
      const inputPeer = await c.getInputEntity(chatId);
      const r = await c.invoke(new Api.messages.GetPeerDialogs({ peers: [new Api.InputDialogPeer({ peer: inputPeer })] }));
      return (r.dialogs && r.dialogs[0] && r.dialogs[0].readOutboxMaxId) || 0;
    } catch (_) { return 0; }
  }
  const mediaLabel = m => {
    if (!m) return '';
    if (m.service) return m.service;
    if (m.poll) return '📊 ' + m.poll.question;
    const md = m.media; if (!md) return '';
    const map = { photo: '📷 Photo', video: '🎞 Video', voice: '🎤 Voice message', round: '⭕ Video message', audio: '🎵 Audio', gif: 'GIF', sticker: (md.emoji || '') + ' Sticker' };
    if (md.kind === 'file') return '📎 ' + (md.fileName || 'File');
    if (md.kind === 'webpage') return '';
    if (md.kind === 'other') return md.label || '';
    return map[md.kind] || '';
  };

  /* ───────── dialogs / messages (v4 replacements) ───────── */
  route('dialogs', async (c, b) => {
    const opts = { limit: Math.min(Number(b.limit) || 60, 200) };
    if (b.archived) opts.folder = 1;
    const d = await c.getDialogs(opts);
    return {
      dialogs: d.map(x => {
        const e = x.entity || {};
        const readOutboxMaxId = (x.dialog && x.dialog.readOutboxMaxId) || 0;
        const lastOut = !!(x.message && x.message.out);
        const m = x.message ? fmtMsg(x.message, readOutboxMaxId) : null;
        const mute = x.dialog && x.dialog.notifySettings && x.dialog.notifySettings.muteUntil;
        const text = (x.message && x.message.message) || '';
        return {
          id: x.id != null ? x.id.toString() : '',
          name: x.title || x.name || 'Unknown',
          type: x.isChannel ? (e.broadcast === false ? 'group' : 'channel') : x.isGroup ? 'group' : (e.bot ? 'bot' : 'user'),
          unreadCount: x.unreadCount || 0,
          message: (text || mediaLabel(m)).slice(0, 120),
          date: (x.message && x.message.date) || 0,
          pinned: !!x.pinned,
          archived: !!x.archived,
          muted: !!(mute && mute > Math.floor(Date.now() / 1000)),
          markedUnread: !!(x.dialog && x.dialog.unreadMark),
          verified: !!e.verified,
          username: e.username || '',
          membersCount: Number(e.participantsCount || 0),
          isContact: !!e.contact,
          lastOut,
          read: lastOut ? ((x.message && x.message.id) || 0) <= readOutboxMaxId : false,
          fromName: !lastOut && (x.isGroup) && x.message && x.message.sender ? (x.message.sender.firstName || x.message.sender.title || '') : '',
        };
      }),
    };
  });

  route('messages', async (c, b) => {
    const [m, rom] = await Promise.all([
      c.getMessages(b.chatId, { limit: Math.min(Number(b.limit) || 50, 100), offsetId: b.offsetId || 0 }),
      readOutboxMax(c, b.chatId),
    ]);
    const out = m.map(x => fmtMsg(x, rom)).reverse();
    if (pro) pro.remember(b.sessionString, b.chatId, out);
    return { messages: out };
  });

  /* ───────── global search / join / leave ───────── */
  route('search-global', async (c, b) => {
    const qRaw = String(b.query || '').trim();
    const qs = qRaw.replace(/^@/, '').replace(/^https?:\/\/t\.me\//i, '');
    const empty = { people: [], channels: [], groups: [], bots: [], posts: [] };
    if (!qs) return empty;
    const r = await c.invoke(new Api.contacts.Search({ q: qs, limit: 25 }));
    const mine = new Set((r.myResults || []).map(peerIdStr));
    const cards = [...(r.users || []), ...(r.chats || [])]
      .filter(e => e && e.className !== 'UserEmpty' && e.className !== 'ChatEmpty' && e.className !== 'ChannelForbidden')
      .map(e => ({ ...entToCard(e), joined: mine.has(idOf(e)) }));
    const out = {
      people: cards.filter(x => x.type === 'user'), channels: cards.filter(x => x.type === 'channel'),
      groups: cards.filter(x => x.type === 'group'), bots: cards.filter(x => x.type === 'bot'), posts: [],
    };
    // Direct @username / t.me link that contacts.Search may not list
    if (/^[A-Za-z][\w]{3,31}$/.test(qs) && !cards.some(x => x.username.toLowerCase() === qs.toLowerCase())) {
      try {
        const e = await c.getEntity(qs);
        const card = { ...entToCard(e), joined: false };
        (card.type === 'user' ? out.people : card.type === 'channel' ? out.channels : card.type === 'bot' ? out.bots : out.groups).unshift(card);
      } catch (_) { /* not a username */ }
    }
    if (qs.length >= 2) {
      try {
        const sr = await c.invoke(new Api.messages.SearchGlobal({
          q: qs, filter: new Api.InputMessagesFilterEmpty(), minDate: 0, maxDate: 0,
          offsetRate: 0, offsetPeer: new Api.InputPeerEmpty(), offsetId: 0, limit: 12, broadcastsOnly: true,
        }));
        const chats = [...(sr.chats || []), ...(sr.users || [])];
        out.posts = (sr.messages || []).filter(m => m.message).map(m => {
          const pid = peerIdStr(m.peerId);
          const ch = chats.find(e => idOf(e) === pid);
          return { chatId: pid, chatName: ch ? nameOf(ch) : '', chatType: ch ? kindOf(ch) : 'channel', username: (ch && ch.username) || '', msgId: m.id, text: String(m.message).slice(0, 200), date: m.date };
        });
      } catch (_) { /* post search is optional */ }
    }
    return out;
  });

  route('resolve', async (c, b) => {
    const u = String(b.username || '').replace(/^@/, '').replace(/^https?:\/\/t\.me\//i, '').split(/[/?]/)[0];
    const e = await c.getEntity(u);
    return { ...entToCard(e), about: '' };
  });

  route('join', async (c, b) => {
    let target = String(b.target || '').trim();
    const inv = target.match(/(?:t\.me\/(?:\+|joinchat\/)|^\+)([\w-]{10,})/i);
    if (inv) {
      const r = await c.invoke(new Api.messages.ImportChatInvite({ hash: inv[1] }));
      const ch = (r.chats || [])[0];
      return { success: true, chat: ch ? entToCard(ch) : null };
    }
    let ent;
    if (b.chatId) ent = await c.getEntity(b.chatId);
    else {
      target = target.replace(/^https?:\/\/t\.me\//i, '').replace(/^@/, '').split(/[/?]/)[0];
      ent = await c.getEntity(target);
    }
    if (ent.className === 'User') throw new Error('This is a user, not a channel or group');
    await c.invoke(new Api.channels.JoinChannel({ channel: await c.getInputEntity(ent) }));
    return { success: true, chat: entToCard(ent) };
  });

  async function leaveChat(c, chatId) {
    const ent = await c.getEntity(chatId);
    if (ent.className === 'Channel') await c.invoke(new Api.channels.LeaveChannel({ channel: await c.getInputEntity(ent) }));
    else if (ent.className === 'Chat') await c.invoke(new Api.messages.DeleteChatUser({ chatId: ent.id, userId: new Api.InputUserSelf() }));
    else await c.invoke(new Api.messages.DeleteHistory({ peer: await c.getInputEntity(ent), maxId: 0, revoke: false }));
  }
  route('leave', async (c, b) => { await leaveChat(c, b.chatId); return { success: true }; });
  route('delete-chat', async (c, b) => { await leaveChat(c, b.chatId); return { success: true }; });
  route('clear-history', async (c, b) => {
    const ent = await c.getEntity(b.chatId);
    const peer = await c.getInputEntity(ent);
    if (ent.className === 'Channel') await c.invoke(new Api.channels.DeleteHistory({ channel: peer, maxId: 0, forEveryone: false }));
    else await c.invoke(new Api.messages.DeleteHistory({ peer, maxId: 0, justClear: true, revoke: false }));
    return { success: true };
  });

  /* ───────── chat info / members / media ───────── */
  route('chat-info', async (c, b) => {
    const ent = await c.getEntity(b.chatId);
    const kind = kindOf(ent);
    const out = {
      id: idOf(ent), name: nameOf(ent), type: kind, username: ent.username || '', verified: !!ent.verified,
      about: '', membersCount: Number(ent.participantsCount || 0), onlineCount: 0, adminsCount: 0, inviteLink: '',
      canWrite: true, isMember: !ent.left, pinnedMsgId: null, phone: ent.phone || '', online: false, lastSeenTs: 0, statusText: '',
    };
    const input = await c.getInputEntity(ent);
    if (ent.className === 'User') {
      try { const f = await c.invoke(new Api.users.GetFullUser({ id: input })); out.about = (f.fullUser && f.fullUser.about) || ''; out.pinnedMsgId = (f.fullUser && f.fullUser.pinnedMsgId) || null; } catch (_) {}
      const st = ent.status && ent.status.className;
      if (st === 'UserStatusOnline') { out.online = true; out.statusText = 'online'; }
      else if (st === 'UserStatusOffline') { out.lastSeenTs = ent.status.wasOnline || 0; out.statusText = 'offline'; }
      else if (st === 'UserStatusRecently') out.statusText = 'recently';
      else if (st === 'UserStatusLastWeek') out.statusText = 'within a week';
      else if (st === 'UserStatusLastMonth') out.statusText = 'within a month';
      else out.statusText = 'long ago';
      if (ent.bot) out.statusText = 'bot';
    } else if (ent.className === 'Channel') {
      try {
        const f = await c.invoke(new Api.channels.GetFullChannel({ channel: input }));
        const fc = f.fullChat || {};
        out.about = fc.about || ''; out.membersCount = Number(fc.participantsCount || out.membersCount);
        out.onlineCount = Number(fc.onlineCount || 0); out.adminsCount = Number(fc.adminsCount || 0);
        out.inviteLink = (fc.exportedInvite && fc.exportedInvite.link) || ''; out.pinnedMsgId = fc.pinnedMsgId || null;
      } catch (_) {}
      out.canWrite = ent.broadcast ? !!(ent.creator || ent.adminRights) : !(ent.defaultBannedRights && ent.defaultBannedRights.sendMessages) || !!(ent.creator || ent.adminRights);
    } else if (ent.className === 'Chat') {
      try {
        const f = await c.invoke(new Api.messages.GetFullChat({ chatId: ent.id }));
        const fc = f.fullChat || {};
        out.about = fc.about || ''; out.membersCount = Number(ent.participantsCount || 0); out.pinnedMsgId = fc.pinnedMsgId || null;
      } catch (_) {}
    }
    if (out.username && !out.inviteLink) out.inviteLink = 'https://t.me/' + out.username;
    return out;
  });

  route('chat-members', async (c, b) => {
    const list = await c.getParticipants(b.chatId, { limit: Math.min(Number(b.limit) || 60, 200) });
    return {
      total: list.total || list.length,
      members: list.map(u => {
        const pc = u.participant && u.participant.className;
        const st = u.status && u.status.className;
        return {
          id: String(u.id), name: nameOf(u), username: u.username || '', bot: !!u.bot,
          role: pc === 'ChannelParticipantCreator' || pc === 'ChatParticipantCreator' ? 'owner' : (pc === 'ChannelParticipantAdmin' || pc === 'ChatParticipantAdmin') ? 'admin' : 'member',
          online: st === 'UserStatusOnline',
          lastSeen: st === 'UserStatusRecently' ? 'recently' : st === 'UserStatusLastWeek' ? 'within a week' : st === 'UserStatusLastMonth' ? 'within a month' : '',
        };
      }),
    };
  });

  const FILTERS = {
    photo: () => new Api.InputMessagesFilterPhotos(), video: () => new Api.InputMessagesFilterVideo(),
    file: () => new Api.InputMessagesFilterDocument(), audio: () => new Api.InputMessagesFilterMusic(),
    voice: () => new Api.InputMessagesFilterRoundVoice(), link: () => new Api.InputMessagesFilterUrl(),
    gif: () => new Api.InputMessagesFilterGif(), pinned: () => new Api.InputMessagesFilterPinned(),
  };
  route('chat-media', async (c, b) => {
    const kind = b.kind || 'photo';
    const f = (FILTERS[kind] || FILTERS.photo)();
    const list = await c.getMessages(b.chatId, { filter: f, limit: Math.min(Number(b.limit) || 30, 60), offsetId: b.offsetId || 0 });
    return {
      items: list.map(m => {
        const mm = mediaMetaFor(m) || {};
        const wp = m.media && m.media.webpage;
        return {
          msgId: m.id, date: m.date, kind: mm.kind || kind, fileName: mm.fileName || '', size: mm.size || 0, duration: mm.duration || 0,
          title: mm.title || (wp && wp.title) || '', url: (wp && wp.url) || (String(m.message || '').match(/https?:\/\/\S+/) || [''])[0],
          text: String(m.message || '').slice(0, 140), hasThumb: !!mm.hasThumb,
        };
      }),
    };
  });

  /* ───────── thumbnails (small, cached) ───────── */
  const thumbCache = new Map();
  const THUMB_MAX = 300;
  route('media-thumb', async (c, b) => {
    const key = `${String(b.sessionString).slice(-12)}:${b.chatId}:${b.msgId}:${b.big ? 'b' : 's'}`;
    if (thumbCache.has(key)) { const v = thumbCache.get(key); thumbCache.delete(key); thumbCache.set(key, v); return v; }
    const msgs = await c.getMessages(b.chatId, { ids: [Number(b.msgId)] });
    const m = msgs && msgs[0];
    if (!m || !m.media) return { data: null };
    let buf = null, w = 0, h = 0;
    const maxW = b.big ? 1280 : 720;
    if (m.photo) {
      const sz = pickSize(m.photo.sizes, maxW);
      if (sz) { w = sz.w; h = sz.h; }
      try { buf = await c.downloadMedia(m, sz ? { thumb: sz.type } : {}); } catch (_) { buf = null; }
      if (!buf || !buf.length) buf = await c.downloadMedia(m, {}).catch(() => null);
    } else {
      const doc = m.media.document, th = doc && doc.thumbs;
      if (th && th.length) {
        const sz = pickSize(th, maxW) || th[th.length - 1];
        try { buf = await c.downloadMedia(m, { thumb: sz.type }); } catch (_) { buf = null; }
        if (sz && sz.w) { w = sz.w; h = sz.h; }
      } else if (m.media.webpage && m.media.webpage.photo) {
        buf = await c.downloadMedia(m, {}).catch(() => null);
      }
    }
    const out = (buf && buf.length) ? { data: 'data:image/jpeg;base64,' + Buffer.from(buf).toString('base64'), width: w, height: h } : { data: null };
    thumbCache.set(key, out);
    if (thumbCache.size > THUMB_MAX) thumbCache.delete(thumbCache.keys().next().value);
    return out;
  });

  /* ───────── full media download (for playback / download), size-capped ───────── */
  route('media-file', async (c, b) => {
    const msgs = await c.getMessages(b.chatId, { ids: [Number(b.msgId)] });
    const m = msgs && msgs[0];
    if (!m || !m.media) throw new Error('Media not found');
    const doc = m.media.document;
    const size = doc ? Number(doc.size || 0) : 0;
    if (size > 24 * 1024 * 1024) throw new Error('File too large to open in the web client (24 MB max)');
    const buf = await c.downloadMedia(m, {});
    if (!buf || !buf.length) throw new Error('Download failed');
    return { data: Buffer.from(buf).toString('base64'), mime: (doc && doc.mimeType) || 'image/jpeg' };
  });

  /* ───────── message actions ───────── */
  route('edit', async (c, b) => {
    if (!String(b.text || '').trim()) throw new Error('Empty message');
    const m = await c.editMessage(b.chatId, { message: Number(b.msgId), text: String(b.text).trim() });
    return { success: true, message: m ? { id: m.id, text: m.message } : null };
  });
  route('delete', async (c, b) => {
    await c.deleteMessages(b.chatId, (b.msgIds || []).map(Number), { revoke: b.revoke !== false });
    return { success: true };
  });
  route('pin', async (c, b) => {
    if (b.unpin) await c.unpinMessage(b.chatId, Number(b.msgId));
    else await c.pinMessage(b.chatId, Number(b.msgId), { notify: !!b.notify });
    return { success: true };
  });
  route('forward', async (c, b) => {
    const targets = b.toChatIds || (b.toChatId ? [b.toChatId] : []);
    if (!targets.length) throw new Error('No destination chat');
    for (const to of targets) await c.forwardMessages(to, { messages: (b.msgIds || []).map(Number), fromPeer: b.fromChatId });
    return { success: true };
  });
  route('react', async (c, b) => {
    const peer = await c.getInputEntity(b.chatId);
    await c.invoke(new Api.messages.SendReaction({
      peer, msgId: Number(b.msgId), reaction: b.emoji ? [new Api.ReactionEmoji({ emoticon: String(b.emoji).replace(/\uFE0F/g, '') })] : [],
    }));
    const r = await c.getMessages(b.chatId, { ids: [Number(b.msgId)] });
    return { success: true, reactions: r && r[0] ? reactionsOf(r[0]) : [] };
  });

  /* ───────── dialog actions ───────── */
  route('mark-read', async (c, b) => { await c.markAsRead(b.chatId); return { success: true }; });
  route('mark-unread', async (c, b) => {
    const peer = await c.getInputEntity(b.chatId);
    await c.invoke(new Api.messages.MarkDialogUnread({ unread: !!b.unread, peer: new Api.InputDialogPeer({ peer }) }));
    return { success: true };
  });
  route('username-check', async (c, b) => {
    const u = String(b.username || '').replace(/^@/, '');
    if (!/^[a-zA-Z][a-zA-Z0-9_]{4,31}$/.test(u)) return { ok: false, reason: 'invalid' };
    try {
      const ok = await c.invoke(new Api.account.CheckUsername({ username: u }));
      return { ok: !!ok, reason: ok ? 'free' : 'taken' };
    } catch (e) {
      const m = String(e.errorMessage || e.message || '');
      if (/OCCUPIED/.test(m)) return { ok: false, reason: 'taken' };
      if (/INVALID|PURCHASE/.test(m)) return { ok: false, reason: 'invalid' };
      throw e;
    }
  });
  route('username-set', async (c, b) => {
    const u = String(b.username || '').replace(/^@/, '');
    if (u && !/^[a-zA-Z][a-zA-Z0-9_]{4,31}$/.test(u)) throw new Error('نام‌کاربری نامعتبر است');
    await c.invoke(new Api.account.UpdateUsername({ username: u }));
    const me = await c.getMe();
    return { success: true, username: me.username || '' };
  });
  route('birthday-set', async (c, b) => {
    const d = Number(b.day), m = Number(b.month), y = b.year ? Number(b.year) : undefined;
    if (!d) { await c.invoke(new Api.account.UpdateBirthday({})); return { success: true }; }
    await c.invoke(new Api.account.UpdateBirthday({ birthday: new Api.Birthday({ day: d, month: m, year: y }) }));
    return { success: true };
  });
  route('mute', async (c, b) => {
    const peer = await c.getInputEntity(b.chatId);
    await c.invoke(new Api.account.UpdateNotifySettings({
      peer: new Api.InputNotifyPeer({ peer }),
      settings: new Api.InputPeerNotifySettings({ muteUntil: Number(b.until) > 0 ? 2147483647 : 0 }),
    }));
    return { success: true };
  });
  route('archive', async (c, b) => {
    const peer = await c.getInputEntity(b.chatId);
    await c.invoke(new Api.folders.EditPeerFolders({ folderPeers: [new Api.InputFolderPeer({ peer, folderId: b.archive ? 1 : 0 })] }));
    return { success: true };
  });
  route('pin-dialog', async (c, b) => {
    const peer = await c.getInputEntity(b.chatId);
    await c.invoke(new Api.messages.ToggleDialogPin({ pinned: !!b.pin, peer: new Api.InputDialogPeer({ peer }) }));
    return { success: true };
  });
  route('status', async (c, b) => {
    const ent = await c.getEntity(b.chatId);
    const out = { online: false, statusText: '', lastSeenTs: 0, membersCount: Number(ent.participantsCount || 0) };
    if (ent.className === 'User') {
      const st = ent.status && ent.status.className;
      if (st === 'UserStatusOnline') { out.online = true; out.statusText = 'online'; }
      else if (st === 'UserStatusOffline') { out.statusText = 'offline'; out.lastSeenTs = ent.status.wasOnline || 0; }
      else out.statusText = st === 'UserStatusRecently' ? 'recently' : st === 'UserStatusLastWeek' ? 'within a week' : st === 'UserStatusLastMonth' ? 'within a month' : 'long ago';
      if (ent.bot) out.statusText = 'bot';
    }
    return out;
  });

  /* ───────── folders (with membership data so the client can build tabs) ───────── */
  route('folders', async (c) => {
    const r = await c.invoke(new Api.messages.GetDialogFilters({}));
    const filters = (r.filters || r || []).filter(f => f.className !== 'DialogFilterDefault');
    return {
      folders: filters.map(f => ({
        id: f.id, title: TXT(f.title) || 'Folder', emoji: f.emoticon || '📁',
        includedCount: (f.includePeers || []).length, pinnedCount: (f.pinnedPeers || []).length,
        peers: (f.includePeers || []).map(peerIdStr).filter(Boolean),
        excluded: (f.excludePeers || []).map(peerIdStr).filter(Boolean),
        flags: { contacts: !!f.contacts, nonContacts: !!f.nonContacts, groups: !!f.groups, broadcasts: !!f.broadcasts, bots: !!f.bots, excludeMuted: !!f.excludeMuted, excludeRead: !!f.excludeRead, excludeArchived: !!f.excludeArchived },
      })),
    };
  });

  /* ───────── polls / files / new chats ───────── */
  route('poll-create', async (c, b) => {
    const answers = (b.answers || []).map(s => String(s).trim()).filter(Boolean).slice(0, 10);
    if (!String(b.question || '').trim() || answers.length < 2) throw new Error('A poll needs a question and at least 2 options');
    const peer = await c.getInputEntity(b.chatId);
    const poll = new Api.Poll({
      id: L(0), hash: L(0), question: TE(String(b.question).trim()), closed: false,
      publicVoters: b.anonymous === false, multipleChoice: !!b.multiple && !b.quiz, quiz: !!b.quiz,
      answers: answers.map((t, i) => new Api.PollAnswer({ text: TE(t), option: Buffer.from([i]) })),
    });
    const media = new Api.InputMediaPoll({ poll, correctAnswers: b.quiz && b.correct != null ? [Number(b.correct)] : undefined });
    await c.invoke(new Api.messages.SendMedia({ peer, media, message: '', randomId: rnd() }));
    return { success: true };
  });
  route('poll-vote', async (c, b) => {
    const peer = await c.getInputEntity(b.chatId);
    await c.invoke(new Api.messages.SendVote({ peer, msgId: Number(b.msgId), options: (b.options || []).map(o => Buffer.from(o, 'base64')) }));
    const r = await c.getMessages(b.chatId, { ids: [Number(b.msgId)] });
    return { success: true, poll: r && r[0] ? pollOf(r[0]) : null };
  });
  route('send-file', async (c, b) => {
    if (!b.data) throw new Error('No file data');
    const buf = Buffer.from(String(b.data).replace(/^data:[^,]*,/, ''), 'base64');
    if (buf.length > 28 * 1024 * 1024) throw new Error('File too large for the web client (28 MB max)');
    const name = String(b.fileName || 'file').replace(/[\\/]/g, '_');
    const file = CustomFile ? new CustomFile(name, buf.length, '', buf) : Object.assign(buf, { name });
    const m = await c.sendFile(b.chatId, {
      file, caption: b.caption || '', replyTo: b.replyToId || undefined,
      forceDocument: b.kind === 'file', voiceNote: b.kind === 'voice',
      attributes: b.kind === 'voice' ? [new Api.DocumentAttributeAudio({ voice: true, duration: Math.max(1, Math.round(Number(b.duration) || 1)) })] : undefined,
    });
    return { success: true, message: m ? { id: m.id, date: m.date } : null };
  });
  route('create-group', async (c, b) => {
    const title = String(b.title || '').trim(); if (!title) throw new Error('Title is required');
    const ids = (b.userIds || []).filter(Boolean);
    let chat;
    if (ids.length) {
      const users = await Promise.all(ids.map(id => c.getInputEntity(id)));
      const r = await c.invoke(new Api.messages.CreateChat({ users, title }));
      chat = ((r.chats) || (r.updates && r.updates.chats) || [])[0];
    } else {
      const r = await c.invoke(new Api.channels.CreateChannel({ title, about: b.about || '', megagroup: true }));
      chat = (r.chats || [])[0];
    }
    return { success: true, chat: chat ? entToCard(chat) : null };
  });
  route('create-channel', async (c, b) => {
    const title = String(b.title || '').trim(); if (!title) throw new Error('Title is required');
    const r = await c.invoke(new Api.channels.CreateChannel({ title, about: b.about || '', broadcast: true }));
    const chat = (r.chats || [])[0];
    return { success: true, chat: chat ? entToCard(chat) : null };
  });

  /* ───────── startup self-check: which Telegram API classes exist in this GramJS build ───────── */
  const need = ['contacts.Search', 'messages.SearchGlobal', 'channels.JoinChannel', 'channels.LeaveChannel', 'messages.ImportChatInvite',
    'messages.SendReaction', 'messages.MarkDialogUnread', 'account.UpdateNotifySettings', 'folders.EditPeerFolders', 'messages.ToggleDialogPin',
    'messages.SendMedia', 'messages.GetBotCallbackAnswer', 'messages.RequestWebView', 'messages.RequestSimpleWebView', 'InputMediaContact', 'InputMediaGeoPoint', 'InputGeoPoint', 'DataJSON', 'messages.SendVote', 'channels.GetFullChannel', 'messages.GetFullChat', 'users.GetFullUser', 'messages.CreateChat',
    'channels.CreateChannel', 'messages.DeleteHistory', 'channels.DeleteHistory', 'messages.DeleteChatUser', 'messages.GetDialogFilters',
    'InputMediaPoll', 'Poll', 'PollAnswer', 'ReactionEmoji', 'InputPeerNotifySettings', 'InputNotifyPeer', 'InputFolderPeer', 'InputDialogPeer',
    'InputMessagesFilterPhotos', 'InputMessagesFilterVideo', 'InputMessagesFilterDocument', 'InputMessagesFilterMusic', 'InputMessagesFilterRoundVoice',
    'InputMessagesFilterUrl', 'InputMessagesFilterGif', 'InputMessagesFilterPinned', 'InputMessagesFilterEmpty', 'InputPeerEmpty', 'InputUserSelf'];

  /* ───────── bots: callbacks, info, web apps, contact/location ───────── */
  route('bot-callback', async (c, b) => {
    const peer = await c.getInputEntity(b.chatId);
    try {
      const r = await c.invoke(new Api.messages.GetBotCallbackAnswer({ peer, msgId: Number(b.msgId), data: Buffer.from(String(b.data || ''), 'base64') }));
      return { message: r.message || '', alert: !!r.alert, url: r.url || '', hasUrl: !!r.hasUrl, nativeUi: !!r.nativeUi };
    } catch (e) {
      const m = String(e.errorMessage || e.message || '');
      if (/BOT_RESPONSE_TIMEOUT/.test(m)) return { message: '', timeout: true };
      throw e;
    }
  });
  route('bot-info', async (c, b) => {
    const user = await c.getInputEntity(b.chatId);
    const f = await c.invoke(new Api.users.GetFullUser({ id: user }));
    const bi = f.fullUser && f.fullUser.botInfo; if (!bi) return { isBot: false };
    const mb = bi.menuButton;
    return {
      isBot: true,
      description: bi.description || '',
      commands: (bi.commands || []).map(x => ({ command: x.command, description: x.description })),
      menu: mb && mb.className === 'BotMenuButton' ? { text: mb.text, url: mb.url } : null,
    };
  });
  route('bot-webview', async (c, b) => {
    const peer = await c.getInputEntity(b.chatId);
    const bot = await c.getInputEntity(b.botId || b.chatId);
    const theme = new Api.DataJSON({ data: JSON.stringify({ bg_color: '#17212b', text_color: '#f5f5f5', hint_color: '#708499', link_color: '#6ab3f3', button_color: '#5288c1', button_text_color: '#ffffff', secondary_bg_color: '#232e3c' }) });
    let r;
    if (b.simple && b.url) r = await c.invoke(new Api.messages.RequestSimpleWebView({ bot, url: b.url, platform: 'web', themeParams: theme }));
    else r = await c.invoke(new Api.messages.RequestWebView({ peer, bot, url: b.url || undefined, fromBotMenu: !!b.menu || undefined, startParam: b.startParam || undefined, themeParams: theme, platform: 'web' }));
    return { url: r.url, queryId: r.queryId ? String(r.queryId) : null };
  });
  route('send-contact', async (c, b) => {
    const me = await c.getMe();
    const peer = await c.getInputEntity(b.chatId);
    await c.invoke(new Api.messages.SendMedia({ peer, media: new Api.InputMediaContact({ phoneNumber: String(me.phone || ''), firstName: me.firstName || '', lastName: me.lastName || '', vcard: '' }), message: '', randomId: bigInt(Math.floor(Math.random() * 1e15)) }));
    return { success: true };
  });
  route('send-geo', async (c, b) => {
    const peer = await c.getInputEntity(b.chatId);
    await c.invoke(new Api.messages.SendMedia({ peer, media: new Api.InputMediaGeoPoint({ geoPoint: new Api.InputGeoPoint({ lat: Number(b.lat), long: Number(b.lng) }) }), message: '', randomId: bigInt(Math.floor(Math.random() * 1e15)) }));
    return { success: true };
  });

  /* ───────── stickers and saved GIFs (the other two tabs of Telegram's emoji panel) ───────── */
  const docCache = new Map(); // "account:docId" -> Document, needed to thumbnail and re-send it
  const acc = b => String(b.sessionString).slice(-16);
  const keep = (b, d) => {
    docCache.set(acc(b) + ':' + String(d.id), d);
    if (docCache.size > 4000) docCache.delete(docCache.keys().next().value);
    const st = (d.attributes || []).find(a => a.className === 'DocumentAttributeSticker');
    return { id: String(d.id), emoji: (st && st.alt) || '' };
  };
  const docs = (b, list) => (list || []).filter(d => d && d.className === 'Document').map(d => keep(b, d));
  route('stickers', async (c, b) => {
    const zero = bigInt(0), safe = p => c.invoke(p).catch(() => ({}));
    const [recent, faved, gifs, all] = await Promise.all([
      safe(new Api.messages.GetRecentStickers({ hash: zero })), safe(new Api.messages.GetFavedStickers({ hash: zero })),
      safe(new Api.messages.GetSavedGifs({ hash: zero })), safe(new Api.messages.GetAllStickers({ hash: zero })),
    ]);
    return {
      recent: docs(b, recent.stickers).slice(0, 40), faved: docs(b, faved.stickers), gifs: docs(b, gifs.gifs).slice(0, 60),
      sets: (all.sets || []).slice(0, 30).map(x => ({ id: String(x.id), accessHash: String(x.accessHash), title: x.title })),
    };
  });
  route('sticker-set', async (c, b) => {
    const r = await c.invoke(new Api.messages.GetStickerSet({ stickerset: new Api.InputStickerSetID({ id: bigInt(String(b.id)), accessHash: bigInt(String(b.accessHash)) }), hash: 0 }));
    return { stickers: docs(b, r.documents) };
  });
  route('sticker-thumb', async (c, b) => {
    const d = docCache.get(acc(b) + ':' + b.id);
    if (!d) return { data: null };
    const th = (d.thumbs || []).filter(t => t.w).pop();
    const media = new Api.MessageMediaDocument({ document: d });
    const warn = e => { console.warn('[Zgram] sticker thumb:', e.message); return null; };
    let buf = th ? await c.downloadMedia(media, { thumb: th.type }).catch(warn) : null;
    if ((!buf || !buf.length) && /^image\//.test(d.mimeType) && Number(d.size) < 512000) buf = await c.downloadMedia(media, {}).catch(warn);
    if (!buf || !buf.length) return { data: null };
    const mime = buf.slice(0, 4).toString() === 'RIFF' ? 'image/webp' : buf[0] === 0x89 ? 'image/png' : 'image/jpeg';
    return { data: `data:${mime};base64,${Buffer.from(buf).toString('base64')}` };
  });
  const animEmoji = new Map(); // account -> Map(emoji -> document)
  route('anim-emoji', async (c, b) => {
    const key = acc(b); let map = animEmoji.get(key);
    if (!map) {
      const set = await c.invoke(new Api.messages.GetStickerSet({ stickerset: new Api.InputStickerSetAnimatedEmoji(), hash: 0 }));
      const byId = new Map(set.documents.map(d => [String(d.id), d]));
      map = new Map();
      for (const p of set.packs) { const d = byId.get(String(p.documents[0])); if (d) map.set(p.emoticon.replace(/\uFE0F/g, ''), d); }
      animEmoji.set(key, map);
    }
    const d = map.get(String(b.emoji || '').replace(/\uFE0F/g, ''));
    if (!d) return { data: null };
    const buf = await c.downloadMedia(new Api.MessageMediaDocument({ document: d }), {});
    return { data: buf && buf.length ? Buffer.from(buf).toString('base64') : null };
  });
  route('sticker-send', async (c, b) => {
    const d = docCache.get(acc(b) + ':' + b.id);
    if (!d) throw new Error('Sticker expired, open the panel again');
    const peer = await c.getInputEntity(b.chatId);
    await c.invoke(new Api.messages.SendMedia({ peer, media: new Api.InputMediaDocument({ id: new Api.InputDocument({ id: d.id, accessHash: d.accessHash, fileReference: d.fileReference }) }), message: '', replyTo: b.replyToId ? new Api.InputReplyToMessage({ replyToMsgId: Number(b.replyToId) }) : undefined,
      randomId: bigInt(Math.floor(Math.random() * 1e15)) }));
    return { success: true };
  });

  /* ───────── voice-to-text ───────── */
  route('transcribe', async (c, b) => {
    const peer = await c.getInputEntity(b.chatId);
    const r = await c.invoke(new Api.messages.TranscribeAudio({ peer, msgId: Number(b.msgId) }));
    return { pending: !!r.pending, text: r.text || '' };
  });

  /* ───────── stories (view only; views are never reported back) ───────── */
  const storyCache = new Map(); // "account:peer:storyId" -> media
  const storyPeerCache = new Map(); // "account:peer" -> entity
  const remember = (map, k, v) => { map.set(k, v); if (map.size > 600) map.delete(map.keys().next().value); };
  route('stories', async (c, b) => {
    const r = await c.invoke(new Api.stories.GetAllStories({}));
    const ents = new Map([...(r.users || []), ...(r.chats || [])].map(e => [idOf(e), e]));
    const out = [];
    for (const ps of (r.peerStories || []).slice(0, 30)) {
      const id = peerIdStr(ps.peer), e = ents.get(id);
      if (!e) continue;
      remember(storyPeerCache, acc(b) + ':' + id, e);
      out.push({ id, name: nameOf(e), maxReadId: ps.maxReadId || 0,
        stories: (ps.stories || []).filter(x => x.className !== 'StoryItemDeleted').map(x => {
          if (x.media) remember(storyCache, acc(b) + ':' + id + ':' + x.id, x.media);
          return { id: x.id, date: x.date || 0, caption: x.caption || '' };
        }) });
    }
    return { peers: out.filter(p => p.stories.length) };
  });
  route('story-media', async (c, b) => {
    const key = acc(b) + ':' + b.peerId + ':' + b.storyId;
    let media = storyCache.get(key), caption = '';
    if (!media) { // the feed only carries a stub for older stories
      const ent = storyPeerCache.get(acc(b) + ':' + b.peerId);
      if (!ent) throw new Error('Story expired, refresh the list');
      const r = await c.invoke(new Api.stories.GetStoriesByID({ peer: await c.getInputEntity(ent), id: [Number(b.storyId)] }));
      const it = (r.stories || [])[0];
      media = it && it.media; caption = (it && it.caption) || '';
      if (media) remember(storyCache, key, media);
    }
    if (!media) throw new Error('Story not available');
    const doc = media.document;
    if (doc && Number(doc.size) > 24 * 1024 * 1024) throw new Error('Story too large to open here');
    const buf = await c.downloadMedia(media, {});
    if (!buf || !buf.length) throw new Error('Download failed');
    return { data: Buffer.from(buf).toString('base64'), mime: (doc && doc.mimeType) || 'image/jpeg', caption };
  });

  /* ───────── news: newest posts of the most recently active channels ───────── */
  const newsCache = new Map();
  route('news', async (c, b) => {
    const hit = newsCache.get(acc(b));
    if (hit && Date.now() - hit.at < 60000) return hit.val;
    const dialogs = await c.getDialogs({ limit: 100 });
    const channels = dialogs.filter(d => d.entity && d.entity.className === 'Channel' && d.entity.broadcast).slice(0, 12);
    const posts = [];
    for (let i = 0; i < channels.length; i += 4) {
      await Promise.all(channels.slice(i, i + 4).map(async d => {
        const msgs = await c.getMessages(d.entity, { limit: 3 }).catch(() => []);
        for (const m of msgs) {
          if (!m || m.className !== 'Message' || (!m.message && !m.media)) continue;
          posts.push({ chatId: idOf(d.entity), title: nameOf(d.entity), msgId: m.id, date: m.date, text: (m.message || '').slice(0, 600), views: Number(m.views || 0), hasPhoto: !!(m.media && (m.media.photo || m.media.document)) });
        }
      }));
    }
    const val = { posts: posts.sort((x, y) => y.date - x.date) };
    remember(newsCache, acc(b), { at: Date.now(), val });
    return val;
  });

  const missing = need.filter(p => !p.split('.').reduce((o, k) => (o ? o[k] : undefined), Api));
  console.log('[Zgram] API self-check:', missing.length ? 'MISSING ' + missing.join(', ') : 'all ' + need.length + ' classes present',
    '| CustomFile:', !!CustomFile, '| TextWithEntities:', !!Api.TextWithEntities);
  app.get('/api/selftest', (_, res) => res.json({ missing, customFile: !!CustomFile, textWithEntities: !!Api.TextWithEntities }));
  return { fmtMsg, idOf, peerIdStr, kindOf, nameOf };
};
