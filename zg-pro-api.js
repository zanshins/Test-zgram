'use strict';
/* ══════════════════════════════════════════════════════════════
   Zgram Pro API (v6)
   AyuGram-style helpers that need the server-side Telegram connection:
     • keep deleted messages + edit history (captured from the live update stream)
     • incoming typing indicators and live online/last-seen status
     • real Ghost Mode: stay offline, don't send typing
     • light per-account unread totals for the account switcher
   Everything is wrapped so a failure here can never break the normal API.
══════════════════════════════════════════════════════════════ */
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');

const DATA_DIR = process.env.ZG_DATA_DIR || path.join(os.tmpdir(), 'zgram-data');
const MAX_CACHE = 12000;      // remembered messages per account
const MAX_TOMB_CHAT = 400;    // deleted messages kept per chat
const MAX_HIST = 20;          // edit revisions kept per message
const TYPING_TTL = 7000;

let Raw = null;
try { ({ Raw } = require('teleproto/events')); } catch (_) { /* optional */ }

module.exports = function createPro(app, { getClient, Api }) {
  let H = null;                       // helpers from zg-api (fmtMsg, idOf, …)
  const states = new Map();           // sessionKey → state
  const ghostOffline = new Set();     // session keys that must stay offline
  const hashKey = k => crypto.createHash('sha1').update(String(k)).digest('hex').slice(0, 16);

  function stateFor(key) {
    key = String(key || '').trim();
    let s = states.get(key);
    if (s) return s;
    s = {
      key, id: hashKey(key), keepDeleted: true,
      cache: new Map(),             // boxKey → { chatId, msg }
      tomb: new Map(),              // chatId → [{ msg, deletedAt }]
      hist: new Map(),              // boxKey → [{ text, at }]
      typing: new Map(),            // chatId → Map(userKey → { id, action, until })
      status: new Map(),            // userId → { online, ts, wasOnline }
      dirty: false, saveTimer: null, attached: new WeakSet(),
    };
    load(s);
    states.set(key, s);
    return s;
  }

  /* ───────── persistence (best effort; Railway disk is ephemeral) ───────── */
  const fileFor = s => path.join(DATA_DIR, 'tomb-' + s.id + '.json');
  function load(s) {
    try {
      const j = JSON.parse(fs.readFileSync(fileFor(s), 'utf8'));
      if (j && typeof j === 'object') {
        s.keepDeleted = j.keepDeleted !== false;
        Object.entries(j.tomb || {}).forEach(([c, a]) => s.tomb.set(c, a));
        Object.entries(j.hist || {}).forEach(([k, a]) => s.hist.set(k, a));
      }
    } catch (_) { /* first run */ }
  }
  function touch(s) {
    s.dirty = true;
    if (s.saveTimer) return;
    s.saveTimer = setTimeout(() => {
      s.saveTimer = null;
      if (!s.dirty) return;
      s.dirty = false;
      try {
        fs.mkdirSync(DATA_DIR, { recursive: true });
        const tomb = {}; s.tomb.forEach((a, c) => { tomb[c] = a; });
        const hist = {}; s.hist.forEach((a, k) => { hist[k] = a; });
        fs.writeFileSync(fileFor(s), JSON.stringify({ keepDeleted: s.keepDeleted, tomb, hist }));
      } catch (e) { console.warn('[Zgram/pro] save failed:', e.message); }
    }, 6000);
    if (s.saveTimer.unref) s.saveTimer.unref();
  }

  /* ───────── message cache ───────── */
  const boxKey = (chatId, id) => {
    chatId = String(chatId);
    return chatId.startsWith('-100') ? 'c' + chatId.slice(4) + ':' + id : 'm:' + id;
  };
  function remember(sessionKey, chatId, list) {
    try {
      const s = stateFor(sessionKey);
      if (!s.keepDeleted || !Array.isArray(list)) return;
      for (const m of list) {
        if (!m || m.service || typeof m.id !== 'number') continue;
        const k = boxKey(chatId, m.id);
        const prev = s.cache.get(k);
        if (prev && prev.msg.text !== m.text && m.edited) pushHist(s, k, prev.msg.text);
        s.cache.delete(k);                       // refresh LRU order
        s.cache.set(k, { chatId: String(chatId), msg: slim(m) });
      }
      while (s.cache.size > MAX_CACHE) s.cache.delete(s.cache.keys().next().value);
    } catch (_) { /* never throw */ }
  }
  // drop transient fields so the cache stays small
  const slim = m => { const o = { ...m }; delete o.pending; delete o._sel; return o; };
  function pushHist(s, k, text) {
    if (text == null) return;
    const a = s.hist.get(k) || [];
    if (a.length && a[a.length - 1].text === text) return;
    a.push({ text, at: Math.floor(Date.now() / 1000) });
    while (a.length > MAX_HIST) a.shift();
    s.hist.set(k, a); touch(s);
  }

  /* ───────── update stream ───────── */
  const actionName = a => {
    const n = a && a.className ? a.className.replace('SendMessage', '').replace('Action', '') : '';
    if (/Cancel/.test(n)) return '';
    if (/Typing/.test(n)) return 'typing';
    if (/RecordAudio|RecordRound|RecordVideo/.test(n)) return 'recording';
    if (/Upload/.test(n)) return 'uploading';
    if (/ChooseSticker/.test(n)) return 'sticker';
    if (/Game/.test(n)) return 'playing';
    return n ? 'typing' : '';
  };
  const peerKey = p => {
    if (!p) return '';
    if (p.userId != null) return String(p.userId);
    if (p.chatId != null) return '-' + p.chatId;
    if (p.channelId != null) return '-100' + p.channelId;
    return '';
  };
  function setTyping(s, chatId, who, action) {
    let m = s.typing.get(chatId); if (!m) { m = new Map(); s.typing.set(chatId, m); }
    if (!action) m.delete(who); else m.set(who, { id: who, action, until: Date.now() + TYPING_TTL });
  }
  function onDelete(s, ids, channelId) {
    if (!s.keepDeleted) return;
    const now = Math.floor(Date.now() / 1000);
    for (const id of ids || []) {
      const k = channelId != null ? 'c' + channelId + ':' + id : 'm:' + id;
      const e = s.cache.get(k); if (!e) continue;
      s.cache.delete(k);
      const arr = s.tomb.get(e.chatId) || [];
      arr.push({ msg: { ...e.msg, deleted: true }, deletedAt: now, hist: s.hist.get(k) || undefined });
      while (arr.length > MAX_TOMB_CHAT) arr.shift();
      s.tomb.set(e.chatId, arr); touch(s);
    }
  }
  function onNewOrEdit(s, upd, isEdit) {
    if (!s.keepDeleted) return;
    const m = upd.message; if (!m || m.className !== 'Message' || !H) return;
    const chatId = peerKey(m.peerId); if (!chatId) return;
    let f; try { f = H.fmtMsg(m, 0); } catch (_) { return; }
    if (!f) return;
    const fromId = m.fromId ? peerKey(m.fromId) : (m.out ? '' : chatId);
    f.senderId = fromId || f.senderId || ''; f.senderName = '';
    const k = boxKey(chatId, m.id);
    if (isEdit) { const prev = s.cache.get(k); if (prev && prev.msg.text !== f.text) pushHist(s, k, prev.msg.text); f.edited = true; }
    s.cache.delete(k); s.cache.set(k, { chatId, msg: slim(f) });
    while (s.cache.size > MAX_CACHE) s.cache.delete(s.cache.keys().next().value);
  }
  function handler(s) {
    return async update => {
      try {
        switch (update && update.className) {
          case 'UpdateNewMessage': case 'UpdateNewChannelMessage': onNewOrEdit(s, update, false); break;
          case 'UpdateEditMessage': case 'UpdateEditChannelMessage': onNewOrEdit(s, update, true); break;
          case 'UpdateDeleteMessages': onDelete(s, update.messages, null); break;
          case 'UpdateDeleteChannelMessages': onDelete(s, update.messages, String(update.channelId)); break;
          case 'UpdateUserTyping': setTyping(s, String(update.userId), String(update.userId), actionName(update.action)); break;
          case 'UpdateChatUserTyping': setTyping(s, '-' + update.chatId, peerKey(update.fromId), actionName(update.action)); break;
          case 'UpdateChannelUserTyping': setTyping(s, '-100' + update.channelId, peerKey(update.fromId), actionName(update.action)); break;
          case 'UpdateUserStatus': {
            const st = update.status || {}, u = String(update.userId);
            s.status.set(u, { online: st.className === 'UserStatusOnline', wasOnline: st.wasOnline || 0, kind: st.className || '', ts: Date.now() });
            break;
          }
          default: break;
        }
      } catch (e) { /* ignore single-update failures */ }
    };
  }
  /** Called by server.js for every new GramJS client. */
  function attach(client, sessionKey) {
    try {
      const s = stateFor(sessionKey);
      if (s.attached.has(client)) return;
      s.attached.add(client);
      if (Raw) client.addEventHandler(handler(s), new Raw({}));
      client.invoke(new Api.updates.GetState()).catch(() => {});   // makes sure the update stream is flowing
    } catch (e) { console.warn('[Zgram/pro] attach failed:', e.message); }
  }

  /* ───────── routes ───────── */
  const route = (name, fn) => app.post('/api/' + name, async (req, res) => {
    try {
      const key = String(req.body.sessionString || '');
      const c = await getClient(key);
      res.json(await fn(c, req.body || {}, stateFor(key)));
    } catch (e) {
      console.error(`[Zgram] /api/${name}:`, e && e.message);
      res.status(500).json({ error: (e && e.message) || String(e) });
    }
  });

  const nameOf = e => (e ? (e.title || [e.firstName, e.lastName].filter(Boolean).join(' ') || e.username || '') : '');

  route('pro-settings', async (c, b, s) => {
    if (typeof b.keepDeleted === 'boolean') {
      s.keepDeleted = b.keepDeleted;
      if (!s.keepDeleted) { s.cache.clear(); s.tomb.clear(); s.hist.clear(); }
      touch(s);
    }
    if (typeof b.offline === 'boolean') { b.offline ? ghostOffline.add(s.key) : ghostOffline.delete(s.key); if (b.offline) c.invoke(new Api.account.UpdateStatus({ offline: true })).catch(() => {}); }
    return { keepDeleted: s.keepDeleted, offline: ghostOffline.has(s.key) };
  });

  route('tombstones', async (c, b, s) => {
    const chatId = String(b.chatId || '');
    const list = (s.tomb.get(chatId) || []).slice(-200);
    const names = new Map();
    for (const t of list) {
      const sid = t.msg.senderId;
      if (!sid || names.has(sid)) continue;
      try { names.set(sid, nameOf(await c.getEntity(sid))); } catch (_) { names.set(sid, ''); }
    }
    const deleted = list.map(t => ({ ...t.msg, senderName: t.msg.out ? '' : (names.get(t.msg.senderId) || t.msg.senderName || ''), deleted: true, deletedAt: t.deletedAt, editHistory: t.hist }));
    // edit history for still-existing messages in this chat
    const edits = {};
    s.hist.forEach((a, k) => {
      const cid = chatId.startsWith('-100') ? 'c' + chatId.slice(4) + ':' : 'm:';
      if (k.startsWith(cid)) edits[k.slice(cid.length)] = a;
    });
    return { keepDeleted: s.keepDeleted, deleted, edits };
  });

  route('activity', async (c, b, s) => {
    const chatId = String(b.chatId || '');
    const out = { typing: [], status: null };
    const m = s.typing.get(chatId), now = Date.now();
    if (m) {
      for (const [k, v] of [...m]) {
        if (v.until < now) { m.delete(k); continue; }
        let name = '';
        if (chatId.startsWith('-')) { try { name = nameOf(await c.getEntity(v.id)); } catch (_) {} }
        out.typing.push({ id: v.id, name, action: v.action });
      }
    }
    if (!chatId.startsWith('-')) {
      const st = s.status.get(chatId);
      if (st) out.status = { online: st.online, lastSeenTs: st.wasOnline || 0, kind: st.kind, ts: st.ts };
    }
    return out;
  });

  route('typing', async (c, b) => {
    const peer = await c.getInputEntity(b.chatId);
    const act = b.action === 'recording' ? new Api.SendMessageRecordAudioAction()
      : b.action === 'cancel' ? new Api.SendMessageCancelAction() : new Api.SendMessageTypingAction();
    await c.invoke(new Api.messages.SetTyping({ peer, action: act }));
    return { success: true };
  });

  route('go-online', async (c, b, s) => {
    if (ghostOffline.has(s.key)) return { success: true, ghost: true };
    await c.invoke(new Api.account.UpdateStatus({ offline: !!b.offline }));
    return { success: true };
  });

  route('unread-total', async (c) => {
    const d = await c.getDialogs({ limit: 60 });
    let chats = 0, messages = 0;
    d.forEach(x => {
      const mute = x.dialog && x.dialog.notifySettings && x.dialog.notifySettings.muteUntil;
      if (mute && mute > Math.floor(Date.now() / 1000)) return;
      if (x.unreadCount > 0 || (x.dialog && x.dialog.unreadMark)) { chats++; messages += x.unreadCount || 0; }
    });
    return { chats, messages };
  });

  /* Keep ghost accounts offline even when the web app is closed. */
  const keeper = setInterval(async () => {
    for (const key of ghostOffline) {
      try { const c = await getClient(key); await c.invoke(new Api.account.UpdateStatus({ offline: true })); } catch (_) {}
    }
  }, 25000);
  if (keeper.unref) keeper.unref();

  app.get('/api/pro-selftest', (_, res) => res.json({ rawEvents: !!Raw, helpers: !!H, accounts: states.size, ghost: ghostOffline.size }));

  return { attach, remember, init: h => { H = h; } };
};
