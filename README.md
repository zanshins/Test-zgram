# Zgram — Telegram-style Web Client

A full-featured Telegram web client with session string login.

**Channel:** t.me/zanshin_channel

## Zgram 6.1 highlights

- Telegram-style side drawer with multi-account switcher, avatars and unread badges
- **Ghost Mode** (read receipts / typing / offline, each optional) — real, enforced by the server
- Deleted-message history and edit history, custom deleted mark, numeric ID under usernames
- Regex message filters (`/pattern/flags`), streamer mode, drafts, typing indicators, in-app notifications
- 3D bubble entrance, ripple, spring and haptic feedback, new app icon

**Limitations:** deleted messages are only captured while the server is running (storage is
ephemeral on Railway unless `ZG_DATA_DIR` points to a volume); no background push (no FCM);
no voice recording or stories yet; Premium is cosmetic.

## Security model — sessions

- **No session is bundled in any app or in this source.** The Android APK and the desktop apps are thin shells around the web client; the Telegram session is entered by each user and stored only in *that user's own* device storage (`localStorage`).
- The server is stateless: every request carries the caller's own session string, and per-session data (message cache, deleted-message history) is keyed by a hash of that session, so users can never see each other's data.
- No default session, account or token exists in environment variables. `scripts/check-secrets.sh` (run in CI) fails the build if a session file or token-like string is committed.
- Treat a session string like a password. Log out (or terminate the session in Telegram → Devices) when you are done on a shared machine.

## Deploy on Railway (Free)

1. Upload all files to a new GitHub repo
2. Go to [railway.app](https://railway.app) → New Project → Deploy from GitHub
3. Select your repo → Deploy
4. Open the generated URL and login with your session string

## Build an Android APK

Want Zgram as an installable Android app instead of just a website? See
**[README-APK.md](README-APK.md)** — GitHub builds the APK for you automatically,
no computer or Android Studio required.

## Session String

Get one with Pyrogram:
```bash
pip install pyrogram tgcrypto
python3 -c "
from pyrogram import Client
app = Client('me', api_id=2040, api_hash='b18441a1ff607e10a989891a5462e627')
with app:
    print(app.export_session_string())
"
```

## UI refresh (3.1.0)
- Telegram Android-inspired four-tab navigation: Chats, Contacts, Settings, Profile
- Three-dot overflow menu replaces the hamburger entry point
- Refined mobile sizing, safe-area handling, scrolling and message layout
- Translucent bottom navigation treatment and rounded interface surfaces
- Roboto/system typography without a required Google Fonts network request
- Appearance controls for outgoing message and reply/accent colors
- Reduced-motion support

The refresh is focused on presentation. It does not add unsupported Telegram server features or change the existing session/authentication implementation.

## Features
- ✅ Real Telegram connection via GramJS
- ✅ Full chat list with filters
- ✅ Send/receive messages (real-time polling)
- ✅ Pyrogram / Telethon / GramJS session support
- ✅ SQLite .session file support
- ✅ Dark mode + theme colors
- ✅ Custom wallpapers
- ✅ HTML backup export
- ✅ Contacts list
- ✅ Active sessions viewer
- ✅ Premium features unlocked
- ✅ Emoji panel, reply, forward
- ✅ Mobile responsive

## Stack
- Backend: Node.js + Express + GramJS
- Frontend: Vanilla JS + CSS (no frameworks)
- Deploy: Railway / Vercel

## 6.5 — Bots & motion
- Bot UI: inline keyboards (callback, URL, Web App, switch-inline, copy, user, phone/location), reply keyboards (resize/once/persistent/placeholder), START button + bot description, command menu and `/` autocomplete, Mini App host (full-screen, theme bridge).
- Smoother scrolling (no slide-on-open), staggered history reveal, send "fly" animation, tick pop, skeleton shimmer.
- Not yet covered: payments, games, polls from bot buttons (shown as unsupported).
