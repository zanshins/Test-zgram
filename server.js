'use strict';
const express = require('express');
const cors    = require('cors');
const path    = require('path');
const { TelegramClient, Api } = require('teleproto');
// Telegram 64-bit ids are native BigInt in teleproto; the API sends them as strings (same as before)
BigInt.prototype.toJSON = function () { return this.toString(); };
const { StringSession }  = require('teleproto/sessions');
const { parseSQLiteSessionFile, toTelethonString, toPyrogramString, DC_IPS } = require('./sqlite_parser');

const app = express();
app.use(cors());
app.use(express.json({ limit: '42mb' }));
app.use(express.static(path.join(__dirname, 'public'), {
  // the APK is a thin WebView shell: always revalidate so UI updates reach users right after a deploy
  setHeaders: (res, file) => { if (/\.(html|js|css|webmanifest)$/.test(file)) res.setHeader('Cache-Control', 'no-cache'); },
}));

// animated-sticker player, served from our own origin (no third-party script next to the session)
app.get('/vendor/lottie.js', (_, res) => res.sendFile(require.resolve('lottie-web/build/player/lottie_light.min.js'), { maxAge: '30d' }));

const API_ID   = parseInt(process.env.API_ID   || '2040');
const API_HASH = process.env.API_HASH           || 'b18441a1ff607e10a989891a5462e627';
const clients  = new Map(); // sessionKey → TelegramClient

// Zgram v4 extended API — registered first so its /api/dialogs and /api/messages take precedence.
// Zgram v6 Pro API (ghost mode, kept deleted messages, typing/status) — wired before the v4 routes.
// Never cache API responses and never expose anything session-related to proxies/CDNs
app.use('/api', (_req, res, next) => { res.set({ 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer', 'X-Content-Type-Options': 'nosniff' }); next(); });
const pro = require('./zg-pro-api')(app, { getClient: (k) => getClient(k), Api });
const zgHelpers = require('./zg-api')(app, { getClient: (k) => getClient(k), Api, pro });
pro.init(zgHelpers);

/* ══════════════════════════════════════
   SESSION TYPE DETECTOR
══════════════════════════════════════ */
function detectType(s) {
  s = (s || '').trim();
  if (!s) return 'empty';
  if (s.startsWith('1BvE'))  return 'mtcute';
  if (s.startsWith('1')) {
    const payload = s.slice(1);
    return (payload.includes('+') || payload.includes('/')) ? 'gramjs' : 'telethon';
  }
  try {
    const decoded = Buffer.from(s.replace(/-/g, '+').replace(/_/g, '/'), 'base64');
    if (decoded.length === 271) return 'pyrogram';
  } catch (_) {}
  return 'unknown';
}

/* ══════════════════════════════════════
   SESSION CONVERTER → GramJS format
   GramJS: "1" + base64std(dc[1]+addrlen[2]+addr+port[2]+authkey[256])
══════════════════════════════════════ */
function convertToGramJS(raw) {
  const s    = raw.trim();
  const type = detectType(s);

  if (type === 'gramjs') return { session: s, type };

  if (type === 'telethon') {
    try {
      const payload = s.slice(1).replace(/-/g, '+').replace(/_/g, '/');
      const buf     = Buffer.from(payload, 'base64');
      const dc      = buf[0];
      let ipBytes, port, authKey;

      // Telethon stores: dc[1] + ip[4 or 16] + port[2 BE] + authkey[256]
      // (old versions also had api_id[4] between port and authkey → len 267+)
      if (buf.length === 263) {
        // exact: 1+4+2+256
        ipBytes = buf.slice(1, 5); port = buf.readUInt16BE(5); authKey = buf.slice(7, 263);
      } else if (buf.length === 275) {
        // IPv6: 1+16+2+256
        ipBytes = buf.slice(1, 17); port = buf.readUInt16BE(17); authKey = buf.slice(19, 275);
      } else if (buf.length >= 267) {
        // legacy with api_id: 1+4+2+4+256
        ipBytes = buf.slice(1, 5); port = buf.readUInt16BE(5); authKey = buf.slice(11, 267);
      } else {
        throw new Error(`Unexpected Telethon payload length: ${buf.length}`);
      }

      const ipStr   = Array.from(ipBytes).join('.');
      const addrBuf = Buffer.from(ipStr, 'ascii');
      const aLen    = Buffer.alloc(2); aLen.writeUInt16BE(addrBuf.length);
      const pBuf    = Buffer.alloc(2); pBuf.writeUInt16BE(port);
      const out     = Buffer.concat([Buffer.from([dc]), aLen, addrBuf, pBuf, authKey.slice(0, 256)]);
      return { session: '1' + out.toString('base64'), type: 'telethon→gramjs' };
    } catch (e) {
      console.warn('Telethon→GramJS conversion warning:', e.message);
      return { session: s, type: 'telethon-raw' };
    }
  }

  if (type === 'pyrogram') {
    try {
      const buf     = Buffer.from(s.replace(/-/g, '+').replace(/_/g, '/'), 'base64');
      const dc      = buf[0];
      const authKey = buf.slice(6, 262);
      const ip      = DC_IPS[dc] || DC_IPS[2];
      const addrBuf = Buffer.from(ip, 'ascii');
      const aLen    = Buffer.alloc(2); aLen.writeUInt16BE(addrBuf.length);
      const pBuf    = Buffer.alloc(2); pBuf.writeUInt16BE(443);
      const out     = Buffer.concat([Buffer.from([dc]), aLen, addrBuf, pBuf, authKey]);
      return { session: '1' + out.toString('base64'), type: 'pyrogram→gramjs' };
    } catch (e) {
      console.warn('Pyrogram→GramJS conversion warning:', e.message);
      return { session: s, type: 'pyrogram-raw' };
    }
  }

  return { session: s, type };
}

/* ══════════════════════════════════════
   CLIENT MANAGER
══════════════════════════════════════ */
/* One auth key must never be connected twice: Telegram answers AUTH_KEY_DUPLICATED and
   kills the session for good. So parallel requests share one connect, a redeploy waits for
   the previous instance to leave, and that instance disconnects as soon as it is told to stop. */
const connecting = new Map();
const HOLD_MS = process.env.RAILWAY_ENVIRONMENT ? 10000 : 0;
const holdOff = new Promise(r => setTimeout(r, HOLD_MS));
let stopping = false;

function getClient(rawSession) {
  const key = rawSession.trim();
  if (!connecting.has(key)) connecting.set(key, openClient(key).finally(() => connecting.delete(key)));
  return connecting.get(key);
}
async function openClient(key) {
  await holdOff;
  if (stopping) throw new Error('Server is restarting, try again in a few seconds');
  const old = clients.get(key);
  if (old) {
    if (old.connected) return old;
    try { await old.connect(); return old; } catch (_) {
      clients.delete(key);
      try { await old.destroy(); } catch (_) {}
    }
  }
  const { session, type } = convertToGramJS(key);
  console.log(`[Zgram] Connecting — session type: ${type}`);
  const client = new TelegramClient(
    new StringSession(session), API_ID, API_HASH,
    { connectionRetries: 5, retryDelay: 1000, autoReconnect: true, useWSS: false }
  );
  await client.connect();
  clients.set(key, client);
  pro.attach(client, key);
  return client;
}
process.once('SIGTERM', async () => {
  stopping = true;
  const all = [...clients.values()];
  clients.clear();
  await Promise.race([Promise.allSettled(all.map(c => c.destroy())), new Promise(r => setTimeout(r, 4000))]);
  process.exit(0);
});

/* ══════════════════════════════════════
   READ SESSION FILE  (SQLite or plain text)
══════════════════════════════════════ */
app.post('/api/read-session-file', (req, res) => {
  const { fileBase64 } = req.body;
  if (!fileBase64) return res.status(400).json({ error: 'No file data provided' });

  try {
    const buf   = Buffer.from(fileBase64, 'base64');
    const magic = buf.slice(0, 16).toString('binary');

    if (magic === 'SQLite format 3\0') {
      // ── SQLite .session file ──────────────────────────────────────
      const parsed = parseSQLiteSessionFile(buf);
      let sessionString;

      if (parsed.type === 'telethon') {
        sessionString = toTelethonString(parsed);
        console.log(`[Zgram] Read Telethon SQLite — DC${parsed.dcId} ${parsed.serverAddr}:${parsed.port}`);
      } else {
        sessionString = toPyrogramString(parsed);
        console.log(`[Zgram] Read Pyrogram SQLite — DC${parsed.dcId} uid:${parsed.userId}`);
      }

      return res.json({ sessionString, type: parsed.type, source: 'sqlite' });
    }

    // ── Plain text file (.txt / .env) ─────────────────────────────
    const text = buf.toString('utf8').trim();
    // Try to extract from env-style "SESSION=..." line
    const m    = text.match(/(?:SESSION|STRING|SESSION_STRING)[^\n=]*=\s*["']?([A-Za-z0-9+\/=_\-]{20,})["']?/i);
    const sess = m ? m[1] : text.replace(/\s+/g, '');
    return res.json({ sessionString: sess, type: detectType(sess), source: 'text' });

  } catch (e) {
    console.error('[Zgram] read-session-file error:', e.message);
    res.status(400).json({ error: e.message });
  }
});

/* ══════════════════════════════════════
   LOGIN
══════════════════════════════════════ */
app.post('/api/login', async (req, res) => {
  const { sessionString } = req.body;
  if (!sessionString?.trim()) return res.status(400).json({ error: 'Session string is required' });

  const raw  = sessionString.trim();
  const type = detectType(raw);
  console.log(`[Zgram] Login attempt — type:${type} length:${raw.length}`);

  try {
    const client = await getClient(raw);
    const me     = await client.getMe();
    const about  = await getAboutSafe(client, me);
    res.json({
      success: true, sessionType: type,
      user: {
        id:        me.id?.toString()  || '',
        firstName: me.firstName       || '',
        lastName:  me.lastName        || '',
        username:  me.username        || '',
        phone:     me.phone           || '',
        about,
      },
    });
  } catch (err) {
    console.error('[Zgram] Login error:', err.message);
    clients.delete(raw);
    res.status(401).json({
      error: err.message,
      sessionType: type,
      hint: type === 'unknown'
        ? 'فرمت session شناخته نشد. باید از Pyrogram، Telethon یا GramJS باشه.'
        : `فرمت ${type} تشخیص داده شد ولی اتصال ناموفق بود — شاید session منقضی شده.`,
    });
  }
});

/* ══════════════════════════════════════
   ME / DIALOGS / MESSAGES / SEND / LOGOUT
══════════════════════════════════════ */
async function getAboutSafe(c, userId) {
  try {
    const full = await c.invoke(new Api.users.GetFullUser({ id: userId }));
    return full.fullUser?.about || '';
  } catch (_) { return ''; }
}

app.post('/api/me', async (req, res) => {
  try {
    const c  = await getClient(req.body.sessionString);
    const me = await c.getMe();
    const about = await getAboutSafe(c, me);
    res.json({ user: { id: me.id?.toString(), firstName: me.firstName, lastName: me.lastName, username: me.username, phone: me.phone, about } });
  } catch (e) { res.status(401).json({ error: e.message }); }
});

app.post('/api/dialogs', async (req, res) => {
  try {
    const c = await getClient(req.body.sessionString);
    const d = await c.getDialogs({ limit: req.body.limit || 50 });
    res.json({
      dialogs: d.map(x => {
        const readOutboxMaxId = x.dialog?.readOutboxMaxId ?? 0;
        const lastOut = x.message?.out || false;
        return {
          id:          x.id?.toString(),
          name:        x.title || x.name || 'Unknown',
          type:        x.isChannel ? 'channel' : x.isGroup ? 'group' : x.entity?.bot ? 'bot' : 'user',
          unreadCount: x.unreadCount || 0,
          message:     x.message?.message?.slice(0, 100) || '',
          date:        x.message?.date || 0,
          pinned:      x.pinned || false,
          lastOut,
          read:        lastOut ? (x.message?.id || 0) <= readOutboxMaxId : false,
        };
      }),
    });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

function mediaMetaFor(x) {
  if (!x.media) return null;
  if (x.photo) return { kind: 'photo', size: x.photo.sizes?.slice(-1)?.[0]?.size || 0 };
  const doc = x.media.document;
  if (doc) {
    const mimeType = doc.mimeType || 'application/octet-stream';
    const fileName = (doc.attributes || []).find(a => a.fileName)?.fileName || '';
    const kind = mimeType.startsWith('video/') ? 'video' : mimeType.startsWith('audio/') ? 'audio' : 'file';
    return { kind, size: Number(doc.size) || 0, mimeType, fileName };
  }
  return { kind: 'other', size: 0 };
}

async function getReadOutboxMaxId(c, chatId) {
  try {
    const inputPeer = await c.getInputEntity(chatId);
    const result = await c.invoke(new Api.messages.GetPeerDialogs({
      peers: [new Api.InputDialogPeer({ peer: inputPeer })],
    }));
    return result.dialogs?.[0]?.readOutboxMaxId || 0;
  } catch (_) { return 0; }
}

app.post('/api/messages', async (req, res) => {
  try {
    const c = await getClient(req.body.sessionString);
    const [m, readOutboxMaxId] = await Promise.all([
      c.getMessages(req.body.chatId, { limit: req.body.limit || 50, offsetId: req.body.offsetId || 0 }),
      getReadOutboxMaxId(c, req.body.chatId),
    ]);
    res.json({
      messages: m.map(x => ({
        id:           x.id,
        text:         x.message || '',
        date:         x.date,
        out:          x.out || false,
        read:         x.out ? (x.id <= readOutboxMaxId) : undefined,
        senderName:   x.sender?.firstName || x.sender?.title || x.sender?.username || '',
        senderId:     x.senderId?.toString() || x.sender?.id?.toString() || '',
        replyToMsgId: x.replyTo?.replyToMsgId || null,
        media:        mediaMetaFor(x),
      })).reverse(),
    });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/api/send', async (req, res) => {
  const { sessionString, chatId, text, replyToId } = req.body;
  if (!text?.trim()) return res.status(400).json({ error: 'Empty message' });
  try {
    const c = await getClient(sessionString);
    const m = await c.sendMessage(chatId, { message: text.trim(), replyTo: replyToId || undefined });
    res.json({ success: true, message: { id: m.id, text: m.message, date: m.date, out: true } });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

/* ══════════════════════════════════════
   CONTACTS
══════════════════════════════════════ */
app.post('/api/contacts', async (req, res) => {
  try {
    const c = await getClient(req.body.sessionString);
    const r = await c.invoke(new Api.contacts.GetContacts({ hash: BigInt(0) }));
    const users = r.users || [];
    res.json({
      contacts: users
        .filter(u => u.className === 'User')
        .map(u => ({
          id:        u.id?.toString(),
          firstName: u.firstName || '',
          lastName:  u.lastName  || '',
          username:  u.username || '',
          phone:     u.phone     || '',
          premium:   !!u.premium,
          mutual:    !!u.mutualContact,
          bot:       !!u.bot,
        })),
    });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

/* ══════════════════════════════════════
   ACTIVE SESSIONS (DEVICES)
══════════════════════════════════════ */
app.post('/api/sessions', async (req, res) => {
  try {
    const c = await getClient(req.body.sessionString);
    const r = await c.invoke(new Api.account.GetAuthorizations({}));
    res.json({
      sessions: (r.authorizations || []).map(a => ({
        hash:         a.hash?.toString(),
        current:      !!a.current,
        officialApp:  !!a.officialApp,
        appName:      a.appName      || '',
        appVersion:   a.appVersion   || '',
        deviceModel:  a.deviceModel  || '',
        platform:     a.platform     || '',
        systemVersion:a.systemVersion|| '',
        ip:           a.ip           || '',
        country:      a.country      || '',
        region:       a.region       || '',
        dateCreated:  a.dateCreated  || 0,
        dateActive:   a.dateActive   || 0,
      })),
    });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/api/sessions/terminate-others', async (req, res) => {
  try {
    const c = await getClient(req.body.sessionString);
    await c.invoke(new Api.auth.ResetAuthorizations());
    res.json({ success: true });
  } catch (e) { res.status(500).json({ error: e.errorMessage || e.message }); }
});
app.post('/api/sessions/terminate', async (req, res) => {
  try {
    const { sessionString, hash } = req.body;
    if (!hash) return res.status(400).json({ error: 'hash الزامی است' });
    const c = await getClient(sessionString);
    await c.invoke(new Api.account.ResetAuthorization({ hash: BigInt(hash) }));
    res.json({ success: true });
  } catch (e) { res.status(500).json({ error: e.errorMessage || e.message }); }
});

/* ══════════════════════════════════════
   AVATARS / PROFILE PHOTOS
   Real photo bytes from Telegram (not initials)
══════════════════════════════════════ */
const avatarCache = new Map(); // `${sessionKey}:${peerId}` → { b64, ts }
const AVATAR_TTL_MS = 30 * 60 * 1000;

app.post('/api/avatar', async (req, res) => {
  const { sessionString, peerId } = req.body;
  if (!peerId) return res.status(400).json({ error: 'peerId الزامی است' });
  const cacheKey = `${(sessionString || '').trim()}:${peerId}`;
  const hit = avatarCache.get(cacheKey);
  if (hit && (Date.now() - hit.ts) < AVATAR_TTL_MS) {
    return res.json({ photo: hit.b64 });
  }
  try {
    const c = await getClient(sessionString);
    const buf = await c.downloadProfilePhoto(peerId, { isBig: false });
    if (!buf || !buf.length) {
      avatarCache.set(cacheKey, { b64: null, ts: Date.now() });
      return res.json({ photo: null });
    }
    const b64 = `data:image/jpeg;base64,${buf.toString('base64')}`;
    avatarCache.set(cacheKey, { b64, ts: Date.now() });
    res.json({ photo: b64 });
  } catch (e) {
    // No photo set, or peer not resolvable yet — not a hard error
    avatarCache.set(cacheKey, { b64: null, ts: Date.now() });
    res.json({ photo: null, note: e.message });
  }
});

app.post('/api/avatars-batch', async (req, res) => {
  const { sessionString, peerIds } = req.body;
  if (!Array.isArray(peerIds) || !peerIds.length) return res.json({ avatars: {} });
  const ids = [...new Set(peerIds)].slice(0, 60); // sane upper bound per request
  try {
    const c = await getClient(sessionString);
    const cacheKeyFor = id => `${(sessionString || '').trim()}:${id}`;
    const results = await Promise.all(ids.map(async id => {
      const cacheKey = cacheKeyFor(id);
      const hit = avatarCache.get(cacheKey);
      if (hit && (Date.now() - hit.ts) < AVATAR_TTL_MS) return [id, hit.b64];
      try {
        const buf = await c.downloadProfilePhoto(id, { isBig: false });
        const b64 = (buf && buf.length) ? `data:image/jpeg;base64,${buf.toString('base64')}` : null;
        avatarCache.set(cacheKey, { b64, ts: Date.now() });
        return [id, b64];
      } catch (_) {
        avatarCache.set(cacheKey, { b64: null, ts: Date.now() });
        return [id, null];
      }
    }));
    res.json({ avatars: Object.fromEntries(results) });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

/* ══════════════════════════════════════
   USER INFO (for opening a profile from a
   group/channel sender, like tapping a name
   in the real Telegram app)
══════════════════════════════════════ */
app.post('/api/user-info', async (req, res) => {
  const { sessionString, peerId } = req.body;
  if (!peerId) return res.status(400).json({ error: 'peerId الزامی است' });
  try {
    const c = await getClient(sessionString);
    const full = await c.invoke(new Api.users.GetFullUser({ id: peerId }));
    const u = full.users?.[0] || {};
    res.json({
      user: {
        id:        peerId.toString(),
        firstName: u.firstName || '',
        lastName:  u.lastName  || '',
        username:  u.username  || '',
        phone:     u.phone     || '',
        about:     full.fullUser?.about || '',
        bot:       !!u.bot,
        verified:  !!u.verified,
        premium:   !!u.premium,
      },
    });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

/* ══════════════════════════════════════
   EDIT PROFILE (name / bio / photo)
══════════════════════════════════════ */
app.post('/api/profile/update', async (req, res) => {
  const { sessionString, firstName, lastName, about } = req.body;
  try {
    const c = await getClient(sessionString);
    await c.invoke(new Api.account.UpdateProfile({
      firstName: firstName ?? undefined,
      lastName:  lastName  ?? undefined,
      about:     about     ?? undefined,
    }));
    const me = await c.getMe();
    res.json({
      success: true,
      user: { id: me.id?.toString(), firstName: me.firstName, lastName: me.lastName, username: me.username, phone: me.phone, about: about ?? '' },
    });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/api/profile/photo', async (req, res) => {
  const { sessionString, fileBase64 } = req.body;
  if (!fileBase64) return res.status(400).json({ error: 'تصویری ارسال نشده' });
  try {
    const c = await getClient(sessionString);
    const buf = Buffer.from(fileBase64, 'base64');
    const { CustomFile } = require('teleproto/client/uploads');
    const toUpload = new CustomFile('avatar.jpg', buf.length, '', buf);
    const file = await c.uploadFile({ file: toUpload, workers: 1 });
    await c.invoke(new Api.photos.UploadProfilePhoto({ file }));
    // Invalidate self avatar cache
    const me = await c.getMe();
    for (const key of avatarCache.keys()) {
      if (key.endsWith(':' + me.id?.toString())) avatarCache.delete(key);
    }
    res.json({ success: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

/* ══════════════════════════════════════
   PRIVACY & SECURITY
══════════════════════════════════════ */
const PRIVACY_KEYS = {
  lastSeen:      () => new Api.InputPrivacyKeyStatusTimestamp({}),
  profilePhoto:  () => new Api.InputPrivacyKeyProfilePhoto({}),
  forwards:      () => new Api.InputPrivacyKeyForwards({}),
  calls:         () => new Api.InputPrivacyKeyPhoneCall({}),
  about:         () => new Api.InputPrivacyKeyAbout({}),
  invite:        () => new Api.InputPrivacyKeyChatInvite({}),
};
function ruleToLabel(rule) {
  const n = rule?.className || '';
  if (n.includes('AllowAll'))      return 'everyone';
  if (n.includes('AllowContacts')) return 'contacts';
  if (n.includes('AllowUsers'))    return 'allow_some';
  if (n.includes('DisallowAll'))   return 'nobody';
  if (n.includes('DisallowUsers')) return 'deny_some';
  return 'unknown';
}
function labelToRule(label) {
  if (label === 'everyone')  return new Api.InputPrivacyValueAllowAll({});
  if (label === 'contacts')  return new Api.InputPrivacyValueAllowContacts({});
  if (label === 'nobody')    return new Api.InputPrivacyValueDisallowAll({});
  return new Api.InputPrivacyValueAllowAll({});
}

app.post('/api/privacy/get', async (req, res) => {
  try {
    const c = await getClient(req.body.sessionString);
    const out = {};
    for (const [name, make] of Object.entries(PRIVACY_KEYS)) {
      try {
        const r = await c.invoke(new Api.account.GetPrivacy({ key: make() }));
        out[name] = ruleToLabel(r.rules?.[0]);
      } catch (_) { out[name] = 'unknown'; }
    }
    res.json({ privacy: out });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/api/privacy/set', async (req, res) => {
  const { sessionString, key, value } = req.body;
  if (!PRIVACY_KEYS[key]) return res.status(400).json({ error: 'کلید حریم‌خصوصی نامعتبر است' });
  try {
    const c = await getClient(sessionString);
    await c.invoke(new Api.account.SetPrivacy({ key: PRIVACY_KEYS[key](), rules: [labelToRule(value)] }));
    res.json({ success: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

/* ══════════════════════════════════════
   BLOCKED USERS
══════════════════════════════════════ */
app.post('/api/blocked', async (req, res) => {
  try {
    const c = await getClient(req.body.sessionString);
    const r = await c.invoke(new Api.contacts.GetBlocked({ offset: 0, limit: 100 }));
    const users = r.users || [];
    const byId = new Map(users.map(u => [u.id?.toString(), u]));
    res.json({
      blocked: (r.blocked || []).map(b => {
        const u = byId.get(b.peerId?.userId?.toString());
        return {
          id:        b.peerId?.userId?.toString() || '',
          firstName: u?.firstName || '',
          lastName:  u?.lastName  || '',
          username:  u?.username  || '',
        };
      }),
    });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/api/blocked/toggle', async (req, res) => {
  const { sessionString, peerId, block } = req.body;
  try {
    const c = await getClient(sessionString);
    if (block) await c.invoke(new Api.contacts.Block({ id: peerId }));
    else       await c.invoke(new Api.contacts.Unblock({ id: peerId }));
    res.json({ success: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

/* ══════════════════════════════════════
   CHAT FOLDERS (real data, read-only)
══════════════════════════════════════ */
app.post('/api/folders', async (req, res) => {
  try {
    const c = await getClient(req.body.sessionString);
    const r = await c.invoke(new Api.messages.GetDialogFilters({}));
    const filters = (r.filters || r || []).filter(f => f.className !== 'DialogFilterDefault');
    res.json({
      folders: filters.map(f => ({
        id:          f.id,
        title:       f.title?.text || f.title || 'Folder',
        emoji:       f.emoticon || '📁',
        includedCount: (f.includePeers || []).length,
        pinnedCount:   (f.pinnedPeers  || []).length,
      })),
    });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

/* ══════════════════════════════════════
   MEDIA DOWNLOAD (for professional backup)
══════════════════════════════════════ */
app.post('/api/media/download', async (req, res) => {
  const { sessionString, chatId, msgId, maxSizeBytes } = req.body;
  try {
    const c = await getClient(sessionString);
    const msgs = await c.getMessages(chatId, { ids: [msgId] });
    const msg = msgs?.[0];
    if (!msg || !msg.media) return res.json({ skipped: true, reason: 'no-media' });

    // Estimate size first when possible, to respect the cap without downloading
    let sizeHint = 0;
    const doc = msg.media.document;
    if (doc?.size) sizeHint = Number(doc.size);
    const cap = Number(maxSizeBytes) || (15 * 1024 * 1024);
    if (sizeHint && sizeHint > cap) {
      return res.json({ skipped: true, reason: 'too-large', size: sizeHint });
    }

    const buf = await c.downloadMedia(msg, {});
    if (!buf) return res.json({ skipped: true, reason: 'download-failed' });
    if (buf.length > cap) return res.json({ skipped: true, reason: 'too-large', size: buf.length });

    const mimeType = doc?.mimeType || (msg.photo ? 'image/jpeg' : 'application/octet-stream');
    const kind = msg.photo ? 'photo' : (mimeType.startsWith('video/') ? 'video' : (mimeType.startsWith('audio/') ? 'audio' : 'file'));
    const fileName = (doc?.attributes || []).find(a => a.fileName)?.fileName || `file_${msgId}`;
    res.json({ skipped: false, kind, mimeType, fileName, size: buf.length, data: buf.toString('base64') });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

/* ══════════════════════════════════════
   TRANSLATE MESSAGE (uses Telegram's own
   built-in translation, no external API key needed)
══════════════════════════════════════ */
app.post('/api/translate', async (req, res) => {
  const { sessionString, chatId, msgId, toLang } = req.body;
  if (!toLang) return res.status(400).json({ error: 'زبان مقصد مشخص نشده' });
  try {
    const c = await getClient(sessionString);
    const inputPeer = await c.getInputEntity(chatId);
    const r = await c.invoke(new Api.messages.TranslateText({
      peer: inputPeer, id: [msgId], toLang,
    }));
    const translated = (r.result || []).map(t => t.text).join('\n');
    res.json({ text: translated });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

/* ══════════════════════════════════════
   SCHEDULE A MESSAGE (Telegram's native
   scheduled-messages queue, per chat)
══════════════════════════════════════ */
app.post('/api/schedule-message', async (req, res) => {
  const { sessionString, chatId, text, scheduleDate, replyToId } = req.body;
  if (!text?.trim()) return res.status(400).json({ error: 'متن پیام خالی است' });
  if (!scheduleDate) return res.status(400).json({ error: 'زمان ارسال مشخص نشده' });
  try {
    const c = await getClient(sessionString);
    const inputPeer = await c.getInputEntity(chatId);
    const randomId = BigInt(Math.floor(Math.random() * 1e15)) * BigInt(-1);
    const r = await c.invoke(new Api.messages.SendMessage({
      peer: inputPeer,
      message: text.trim(),
      randomId,
      scheduleDate,
      replyTo: replyToId ? new Api.InputReplyToMessage({ replyToMsgId: Number(replyToId) }) : undefined,
    }));
    res.json({ success: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/api/scheduled-messages', async (req, res) => {
  try {
    const c = await getClient(req.body.sessionString);
    const inputPeer = await c.getInputEntity(req.body.chatId);
    const r = await c.invoke(new Api.messages.GetScheduledHistory({ peer: inputPeer, hash: 0 }));
    res.json({
      messages: (r.messages || []).map(x => ({
        id: x.id, text: x.message || '', date: x.date,
      })),
    });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/api/cancel-scheduled', async (req, res) => {
  const { sessionString, chatId, msgId } = req.body;
  try {
    const c = await getClient(sessionString);
    const inputPeer = await c.getInputEntity(chatId);
    await c.invoke(new Api.messages.DeleteScheduledMessages({ peer: inputPeer, id: [msgId] }));
    res.json({ success: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/api/search-messages', async (req, res) => {
  const { sessionString, chatId, query, limit } = req.body;
  if (!query?.trim()) return res.status(400).json({ error: 'عبارت جستجو خالی است' });
  try {
    const c = await getClient(sessionString);
    const m = await c.getMessages(chatId, { search: query.trim(), limit: limit || 30 });
    res.json({
      results: m.map(x => ({
        id:         x.id,
        text:       x.message || '',
        date:       x.date,
        out:        x.out || false,
        senderName: x.sender?.firstName || x.sender?.title || x.sender?.username || '',
      })),
    });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/api/logout', async (req, res) => {
  const key = req.body.sessionString?.trim();
  try {
    if (key && clients.has(key)) { await clients.get(key).disconnect(); clients.delete(key); }
  } catch (_) {}
  res.json({ success: true });
});

app.get('/health', (_, res) => res.json({ status: 'ok' }));
app.get('*',       (_, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));

const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => console.log(`[Zgram] Running on port ${PORT}`));
