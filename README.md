# Zgram — Telegram-style Web Client

A full-featured Telegram web client with session string login.

**Channel:** t.me/zanshin_channel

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
