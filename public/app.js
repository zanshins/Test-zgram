/* ══════════════════════════════════════════════════════════
   ZGRAM v3.2.1 — Full Telegram-style Client
   t.me/zanshin_channel
══════════════════════════════════════════════════════════ */
'use strict';

/* When this app runs as a normal website (including on Railway), API_BASE is
   simply "this same origin" — correct, since the Express server and the static
   files are served from the same place. When it's wrapped as a native Android
   app (via Capacitor — see README-APK.md), the page is loaded from a local
   "capacitor://" / "file://" origin that has no server behind it, so API_BASE
   must instead point at your deployed Railway URL. Fill that in once below;
   everything else about the app stays exactly the same either way. */
const ZGRAM_RAILWAY_URL = ''; // e.g. 'https://your-app-name.up.railway.app' — only needed for the native app build
const API_BASE = (() => {
  const origin = window.location.origin;
  const isNativeShell = origin.startsWith('capacitor://') || origin.startsWith('file://') || origin === 'null';
  if (isNativeShell && ZGRAM_RAILWAY_URL) return ZGRAM_RAILWAY_URL.replace(/\/$/, '');
  return origin;
})();

/* ── SVG ICON LIBRARY ──────────────────────────────────── */
const IC = {
  back:    `<svg viewBox="0 0 24 24"><path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/></svg>`,
  search:  `<svg viewBox="0 0 24 24"><path d="M15.5 14h-.79l-.28-.27A6.5 6.5 0 1 0 14 15.5l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/></svg>`,
  more:    `<svg viewBox="0 0 24 24"><path d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z"/></svg>`,
  call:    `<svg viewBox="0 0 24 24"><path d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.5 0 1 .4 1 1V20c0 .5-.4 1-1 1-9.4 0-17-7.6-17-17 0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1L6.6 10.8z"/></svg>`,
  video:   `<svg viewBox="0 0 24 24"><path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z"/></svg>`,
  info:    `<svg viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/></svg>`,
  settings:`<svg viewBox="0 0 24 24"><path d="M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58c.18-.14.23-.41.12-.61l-1.92-3.32c-.12-.22-.37-.29-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54c-.04-.24-.24-.41-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58c-.18.14-.23.41-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59.24 1.13.56 1.62.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z"/></svg>`,
  person:  `<svg viewBox="0 0 24 24"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>`,
  people:  `<svg viewBox="0 0 24 24"><path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/></svg>`,
  phone:   `<svg viewBox="0 0 24 24"><path d="M17 1.01L7 1c-1.1 0-2 .9-2 2v18c0 1.1.9 2 2 2h10c1.1 0 2-.9 2-2V3c0-1.1-.9-1.99-2-1.99zM17 19H7V5h10v14z"/></svg>`,
  star:    `<svg viewBox="0 0 24 24"><path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/></svg>`,
  download:`<svg viewBox="0 0 24 24"><path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z"/></svg>`,
  palette: `<svg viewBox="0 0 24 24"><path d="M12 3c-4.97 0-9 4.03-9 9s4.03 9 9 9c.83 0 1.5-.67 1.5-1.5 0-.39-.15-.74-.39-1.01-.23-.26-.38-.61-.38-.99 0-.83.67-1.5 1.5-1.5H16c2.76 0 5-2.24 5-5 0-4.42-4.03-8-9-8zm-5.5 9c-.83 0-1.5-.67-1.5-1.5S5.67 9 6.5 9 8 9.67 8 10.5 7.33 12 6.5 12zm3-4C8.67 8 8 7.33 8 6.5S8.67 5 9.5 5s1.5.67 1.5 1.5S10.33 8 9.5 8zm5 0c-.83 0-1.5-.67-1.5-1.5S13.67 5 14.5 5s1.5.67 1.5 1.5S15.33 8 14.5 8zm3 4c-.83 0-1.5-.67-1.5-1.5S16.67 9 17.5 9s1.5.67 1.5 1.5-.67 1.5-1.5 1.5z"/></svg>`,
  bell:    `<svg viewBox="0 0 24 24"><path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2zm6-6v-5c0-3.07-1.64-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.63 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z"/></svg>`,
  logout:  `<svg viewBox="0 0 24 24"><path d="M17 7l-1.41 1.41L18.17 11H8v2h10.17l-2.58 2.58L17 17l5-5zM4 5h8V3H4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h8v-2H4V5z"/></svg>`,
  reply:   `<svg viewBox="0 0 24 24"><path d="M10 9V5l-7 7 7 7v-4.1c5 0 8.5 1.6 11 5.1-1-5-4-10-11-11z"/></svg>`,
  copy:    `<svg viewBox="0 0 24 24"><path d="M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z"/></svg>`,
  star2:   `<svg viewBox="0 0 24 24"><path d="M22 9.24l-7.19-.62L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21 12 17.27 18.18 21l-1.63-7.03L22 9.24z"/></svg>`,
  forward: `<svg viewBox="0 0 24 24"><path d="M14 8.83L17.17 12 14 15.17V13h-4v-2h4V8.83zM4 4h16v16H4V4zm2 2v12h12V6H6z"/></svg>`,
  link:    `<svg viewBox="0 0 24 24"><path d="M3.9 12c0-1.71 1.39-3.1 3.1-3.1h4V7H7c-2.76 0-5 2.24-5 5s2.24 5 5 5h4v-1.9H7c-1.71 0-3.1-1.39-3.1-3.1zM8 13h8v-2H8v2zm9-6h-4v1.9h4c1.71 0 3.1 1.39 3.1 3.1s-1.39 3.1-3.1 3.1h-4V17h4c2.76 0 5-2.24 5-5s-2.24-5-5-5z"/></svg>`,
  edit:    `<svg viewBox="0 0 24 24"><path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/></svg>`,
  pin:     `<svg viewBox="0 0 24 24"><path d="M16 9V4h1c.55 0 1-.45 1-1s-.45-1-1-1H7c-.55 0-1 .45-1 1s.45 1 1 1h1v5c0 1.66-1.34 3-3 3v2h5.97v7l1 1 1-1v-7H19v-2c-1.66 0-3-1.34-3-3z"/></svg>`,
  trash:   `<svg viewBox="0 0 24 24"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg>`,
  chat:    `<svg viewBox="0 0 24 24"><path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"/></svg>`,
  mic:     `<svg viewBox="0 0 24 24"><path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm-1-9c0-.55.45-1 1-1s1 .45 1 1v6c0 .55-.45 1-1 1s-1-.45-1-1V5zm6 6c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z"/></svg>`,
  attach:  `<svg viewBox="0 0 24 24"><path d="M16.5 6v11.5c0 2.21-1.79 4-4 4s-4-1.79-4-4V5c0-1.38 1.12-2.5 2.5-2.5s2.5 1.12 2.5 2.5v10.5c0 .55-.45 1-1 1s-1-.45-1-1V6H10v9.5c0 1.38 1.12 2.5 2.5 2.5s2.5-1.12 2.5-2.5V5c0-2.21-1.79-4-4-4S7 2.79 7 5v12.5c0 3.04 2.46 5.5 5.5 5.5s5.5-2.46 5.5-5.5V6h-1.5z"/></svg>`,
  emoji:   `<svg viewBox="0 0 24 24"><path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm3.5-9c.83 0 1.5-.67 1.5-1.5S16.33 8 15.5 8 14 8.67 14 9.5s.67 1.5 1.5 1.5zm-7 0c.83 0 1.5-.67 1.5-1.5S9.33 8 8.5 8 7 8.67 7 9.5 7.67 11 8.5 11zm3.5 6.5c2.33 0 4.31-1.46 5.11-3.5H6.89c.8 2.04 2.78 3.5 5.11 3.5z"/></svg>`,
  send:    `<svg viewBox="0 0 24 24"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>`,
  close:   `<svg viewBox="0 0 24 24"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>`,
  menu:    `<svg viewBox="0 0 24 24"><path d="M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z"/></svg>`,
  id:      `<svg viewBox="0 0 24 24"><path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm-8 2.75c1.24 0 2.25 1.01 2.25 2.25s-1.01 2.25-2.25 2.25S9.75 10.24 9.75 9 10.76 6.75 12 6.75zM17 17H7v-.75c0-2.66 4-3.25 5-3.25s5 .59 5 3.25V17z"/></svg>`,
  key:     `<svg viewBox="0 0 24 24"><path d="M12.65 10C11.83 7.67 9.61 6 7 6c-3.31 0-6 2.69-6 6s2.69 6 6 6c2.61 0 4.83-1.67 5.65-4H17v4h4v-4h2v-4H12.65zM7 14c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2z"/></svg>`,
  archive: `<svg viewBox="0 0 24 24"><path d="M20.54 5.23l-1.39-1.68C18.88 3.21 18.47 3 18 3H6c-.47 0-.88.21-1.16.55L3.46 5.23C3.17 5.57 3 6.02 3 6.5V19c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V6.5c0-.48-.17-.93-.46-1.27zM12 17.5L6.5 12H10v-2h4v2h3.5L12 17.5zM5.12 5l.81-1h12l.94 1H5.12z"/></svg>`,
  mute:    `<svg viewBox="0 0 24 24"><path d="M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92 1.61 0 2.92-1.31 2.92-2.92s-1.31-2.92-2.92-2.92z"/></svg>`,
  globe:   `<svg viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm6.93 6h-2.95c-.32-1.25-.78-2.45-1.38-3.56 1.84.63 3.37 1.9 4.33 3.56zM12 4.04c.83 1.2 1.48 2.53 1.91 3.96h-3.82c.43-1.43 1.08-2.76 1.91-3.96zM4.26 14C4.1 13.36 4 12.69 4 12s.1-1.36.26-2h3.38c-.08.66-.14 1.32-.14 2s.06 1.34.14 2H4.26zm.82 2h2.95c.32 1.25.78 2.45 1.38 3.56-1.84-.63-3.37-1.9-4.33-3.56zm2.95-8H5.08c.96-1.66 2.49-2.93 4.33-3.56C8.81 5.55 8.35 6.75 8.03 8zM12 19.96c-.83-1.2-1.48-2.53-1.91-3.96h3.82c-.43 1.43-1.08 2.76-1.91 3.96zM14.34 14H9.66c-.09-.66-.16-1.32-.16-2s.07-1.35.16-2h4.68c.09.65.16 1.32.16 2s-.07 1.34-.16 2zm.25 5.56c.6-1.11 1.06-2.31 1.38-3.56h2.95c-.96 1.65-2.49 2.93-4.33 3.56zM16.36 14c.08-.66.14-1.32.14-2s-.06-1.34-.14-2h3.38c.16.64.26 1.31.26 2s-.1 1.36-.26 2h-3.38z"/></svg>`,
  file2:   `<svg viewBox="0 0 24 24"><path d="M6 2c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6H6zm7 7V3.5L18.5 9H13z"/></svg>`,
  sparkle: `<svg viewBox="0 0 24 24"><path d="M12 2l1.8 5.4L19 9l-5.2 1.6L12 16l-1.8-5.4L5 9l5.2-1.6L12 2zm7 11l.9 2.7L22.5 17l-2.6.8L19 20.5l-.9-2.7L15.5 17l2.6-.8L19 13zM5 13l.7 2.1L8 16l-2.3.9L5 19l-.7-2.1L2 16l2.3-.9L5 13z"/></svg>`,
  noads:   `<svg viewBox="0 0 24 24"><path d="M20.5 3.5L17 7H4c-1.1 0-2 .9-2 2v6c0 1.1.9 2 2 2h1l-2 2 1.4 1.4L21.9 4.9 20.5 3.5zM8 15H6v-4h2v4zm4.17 0H10l3-4h1.17l-3 4zM20 9v6c0 1.1-.9 2-2 2h-6l8-8z"/></svg>`,
  bookmark:`<svg viewBox="0 0 24 24"><path d="M17 3H7c-1.1 0-2 .9-2 2v16l7-3 7 3V5c0-1.1-.9-2-2-2z"/></svg>`,
  mic2:    `<svg viewBox="0 0 24 24"><path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm5-3c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z"/></svg>`,
  pin2:    `<svg viewBox="0 0 24 24"><path d="M16 9V4h1c.55 0 1-.45 1-1s-.45-1-1-1H7c-.55 0-1 .45-1 1s.45 1 1 1h1v5c0 1.66-1.34 3-3 3v2h5.97v7l1 1 1-1v-7H19v-2c-1.66 0-3-1.34-3-3z"/></svg>`,
  themes:  `<svg viewBox="0 0 24 24"><path d="M12 3c-4.97 0-9 4.03-9 9s4.03 9 9 9c.83 0 1.5-.67 1.5-1.5 0-.39-.15-.74-.39-1.01-.23-.26-.38-.61-.38-.99 0-.83.67-1.5 1.5-1.5H16c2.76 0 5-2.24 5-5 0-4.42-4.03-8-9-8zm-5.5 9c-.83 0-1.5-.67-1.5-1.5S5.67 9 6.5 9 8 9.67 8 10.5 7.33 12 6.5 12zm3-4C8.67 8 8 7.33 8 6.5S8.67 5 9.5 5s1.5.67 1.5 1.5S10.33 8 9.5 8zm5 0c-.83 0-1.5-.67-1.5-1.5S13.67 5 14.5 5s1.5.67 1.5 1.5S15.33 8 14.5 8zm3 4c-.83 0-1.5-.67-1.5-1.5S16.67 9 17.5 9s1.5.67 1.5 1.5-.67 1.5-1.5 1.5z"/></svg>`,
  speed:   `<svg viewBox="0 0 24 24"><path d="M11 21h-1l1-7H7.5c-.58 0-.57-.32-.38-.66.19-.34.05-.08.07-.12C8.48 10.94 10.42 7.54 13 3h1l-1 7h3.5c.49 0 .56.33.47.51l-.07.15C12.96 17.55 11 21 11 21z"/></svg>`,
  unlock:  `<svg viewBox="0 0 24 24"><path d="M12 17c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm6-9h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6h1.9c0-1.71 1.39-3.1 3.1-3.1s3.1 1.39 3.1 3.1v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2z"/></svg>`,
  textlen: `<svg viewBox="0 0 24 24"><path d="M2.5 4v3h5v12h3V7h5V4h-13zm19 5h-9v3h3v7h3v-7h3V9z"/></svg>`,
  clock:   `<svg viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm.5 5H11v6l5.25 3.15.75-1.23-4.5-2.67z"/></svg>`,
  swap:    `<svg viewBox="0 0 24 24"><path d="M7.41 2.59L6 4l5 5 5-5-1.41-1.41L11 6.17zM7.41 21.41L6 20l5-5 5 5-1.41 1.41L11 17.83z"/></svg>`,
  filter:  `<svg viewBox="0 0 24 24"><path d="M10 18h4v-2h-4v2zM3 6v2h18V6H3zm3 7h12v-2H6v2z"/></svg>`,
  ghost:   `<svg viewBox="0 0 24 24"><path d="M12 2C8.14 2 5 5.14 5 9v11l2.5-2 2 2 2.5-2 2.5 2 2-2 2.5 2V9c0-3.86-3.14-7-7-7zm-3 8c-.83 0-1.5-.67-1.5-1.5S8.17 7 9 7s1.5.67 1.5 1.5S9.83 10 9 10zm6 0c-.83 0-1.5-.67-1.5-1.5S14.17 7 15 7s1.5.67 1.5 1.5S15.83 10 15 10z"/></svg>`,
  unmute:  `<svg viewBox="0 0 24 24"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/></svg>`,
  camera:  `<svg viewBox="0 0 24 24"><path d="M12 15.2c-1.77 0-3.2-1.43-3.2-3.2 0-1.77 1.43-3.2 3.2-3.2 1.77 0 3.2 1.43 3.2 3.2 0 1.77-1.43 3.2-3.2 3.2zM9 2L7.17 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2h-3.17L15 2H9z"/></svg>`,
  photo:   `<svg viewBox="0 0 24 24"><path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"/></svg>`,
  file:    `<svg viewBox="0 0 24 24"><path d="M14 2H6c-1.1 0-2 .9-2 2v16c0 1.1.89 2 2 2h12c1.1 0 2-.9 2-2V8l-6-6zM16 18H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z"/></svg>`,
  location:`<svg viewBox="0 0 24 24"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/></svg>`,
  contact2:`<svg viewBox="0 0 24 24"><path d="M20 0H4v2h16V0zM4 24h16v-2H4v2zM20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm-8 2.75c1.24 0 2.25 1.01 2.25 2.25s-1.01 2.25-2.25 2.25S9.75 10.24 9.75 9 10.76 6.75 12 6.75zM17 17H7v-.75c0-2.66 4-3.25 5-3.25s5 .59 5 3.25V17z"/></svg>`,
  poll:    `<svg viewBox="0 0 24 24"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zM9 17H7v-7h2v7zm4 0h-2V7h2v10zm4 0h-2v-4h2v4z"/></svg>`,
  mark:    `<svg viewBox="0 0 24 24"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>`,
};

/* Small inline type badges (replace emoji markers in chat list / backup) */
const IC_INLINE = {
  channel: `<svg viewBox="0 0 24 24" style="display:inline-block;width:13px;height:13px;vertical-align:-2px;margin-right:3px;fill:var(--text3)"><path d="M12 11c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm6 1c-1.1 0-2 .9-2 2v4h-2v-3c0-1.1-.9-2-2-2s-2 .9-2 2v3H8v-4c0-1.1-.9-2-2-2s-2 .9-2 2v6h16v-6c0-1.1-.9-2-2-2z"/></svg>`,
  group:   `<svg viewBox="0 0 24 24" style="display:inline-block;width:13px;height:13px;vertical-align:-2px;margin-right:3px;fill:var(--text3)"><path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/></svg>`,
  bot:     `<svg viewBox="0 0 24 24" style="display:inline-block;width:13px;height:13px;vertical-align:-2px;margin-right:3px;fill:var(--text3)"><path d="M20 9V7c0-1.1-.9-2-2-2h-3c0-1.66-1.34-3-3-3S9 3.34 9 5H6c-1.1 0-2 .9-2 2v2c-1.66 0-3 1.34-3 3s1.34 3 3 3v4c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2v-4c1.66 0 3-1.34 3-3s-1.34-3-3-3zM7.5 11.5c0-.83.67-1.5 1.5-1.5s1.5.67 1.5 1.5S9.83 13 9 13s-1.5-.67-1.5-1.5zm9 5h-9V15h9v1.5zm-1-3.5c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5z"/></svg>`,
};

/* ════════════════════════════════════════════════════════
   LANGUAGE (EN / FA) — chrome translations + RTL
════════════════════════════════════════════════════════ */
const I18N = {
  en: {
    nav_chats:'Chats', nav_contacts:'Contacts', nav_settings:'Settings', nav_profile:'Profile',
    drawer_settings:'Settings', drawer_sessions:'Active Sessions', drawer_contacts:'Contacts',
    drawer_premium:'Zgram Premium', drawer_premium_sub:'Exclusive features', drawer_backup:'Backup & Export',
    drawer_appearance:'Appearance', drawer_notifications:'Notifications', drawer_logout:'Log Out',
    settings_title:'Settings', settings_edit_profile:'Edit Profile', settings_edit_profile_sub:'Name, bio, photo',
    settings_notifications:'Notifications and Sounds', settings_privacy:'Privacy and Security',
    settings_privacy_sub:'Last seen, blocked users', settings_data:'Data and Storage', settings_data_sub:'Auto-download, usage',
    settings_appearance:'Appearance', settings_appearance_sub:'Themes, wallpaper, font size',
    settings_folders:'Chat Folders', settings_power:'Power Saving', settings_language:'Language',
    settings_devices:'Devices', settings_devices_sub:'Active sessions', settings_contacts:'Contacts',
    settings_premium:'Zgram Premium', settings_backup:'Backup & Export', settings_backup_sub:'Chats, contacts, media, devices',
    settings_copy_session:'Copy Session String', settings_logout:'Log Out',
    btn_save:'Save', btn_cancel:'Cancel', btn_close:'Close',
    profile_title:'Profile', profile_account:'Account', profile_connected:'Connected',
    profile_zgram_account:'Zgram account', profile_premium_badge:'ZGRAM PREMIUM',
    tile_premium:'Premium', tile_export:'Export', tile_appearance:'Appearance', tile_settings:'Settings',
    profile_zgram_section:'Zgram', profile_contacts_sub:'People in your address book',
    profile_devices:'Devices', profile_notif:'Notifications and sounds', profile_notif_sub:'Message alerts',
    profile_data:'Data and storage', profile_data_sub:'Export chats and account data',
    title_notifications:'Notifications & Sounds', title_sessions:'Active Sessions', title_contacts:'Contacts',
    title_backup:'Backup & Export', title_premium:'Zgram Premium', title_info:'Info', title_blocked:'Blocked Users',
  },
  fa: {
    nav_chats:'چت‌ها', nav_contacts:'مخاطبین', nav_settings:'تنظیمات', nav_profile:'پروفایل',
    drawer_settings:'تنظیمات', drawer_sessions:'نشست‌های فعال', drawer_contacts:'مخاطبین',
    drawer_premium:'پرمیوم زی‌گرام', drawer_premium_sub:'قابلیت‌های ویژه', drawer_backup:'بکاپ و خروجی',
    drawer_appearance:'ظاهر برنامه', drawer_notifications:'اعلان‌ها', drawer_logout:'خروج از حساب',
    settings_title:'تنظیمات', settings_edit_profile:'ویرایش پروفایل', settings_edit_profile_sub:'نام، بیوگرافی، عکس',
    settings_notifications:'اعلان‌ها و صداها', settings_privacy:'حریم خصوصی و امنیت',
    settings_privacy_sub:'آخرین بازدید، کاربران مسدود', settings_data:'داده و حافظه', settings_data_sub:'دانلود خودکار، مصرف',
    settings_appearance:'ظاهر برنامه', settings_appearance_sub:'تم، پس‌زمینه، اندازه فونت',
    settings_folders:'پوشه‌های چت', settings_power:'مدیریت مصرف باتری', settings_language:'زبان',
    settings_devices:'دستگاه‌ها', settings_devices_sub:'نشست‌های فعال', settings_contacts:'مخاطبین',
    settings_premium:'پرمیوم زی‌گرام', settings_backup:'بکاپ و خروجی', settings_backup_sub:'چت‌ها، مخاطبین، مدیا، دستگاه‌ها',
    settings_copy_session:'کپی Session String', settings_logout:'خروج از حساب',
    btn_save:'ذخیره', btn_cancel:'انصراف', btn_close:'بستن',
    profile_title:'پروفایل', profile_account:'حساب کاربری', profile_connected:'متصل',
    profile_zgram_account:'حساب زی‌گرام', profile_premium_badge:'پرمیوم زی‌گرام',
    tile_premium:'پرمیوم', tile_export:'خروجی', tile_appearance:'ظاهر', tile_settings:'تنظیمات',
    profile_zgram_section:'زی‌گرام', profile_contacts_sub:'افراد دفترچه تلفن شما',
    profile_devices:'دستگاه‌ها', profile_notif:'اعلان‌ها و صداها', profile_notif_sub:'هشدار پیام‌ها',
    profile_data:'داده و حافظه', profile_data_sub:'خروجی چت‌ها و اطلاعات حساب',
    title_notifications:'اعلان‌ها و صداها', title_sessions:'نشست‌های فعال', title_contacts:'مخاطبین',
    title_backup:'بکاپ و خروجی', title_premium:'پرمیوم زی‌گرام', title_info:'اطلاعات', title_blocked:'کاربران مسدود',
  },
};
function t(key){ return (I18N[S.lang] && I18N[S.lang][key]) || I18N.en[key] || key; }
function applyI18n(root=document){ root.querySelectorAll('[data-i18n]').forEach(el=>{ el.textContent = t(el.dataset.i18n); }); }
function setLanguage(lang){
  S.lang = lang; savePrefs();
  document.documentElement.setAttribute('dir', lang==='fa' ? 'rtl' : 'ltr');
  document.documentElement.setAttribute('lang', lang);
  applyI18n();
  toast(lang==='fa' ? 'زبان به فارسی تغییر کرد' : 'Language set to English');
}

/* Zgram brand mark — a bold, rounded "Z" in a glass circle, used wherever
   a placeholder app icon is needed (loading screen, empty state, login). */
const ZGRAM_LOGO = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 108 108" width="100%" height="100%"><defs><clipPath id="zglclip"><circle cx="54" cy="54" r="54"/></clipPath><linearGradient id="zglbg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#070C2B"/><stop offset=".5" stop-color="#2A2BA6"/><stop offset="1" stop-color="#17C8F0"/></linearGradient><radialGradient id="zglg1" cx=".22" cy=".12" r=".7"><stop offset="0" stop-color="#ffffff" stop-opacity=".28"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></radialGradient><radialGradient id="zglg2" cx=".9" cy=".95" r=".6"><stop offset="0" stop-color="#3EF2D0" stop-opacity=".5"/><stop offset="1" stop-color="#3EF2D0" stop-opacity="0"/></radialGradient><linearGradient id="zglface" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#CFE4FF"/></linearGradient><linearGradient id="zglfacet" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8FD8FF"/><stop offset="1" stop-color="#4FA3FF"/></linearGradient><filter id="zglsh" x="-20%" y="-20%" width="140%" height="150%"><feGaussianBlur stdDeviation="2.2"/></filter></defs><g clip-path="url(#zglclip)"><rect width="108" height="108" fill="url(#zglbg)"/><rect width="108" height="108" fill="url(#zglg1)"/><rect width="108" height="108" fill="url(#zglg2)"/><path d="M-5,86 C30,60 70,64 115,30" stroke="#fff" stroke-opacity=".07" stroke-width="14" fill="none"/><path d="M-5,104 C34,78 74,84 115,50" stroke="#fff" stroke-opacity=".05" stroke-width="9" fill="none"/><path d="M85,17 L86.8,22.2 L92,24 L86.8,25.8 L85,31 L83.2,25.8 L78,24 L83.2,22.2 Z" fill="#fff"/><circle cx="25" cy="22" r="1.6" fill="#fff" opacity=".7"/><circle cx="96" cy="84" r="1.2" fill="#fff" opacity=".6"/><g transform="translate(0.0,1.0) scale(1.0)"><ellipse cx="54" cy="55" rx="40" ry="14" transform="rotate(-24 54 55)" fill="none" stroke="#7FE9FF" stroke-opacity=".55" stroke-width="1.6" stroke-dasharray="120 300" stroke-dashoffset="-150"/><path d="M27,33 H81 L88,39 L81,45 L50,66 H81 V78 H27 L33,72 L27,66 L58,45 H27 Z" fill="#02061F" opacity=".45" filter="url(#zglsh)" transform="translate(2,4)"/><path d="M27,33 H81 L88,39 L81,45 L50,66 H81 V78 H27 L33,72 L27,66 L58,45 H27 Z" fill="#B9CCFF" transform="translate(.8,1.6)"/><path d="M27,33 H81 L88,39 L81,45 L50,66 H81 V78 H27 L33,72 L27,66 L58,45 H27 Z" fill="url(#zglface)"/><path d="M81,45 L50,66 L27,66 L58,45 Z" fill="url(#zglfacet)" opacity=".9"/><path d="M58,45 L81,45 L88,39" stroke="#fff" stroke-width=".8" fill="none" opacity=".9"/><ellipse cx="54" cy="55" rx="40" ry="14" transform="rotate(-24 54 55)" fill="none" stroke="#7FE9FF" stroke-width="1.8" stroke-dasharray="105 300" stroke-dashoffset="-20" stroke-linecap="round"/><circle cx="27.5" cy="70" r="3.2" fill="#fff"/><circle cx="27.5" cy="70" r="6" fill="#7FE9FF" opacity=".35"/></g></g></svg>`;

/* ── STATE ─────────────────────────────────────────────── */
const S = {
  session:null, user:null, dialogs:[], messages:{},
  activeChat:null, activeChatObj:null,
  replyTo:null, filter:'all', search:'',
  dark:false, premium:true,
  themeColor:'#2AABEE', bubbleColor:'#EEFFDE',
  wallpaper:'default', fontSize:'medium',
  pollTimer:null, lastMsgIds:{},
  sessions:[], contacts:[],
  notifications:true, soundEnabled:true, sessionLabel:'',
  lang:'en', powerSaving:false, autoDownloadMaxMB:10,
  privacy:null, blocked:[], messageFilters:[], ghostMode:false, ghostPrevLastSeen:null,
};

/* ── PREFS ─────────────────────────────────────────────── */
function loadPrefs() {
  S.dark        = localStorage.getItem('zg_dark')       === '1';
  S.premium     = localStorage.getItem('zg_premium')    !== '0';
  S.themeColor  = localStorage.getItem('zg_color')      || '#2AABEE';
  S.bubbleColor = localStorage.getItem('zg_bubble_color') || '#EEFFDE';
  S.wallpaper   = localStorage.getItem('zg_wallpaper')  || 'default';
  S.fontSize    = localStorage.getItem('zg_fontsize')   || 'medium';
  S.notifications = localStorage.getItem('zg_notif')   !== '0';
  S.soundEnabled  = localStorage.getItem('zg_sound')   !== '0';
  S.sessionLabel  = localStorage.getItem('zg_session_label') || '';
  S.lang          = localStorage.getItem('zg_lang') || 'en';
  S.powerSaving   = localStorage.getItem('zg_power_saving') === '1';
  S.autoDownloadMaxMB = parseFloat(localStorage.getItem('zg_autodl_mb')) || 10;
  try{ S.messageFilters = JSON.parse(localStorage.getItem('zg_msg_filters')||'[]'); }catch(_){ S.messageFilters=[]; }
  S.ghostMode = localStorage.getItem('zg_ghost_mode') === '1';
  if (S.dark)    document.documentElement.setAttribute('data-dark','');
  if (S.premium) document.documentElement.setAttribute('data-premium','');
  if (S.powerSaving) document.documentElement.setAttribute('data-power-saving','');
  document.documentElement.setAttribute('dir', S.lang==='fa'?'rtl':'ltr');
  document.documentElement.setAttribute('lang', S.lang);
  applyThemeColor(S.themeColor);
  document.documentElement.style.setProperty('--bg-bubble-out', S.bubbleColor);
  applyBubbleContrast(S.bubbleColor);
  applyFontSize(S.fontSize);
  applyWallpaper(S.wallpaper);
}
function savePrefs() {
  localStorage.setItem('zg_dark',    S.dark    ? '1' : '0');
  localStorage.setItem('zg_premium', S.premium ? '1' : '0');
  localStorage.setItem('zg_color',      S.themeColor);
  localStorage.setItem('zg_bubble_color', S.bubbleColor);
  localStorage.setItem('zg_wallpaper',  S.wallpaper);
  localStorage.setItem('zg_fontsize',   S.fontSize);
  localStorage.setItem('zg_notif',  S.notifications ? '1' : '0');
  localStorage.setItem('zg_sound',  S.soundEnabled  ? '1' : '0');
  localStorage.setItem('zg_lang', S.lang);
  localStorage.setItem('zg_power_saving', S.powerSaving ? '1' : '0');
  localStorage.setItem('zg_autodl_mb', String(S.autoDownloadMaxMB));
  localStorage.setItem('zg_msg_filters', JSON.stringify(S.messageFilters));
  localStorage.setItem('zg_ghost_mode', S.ghostMode ? '1' : '0');
}
// Relative luminance (WCAG-style) — tells us whether a color reads as "light" or "dark"
// so we can always pick readable text/time/tick colors for it, regardless of what the
// person chooses in the color picker.
function relativeLuminance(hex){
  if(!/^#[0-9a-f]{6}$/i.test(hex||'')) return 1; // assume light on bad input, safest default
  const r=parseInt(hex.slice(1,3),16)/255, g=parseInt(hex.slice(3,5),16)/255, b=parseInt(hex.slice(5,7),16)/255;
  const lin=c=>c<=0.03928?c/12.92:Math.pow((c+0.055)/1.055,2.4);
  return 0.2126*lin(r)+0.7152*lin(g)+0.0722*lin(b);
}
function applyBubbleContrast(hex){
  const isDarkBubble = relativeLuminance(hex) < 0.5;
  const root=document.documentElement.style;
  root.setProperty('--bubble-out-text',     isDarkBubble ? '#ffffff' : '#000000');
  root.setProperty('--bubble-out-text-dim', isDarkBubble ? 'rgba(255,255,255,.55)' : 'rgba(0,0,0,.4)');
  root.setProperty('--bubble-out-tick',     isDarkBubble ? 'rgba(255,255,255,.55)' : 'rgba(0,0,0,.4)');
}
function applyThemeColor(hex) {
  if(!/^#[0-9a-f]{6}$/i.test(hex)) return;
  const r=parseInt(hex.slice(1,3),16),g=parseInt(hex.slice(3,5),16),b=parseInt(hex.slice(5,7),16);
  document.documentElement.style.setProperty('--blue', hex);
  document.documentElement.style.setProperty('--blue-dark', `rgb(${Math.max(0,r-30)},${Math.max(0,g-30)},${Math.max(0,b-30)})`);
  document.documentElement.style.setProperty('--blue-light', `rgba(${r},${g},${b},.12)`);
  document.documentElement.style.setProperty('--reply-accent', hex);
}
function applyFontSize(size) {
  const sizes = { small:'13px', medium:'14px', large:'16px', xlarge:'18px' };
  document.body.style.fontSize = sizes[size] || '14px';
}
/* Telegram-style tileable "doodle" pattern: small outlined chat/emoji icons
   scattered over the background, like the official default wallpaper. */
function doodlePatternURI(color='#ffffff', opacity=0.14){
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'>
    <g fill='none' stroke='${color}' stroke-width='1.6' opacity='${opacity}'>
      <path d='M20 20 L34 20 L34 30 L26 30 L22 36 L22 30 L20 30 Z'/>
      <circle cx='70' cy='26' r='9'/>
      <path d='M62 26 l6 6 l10 -14' stroke-width='2'/>
      <path d='M120 14 l5 11 l12 2 l-9 8 l2 12 l-10 -6 l-10 6 l2 -12 l-9 -8 l12 -2 z'/>
      <path d='M170 18 c6 0 10 4 10 9 c0 7 -10 13 -10 13 c0 0 -10 -6 -10 -13 c0 -5 4 -9 10 -9 z'/>
      <path d='M20 80 L36 80 L36 92 L28 92 L24 98 L24 92 L20 92 Z'/>
      <path d='M70 85 l14 -14 l6 6 l-14 14 l-8 2 z'/>
      <circle cx='130' cy='88' r='7'/><circle cx='142' cy='84' r='4'/>
      <path d='M190 76 c6 0 10 4 10 9 c0 7 -10 13 -10 13 c0 0 -10 -6 -10 -13 c0 -5 4 -9 10 -9 z'/>
      <path d='M30 140 l5 11 l12 2 l-9 8 l2 12 l-10 -6 l-10 6 l2 -12 l-9 -8 l12 -2 z'/>
      <path d='M90 145 L106 145 L106 157 L98 157 L94 163 L94 157 L90 157 Z'/>
      <circle cx='150' cy='150' r='9'/><path d='M142 150 l6 6 l10 -14' stroke-width='2'/>
      <path d='M205 138 l14 -14 l6 6 l-14 14 l-8 2 z'/>
      <path d='M15 200 c6 0 10 4 10 9 c0 7 -10 13 -10 13 c0 0 -10 -6 -10 -13 c0 -5 4 -9 10 -9 z'/>
      <circle cx='75' cy='205' r='7'/><circle cx='87' cy='201' r='4'/>
      <path d='M130 195 l5 11 l12 2 l-9 8 l2 12 l-10 -6 l-10 6 l2 -12 l-9 -8 l12 -2 z'/>
      <path d='M195 198 L211 198 L211 210 L203 210 L199 216 L199 210 L195 210 Z'/>
    </g>
  </svg>`;
  return `data:image/svg+xml;base64,${btoa(svg)}`;
}
function applyWallpaper(wp) {
  const bg = document.getElementById('caBg'); if(!bg) return;
  bg.style.backgroundImage=''; bg.style.backgroundColor=''; bg.style.backgroundSize=''; bg.style.backgroundPosition='';
  if(wp==='default'||!wp){ return; }
  if(wp.startsWith('doodle:')){
    const color=wp.slice(7)||'#1a3a5c';
    bg.style.backgroundColor=color;
    bg.style.backgroundImage=`url("${doodlePatternURI()}")`;
    bg.style.backgroundSize='240px 240px'; bg.style.backgroundPosition='center';
    return;
  }
  if(wp.startsWith('#')){ bg.style.backgroundColor=wp; return; }
  if(wp.startsWith('data:')||wp.startsWith('http')){
    bg.style.backgroundImage=`url("${wp}")`; bg.style.backgroundSize='cover'; bg.style.backgroundPosition='center';
  }
}
loadPrefs();

/* ── APP HEIGHT ─────────────────────────────────────────── */
function setAppHeight(){
  const h=(window.visualViewport?window.visualViewport.height:window.innerHeight);
  document.documentElement.style.setProperty('--app-height', h+'px');
}
setAppHeight();
window.addEventListener('resize', setAppHeight);
window.addEventListener('orientationchange', ()=>setTimeout(setAppHeight,150));
if(window.visualViewport){ window.visualViewport.addEventListener('resize', setAppHeight); window.visualViewport.addEventListener('scroll', setAppHeight); }

/* ── HELPERS ───────────────────────────────────────────── */
const $ = id => document.getElementById(id);
const q = s => document.querySelector(s);
const qA = s => document.querySelectorAll(s);
const COLORS=['#E53935','#D81B60','#8E24AA','#5E35B1','#3949AB','#1E88E5','#039BE5','#00ACC1','#00897B','#43A047','#7CB342','#C0CA33','#FB8C00','#F4511E','#6D4C41','#546E7A'];
function aColor(n=''){let h=0;for(const c of String(n)) h=(h*31+c.charCodeAt(0))&0xffff;return COLORS[h%COLORS.length]}
function initials(n=''){return String(n).trim().split(/\s+/).map(w=>w[0]).join('').toUpperCase().slice(0,2)||'?'}
function fmtTime(ts){return new Date(ts*1000).toLocaleTimeString('en',{hour:'2-digit',minute:'2-digit',hour12:false})}
function fmtDate(ts){
  if(!ts) return '';
  const now=new Date(),d=new Date(ts*1000),diff=now-d;
  if(diff<60000) return 'just now';
  if(diff<3600000) return Math.floor(diff/60000)+'m';
  if(diff<86400000) return fmtTime(ts);
  if(diff<604800000) return ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][d.getDay()];
  return d.toLocaleDateString('en',{day:'numeric',month:'short'});
}
function fmtFullDate(ts){return new Date(ts*1000).toLocaleDateString('en',{weekday:'long',year:'numeric',month:'long',day:'numeric'})}
function esc(s){return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/\n/g,'<br>')}
// Keeps inherently-LTR content (phone numbers, @usernames, numeric IDs, URLs) reading
// left-to-right even when the surrounding document is dir="rtl" (Unicode bidi isolation).
function ltr(s){ return s==null||s==='' ? '' : `<bdi dir="ltr">${esc(s)}</bdi>`; }
function linkify(text){return esc(text).replace(/(https?:\/\/[^\s<>"]+)/g,'<a href="$1" target="_blank" rel="noopener" style="color:var(--text-link);text-decoration:none">$1</a>')}

/* ════════════════════════════════════════════════════════
   REAL AVATAR PHOTOS (not just initials)
════════════════════════════════════════════════════════ */
S.avatarCache = new Map(); // peerId -> dataURL | null (null = confirmed no photo)
S.avatarInFlight = new Set();
let _avatarBatchPending = new Map(); // peerId -> [onLoaded, ...]
let _avatarBatchTimer = null;
const AVATAR_BATCH_DEBOUNCE_MS = 25; // collects everything queued in the same render pass into one request

function avatarBlock(peerId, name, extraAttrs=''){
  // Returns the inner HTML for an avatar circle: initials shown immediately,
  // real photo swapped in asynchronously once loaded (hydrateAvatars()).
  const col = aColor(name), txt = initials(name);
  const cached = S.avatarCache.get(peerId);
  if (cached) return `<img src="${cached}" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:50%"/>`;
  return `<span class="av-fallback" data-avatar-peer="${peerId}" data-avatar-name="${esc(name)}" ${extraAttrs} style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;background:${col}">${txt}</span>`;
}
function queueAvatarLoad(peerId, onLoaded){
  if (!peerId) return;
  if (S.avatarCache.has(peerId)) {
    const cached = S.avatarCache.get(peerId);
    if (cached) onLoaded?.(cached);
    return;
  }
  if (!_avatarBatchPending.has(peerId)) _avatarBatchPending.set(peerId, []);
  if (onLoaded) _avatarBatchPending.get(peerId).push(onLoaded);
  S.avatarInFlight.add(peerId);
  if (!_avatarBatchTimer) _avatarBatchTimer = setTimeout(flushAvatarBatch, AVATAR_BATCH_DEBOUNCE_MS);
}
async function flushAvatarBatch(){
  _avatarBatchTimer = null;
  const pending = _avatarBatchPending;
  _avatarBatchPending = new Map();
  const peerIds = [...pending.keys()];
  if (!peerIds.length) return;
  try{
    const res = await api('avatars-batch', { peerIds });
    const avatars = res?.avatars || {};
    for (const id of peerIds){
      const photo = avatars[id] ?? null;
      S.avatarCache.set(id, photo);
      S.avatarInFlight.delete(id);
      if (photo) (pending.get(id)||[]).forEach(cb=>cb(photo));
    }
  }catch(_){
    for (const id of peerIds){ S.avatarCache.set(id, null); S.avatarInFlight.delete(id); }
  }
}
function hydrateAvatars(root=document){
  if(!root) return;
  root.querySelectorAll('[data-avatar-peer]').forEach(el=>{
    const peerId = el.dataset.avatarPeer;
    if (!peerId) return;
    queueAvatarLoad(peerId, photo=>{
      // Swap the fallback initials span for a real <img>, in place.
      if (!document.body.contains(el)) return;
      const img = document.createElement('img');
      img.src = photo; img.alt = '';
      img.style.cssText = 'width:100%;height:100%;object-fit:cover;border-radius:50%';
      el.replaceWith(img);
    });
  });
}

/* ── TOAST ─────────────────────────────────────────────── */
function toast(msg, dur=2800){
  let t=q('.toast'); if(!t){t=document.createElement('div');t.className='toast';document.body.appendChild(t);}
  t.textContent=msg; t.classList.add('show'); clearTimeout(t._timer);
  t._timer=setTimeout(()=>t.classList.remove('show'), dur);
}

/* ── API ───────────────────────────────────────────────── */
async function api(endpoint, body={}){
  try{
    const r=await fetch(API_BASE+'/api/'+endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({sessionString:S.session,...body})});
    return await r.json();
  }catch(e){return{error:'Network error: '+e.message};}
}

/* ── SESSION DETECT ─────────────────────────────────────── */
function detectLocal(s){
  s=(s||'').trim(); if(!s) return null;
  if(s.startsWith('1BvE')) return 'MTCute';
  if(s.startsWith('1')){const p=s.slice(1);return(p.includes('+')||p.includes('/'))? 'GramJS':'Telethon';}
  try{const bytes=atob(s.replace(/-/g,'+').replace(/_/g,'/')).length;if(bytes===271) return 'Pyrogram';}catch(_){}
  return 'Unknown';
}

/* ════════════════════════════════════════════════════════
   BUILD APP SHELL
════════════════════════════════════════════════════════ */
function buildApp(){
  document.body.innerHTML=`
<div class="loading-screen" id="loadingScreen">
  <div class="ls-logo">${ZGRAM_LOGO}</div>
  <div class="ls-title">Zgram</div>
  <div class="spin2"></div>
  <div class="ls-sub" id="loadTxt">Connecting to Telegram…</div>
</div>
<div id="appWrap" class="hidden">
  <aside class="sb" id="sb">
    <div class="sb-hdr">
      <button class="ib sb-menu-btn" id="menuBtn" title="Menu" style="color:#fff">${IC.menu}</button>
      <div class="sb-search">
        <span style="color:rgba(255,255,255,.8)">${IC.search}</span>
        <input type="text" id="searchInput" placeholder="Search" autocomplete="off"/>
        <button class="sb-search-clear hidden" id="searchClear">${IC.close}</button>
      </div>
    </div>
    <div class="sb-filters" id="filtersBar">
      <button class="pill on" data-f="all">All</button>
      <button class="pill" data-f="unread">Unread</button>
      <button class="pill" data-f="user">Personal</button>
      <button class="pill" data-f="group">Groups</button>
      <button class="pill" data-f="channel">Channels</button>
      <button class="pill" data-f="bot">Bots</button>
    </div>
    <div class="chat-list" id="chatList"><div class="msg-loading"><div class="spin2"></div> Loading chats…</div></div>
    <div class="sb-nav-wrap">
      <nav class="sb-nav" aria-label="Main navigation">
        <button class="sb-nav-btn on" data-nav="chats" id="navChats" aria-label="Chats" aria-current="page">
          ${IC.chat}<span data-i18n="nav_chats">Chats</span>
        </button>
        <button class="sb-nav-btn" data-nav="contacts" id="navContacts" aria-label="Contacts" aria-current="false">
          ${IC.people}<span data-i18n="nav_contacts">Contacts</span>
        </button>
        <button class="sb-nav-btn" data-nav="settings" id="navSettings" aria-label="Settings" aria-current="false">
          ${IC.settings}<span data-i18n="nav_settings">Settings</span>
        </button>
        <button class="sb-nav-btn" data-nav="profile" id="navProfile" aria-label="Profile" aria-current="false">
          <span class="nav-self-av" id="navSelfAv">${S.user?avatarBlock(S.user.id,[S.user.firstName,S.user.lastName].filter(Boolean).join(' ')):IC.person}</span><span data-i18n="nav_profile">Profile</span>
        </button>
      </nav>
    </div>
  </aside>

  <main class="ca" id="ca">
    <div class="ca-bg" id="caBg"></div>
    <div class="empty-state" id="emptyState">
      <div class="empty-state-icon">${ZGRAM_LOGO}</div>
      <h3>Zgram</h3>
      <p>Select a chat to start messaging<br><small style="color:var(--text3)">t.me/zanshin_channel</small></p>
    </div>
    <div class="chat-view" id="chatView">
      <div class="chat-hdr">
        <button class="ib back-btn-mob" id="backBtn">${IC.back}</button>
        <div class="chat-hdr-av" id="chatHdrAv"></div>
        <div class="chat-hdr-info" id="chatHdrInfo">
          <div class="chat-hdr-name" id="chatHdrName">…</div>
          <div class="chat-hdr-sub" id="chatHdrSub">…</div>
        </div>
        <div class="hdr-actions">
          <button class="ib" id="searchChatBtn" title="Search in chat">${IC.search}</button>
          <button class="ib" id="callBtn" title="Voice call">${IC.call}</button>
          <button class="ib" id="videoBtn" title="Video call">${IC.video}</button>
          <button class="ib" id="chatInfoBtn" title="Chat info">${IC.info}</button>
          <button class="ib" id="chatMoreBtn" title="More">${IC.more}</button>
        </div>
      </div>
      <div class="chat-search-bar hidden" id="chatSearchBar">
        <button class="ib" id="chatSearchClose" title="Close search">${IC.back}</button>
        <input type="text" id="chatSearchInput" placeholder="Search in this chat…" autocomplete="off"/>
        <div class="spin2 hidden" id="chatSearchSpin"></div>
      </div>
      <div class="chat-search-results hidden" id="chatSearchResults"></div>
      <div class="msgs" id="msgs"></div>
      <div class="reply-preview hidden" id="replyPreview">
        <div class="reply-preview-bar" id="replyBar" style="background:var(--blue)"></div>
        <div class="reply-preview-info">
          <div class="reply-preview-name" id="replyName"></div>
          <div class="reply-preview-text" id="replyText"></div>
        </div>
        <button class="reply-preview-close" id="replyClose">${IC.close}</button>
      </div>
      <div class="input-bar">
        <button class="ib" id="emojiBtn" title="Emoji">${IC.emoji}</button>
        <button class="ib" id="attachBtn" title="Attach">${IC.attach}</button>
        <div style="flex:1;position:relative">
          <textarea id="msgInput" class="msg-input" rows="1" placeholder="Message…"></textarea>
        </div>
        <button class="ib" id="voiceBtn" title="Voice message">${IC.mic}</button>
        <button class="send-btn" id="sendBtn" title="Send">${IC.send}</button>
      </div>
    </div>
  </main>

  <div class="rp" id="rp">
    <div class="rp-hdr">
      <button class="ib" id="rpClose" style="color:rgba(255,255,255,.9)">${IC.back}</button>
      <h3 id="rpTitle">Info</h3>
      <button class="ib" id="rpEdit" style="display:none;color:rgba(255,255,255,.9)" title="Edit">${IC.edit}</button>
    </div>
    <div class="rp-body" id="rpBody"></div>
  </div>
</div>

<div class="overlay" id="drawerOverlay"></div>
<div class="sheet" id="drawer" style="left:0;right:auto;bottom:0;top:0;width:285px;border-radius:0 18px 18px 0;max-height:100%;animation:none;transform:translateX(-100%);transition:transform .3s cubic-bezier(.4,0,.2,1)">
  <div class="drawer-profile" id="drawerProfile">
    <div class="drawer-av" id="drawerAv">?</div>
    <div class="drawer-name" id="drawerName">Loading…</div>
    <div class="drawer-user" id="drawerUser"></div>
  </div>
  <div class="sheet-body">
    <button class="menu-item" onclick="openRp('settings');closeDrawer()">
      <span class="mi-icon">${IC.settings}</span><div class="mi-body"><div class="mi-title" data-i18n="drawer_settings">Settings</div></div>
    </button>
    <button class="menu-item" onclick="openRp('sessions');closeDrawer()">
      <span class="mi-icon">${IC.phone}</span><div class="mi-body"><div class="mi-title" data-i18n="drawer_sessions">Active Sessions</div></div>
    </button>
    <button class="menu-item" onclick="openRp('contacts');closeDrawer()">
      <span class="mi-icon">${IC.people}</span><div class="mi-body"><div class="mi-title" data-i18n="drawer_contacts">Contacts</div></div>
    </button>
    <button class="menu-item" onclick="openRp('premium');closeDrawer()">
      <span class="mi-icon gold">${IC.star}</span><div class="mi-body"><div class="mi-title" data-i18n="drawer_premium">Zgram Premium</div><div class="mi-sub" data-i18n="drawer_premium_sub">Exclusive features</div></div>
    </button>
    <button class="menu-item" onclick="openRp('backup');closeDrawer()">
      <span class="mi-icon green">${IC.download}</span><div class="mi-body"><div class="mi-title" data-i18n="drawer_backup">Backup & Export</div></div>
    </button>
    <div class="divider-thick"></div>
    <button class="menu-item" onclick="openRp('appearance');closeDrawer()">
      <span class="mi-icon orange">${IC.palette}</span><div class="mi-body"><div class="mi-title" data-i18n="drawer_appearance">Appearance</div></div>
    </button>
    <button class="menu-item" onclick="openRp('notifications');closeDrawer()">
      <span class="mi-icon">${IC.bell}</span><div class="mi-body"><div class="mi-title" data-i18n="drawer_notifications">Notifications</div></div>
    </button>
    <div class="divider-thick"></div>
    <button class="menu-item danger" onclick="doLogout()">
      <span class="mi-icon red">${IC.logout}</span><div class="mi-body"><div class="mi-title" data-i18n="drawer_logout">Log Out</div></div>
    </button>
  </div>
</div>

<div class="ctx-menu hidden" id="ctxMenu"></div>
<div class="overlay" id="ctxOverlay"></div>
<div class="overlay" id="modalOverlay"></div>
<div class="modal" id="modal">
  <div class="modal-card">
    <div class="modal-hdr">
      <div class="modal-title" id="modalTitle">Dialog</div>
      <button class="ib" onclick="closeModal()" style="color:var(--text2)">${IC.close}</button>
    </div>
    <div class="modal-body" id="modalBody"></div>
    <div class="modal-footer" id="modalFooter"></div>
  </div>
</div>
<div class="emoji-panel hidden" id="emojiPanel"></div>
<div class="attach-menu hidden" id="attachMenu"></div>
<div class="toast" id="toast"></div>`;

  applyWallpaper(S.wallpaper);
  applyI18n();
  if(S.user) hydrateAvatars($('navSelfAv'));
  bindEvents();
}

/* ════════════════════════════════════════════════════════
   INIT APP (after login)
════════════════════════════════════════════════════════ */
const dialogCacheKey=()=>S.user&&S.user.id?'zg_dlg_'+S.user.id:null;
function readDialogCache(){ try{ return JSON.parse(localStorage.getItem(dialogCacheKey())||'[]'); }catch(_){ return []; } }
function writeDialogCache(list){ try{ const k=dialogCacheKey(); if(k) localStorage.setItem(k,JSON.stringify(list.slice(0,60))); }catch(_){} }
async function initApp(){
  registerCurrentAccount();
  buildApp();
  $('loadTxt').textContent='Loading your chats…';
  // show the last known chat list at once, like a native app, then refresh it
  const cached=readDialogCache();
  const loading=api('dialogs',{limit:60}); S.dialogsReady=loading;
  if(cached.length){ S.dialogs=cached; renderDialogs(); $('loadingScreen').style.display='none'; $('appWrap').classList.remove('hidden'); }
  const res=await loading; S.dialogsReady=null;
  if(res.error){
    toast('⚠️ '+res.error);
    if(!cached.length) $('chatList').innerHTML=`<div style="padding:20px;text-align:center;color:var(--red);font-size:13px;line-height:1.6">${esc(res.error)}</div>`;
  }else{
    S.dialogs=res.dialogs||[]; writeDialogCache(S.dialogs);
    renderDialogs();
  }
  if(S.user){
    const name=[S.user.firstName,S.user.lastName].filter(Boolean).join(' ');
    $('drawerAv').innerHTML=avatarBlock(S.user.id, name);
    hydrateAvatars($('drawerAv'));
    $('drawerName').textContent=name||'Unknown';
    $('drawerUser').innerHTML=S.user.username?ltr('@'+S.user.username):ltr(S.user.phone||'');
  }
  $('loadingScreen').style.display='none';
  $('appWrap').classList.remove('hidden');
  startPolling();
}

/* ════════════════════════════════════════════════════════
   CHAT LIST RENDERING
════════════════════════════════════════════════════════ */
function renderDialogs(filter=S.filter, search=S.search){
  const list=$('chatList');
  let chats=[...S.dialogs];
  if(search) chats=chats.filter(c=>c.name.toLowerCase().includes(search.toLowerCase()));
  if(filter==='unread') chats=chats.filter(c=>c.unreadCount>0);
  if(['user','group','channel','bot'].includes(filter)) chats=chats.filter(c=>c.type===filter);
  chats.sort((a,b)=>(b.pinned-a.pinned)||(b.date-a.date));
  if(!chats.length){
    list.innerHTML=`<div style="padding:36px;text-align:center;color:var(--text3);font-size:14px">${search?'No results for "'+esc(search)+'"':'No chats yet'}</div>`;
    return;
  }
  list.innerHTML=chats.map(ch=>{
    const typeIco=ch.type==='channel'?IC_INLINE.channel:ch.type==='group'?IC_INLINE.group:ch.type==='bot'?IC_INLINE.bot:'';
    const badge=ch.unreadCount?`<span class="badge${ch.muted?' muted':''}">${ch.unreadCount>99?'99+':ch.unreadCount}</span>`:'';
    const pin=ch.pinned?`<span style="color:var(--text3)" title="Pinned">${IC.pin}</span>`:'';
    const tick=ch.lastOut?(ch.read?`<span class="ci-tick read">✓✓</span>`:`<span class="ci-tick">✓</span>`):'';
    const timeClass=ch.unreadCount?'ci-time unread':'ci-time';
    const isActive=S.activeChat===ch.id;
    return `<div class="ci${isActive?' active':''}" data-id="${ch.id}" onclick="openChat('${ch.id}')" oncontextmenu="chatCtxMenu(event,'${ch.id}')">
      <div class="ci-av">${avatarBlock(ch.id, ch.name)}${ch.online?'<div class="online-dot"></div>':''}</div>
      <div class="ci-body">
        <div class="ci-top">
          <span class="ci-name">${typeIco}${esc(ch.name)}</span>
          <span class="${timeClass}">${tick}${fmtDate(ch.date)}</span>
        </div>
        <div class="ci-bot">
          <span class="ci-preview">${esc(ch.message||'')}</span>
          <div class="ci-badges">${pin}${badge}</div>
        </div>
      </div>
    </div>`;
  }).join('');
  hydrateAvatars(list);
}

/* ════════════════════════════════════════════════════════
   OPEN CHAT
════════════════════════════════════════════════════════ */
async function openChat(chatId){
  S.activeChat=chatId;
  const chat=S.dialogs.find(c=>c.id===chatId); if(!chat) return;
  S.activeChatObj=chat;
  chat.unreadCount=0; renderDialogs();
  const av=$('chatHdrAv');
  av.style.fontSize='14px'; av.style.fontWeight='700'; av.style.color='#fff';
  av.innerHTML=avatarBlock(chat.id, chat.name);
  hydrateAvatars(av);
  $('chatHdrName').textContent=chat.name;
  $('chatHdrSub').textContent=chat.type==='channel'?'channel':chat.type==='group'?'group chat':chat.type==='bot'?'bot':'last seen recently';
  $('emptyState').style.display='none';
  $('chatView').classList.add('open');
  $('ca').classList.add('slide-in');
  $('sb').classList.add('slide-out');
  $('msgs').innerHTML='<div class="msg-loading"><div class="spin2"></div> Loading messages…</div>';
  const res=await api('messages',{chatId,limit:50});
  if(res.error){$('msgs').innerHTML=`<div class="msg-loading" style="color:var(--red)">${esc(res.error)}</div>`;return;}
  S.messages[chatId]=res.messages||[];
  if(res.messages?.length) S.lastMsgIds[chatId]=res.messages[res.messages.length-1].id;
  renderMessages(chatId);
  $('msgInput').focus();
}

/* ════════════════════════════════════════════════════════
   RENDER MESSAGES
════════════════════════════════════════════════════════ */
function renderMessages(chatId){
  const area=$('msgs'),msgs=S.messages[chatId]||[];
  if(!msgs.length){area.innerHTML='<div class="msg-loading" style="color:var(--text3)">No messages yet</div>';return;}
  const chat=S.dialogs.find(c=>c.id===chatId);
  const isGroup=chat&&(chat.type==='group'||chat.type==='channel');
  area.innerHTML='';
  S.renderedMsgIds[chatId]=new Set(msgs.map(m=>m.id));
  let lastDate=null,lastSender=null,lastOut=null;
  msgs.forEach(msg=>{
    const msgDate=new Date(msg.date*1000).toDateString();
    if(msgDate!==lastDate){
      lastDate=msgDate; const sep=document.createElement('div');
      sep.className='date-sep'; sep.innerHTML=`<div class="date-sep-inner">${fmtFullDate(msg.date)}</div>`;
      area.appendChild(sep); lastSender=null; lastOut=null;
    }
    const isConsec=msg.out===lastOut&&msg.senderName===lastSender;
    lastOut=msg.out; lastSender=msg.senderName;
    appendMsgEl(msg, isGroup, isConsec, false);
  });
  area.scrollTop=area.scrollHeight;
}
function appendMsgEl(msg, isGroup, isConsec=false, scroll=true){
  const area=$('msgs'),row=document.createElement('div');
  row.className=`msg-row ${msg.out?'out':'in'}${isConsec?' consec':' '+(msg.out?'first-out':'first-in')}`;
  row.dataset.id=msg.id;
  let avHtml='';
  if(!msg.out&&isGroup){
    if(!isConsec&&msg.senderName){avHtml=`<div class="msg-av" style="cursor:pointer" data-open-profile="${esc(msg.senderId||'')}" data-open-profile-name="${esc(msg.senderName)}">${avatarBlock(msg.senderId||msg.senderName, msg.senderName)}</div>`;}
    else avHtml='<div class="msg-av invisible"></div>';
  }
  let senderHtml='';
  if(!msg.out&&isGroup&&!isConsec&&msg.senderName){
    const c=aColor(msg.senderName);
    senderHtml=`<div class="bubble-sender" style="color:${c};cursor:pointer" data-open-profile="${esc(msg.senderId||'')}" data-open-profile-name="${esc(msg.senderName)}">${esc(msg.senderName)}</div>`;
  }
  let replyHtml='';
  if(msg.replyToMsgId){
    const orig=(S.messages[S.activeChat]||[]).find(m=>m.id===msg.replyToMsgId);
    if(orig){
      const rColor=msg.out?'rgba(0,100,0,.7)':'var(--blue)';
      replyHtml=`<div class="bubble-reply" style="border-color:${rColor}" onclick="scrollToMsg('${orig.id}')">
        <div class="bubble-reply-name" style="color:${rColor}">${orig.out?(S.user?.firstName||'You'):esc(orig.senderName||'')}</div>
        <div class="bubble-reply-text">${esc(orig.text?.slice(0,80)||'[media]')}</div>
      </div>`;
    }
  }
  const tick=msg.out?(msg.read?`<span class="msg-tick read">✓✓</span>`:`<span class="msg-tick">✓</span>`):'';
  const filterHit = !msg.out && S.messageFilters.length && msg.text && S.messageFilters.some(k=>k && msg.text.toLowerCase().includes(k.toLowerCase()));
  const bodyHtml = filterHit
    ? `<div class="bubble-text filtered-msg" onclick="this.classList.toggle('revealed')"><span class="fm-hidden">${IC.filter} ${S.lang==='fa'?'پیام فیلترشده — لمس کنید':'Filtered message — tap to reveal'}</span><span class="fm-real">${linkify(msg.text||'')}</span></div>`
    : `<div class="bubble-text">${linkify(msg.text||'')}</div>`;
  row.innerHTML=`${avHtml}
    <div class="bubble">
      <div class="bubble-inner">
        ${senderHtml}${replyHtml}
        ${bodyHtml}
        <div class="bubble-meta">
          <span class="bubble-time">${fmtTime(msg.date)}</span>${tick}
        </div>
      </div>
    </div>`;
  row.addEventListener('contextmenu', e=>msgCtxMenu(e,msg));
  row.querySelectorAll('[data-open-profile]').forEach(el=>{
    el.addEventListener('click', ev=>{
      ev.stopPropagation();
      const pid=el.dataset.openProfile, pname=el.dataset.openProfileName;
      if(pid) openUserProfile(pid, pname);
    });
  });
  area.appendChild(row);
  hydrateAvatars(row);
  if(scroll) area.scrollTop=area.scrollHeight;
}
function scrollToMsg(id){
  const el=q(`.msg-row[data-id="${id}"]`);
  if(el) el.scrollIntoView({behavior:'smooth',block:'center'});
}

/* ── SEND (with optimistic UI + safe reconciliation, no duplicates) ──── */
S.renderedMsgIds = S.renderedMsgIds || {}; // chatId -> Set of ids already shown in the DOM
function renderedSetFor(chatId){
  if(!S.renderedMsgIds[chatId]) S.renderedMsgIds[chatId]=new Set();
  return S.renderedMsgIds[chatId];
}
async function sendMsg(){
  const inp=$('msgInput'),text=inp.value.trim();
  if(!text||!S.activeChat) return;
  const chatId=S.activeChat;
  // read the reply target BEFORE cancelReply() clears it
  const replyTo=S.replyTo, replyId=replyTo?.id||null;
  inp.value=''; inp.style.height='auto'; cancelReply(); inp.dispatchEvent(new Event('input',{bubbles:true}));
  const tmpId='tmp_'+Date.now()+'_'+Math.random().toString(36).slice(2,8);
  const tmp={id:tmpId,text,date:Math.floor(Date.now()/1000),out:true,read:false,replyToMsgId:replyId,pending:true};
  if(!S.messages[chatId]) S.messages[chatId]=[];
  S.messages[chatId].push(tmp);
  renderedSetFor(chatId).add(tmpId);
  const chat=S.dialogs.find(d=>d.id===chatId),isGroup=chat&&(chat.type==='group'||chat.type==='channel');
  appendMsgEl(tmp, isGroup);
  if(chat){chat.message=text;chat.date=tmp.date;chat.lastOut=true;chat.read=false;} renderDialogs();

  const res=await api('send',{chatId,text,replyToId:replyId});
  const row=()=>q(`.msg-row[data-id="${tmpId}"]`);
  if(res.error){
    toast('⚠️ '+res.error);
    // give the text (and reply target) back so nothing is lost
    S.messages[chatId]=(S.messages[chatId]||[]).filter(m=>m!==tmp);
    row()?.remove();
    if(S.activeChat===chatId&&!inp.value){ inp.value=text; inp.dispatchEvent(new Event('input',{bubbles:true})); if(replyTo) setReply(replyTo); }
    return;
  }
  const realId=res.message?.id;
  if(realId==null){ tmp.pending=false; return; }
  const arr=S.messages[chatId]||[];
  renderedSetFor(chatId).delete(tmpId);
  if(arr.some(m=>m!==tmp&&m.id===realId)){ S.messages[chatId]=arr.filter(m=>m!==tmp); row()?.remove(); return; }
  tmp.id=realId; tmp.pending=false; tmp.sentAt=Date.now(); renderedSetFor(chatId).add(realId);
  const el=row(); if(el){ el.dataset.id=realId; ZG.refreshRow&&ZG.refreshRow(tmp); }
  S.lastMsgIds[chatId]=Math.max(S.lastMsgIds[chatId]||0, Number(realId)||0);
}

/* ── POLLING (de-duplicated, and also refreshes read-receipt ticks) ──── */
function startPolling(){
  if(S.pollTimer) clearInterval(S.pollTimer);
  S.pollTimer=setInterval(async()=>{
    if(!S.activeChat) return;
    try{
      const res=await api('messages',{chatId:S.activeChat,limit:10}); if(res.error||!res.messages?.length) return;
      const lastId=S.lastMsgIds[S.activeChat]||0;
      const seen=renderedSetFor(S.activeChat);
      const newMsgs=res.messages.filter(m=>m.id>lastId && !seen.has(m.id));
      const chat=S.activeChatObj,isGroup=chat&&(chat.type==='group'||chat.type==='channel');
      newMsgs.forEach(m=>{S.messages[S.activeChat].push(m);seen.add(m.id);appendMsgEl(m,isGroup);});
      if(newMsgs.length) S.lastMsgIds[S.activeChat]=Math.max(lastId, newMsgs[newMsgs.length-1].id);

      // Flip ✓ -> ✓✓ (blue) on our own recent messages the instant the other side reads them
      const arr=S.messages[S.activeChat]||[];
      res.messages.forEach(m=>{
        if(!m.out || !m.read) return;
        const local=arr.find(x=>x.id===m.id);
        if(local && !local.read){
          local.read=true;
          const row=q(`.msg-row[data-id="${m.id}"] .msg-tick`);
          if(row){ row.textContent='✓✓'; row.classList.add('read'); }
        }
      });
    }catch(_){}
  },3000);
}

/* ── SCHEDULE MESSAGE (long-press Send, just like real Telegram) ──────── */
function openScheduleModal(){
  if(!S.activeChat) return;
  const text=$('msgInput').value.trim();
  if(!text){ toast(S.lang==='fa'?'ابتدا متنی بنویسید':'Write a message first'); return; }
  const now=new Date(Date.now()+5*60000);
  const localVal=new Date(now.getTime()-now.getTimezoneOffset()*60000).toISOString().slice(0,16);
  openModal(
    S.lang==='fa'?'زمان‌بندی ارسال':'Schedule Message',
    `<label class="lbl">${S.lang==='fa'?'تاریخ و ساعت ارسال':'Send at'}</label>
     <input type="datetime-local" id="scheduleDateInput" class="inp" value="${localVal}"/>
     <div style="display:flex;gap:8px;margin-top:12px">
       <button class="modal-btn secondary" style="flex:1" onclick="presetScheduleTime('tomorrow')">${S.lang==='fa'?'فردا همین ساعت':'Tomorrow'}</button>
       <button class="modal-btn secondary" style="flex:1" onclick="presetScheduleTime('weekend')">${S.lang==='fa'?'آخر هفته':'This Weekend'}</button>
     </div>`,
    `<button class="modal-btn secondary" onclick="closeModal()">${t('btn_cancel')}</button>
     <button class="modal-btn" onclick="confirmSchedule()">${S.lang==='fa'?'زمان‌بندی':'Schedule'}</button>`
  );
}
function presetScheduleTime(preset){
  const d=new Date();
  if(preset==='tomorrow') d.setDate(d.getDate()+1);
  if(preset==='weekend'){ const day=d.getDay(); d.setDate(d.getDate()+((6-day+7)%7||7)); d.setHours(12,0,0,0); }
  const localVal=new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,16);
  $('scheduleDateInput').value=localVal;
}
async function confirmSchedule(){
  const val=$('scheduleDateInput').value; if(!val){ toast('Pick a time'); return; }
  const ts=Math.floor(new Date(val).getTime()/1000);
  if(ts<=Math.floor(Date.now()/1000)){ toast(S.lang==='fa'?'زمان باید در آینده باشد':'Pick a time in the future'); return; }
  const text=$('msgInput').value.trim();
  closeModal();
  const res=await api('schedule-message',{chatId:S.activeChat, text, scheduleDate:ts, replyToId:S.replyTo?.id||null});
  if(res.error){ toast('⚠️ '+res.error); return; }
  $('msgInput').value=''; $('msgInput').style.height='auto'; cancelReply();
  toast(S.lang==='fa'?'پیام زمان‌بندی شد':'Message scheduled');
}
let _sendPressTimer=null;
function bindScheduleLongPress(){
  const btn=$('sendBtn'); if(!btn) return;
  const start=()=>{ _sendPressTimer=setTimeout(()=>{ _sendPressTimer=null; openScheduleModal(); }, 500); };
  const cancel=()=>{ if(_sendPressTimer){ clearTimeout(_sendPressTimer); _sendPressTimer=null; } };
  btn.addEventListener('touchstart', start, {passive:true});
  btn.addEventListener('touchend', cancel);
  btn.addEventListener('touchmove', cancel);
  btn.addEventListener('mousedown', start);
  btn.addEventListener('mouseup', cancel);
  btn.addEventListener('mouseleave', cancel);
  btn.addEventListener('contextmenu', e=>e.preventDefault());
}
async function openScheduledList(){
  if(!S.activeChat) return;
  openModal(S.lang==='fa'?'پیام‌های زمان‌بندی‌شده':'Scheduled Messages', `<div id="scheduledListBody" class="msg-loading"><div class="spin2"></div></div>`, `<button class="modal-btn secondary" onclick="closeModal()">${t('btn_close')}</button>`);
  const res=await api('scheduled-messages',{chatId:S.activeChat});
  const body=$('scheduledListBody'); if(!body) return;
  if(res.error){ body.innerHTML=`<div style="color:var(--red);font-size:13px">${esc(res.error)}</div>`; return; }
  const list=res.messages||[];
  if(!list.length){ body.innerHTML=`<div style="text-align:center;color:var(--text3);padding:12px">${S.lang==='fa'?'پیام زمان‌بندی‌شده‌ای نیست':'No scheduled messages'}</div>`; return; }
  body.innerHTML=list.map(m=>`
    <div style="display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid var(--border)">
      <div style="flex:1;min-width:0"><div style="font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(m.text)}</div><div style="font-size:12px;color:var(--text3)">${new Date(m.date*1000).toLocaleString()}</div></div>
      <button onclick="cancelScheduled(${m.id})" style="background:none;border:none;color:var(--red);cursor:pointer;padding:6px">${IC.trash}</button>
    </div>`).join('');
}
async function cancelScheduled(msgId){
  const res=await api('cancel-scheduled',{chatId:S.activeChat, msgId});
  if(res.error){ toast('⚠️ '+res.error); return; }
  toast(S.lang==='fa'?'لغو شد':'Cancelled'); openScheduledList();
}

/* ── TRANSLATE (uses Telegram's own built-in translator) ─────────────── */
const TRANSLATE_LANGS=[
  {code:'en',label:'English'},{code:'fa',label:'فارسی'},{code:'ar',label:'العربية'},
  {code:'es',label:'Español'},{code:'ru',label:'Русский'},{code:'tr',label:'Türkçe'},
  {code:'de',label:'Deutsch'},{code:'fr',label:'Français'},{code:'zh',label:'中文'},{code:'hi',label:'हिन्दी'},
];
function translateMessage(msgId){
  const opts=TRANSLATE_LANGS.map(l=>`<button class="modal-btn secondary" style="margin:3px" onclick="doTranslate(${msgId},'${l.code}')">${l.label}</button>`).join('');
  openModal(S.lang==='fa'?'ترجمه به...':'Translate to…', `<div style="display:flex;flex-wrap:wrap;gap:4px">${opts}</div>`, `<button class="modal-btn secondary" onclick="closeModal()">${t('btn_close')}</button>`);
}
async function doTranslate(msgId, toLang){
  closeModal();
  const row=q(`.msg-row[data-id="${msgId}"] .bubble-inner`); if(!row) return;
  let box=row.querySelector('.msg-translation');
  if(!box){ box=document.createElement('div'); box.className='msg-translation'; row.insertBefore(box, row.querySelector('.bubble-meta')); }
  box.innerHTML=`<div class="spin2" style="width:14px;height:14px;margin:4px 0"></div>`;
  const res=await api('translate',{chatId:S.activeChat, msgId, toLang});
  if(res.error){ box.innerHTML=`<span style="color:var(--red);font-size:12.5px">${esc(res.error)}</span>`; return; }
  box.innerHTML=`<div class="mt-label">${IC.globe} ${S.lang==='fa'?'ترجمه':'Translation'}</div><div class="mt-text">${linkify(res.text||'')}</div>`;
}

/* ── IN-CHAT SEARCH ──────────────────────────────────────── */
function openChatSearch(){
  if(!S.activeChat) return;
  $('chatSearchBar').classList.remove('hidden');
  $('chatSearchResults').classList.remove('hidden');
  $('msgs').classList.add('hidden');
  q('.input-bar').classList.add('hidden');
  $('chatSearchResults').innerHTML=`<div class="chat-search-empty">${S.lang==='fa'?'برای جستجو در این گفتگو تایپ کنید':'Type to search in this chat'}</div>`;
  $('chatSearchInput').value='';
  $('chatSearchInput').focus();
}
function closeChatSearch(){
  $('chatSearchBar').classList.add('hidden');
  $('chatSearchResults').classList.add('hidden');
  $('chatSearchResults').innerHTML='';
  $('msgs').classList.remove('hidden');
  q('.input-bar').classList.remove('hidden');
}
function highlightMatch(text, q){
  const esc2=esc(text);
  if(!q) return esc2;
  const idx=esc2.toLowerCase().indexOf(esc(q).toLowerCase());
  if(idx===-1) return esc2;
  return esc2.slice(0,idx)+'<mark>'+esc2.slice(idx,idx+q.length)+'</mark>'+esc2.slice(idx+q.length);
}
async function runChatSearch(query){
  const spin=$('chatSearchSpin'), results=$('chatSearchResults');
  spin.classList.remove('hidden'); results.classList.remove('hidden');
  const res=await api('search-messages',{chatId:S.activeChat, query, limit:30});
  spin.classList.add('hidden');
  if(res.error){ results.innerHTML=`<div class="chat-search-empty">${esc(res.error)}</div>`; return; }
  const list=res.results||[];
  if(!list.length){ results.innerHTML=`<div class="chat-search-empty">${S.lang==='fa'?'نتیجه‌ای پیدا نشد':'No messages found'}</div>`; return; }
  results.innerHTML=list.map(m=>{
    const sender=m.out?(S.user?.firstName||'You'):(m.senderName||'');
    return `<div class="chat-search-result" onclick="jumpToSearchResult(${m.id})">
      <div class="csr-top"><span>${esc(sender)}</span><span>${fmtDate(m.date)}</span></div>
      <div class="csr-text">${highlightMatch(m.text||'[media]', query)}</div>
    </div>`;
  }).join('');
}
async function jumpToSearchResult(msgId){
  closeChatSearch();
  const existing=q(`.msg-row[data-id="${msgId}"]`);
  if(existing){ scrollToMsg(msgId); existing.style.transition='background .3s'; existing.style.background='var(--blue-light)'; setTimeout(()=>{existing.style.background='';},1200); return; }
  // Not currently loaded in the chat view — fetch a window of context around it and merge in.
  const chatId=S.activeChat;
  const res=await api('messages',{chatId, limit:40, offsetId: msgId+20});
  if(res.error || !res.messages?.length){ toast('Could not load that message'); return; }
  const existingIds=new Set((S.messages[chatId]||[]).map(m=>m.id));
  const merged=[...(S.messages[chatId]||[])];
  res.messages.forEach(m=>{ if(!existingIds.has(m.id)){ merged.push(m); existingIds.add(m.id); } });
  merged.sort((a,b)=>a.id-b.id);
  S.messages[chatId]=merged;
  const chat=S.dialogs.find(d=>d.id===chatId);
  renderMessages(chatId);
  setTimeout(()=>{
    const el=q(`.msg-row[data-id="${msgId}"]`);
    if(el){ el.scrollIntoView({behavior:'auto',block:'center'}); el.style.transition='background .3s'; el.style.background='var(--blue-light)'; setTimeout(()=>{el.style.background='';},1200); }
  }, 50);
}

/* ── REPLY ─────────────────────────────────────────────── */
function setReply(msg){
  S.replyTo=msg;
  const name=msg.out?(S.user?.firstName||'You'):(msg.senderName||'User');
  const c=aColor(name);
  $('replyBar').style.background=c;
  $('replyName').style.color=c;
  $('replyName').textContent=name;
  $('replyText').textContent=msg.text?.slice(0,80)||'[media]';
  $('replyPreview').classList.remove('hidden');
  $('msgInput').focus();
}
function cancelReply(){S.replyTo=null;$('replyPreview').classList.add('hidden');}

/* ════════════════════════════════════════════════════════
   CONTEXT MENUS
════════════════════════════════════════════════════════ */
function msgCtxMenu(e, msg){
  e.preventDefault();
  const ctx=$('ctxMenu');
  ctx.innerHTML=`
    <button class="ctx-item" onclick="setReply(${JSON.stringify(msg).replace(/</g,'\\u003c')});hideCtx()">${IC.reply}Reply</button>
    <button class="ctx-item" onclick="copyText('${encodeURIComponent(msg.text||'')}');hideCtx()">${IC.copy}Copy Text</button>
    <button class="ctx-item" onclick="toast('Message starred');hideCtx()">${IC.star2}Star Message</button>
    <button class="ctx-item" onclick="toast('Forwarded');hideCtx()">${IC.forward}Forward</button>
    <button class="ctx-item" onclick="toast('Link copied');hideCtx()">${IC.link}Copy Link</button>
    ${msg.out?`<button class="ctx-item" onclick="toast('Edit not available in web client');hideCtx()">${IC.edit}Edit</button>`:''}
    ${msg.text && typeof msg.id==='number' ? `<button class="ctx-item" onclick="translateMessage(${msg.id});hideCtx()">${IC.globe}Translate</button>` : ''}
    <div class="ctx-sep"></div>
    <button class="ctx-item" onclick="toast('Pinned');hideCtx()">${IC.pin}Pin</button>
    <div class="ctx-sep"></div>
    <button class="ctx-item danger" onclick="delMsg(${msg.id});hideCtx()">${IC.trash}Delete</button>`;
  posCtx(ctx, e);
}
function chatCtxMenu(e, chatId){
  e.preventDefault();
  const c=S.dialogs.find(x=>x.id===chatId); if(!c) return;
  const ctx=$('ctxMenu');
  ctx.innerHTML=`
    <button class="ctx-item" onclick="toast('Marked as read');S.dialogs.find(x=>x.id==='${chatId}').unreadCount=0;renderDialogs();hideCtx()">${IC.mark}Mark as Read</button>
    <button class="ctx-item" onclick="togglePin('${chatId}');hideCtx()">${IC.pin}${c.pinned?'Unpin':'Pin'}</button>
    <button class="ctx-item" onclick="toggleMute('${chatId}');hideCtx()">${c.muted?IC.unmute:IC.mute}${c.muted?'Unmute':'Mute'}</button>
    <div class="ctx-sep"></div>
    <button class="ctx-item" onclick="toast('Archive not supported');hideCtx()">${IC.archive}Archive</button>
    <div class="ctx-sep"></div>
    <button class="ctx-item danger" onclick="toast('Delete not supported');hideCtx()">${IC.trash}Delete Chat</button>`;
  posCtx(ctx, e);
}
function posCtx(ctx, e){
  ctx.classList.remove('hidden');
  const x=Math.min(e.clientX, window.innerWidth-220);
  const y=Math.min(e.clientY, window.innerHeight-250);
  ctx.style.left=x+'px'; ctx.style.top=y+'px';
  $('ctxOverlay').classList.add('show');
}
function hideCtx(){$('ctxMenu').classList.add('hidden');$('ctxOverlay').classList.remove('show');}
function copyText(enc){navigator.clipboard.writeText(decodeURIComponent(enc)).then(()=>toast('Copied')).catch(()=>toast('Copy failed'));}
function delMsg(id){
  if(!S.activeChat) return;
  S.messages[S.activeChat]=S.messages[S.activeChat].filter(m=>m.id!==id);
  q(`.msg-row[data-id="${id}"]`)?.remove(); toast('Message deleted');
}
function togglePin(id){const c=S.dialogs.find(x=>x.id===id);if(c){c.pinned=!c.pinned;renderDialogs();toast(c.pinned?'Pinned':'Unpinned');}}
function toggleMute(id){const c=S.dialogs.find(x=>x.id===id);if(c){c.muted=!c.muted;renderDialogs();toast(c.muted?'Muted':'Unmuted');}}

/* ════════════════════════════════════════════════════════
   EMOJI PANEL
════════════════════════════════════════════════════════ */
const EMOJI_CATS={
  smileys:['😀','😁','😂','🤣','😊','😇','🙂','🙃','😉','😍','🥰','😘','😋','😎','🤩','🥳','😏','😶','😐','😑','🤔','🤨','😴','😪','🥱','😮','😲','🥹','😭','😢','😡','🤬','🤯','😱','🥵','🥶','😷','🤒','🤕','🤢','🤮','🥴','😵','🤠','🥸','😈','👻','💀','🤖','🫡','🫠'],
  people:['👍','👎','👏','🙌','🤝','🫶','✌️','🤞','👌','🤌','🫰','💪','🦾','🙏','✋','🖐','👋','🤙','🫵','☝️','👆','👇','👈','👉','💅','🤳','👀','👁️','👂','👃','🧠','🦷','👶','🧒','👦','👧','👨','👩','🧑','👴','👵','🧓'],
  nature:['🐶','🐱','🐭','🐹','🐰','🦊','🐻','🐼','🐨','🐯','🦁','🐮','🐷','🐸','🐵','🙈','🙉','🙊','🐔','🐧','🐦','🦅','🦉','🦋','🐝','🐞','🌸','🌺','🌻','🌹','🌷','🌼','💐','🍀','🌿','🌱','🌳','🌲','🌴','🌵','🌙','⭐','☀️','🌈','❄️','🔥','💧','🌊'],
  food:['🍏','🍎','🍊','🍋','🍌','🍉','🍇','🍓','🫐','🍈','🍒','🍑','🥭','🍍','🥥','🥝','🍅','🍕','🍔','🍟','🌭','🥪','🌮','🌯','🥗','🍜','🍣','🍱','🍰','🎂','🍩','🍪','🍫','🍬','🍭','☕','🍵','🧃','🥤','🍺','🍷','🧋','🍦','🍿'],
  activity:['⚽','🏀','🏈','⚾','🎾','🏐','🏉','🎱','🏓','🏸','🥊','🎯','🎮','🎲','🎳','🎸','🎹','🎺','🎻','🥁','🎨','🎭','🎪','🏆','🥇','🥈','🥉','🏅','🎖️','🎗️'],
  travel:['✈️','🚀','🛸','🚁','🚂','🚗','🚕','🚙','🚌','🚎','🏎️','🚓','🚑','🚒','🚐','🚚','🛵','🏍️','🚲','🛴','🚢','⛵','⚓','🗽','🗼','🏰','🏯','🏟️','🎡','🎢','🏖️','🏝️','🏔️','🌋','🏕️'],
  objects:['📱','💻','⌨️','🖥️','🖨️','📷','📸','📹','🎥','📺','📻','🎧','⌚','📡','🔋','🔌','💡','🔦','🕯️','🪔','📚','📖','✏️','🖊️','📌','📎','✂️','🔑','🔒','🔓','🔨','🧲','🧪','🔭','🔬','🩺'],
  symbols:['❤️','🧡','💛','💚','💙','💜','🖤','🤍','🤎','💔','❣️','💕','💞','💗','💓','💘','💝','✅','❌','❗','❓','⚠️','🚫','💯','🔞','📵','♻️','✴️','💲','🔱','⚛️','🕉️','☮️','✝️','☪️'],
  flags:['🏁','🚩','🏳️','🏴','🏳️‍🌈','🏴‍☠️'],
};
const EMOJI_CAT_META=[
  {key:'recent',   label:'Recently Used', icon:`<svg viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm.5 5H11v6l5.25 3.15.75-1.23-4.5-2.67z"/></svg>`},
  {key:'smileys',  label:'Smileys & People', icon:`<svg viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zM8.5 9.5c0-.83.67-1.5 1.5-1.5s1.5.67 1.5 1.5S10.83 11 10 11s-1.5-.67-1.5-1.5zm9 5c-.83 2.28-3 4-5.5 4s-4.67-1.72-5.5-4h11zM14 11c-.83 0-1.5-.67-1.5-1.5S13.17 8 14 8s1.5.67 1.5 1.5S14.83 11 14 11z"/></svg>`},
  {key:'people',   label:'Gestures', icon:`<svg viewBox="0 0 24 24"><path d="M9 11.2V3.5C9 2.67 9.67 2 10.5 2s1.5.67 1.5 1.5V11h1V1.5c0-.83.67-1.5 1.5-1.5S16 .67 16 1.5V11h1V2.5c0-.83.67-1.5 1.5-1.5S20 1.67 20 2.5V13c0 2.76-2.24 5-5 5h-2.17c-.53 0-1.03-.21-1.41-.59L5.6 11.59c-.39-.39-.39-1.02 0-1.41.39-.39 1.03-.4 1.42-.01L9 11.2z"/></svg>`},
  {key:'nature',   label:'Animals & Nature', icon:`<svg viewBox="0 0 24 24"><path d="M4.5 9.5C5.3 9.5 6 10.2 6 11s-.7 1.5-1.5 1.5S3 11.8 3 11s.7-1.5 1.5-1.5zm15 0c.8 0 1.5.7 1.5 1.5s-.7 1.5-1.5 1.5S18 11.8 18 11s.7-1.5 1.5-1.5zm-7.5-6c1.1 0 2 1.12 2 2.5S13.1 8.5 12 8.5s-2-1.12-2-2.5S10.9 3.5 12 3.5zM5.5 14c.83 0 1.5.9 1.5 2s-.67 2-1.5 2S4 17.1 4 16s.67-2 1.5-2zm13 0c.83 0 1.5.9 1.5 2s-.67 2-1.5 2-1.5-.9-1.5-2 .67-2 1.5-2zM12 12c2.5 0 7 1.5 7 5v2H5v-2c0-3.5 4.5-5 7-5z"/></svg>`},
  {key:'food',     label:'Food & Drink', icon:`<svg viewBox="0 0 24 24"><path d="M8.1 13.34l2.83-2.83L3.91 3.5c-1.56 1.56-1.56 4.09 0 5.66l4.19 4.18zm6.78-1.81c1.53.71 3.68.21 5.27-1.38 1.91-1.91 2.28-4.65.81-6.12-1.46-1.46-4.2-1.1-6.12.81-1.59 1.59-2.09 3.74-1.38 5.27L3.7 19.87l1.41 1.41L12 14.41l6.88 6.88 1.41-1.41L13.41 13l1.47-1.47z"/></svg>`},
  {key:'activity', label:'Activities', icon:`<svg viewBox="0 0 24 24"><path d="M13.49 5.48c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm-3.6 13.9l1-4.4 2.1 2v6h2v-7.5l-2.1-2 .6-3c1.3 1.5 3.3 2.5 5.5 2.5v-2c-1.9 0-3.5-1-4.3-2.4l-1-1.6c-.4-.6-1-1-1.7-1-.3 0-.5.1-.8.1l-5.2 2.2v4.7h2v-3.4l1.8-.7-1.6 8.1-4.9-1-.4 2 7 1.4z"/></svg>`},
  {key:'travel',   label:'Travel & Places', icon:`<svg viewBox="0 0 24 24"><path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2.5 1.5V22l4-1 4 1v-1.5L13 19v-5.5l8 2.5z"/></svg>`},
  {key:'objects',  label:'Objects', icon:`<svg viewBox="0 0 24 24"><path d="M9 21c0 .55.45 1 1 1h4c.55 0 1-.45 1-1v-1H9v1zm3-19C8.14 2 5 5.14 5 9c0 2.38 1.19 4.47 3 5.74V17c0 .55.45 1 1 1h6c.55 0 1-.45 1-1v-2.26c1.81-1.27 3-3.36 3-5.74 0-3.86-3.14-7-7-7z"/></svg>`},
  {key:'symbols',  label:'Symbols', icon:`<svg viewBox="0 0 24 24"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>`},
  {key:'flags',    label:'Flags', icon:`<svg viewBox="0 0 24 24"><path d="M14.4 6L14 4H5v17h2v-7h5.6l.4 2h7V6z"/></svg>`},
];
const RECENT_EMOJI_KEY='zg_recent_emoji';
function getRecentEmoji(){ try{ return JSON.parse(localStorage.getItem(RECENT_EMOJI_KEY)||'[]'); }catch(_){ return []; } }
function addRecentEmoji(em){
  let list=getRecentEmoji().filter(e=>e!==em);
  list.unshift(em);
  list=list.slice(0,32);
  localStorage.setItem(RECENT_EMOJI_KEY, JSON.stringify(list));
}
function buildEmojiPanel(){
  const panel=$('emojiPanel');
  let activeCat = getRecentEmoji().length ? 'recent' : 'smileys';
  panel.innerHTML=`
    <div class="emoji-search-row"><input class="emoji-search-input" placeholder="Search emoji…" id="emojiSearch"/></div>
    <div class="emoji-grid" id="emojiGrid"></div>
    <div class="emoji-cats" id="emojiCats">${EMOJI_CAT_META.map(c=>`<button class="emoji-cat-btn${c.key===activeCat?' on':''}" data-cat="${c.key}" title="${c.label}" aria-label="${c.label}">${c.icon}</button>`).join('')}</div>`;
  const grid=$('emojiGrid');
  const label=k=>(EMOJI_CAT_META.find(c=>c.key===k)||{}).label||k;
  const btn=em=>`<button class="emoji-btn" data-e="${em}">${em}</button>`;
  function render(search=''){
    if(search){
      const q=search.toLowerCase(); // by section name, or paste an emoji
      const list=Object.entries(EMOJI_CATS).flatMap(([k,v])=>label(k).toLowerCase().includes(q)?v:v.filter(e=>e.includes(search)));
      grid.innerHTML=list.length?list.map(btn).join(''):'<div class="emoji-none">No results</div>';
      grid.scrollTop=0; return;
    }
    const recent=getRecentEmoji();
    grid.innerHTML=(recent.length?[['recent',recent]]:[]).concat(Object.entries(EMOJI_CATS))
      .map(([k,v])=>`<div class="emoji-h" data-k="${k}">${label(k)}</div>${v.map(btn).join('')}`).join('');
  }
  const mark=k=>panel.querySelectorAll('.emoji-cat-btn').forEach(b=>b.classList.toggle('on',b.dataset.cat===k));
  render(); grid.scrollTop=0;
  grid.onclick=e=>{ const b=e.target.closest('[data-e]'); if(b){ e.stopPropagation(); insertEmoji(b.dataset.e); } };
  grid.onscroll=()=>{ let cur; for(const h of grid.querySelectorAll('.emoji-h')){ if(h.offsetTop-grid.offsetTop<=grid.scrollTop+24) cur=h.dataset.k; } if(cur) mark(cur); };
  panel.querySelectorAll('.emoji-cat-btn').forEach(b=>b.addEventListener('click',()=>{
    $('emojiSearch').value=''; render();
    const h=grid.querySelector(`.emoji-h[data-k="${b.dataset.cat}"]`);
    if(h) grid.scrollTop=h.offsetTop-grid.offsetTop;
    mark(b.dataset.cat);
  }));
  $('emojiSearch').addEventListener('input', e=>render(e.target.value.trim()));
}
function insertEmoji(em){
  const inp=$('msgInput'),pos=inp.selectionStart;
  inp.value=inp.value.slice(0,pos)+em+inp.value.slice(pos);
  if(!$('emojiPanel').classList.contains('zg-dock')) inp.focus();
  inp.selectionStart=inp.selectionEnd=pos+em.length; inp.dispatchEvent(new Event('input',{bubbles:true}));
  addRecentEmoji(em);
}
function showEmojiPanel(){
  buildEmojiPanel();
  const p=$('emojiPanel'),btn=$('emojiBtn'),rect=btn.getBoundingClientRect(),isRtl=document.documentElement.dir==='rtl';
  p.style.bottom=(window.innerHeight-rect.top+4)+'px';
  if(isRtl){ p.style.right=Math.max(8,window.innerWidth-rect.right)+'px'; p.style.left='auto'; }
  else     { p.style.left=Math.max(8,rect.left)+'px'; p.style.right='auto'; }
  p.classList.remove('hidden');
}
function hideEmojiPanel(){$('emojiPanel')?.classList.add('hidden');}

/* ── ATTACH MENU ──────────────────────────────────────── */
function showAttachMenu(){
  const menu=$('attachMenu'),btn=$('attachBtn'),rect=btn.getBoundingClientRect(),isRtl=document.documentElement.dir==='rtl';
  menu.style.bottom=(window.innerHeight-rect.top+4)+'px';
  if(isRtl){ menu.style.right=Math.max(8,window.innerWidth-rect.right)+'px'; menu.style.left='auto'; }
  else     { menu.style.left=Math.max(8,rect.left)+'px'; menu.style.right='auto'; }
  menu.innerHTML=`
    <button class="attach-item" onclick="toast('Camera (not available in web)');hideAttach()">
      <div class="attach-icon" style="background:#E3F2FD;color:#1565C0">${IC.camera}</div>Camera
    </button>
    <button class="attach-item" onclick="toast('Gallery (not available in web)');hideAttach()">
      <div class="attach-icon" style="background:#F3E5F5;color:#6A1B9A">${IC.photo}</div>Photo or Video
    </button>
    <button class="attach-item" onclick="toast('Files (not available in web)');hideAttach()">
      <div class="attach-icon" style="background:#E8F5E9;color:#2E7D32">${IC.file}</div>File
    </button>
    <button class="attach-item" onclick="toast('Location (not available in web)');hideAttach()">
      <div class="attach-icon" style="background:#FFF3E0;color:#E65100">${IC.location}</div>Location
    </button>
    <button class="attach-item" onclick="toast('Contact (not available in web)');hideAttach()">
      <div class="attach-icon" style="background:#FCE4EC;color:#880E4F">${IC.contact2}</div>Contact
    </button>
    <button class="attach-item" onclick="toast('Poll (not available in web)');hideAttach()">
      <div class="attach-icon" style="background:#E0F2F1;color:#004D40">${IC.poll}</div>Poll
    </button>`;
  menu.classList.remove('hidden');
}
function hideAttach(){$('attachMenu')?.classList.add('hidden');}

/* ════════════════════════════════════════════════════════
   DRAWER
════════════════════════════════════════════════════════ */
function openDrawer(){
  const d=$('drawer');d.style.transform='translateX(0)';d.classList.add('show');
  $('drawerOverlay').classList.add('show');
}
function closeDrawer(){
  $('drawer').style.transform='translateX(-100%)';$('drawer').classList.remove('show');
  $('drawerOverlay').classList.remove('show');
}

/* ════════════════════════════════════════════════════════
   RIGHT PANEL PAGES
════════════════════════════════════════════════════════ */
function openRp(page){
  $('rp').classList.add('open');
  const navKey=page==='contacts'?'contacts':page==='profile'?'profile':
    ['settings','appearance','notifications','premium','sessions','backup'].includes(page)?'settings':null;
  if(navKey) qA('.sb-nav-btn').forEach(b=>{const a=b.dataset.nav===navKey;b.classList.toggle('on',a);b.setAttribute('aria-current',a?'page':'false');});
  $('rpEdit').style.display='none';
  const pages={
    info:()=>renderChatInfo(),settings:()=>renderSettings(),appearance:()=>renderAppearance(),
    notifications:()=>renderNotifications(),premium:()=>renderPremium(),sessions:()=>renderSessions(),
    contacts:()=>renderContacts(),backup:()=>renderBackup(),profile:()=>renderProfile(),
    editProfile:()=>renderEditProfile(),privacy:()=>renderPrivacy(),blocked:()=>renderBlocked(),
    dataStorage:()=>renderDataStorage(),folders:()=>renderFolders(),powerSaving:()=>renderPowerSaving(),
    language:()=>renderLanguage(),messageFilters:()=>renderMessageFilters(),accounts:()=>renderAccounts(),
  };
  if(pages[page]) pages[page](); else renderSettings();
}

/* ── VIEW ANOTHER USER'S PROFILE (tap a sender in a group) ─────────── */
async function openUserProfile(peerId, fallbackName){
  $('rp').classList.add('open');
  $('rpTitle').textContent=fallbackName||t('profile_title');
  $('rpEdit').style.display='none';
  $('rpBody').innerHTML=`
    <div class="prof-cover">
      <div class="prof-cover-overlay"></div>
      <div class="prof-cover-info">
        <div class="prof-av">${avatarBlock(peerId, fallbackName||'?')}</div>
        <div class="prof-names"><div class="pn">${esc(fallbackName||'…')}</div><div class="pu" id="uvSub">…</div></div>
      </div>
    </div>
    <div id="uvBody"><div class="msg-loading"><div class="spin2"></div></div></div>`;
  hydrateAvatars($('rpBody'));

  const res=await api('user-info',{peerId});
  if(res.error || !res.user){
    $('uvBody').innerHTML=`<div style="padding:16px;text-align:center;color:var(--text3);font-size:13.5px">
      ${S.lang==='fa'?'جزئیات بیشتری برای این کاربر در دسترس نیست.':'No further details are available for this user.'}
    </div>
    <div style="padding:0 16px 16px">
      <button onclick="tryOpenDirectChat('${peerId}')" style="width:100%;padding:12px;background:var(--blue);color:#fff;border:none;border-radius:11px;font-size:14.5px;font-weight:600;cursor:pointer;font-family:inherit">${S.lang==='fa'?'ارسال پیام':'Send Message'}</button>
    </div>`;
    return;
  }
  const u=res.user, name=[u.firstName,u.lastName].filter(Boolean).join(' ')||fallbackName||'Unknown';
  $('uvSub').textContent = u.bot ? (S.lang==='fa'?'بات':'bot') : (u.username?('@'+u.username):(S.lang==='fa'?'کاربر تلگرام':'Telegram user'));
  let rows='';
  if(u.username) rows+=`<div class="info-row" onclick="navigator.clipboard.writeText('@${esc(u.username)}').then(()=>toast('Copied'))"><span class="info-icon">${IC.person}</span><div class="info-info"><div class="info-val">${ltr('@'+u.username)}</div><div class="info-lbl">${S.lang==='fa'?'نام کاربری':'Username'}</div></div><span class="info-action">${IC.copy}</span></div>`;
  if(u.phone) rows+=`<div class="info-row"><span class="info-icon">${IC.call}</span><div class="info-info"><div class="info-val">${ltr('+'+u.phone)}</div><div class="info-lbl">${S.lang==='fa'?'شماره تلفن':'Phone'}</div></div></div>`;
  if(u.about) rows+=`<div class="info-row"><span class="info-icon">${IC.info}</span><div class="info-info"><div class="info-val">${esc(u.about)}</div><div class="info-lbl">${S.lang==='fa'?'بیوگرافی':'Bio'}</div></div></div>`;
  if(u.premium) rows+=`<div class="info-row"><span class="info-icon" style="color:var(--gold)">${IC.star}</span><div class="info-info"><div class="info-val">${S.lang==='fa'?'کاربر پرمیوم':'Premium User'}</div></div></div>`;
  $('uvBody').innerHTML=`
    <div class="info-section">${rows || `<div style="padding:16px;text-align:center;color:var(--text3);font-size:13px">${S.lang==='fa'?'اطلاعات عمومی بیشتری موجود نیست':'No further public info available'}</div>`}</div>
    <div style="padding:16px">
      <button onclick="tryOpenDirectChat('${peerId}')" style="width:100%;padding:12px;background:var(--blue);color:#fff;border:none;border-radius:11px;font-size:14.5px;font-weight:600;cursor:pointer;font-family:inherit">${S.lang==='fa'?'ارسال پیام':'Send Message'}</button>
    </div>`;
}
function tryOpenDirectChat(peerId){
  const existing=S.dialogs.find(d=>d.id===String(peerId));
  if(existing){ openChat(existing.id); $('rp').classList.remove('open'); return; }
  toast(S.lang==='fa'?'برای شروع چت خصوصی، از لیست مخاطبین استفاده کنید':'Open a direct chat with this person from your Contacts list');
}

/* Tapping the chat header (avatar or name) opens the richest view available:
   a full profile for 1:1 chats, or the standard chat-info panel for groups/channels/bots. */
function openChatOrUserInfo(){
  const chat=S.activeChatObj; if(!chat) return;
  if(chat.type==='user') openUserProfile(chat.id, chat.name);
  else openRp('info');
}

/* ── CHAT INFO ──────────────────────────────────────────── */
function renderChatInfo(){
  const chat=S.activeChatObj; if(!chat){renderSettings();return;}
  $('rpTitle').textContent=t('title_info');
  $('rpBody').innerHTML=`
    <div class="prof-cover">
      <div class="prof-cover-overlay"></div>
      <div class="prof-cover-info">
        <div class="prof-av">${avatarBlock(chat.id, chat.name)}</div>
        <div class="prof-names"><div class="pn">${esc(chat.name)}</div><div class="pu">${chat.type}</div></div>
      </div>
    </div>
    <div class="info-section">
      <div class="info-row" onclick="toast('Link copied')">
        <span class="info-icon">${IC.link}</span>
        <div class="info-info"><div class="info-val">t.me/${esc(chat.name).replace(/\s/g,'_').toLowerCase()}</div><div class="info-lbl">Link</div></div>
        <span class="info-action">${IC.copy}</span>
      </div>
      <div class="info-row">
        <span class="info-icon">${IC.info}</span>
        <div class="info-info"><div class="info-val">${chat.type==='channel'?'Broadcast Channel':chat.type==='group'?'Group':chat.type==='bot'?'Bot':'Private Chat'}</div><div class="info-lbl">Type</div></div>
      </div>
    </div>
    <div class="info-section">
      <div class="tog-row">
        <span class="tog-icon">${IC.bell}</span>
        <div class="tog-info"><div class="tog-title">Notifications</div></div>
        <label class="tog"><input type="checkbox" ${!chat.muted?'checked':''} onchange="toggleMute('${chat.id}')"><div class="tog-track"></div><div class="tog-thumb"></div></label>
      </div>
    </div>`;
  hydrateAvatars($('rpBody'));
}

/* ── SETTINGS ──────────────────────────────────────────── */
function renderSettings(){
  const u=S.user||{},name=[u.firstName,u.lastName].filter(Boolean).join(' ')||'Unknown';
  $('rpTitle').textContent=t('settings_title');
  $('rpBody').innerHTML=`
    <div class="prof-cover" onclick="openRp('profile')" style="cursor:pointer">
      <div class="prof-cover-overlay"></div>
      <div class="prof-cover-info">
        <div class="prof-av">${avatarBlock(u.id, name)}</div>
        <div class="prof-names">
          <div class="pn">${esc(name)}</div>
          <div class="pu">${u.username?ltr('@'+u.username):''}</div>
          <div class="pp">${u.phone?ltr('+'+u.phone):''}</div>
        </div>
      </div>
    </div>
    <div class="info-section">
      <button class="menu-item" onclick="openRp('editProfile')">
        <span class="mi-icon">${IC.edit}</span><div class="mi-body"><div class="mi-title">${t('settings_edit_profile')}</div><div class="mi-sub">${t('settings_edit_profile_sub')}</div></div><span class="mi-arrow">›</span>
      </button>
      <div class="info-row">
        <span class="info-icon">${IC.id}</span>
        <div class="info-info"><div class="info-val">${ltr(u.id||'—')}</div><div class="info-lbl">${S.lang==='fa'?'شناسه کاربری':'User ID'}</div></div>
        <span class="info-action" onclick="navigator.clipboard.writeText('${u.id||''}').then(()=>toast('ID copied'))">${IC.copy}</span>
      </div>
      <div class="info-row">
        <span class="info-icon">${IC.key}</span>
        <div class="info-info"><div class="info-val">${esc(S.sessionLabel||detectLocal(S.session)||'Session')}</div><div class="info-lbl">${S.lang==='fa'?'روش ورود':'Login Method'}</div></div>
      </div>
    </div>
    <div class="info-section">
      <button class="menu-item" onclick="openRp('notifications')">
        <span class="mi-icon">${IC.bell}</span><div class="mi-body"><div class="mi-title">${t('settings_notifications')}</div></div><span class="mi-arrow">›</span>
      </button>
      <button class="menu-item" onclick="openRp('privacy')">
        <span class="mi-icon red">${IC.key}</span><div class="mi-body"><div class="mi-title">${t('settings_privacy')}</div><div class="mi-sub">${t('settings_privacy_sub')}</div></div><span class="mi-arrow">›</span>
      </button>
      <button class="menu-item" onclick="openRp('dataStorage')">
        <span class="mi-icon green">${IC.archive}</span><div class="mi-body"><div class="mi-title">${t('settings_data')}</div><div class="mi-sub">${t('settings_data_sub')}</div></div><span class="mi-arrow">›</span>
      </button>
      <button class="menu-item" onclick="openRp('appearance')">
        <span class="mi-icon orange">${IC.palette}</span><div class="mi-body"><div class="mi-title">${t('settings_appearance')}</div><div class="mi-sub">${t('settings_appearance_sub')}</div></div><span class="mi-arrow">›</span>
      </button>
      <button class="menu-item" onclick="openRp('folders')">
        <span class="mi-icon">${IC.archive}</span><div class="mi-body"><div class="mi-title">${t('settings_folders')}</div></div><span class="mi-arrow">›</span>
      </button>
      <button class="menu-item" onclick="openRp('messageFilters')">
        <span class="mi-icon">${IC.filter}</span><div class="mi-body"><div class="mi-title">${S.lang==='fa'?'فیلتر پیام‌ها':'Message Filters'}</div><div class="mi-sub">${S.messageFilters.length||0} ${S.lang==='fa'?'کلمه':'keywords'}</div></div><span class="mi-arrow">›</span>
      </button>
      <button class="menu-item" onclick="openRp('accounts')">
        <span class="mi-icon">${IC.swap}</span><div class="mi-body"><div class="mi-title">${S.lang==='fa'?'حساب‌ها':'Accounts'}</div><div class="mi-sub">${S.lang==='fa'?'جابه‌جایی بین چند حساب':'Switch between multiple accounts'}</div></div><span class="mi-arrow">›</span>
      </button>
      <button class="menu-item" onclick="openRp('powerSaving')">
        <span class="mi-icon">${IC.bell}</span><div class="mi-body"><div class="mi-title">${t('settings_power')}</div></div><span class="mi-arrow">›</span>
      </button>
      <button class="menu-item" onclick="openRp('language')">
        <span class="mi-icon">${IC.chat}</span><div class="mi-body"><div class="mi-title">${t('settings_language')}</div><div class="mi-sub">${S.lang==='fa'?'فارسی':'English'}</div></div><span class="mi-arrow">›</span>
      </button>
      <button class="menu-item" onclick="openRp('sessions')">
        <span class="mi-icon">${IC.phone}</span><div class="mi-body"><div class="mi-title">${t('settings_devices')}</div><div class="mi-sub">${t('settings_devices_sub')}</div></div><span class="mi-arrow">›</span>
      </button>
      <button class="menu-item" onclick="openRp('contacts')">
        <span class="mi-icon">${IC.people}</span><div class="mi-body"><div class="mi-title">${t('settings_contacts')}</div></div><span class="mi-arrow">›</span>
      </button>
    </div>
    <div class="info-section">
      <button class="menu-item" onclick="openRp('premium')">
        <span class="mi-icon gold">${IC.star}</span><div class="mi-body"><div class="mi-title">${t('settings_premium')}</div><div class="mi-sub">${S.premium?'Active — all features unlocked':'Unlock exclusive features'}</div></div><span class="mi-arrow">›</span>
      </button>
      <button class="menu-item" onclick="openRp('backup')">
        <span class="mi-icon green">${IC.download}</span><div class="mi-body"><div class="mi-title">${t('settings_backup')}</div><div class="mi-sub">${t('settings_backup_sub')}</div></div><span class="mi-arrow">›</span>
      </button>
    </div>
    <div class="info-section">
      <button class="menu-item" onclick="copySession()">
        <span class="mi-icon">${IC.copy}</span><div class="mi-body"><div class="mi-title">${t('settings_copy_session')}</div><div class="mi-sub">Save for later use</div></div>
      </button>
      <button class="menu-item danger" onclick="doLogout()">
        <span class="mi-icon red">${IC.logout}</span><div class="mi-body"><div class="mi-title">${t('settings_logout')}</div></div>
      </button>
    </div>
    <div style="padding:16px;text-align:center;color:var(--text3);font-size:12px">
      Zgram v3.2.1 · <a href="https://t.me/zanshin_channel" target="_blank" style="color:var(--blue);text-decoration:none">t.me/zanshin_channel</a>
    </div>`;
  hydrateAvatars($('rpBody'));
}

/* ── PROFILE ───────────────────────────────────────────── */
function renderProfile(){
  const u=S.user||{},name=[u.firstName,u.lastName].filter(Boolean).join(' ')||'Unknown';
  const username=u.username?ltr('@'+u.username):(S.lang==='fa'?'بدون نام کاربری':'No username');
  const phone=u.phone?ltr('+'+u.phone):(S.lang==='fa'?'بدون شماره':'No phone');
  const sessionName=S.sessionLabel||detectLocal(S.session)||'Current session';
  $('rpTitle').textContent=t('profile_title');
  $('rpBody').innerHTML=`
    <div class="profile-screen">
      <section class="profile-hero">
        <div class="profile-hero-orb profile-hero-orb-a"></div>
        <div class="profile-hero-orb profile-hero-orb-b"></div>
        <div class="profile-hero-topline">
          <button class="profile-hero-settings" type="button" onclick="openRp('editProfile')" aria-label="Edit profile">${IC.edit}</button>
          <span class="profile-online"><i></i> ${t('profile_account')}</span>
          <button class="profile-hero-settings" type="button" onclick="openRp('settings')" aria-label="Settings">${IC.settings}</button>
        </div>
        <div class="profile-hero-content">
          <div class="profile-avatar-wrap">
            <div class="profile-hero-avatar">${avatarBlock(u.id, name)}</div>
            <span class="profile-avatar-online" title="${t('profile_connected')}"></span>
          </div>
          <div class="profile-hero-name">${esc(name)}</div>
          <div class="profile-hero-username">${username}</div>
          <div class="profile-hero-phone">${phone}</div>
          ${S.premium?`<span class="profile-premium-pill">✦ ${t('profile_premium_badge')}</span>`:''}
        </div>
        <div class="profile-hero-footer">
          <span>${t('profile_zgram_account')}</span>
          <span class="profile-session-state"><i></i> ${t('profile_connected')}</span>
        </div>
      </section>
      <div class="profile-action-grid">
        <button class="profile-action-tile" onclick="openRp('settings')">
          <span class="profile-action-icon pa-blue">${IC.settings}</span><b>${t('tile_settings')}</b>
        </button>
        <button class="profile-action-tile" onclick="openRp('appearance')">
          <span class="profile-action-icon pa-violet">${IC.palette}</span><b>${t('tile_appearance')}</b>
        </button>
        <button class="profile-action-tile" onclick="openRp('backup')">
          <span class="profile-action-icon pa-green">${IC.download}</span><b>${t('tile_export')}</b>
        </button>
        <button class="profile-action-tile" onclick="openRp('premium')">
          <span class="profile-action-icon pa-gold">${IC.star}</span><b>${t('tile_premium')}</b>
        </button>
      </div>
      <div class="profile-section-heading">${S.lang==='fa'?'اطلاعات شخصی':'Personal information'}</div>
      <section class="profile-info-card">
        <div class="profile-info-row">
          <span class="profile-info-icon pi-blue">${IC.call}</span>
          <div class="profile-info-copy"><b>${phone}</b><small>${S.lang==='fa'?'شماره تلفن':'Phone number'}</small></div>
        </div>
        <div class="profile-info-row">
          <span class="profile-info-icon pi-violet">${IC.person}</span>
          <div class="profile-info-copy"><b>${username}</b><small>${S.lang==='fa'?'نام کاربری':'Username'}</small></div>
        </div>
        <div class="profile-info-row">
          <span class="profile-info-icon pi-green">${IC.id}</span>
          <div class="profile-info-copy"><b>${ltr(u.id||'—')}</b><small>${S.lang==='fa'?'شناسه تلگرام':'Telegram ID'}</small></div>
          <button class="profile-copy-btn" type="button" onclick="navigator.clipboard.writeText('${String(u.id||'').replace(/'/g,"\\'")}').then(()=>toast('ID copied')).catch(()=>toast('Copy unavailable'))" aria-label="Copy ID">${IC.copy}</button>
        </div>
      </section>
      <div class="profile-section-heading">${t('profile_zgram_section')}</div>
      <section class="profile-menu-card">
        <button class="profile-menu-row" onclick="openRp('contacts')">
          <span class="profile-menu-icon pmi-green">${IC.people}</span>
          <span><b>${t('settings_contacts')}</b><small>${t('profile_contacts_sub')}</small></span><i>›</i>
        </button>
        <button class="profile-menu-row" onclick="openRp('sessions')">
          <span class="profile-menu-icon pmi-blue">${IC.phone}</span>
          <span><b>${t('profile_devices')}</b><small>${esc(sessionName)}</small></span><i>›</i>
        </button>
        <button class="profile-menu-row" onclick="openRp('notifications')">
          <span class="profile-menu-icon pmi-orange">${IC.bell}</span>
          <span><b>${t('profile_notif')}</b><small>${t('profile_notif_sub')}</small></span><i>›</i>
        </button>
        <button class="profile-menu-row" onclick="openRp('backup')">
          <span class="profile-menu-icon pmi-violet">${IC.download}</span>
          <span><b>${t('profile_data')}</b><small>${t('profile_data_sub')}</small></span><i>›</i>
        </button>
      </section>
      <div class="profile-credit"><a href="https://t.me/zanshin_channel" target="_blank" rel="noopener">t.me/zanshin_channel</a></div>
    </div>`;
  hydrateAvatars($('rpBody'));
}

/* ── APPEARANCE ─────────────────────────────────────────── */
function renderAppearance(){
  $('rpTitle').textContent='Appearance';
  const themeColors=['#2AABEE','#1a8dc8','#4CAF50','#E53935','#9C27B0','#FF9800','#00BCD4','#607D8B','#795548','#E91E63','#3F51B5','#009688'];
  const wallpapers=[
    {id:'default',label:'Default',color:'#E6EBF0',doodle:false},
    {id:'doodle:#0d2137',label:'Navy Doodle',color:'#0d2137',doodle:true},
    {id:'doodle:#1a3a5c',label:'Blue Doodle',color:'#1a3a5c',doodle:true},
    {id:'doodle:#2d1b33',label:'Purple Doodle',color:'#2d1b33',doodle:true},
    {id:'doodle:#1a3a2e',label:'Forest Doodle',color:'#1a3a2e',doodle:true},
    {id:'#1a1a2e',label:'Dark Blue',color:'#1a1a2e',doodle:false},
    {id:'#1a0a0a',label:'Dark Red',color:'#1a0a0a',doodle:false},
  ];
  const customWallpaper = (S.wallpaper||'').startsWith('data:') ? S.wallpaper : null;
  const fontSizes=[{id:'small',label:'Small',px:'13px'},{id:'medium',label:'Medium',px:'14px'},{id:'large',label:'Large',px:'16px'},{id:'xlarge',label:'X-Large',px:'18px'}];
  $('rpBody').innerHTML=`
    <div class="info-section">
      <div class="tog-row">
        <span class="tog-icon">${IC.palette}</span>
        <div class="tog-info"><div class="tog-title">Dark Mode</div><div class="tog-sub">Switch to dark theme</div></div>
        <label class="tog"><input type="checkbox" id="darkTog" ${S.dark?'checked':''}><div class="tog-track"></div><div class="tog-thumb"></div></label>
      </div>
    </div>
    <div class="section-hdr">Theme Color</div>
    <div class="color-grid">${themeColors.map(c=>`<div class="color-swatch${S.themeColor===c?' selected':''}" style="background:${c}" onclick="setThemeColor('${c}')"></div>`).join('')}</div>
    <div class="section-hdr">Chat Colors</div>
    <div class="appearance-color-row"><label for="bubbleColorInput">Outgoing messages</label><input id="bubbleColorInput" type="color" value="${S.bubbleColor}" aria-label="Outgoing message color"/></div>
    <div class="section-hdr">Font Size</div>
    <div style="padding:0 16px 12px;display:flex;gap:8px;flex-wrap:wrap">
      ${fontSizes.map(f=>`<button onclick="setFontSize('${f.id}')" style="padding:7px 14px;border-radius:20px;border:2px solid ${S.fontSize===f.id?'var(--blue)':'var(--border)'};background:${S.fontSize===f.id?'var(--blue-light)':'transparent'};color:${S.fontSize===f.id?'var(--blue)':'var(--text)'};font-size:${f.px};cursor:pointer;font-family:inherit;transition:all .2s">${f.label}</button>`).join('')}
    </div>
    <div class="section-hdr">Chat Wallpaper</div>
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;padding:0 16px 16px">
      ${wallpapers.map(w=>{
        const sel=S.wallpaper===w.id;
        const bgImg=w.doodle?`background-image:url(${doodlePatternURI()});background-size:48px 48px;`:'';
        return `<div onclick="setWallpaper('${w.id}')" style="background-color:${w.color};${bgImg}border-radius:12px;padding:14px 6px;cursor:pointer;border:3px solid ${sel?'var(--blue)':'transparent'};text-align:center;font-size:11.5px;color:#fff;transition:all .2s;min-height:64px;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:4px;text-shadow:0 1px 3px rgba(0,0,0,.5);position:relative">
          ${w.label}${sel?'<div style="width:18px;height:18px;background:var(--blue);border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:11px;color:#fff;box-shadow:0 1px 4px rgba(0,0,0,.3)">✓</div>':''}
        </div>`;
      }).join('')}
      ${customWallpaper?`<div onclick="setWallpaper(S.wallpaper)" style="background-image:url('${customWallpaper}');background-size:cover;background-position:center;border-radius:12px;padding:14px 6px;cursor:pointer;border:3px solid var(--blue);text-align:center;font-size:11.5px;color:#fff;min-height:64px;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:4px;text-shadow:0 1px 3px rgba(0,0,0,.6);position:relative">
        Custom<div style="width:18px;height:18px;background:var(--blue);border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:11px;color:#fff;box-shadow:0 1px 4px rgba(0,0,0,.3)">✓</div>
      </div>`:''}
    </div>
    <div style="padding:0 16px 20px">
      <button onclick="$('wpUpload').click()" style="width:100%;padding:10px;border:2px dashed var(--border);border-radius:10px;background:transparent;color:var(--text2);font-size:13.5px;cursor:pointer;font-family:inherit;transition:all .2s;display:flex;align-items:center;justify-content:center;gap:6px">
        <span class="backup-cat-icon" style="width:18px;height:18px;display:flex">${IC.photo}</span> ${S.lang==='fa'?'انتخاب از گالری':'Choose from Gallery'}
      </button>
      <input type="file" id="wpUpload" accept="image/*" style="display:none" onchange="uploadWallpaper(this)"/>
    </div>`;
  $('bubbleColorInput')?.addEventListener('input', e=>setBubbleColor(e.target.value));
  $('darkTog').addEventListener('change', e=>{
    S.dark=e.target.checked;
    if(S.dark) document.documentElement.setAttribute('data-dark','');
    else document.documentElement.removeAttribute('data-dark');
    savePrefs(); toast(S.dark?'Dark mode on':'Light mode on');
  });
}
function setThemeColor(hex){S.themeColor=hex;applyThemeColor(hex);savePrefs();renderAppearance();toast('Theme color changed');}
function setBubbleColor(hex){
  if(!/^#[0-9a-f]{6}$/i.test(hex)) return;
  S.bubbleColor=hex;
  document.documentElement.style.setProperty('--bg-bubble-out',hex);
  applyBubbleContrast(hex);
  savePrefs();
}
function setFontSize(size){S.fontSize=size;applyFontSize(size);savePrefs();renderAppearance();toast('Font size changed');}
function setWallpaper(wp){S.wallpaper=wp;applyWallpaper(wp);savePrefs();renderAppearance();toast('Wallpaper changed');}
function uploadWallpaper(input){
  const file=input.files&&input.files[0]; if(!file) return;
  if(!file.type?.startsWith('image/')){toast('Please choose an image file');input.value='';return;}
  if(file.size>1500000){toast('Choose an image smaller than 1.5 MB');input.value='';return;}
  const reader=new FileReader();
  reader.onload=e=>{try{setWallpaper(e.target.result);toast('Custom wallpaper set');}catch(_){toast('Could not save this wallpaper');}};
  reader.onerror=()=>toast('Could not read this image');
  reader.readAsDataURL(file);
}

/* ── LANGUAGE ──────────────────────────────────────────── */
function renderLanguage(){
  $('rpTitle').textContent=t('settings_language');
  const langs=[{id:'en',label:'English',native:'English'},{id:'fa',label:'Persian',native:'فارسی'}];
  $('rpBody').innerHTML=`
    <div style="padding:14px 16px;color:var(--text2);font-size:13px;line-height:1.6">
      Choose the interface language. Chat messages always show in the language they were written in.
    </div>
    <div class="info-section">
      ${langs.map(l=>`
        <button class="menu-item" onclick="setLanguage('${l.id}');renderLanguage()">
          <span class="mi-icon">${S.lang===l.id?IC.mark:IC.globe}</span>
          <div class="mi-body"><div class="mi-title">${l.native}</div><div class="mi-sub">${l.label}</div></div>
          ${S.lang===l.id?`<span style="color:var(--blue)">${IC.mark}</span>`:''}
        </button>`).join('')}
    </div>`;
}

/* ── POWER SAVING ─────────────────────────────────────────── */
function renderPowerSaving(){
  $('rpTitle').textContent=t('settings_power');
  $('rpBody').innerHTML=`
    <div style="padding:14px 16px;color:var(--text2);font-size:13px;line-height:1.6">
      Reduce animations and visual effects to improve performance on slower devices or connections.
    </div>
    <div class="info-section">
      <div class="tog-row">
        <span class="tog-icon">${IC.bell}</span>
        <div class="tog-info"><div class="tog-title">Power Saving Mode</div><div class="tog-sub">Disable transitions and blur effects</div></div>
        <label class="tog"><input type="checkbox" id="powerTog" ${S.powerSaving?'checked':''}><div class="tog-track"></div><div class="tog-thumb"></div></label>
      </div>
    </div>`;
  $('powerTog').addEventListener('change', e=>{
    S.powerSaving=e.target.checked;
    if(S.powerSaving) document.documentElement.setAttribute('data-power-saving','');
    else document.documentElement.removeAttribute('data-power-saving');
    savePrefs(); toast(S.powerSaving?'Power saving on':'Power saving off');
  });
}

/* ── EDIT PROFILE ─────────────────────────────────────────── */
function renderEditProfile(){
  const u=S.user||{};
  $('rpTitle').textContent=t('settings_edit_profile');
  $('rpBody').innerHTML=`
    <div style="display:flex;flex-direction:column;align-items:center;padding:24px 16px 8px">
      <div style="position:relative;width:96px;height:96px">
        <div id="editAvPreview" style="width:96px;height:96px;border-radius:50%;overflow:hidden">${avatarBlock(u.id,[u.firstName,u.lastName].filter(Boolean).join(' '))}</div>
        <button onclick="$('editAvInput').click()" style="position:absolute;bottom:0;right:0;width:32px;height:32px;border-radius:50%;background:var(--blue);border:2px solid var(--bg);color:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer">${IC.camera}</button>
        <input type="file" id="editAvInput" accept="image/*" style="display:none" onchange="uploadProfilePhoto(this)"/>
      </div>
      <div style="font-size:12.5px;color:var(--text3);margin-top:10px">Tap the camera to change your photo</div>
    </div>
    <div class="info-section">
      <div style="padding:12px 16px 4px"><label class="lbl">First name</label><input id="editFirstName" class="inp" value="${esc(u.firstName||'')}"/></div>
      <div style="padding:12px 16px 4px"><label class="lbl">Last name</label><input id="editLastName" class="inp" value="${esc(u.lastName||'')}"/></div>
      <div style="padding:12px 16px 4px"><label class="lbl">Bio</label><textarea id="editAbout" class="inp" rows="3" placeholder="A few words about you">${esc(u.about||'')}</textarea></div>
    </div>
    <div style="padding:16px">
      <button class="btn btn-blue" style="margin-top:0" onclick="saveProfileEdits()">${t('btn_save')}</button>
    </div>
    <div id="editStatus" style="padding:0 16px 16px;font-size:13px;color:var(--text2)"></div>`;
  hydrateAvatars($('editAvPreview'));
}
async function saveProfileEdits(){
  const firstName=$('editFirstName').value.trim(),lastName=$('editLastName').value.trim(),about=$('editAbout').value.trim();
  const status=$('editStatus'); status.textContent='Saving…'; status.style.color='var(--text2)';
  const res=await api('profile/update',{firstName,lastName,about});
  if(res.error){ status.textContent='⚠️ '+res.error; status.style.color='var(--red)'; return; }
  S.user=res.user; localStorage.setItem('tg_user',JSON.stringify(S.user));
  status.textContent='Saved!'; status.style.color='var(--green)';
  toast('Profile updated');
}
async function uploadProfilePhoto(input){
  const file=input.files?.[0]; if(!file) return;
  if(!file.type?.startsWith('image/')){toast('Please choose an image file');input.value='';return;}
  if(file.size>5*1024*1024){toast('Choose an image smaller than 5 MB');input.value='';return;}
  const reader=new FileReader();
  reader.onload=async e=>{
    const base64=e.target.result.split(',')[1];
    toast('Uploading photo…');
    const res=await api('profile/photo',{fileBase64:base64});
    if(res.error){ toast('⚠️ '+res.error); return; }
    if(S.user?.id) S.avatarCache.delete(S.user.id);
    toast('Profile photo updated');
    renderEditProfile();
  };
  reader.readAsDataURL(file);
}

/* ── PRIVACY & SECURITY ──────────────────────────────────── */
async function renderPrivacy(){
  $('rpTitle').textContent=t('settings_privacy');
  $('rpBody').innerHTML='<div class="msg-loading"><div class="spin2"></div> Loading privacy settings…</div>';
  const res=await api('privacy/get');
  if(res.error){
    $('rpBody').innerHTML=`<div style="padding:28px;text-align:center;color:var(--red);font-size:13.5px">${esc(res.error)}</div>`;
    return;
  }
  S.privacy=res.privacy||{};
  const opt=(key,label,sub)=>{
    const cur=S.privacy[key]||'everyone';
    const labels={everyone:'Everyone',contacts:'My Contacts',nobody:'Nobody'};
    return `
    <div class="info-row" onclick="cyclePrivacy('${key}')" style="cursor:pointer">
      <span class="info-icon">${IC.key}</span>
      <div class="info-info"><div class="info-val">${label}</div><div class="info-lbl">${sub} — ${labels[cur]||cur}</div></div>
      <span class="info-action">${IC.edit}</span>
    </div>`;
  };
  $('rpBody').innerHTML=`
    <div class="info-section" style="margin-top:14px">
      <div class="tog-row">
        <span class="tog-icon">${IC.ghost}</span>
        <div class="tog-info"><div class="tog-title">${S.lang==='fa'?'حالت روح (Ghost Mode)':'Ghost Mode'}</div><div class="tog-sub">${S.lang==='fa'?'مخفی‌کردن سریع آخرین بازدید':'Quickly hide your last seen'}</div></div>
        <label class="tog"><input type="checkbox" id="ghostTog" ${S.ghostMode?'checked':''}><div class="tog-track"></div><div class="tog-thumb"></div></label>
      </div>
    </div>
    <div class="section-hdr" style="padding-top:4px">Privacy</div>
    <div class="info-section">
      ${opt('lastSeen','Last Seen & Online','Who can see your last seen time')}
      ${opt('profilePhoto','Profile Photo','Who can see your profile photo')}
      ${opt('forwards','Forwarded Messages','Who sees you as the source')}
      ${opt('calls','Calls','Who can call you')}
      ${opt('about','Bio','Who can see your bio')}
    </div>
    <div class="section-hdr">Security</div>
    <div class="info-section">
      <button class="menu-item" onclick="openRp('blocked')">
        <span class="mi-icon red">${IC.close}</span><div class="mi-body"><div class="mi-title">Blocked Users</div><div class="mi-sub">${S.blocked.length||''} blocked</div></div><span class="mi-arrow">›</span>
      </button>
      <button class="menu-item" onclick="toast('Open the official Telegram app to change your password — Zgram does not handle Two-Step Verification for safety reasons')">
        <span class="mi-icon">${IC.key}</span><div class="mi-body"><div class="mi-title">Two-Step Verification</div><div class="mi-sub">Manage in the official Telegram app</div></div>
      </button>
      <button class="menu-item" onclick="openRp('sessions')">
        <span class="mi-icon">${IC.phone}</span><div class="mi-body"><div class="mi-title">Active Sessions</div></div><span class="mi-arrow">›</span>
      </button>
    </div>
    <div style="padding:0 16px 16px;font-size:12.5px;color:var(--text3);line-height:1.6">
      These settings change your real Telegram account privacy and apply everywhere, including the official app.
    </div>`;
  $('ghostTog').addEventListener('change', async e=>{
    const ok=await toggleGhostMode(e.target.checked);
    if(!ok) e.target.checked=!e.target.checked;
    else renderPrivacy();
  });
}
async function cyclePrivacy(key){
  const order=['everyone','contacts','nobody'];
  const cur=S.privacy?.[key]||'everyone';
  const next=order[(order.indexOf(cur)+1)%order.length];
  toast('Updating…');
  const res=await api('privacy/set',{key,value:next});
  if(res.error){ toast('⚠️ '+res.error); return; }
  S.privacy[key]=next; renderPrivacy();
}
async function renderBlocked(){
  $('rpTitle').textContent=t('title_blocked');
  $('rpBody').innerHTML='<div class="msg-loading"><div class="spin2"></div> Loading…</div>';
  const res=await api('blocked');
  if(res.error){ $('rpBody').innerHTML=`<div style="padding:28px;text-align:center;color:var(--red);font-size:13.5px">${esc(res.error)}</div>`; return; }
  S.blocked=res.blocked||[];
  if(!S.blocked.length){ $('rpBody').innerHTML=`<div style="padding:28px;text-align:center;color:var(--text3);font-size:14px">No blocked users</div>`; return; }
  $('rpBody').innerHTML=S.blocked.map(u=>{
    const name=[u.firstName,u.lastName].filter(Boolean).join(' ')||u.username||'Unknown';
    return `<div class="contact-item">
      <div class="contact-av">${avatarBlock(u.id,name)}</div>
      <div class="contact-info"><div class="contact-name">${esc(name)}</div><div class="contact-phone">${u.username?ltr('@'+u.username):''}</div></div>
      <button onclick="unblockUser('${u.id}')" style="background:var(--blue-light);color:var(--blue);border:none;padding:6px 14px;border-radius:14px;font-size:13px;cursor:pointer;font-family:inherit;font-weight:600">Unblock</button>
    </div>`;
  }).join('');
  hydrateAvatars($('rpBody'));
}
async function unblockUser(id){
  const res=await api('blocked/toggle',{peerId:id,block:false});
  if(res.error){ toast('⚠️ '+res.error); return; }
  toast('Unblocked'); renderBlocked();
}

// an on-by-default switch stored on this device
function prefBox(key){ return `<input type="checkbox" ${localStorage.getItem(key)!=='0'?'checked':''} onchange="localStorage.setItem('${key}',this.checked?'1':'0')">`; }

/* ── DATA AND STORAGE ─────────────────────────────────────── */
function renderDataStorage(){
  $('rpTitle').textContent=t('settings_data');
  const counts={user:0,group:0,channel:0,bot:0};
  S.dialogs.forEach(d=>{ if(counts[d.type]!==undefined) counts[d.type]++; });
  $('rpBody').innerHTML=`
    <div class="section-hdr" style="padding-top:14px">Storage Overview</div>
    <div class="info-section">
      <div class="info-row"><span class="info-icon">${IC.person}</span><div class="info-info"><div class="info-val">${counts.user}</div><div class="info-lbl">Private chats</div></div></div>
      <div class="info-row"><span class="info-icon">${IC.people}</span><div class="info-info"><div class="info-val">${counts.group}</div><div class="info-lbl">Groups</div></div></div>
      <div class="info-row"><span class="info-icon">${IC.forward}</span><div class="info-info"><div class="info-val">${counts.channel}</div><div class="info-lbl">Channels</div></div></div>
      <div class="info-row"><span class="info-icon">${IC.chat}</span><div class="info-info"><div class="info-val">${counts.bot}</div><div class="info-lbl">Bots</div></div></div>
    </div>
    <div class="section-hdr">Auto-Download Media</div>
    <div style="padding:4px 16px 14px">
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px">
        <span style="font-size:14px;color:var(--text)">Maximum file size</span>
        <span style="font-size:14px;color:var(--blue);font-weight:600" id="autoDlLabel">${S.autoDownloadMaxMB} MB</span>
      </div>
      <input type="range" min="1" max="100" step="1" value="${S.autoDownloadMaxMB}" id="autoDlSlider" style="width:100%;accent-color:var(--blue)"/>
      <div style="font-size:12.5px;color:var(--text3);margin-top:6px">Media larger than this is skipped in backups unless you choose otherwise.</div>
    </div>
    <div class="info-section">
      <div class="tog-row">
        <span class="tog-icon">${IC.photo}</span>
        <div class="tog-info"><div class="tog-title">Download photos automatically</div></div>
        <label class="tog">${prefBox('zg_autodl_photos')}<div class="tog-track"></div><div class="tog-thumb"></div></label>
      </div>
    </div>`;
  $('autoDlSlider').addEventListener('input', e=>{
    S.autoDownloadMaxMB=parseInt(e.target.value,10); $('autoDlLabel').textContent=S.autoDownloadMaxMB+' MB'; savePrefs();
  });
}

/* ── CHAT FOLDERS ─────────────────────────────────────────── */
async function renderFolders(){
  $('rpTitle').textContent=t('settings_folders');
  $('rpBody').innerHTML='<div class="msg-loading"><div class="spin2"></div> Loading folders…</div>';
  const res=await api('folders');
  if(res.error){ $('rpBody').innerHTML=`<div style="padding:28px;text-align:center;color:var(--red);font-size:13.5px">${esc(res.error)}</div>`; return; }
  const folders=res.folders||[];
  if(!folders.length){
    $('rpBody').innerHTML=`<div style="padding:28px;text-align:center;color:var(--text3);font-size:14px">No custom folders yet.<br><span style="font-size:12.5px">Create folders in the official Telegram app — they'll show up here.</span></div>`;
    return;
  }
  $('rpBody').innerHTML=`<div style="padding:12px 16px 6px;font-size:13px;color:var(--text2)">Your real chat folders, synced from Telegram.</div>` +
    folders.map(f=>`
      <div class="info-row">
        <span class="info-icon" style="font-size:18px">${f.emoji}</span>
        <div class="info-info"><div class="info-val">${esc(f.title)}</div><div class="info-lbl">${f.includedCount} chats${f.pinnedCount?` · ${f.pinnedCount} pinned`:''}</div></div>
      </div>`).join('');
}

/* ── MULTI-ACCOUNT MANAGEMENT ─────────────────────────────── */
const ACCOUNTS_KEY='zg_accounts';
function getAccounts(){ try{ return JSON.parse(localStorage.getItem(ACCOUNTS_KEY)||'[]'); }catch(_){ return []; } }
function saveAccounts(list){ localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(list)); }
function registerCurrentAccount(){
  if(!S.session || !S.user) return;
  const list=getAccounts();
  const idx=list.findIndex(a=>a.session===S.session);
  const entry={session:S.session, user:S.user};
  if(idx===-1) list.push(entry); else list[idx]=entry;
  saveAccounts(list);
}
async function switchAccount(session){
  const list=getAccounts();
  const acc=list.find(a=>a.session===session);
  if(!acc){ toast('Account not found'); return; }
  if(S.pollTimer) clearInterval(S.pollTimer);
  S.session=acc.session; S.user=acc.user;
  S.dialogs=[]; S.messages={}; S.activeChat=null; S.activeChatObj=null; S.avatarCache.clear();
  localStorage.setItem('tg_session', acc.session);
  localStorage.setItem('tg_user', JSON.stringify(acc.user));
  toast((S.lang==='fa'?'در حال تعویض به ':'Switching to ')+[acc.user.firstName,acc.user.lastName].filter(Boolean).join(' '));
  await initApp();
}
async function addAccountFlow(){
  openModal(S.lang==='fa'?'افزودن حساب':'Add Account',
    `<label class="lbl">${S.lang==='fa'?'Session String حساب دیگر':'Session string for the other account'}</label>
     <textarea id="newAccSession" class="inp" rows="4" placeholder="BQA… / 1ApW… / 1Bk5…"></textarea>
     <div id="newAccErr" style="color:var(--red);font-size:12.5px;margin-top:6px"></div>`,
    `<button class="modal-btn secondary" onclick="closeModal()">${t('btn_cancel')}</button>
     <button class="modal-btn" onclick="confirmAddAccount()">${S.lang==='fa'?'افزودن':'Add'}</button>`
  );
}
async function confirmAddAccount(){
  const sess=$('newAccSession').value.trim();
  const errBox=$('newAccErr');
  if(!sess){ errBox.textContent=S.lang==='fa'?'Session را وارد کنید':'Enter a session string'; return; }
  if(getAccounts().some(a=>a.session===sess)){ errBox.textContent=S.lang==='fa'?'این حساب قبلاً اضافه شده':'This account is already added'; return; }
  errBox.textContent=S.lang==='fa'?'در حال بررسی…':'Verifying…';
  try{
    const r=await fetch(API_BASE+'/api/me',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({sessionString:sess})}).then(r=>r.json());
    if(r.error){ errBox.textContent=r.error; return; }
    const list=getAccounts(); list.push({session:sess, user:r.user}); saveAccounts(list);
    closeModal();
    toast(S.lang==='fa'?'حساب اضافه شد':'Account added');
    renderAccounts();
  }catch(e){ errBox.textContent='Network error: '+e.message; }
}
function removeAccount(session){
  if(session===S.session){ toast(S.lang==='fa'?'ابتدا به حساب دیگری بروید':'Switch to another account first'); return; }
  const list=getAccounts().filter(a=>a.session!==session);
  saveAccounts(list); renderAccounts();
}
function renderAccounts(){
  $('rpTitle').textContent=S.lang==='fa'?'حساب‌ها':'Accounts';
  if(S.user) registerCurrentAccount();
  const list=getAccounts();
  $('rpBody').innerHTML=`
    <div style="padding:14px 16px;color:var(--text2);font-size:13px;line-height:1.6">
      ${S.lang==='fa'?'بین چند حساب تلگرام بدون نیاز به خروج جابه‌جا شوید.':'Switch between multiple Telegram accounts without logging out.'}
    </div>
    <div class="info-section">
      ${list.map(a=>{
        const name=[a.user.firstName,a.user.lastName].filter(Boolean).join(' ')||'Unknown';
        const active=a.session===S.session;
        return `<div class="contact-item" style="${active?'background:var(--blue-light)':''}">
          <div class="contact-av">${avatarBlock(a.user.id, name)}</div>
          <div class="contact-info" style="cursor:pointer" onclick="${active?'':`switchAccount('${a.session.replace(/'/g,"\\'")}')`}">
            <div class="contact-name">${esc(name)} ${active?'· '+(S.lang==='fa'?'فعال':'Active'):''}</div>
            <div class="contact-phone">${a.user.username?'@'+esc(a.user.username):a.user.phone?'+'+esc(a.user.phone):''}</div>
          </div>
          ${active?'':`<button onclick="removeAccount('${a.session.replace(/'/g,"\\'")}')" style="background:none;border:none;color:var(--red);cursor:pointer;padding:6px">${IC.close}</button>`}
        </div>`;
      }).join('')}
    </div>
    <div style="padding:16px">
      <button onclick="addAccountFlow()" style="width:100%;padding:12px;border:2px dashed var(--border);border-radius:11px;background:transparent;color:var(--text2);font-size:14px;cursor:pointer;font-family:inherit;display:flex;align-items:center;justify-content:center;gap:8px">
        <span class="backup-cat-icon" style="width:18px;height:18px">${IC.swap}</span> ${S.lang==='fa'?'افزودن حساب دیگر':'Add Another Account'}
      </button>
    </div>`;
  hydrateAvatars($('rpBody'));
}

/* ── MESSAGE FILTERS ──────────────────────────────────────── */
function renderMessageFilters(){
  $('rpTitle').textContent=S.lang==='fa'?'فیلتر پیام‌ها':'Message Filters';
  $('rpBody').innerHTML=`
    <div style="padding:14px 16px;color:var(--text2);font-size:13px;line-height:1.6">
      ${S.lang==='fa'
        ? 'پیام‌های دریافتی حاوی این کلمات به‌صورت پنهان نشان داده می‌شوند تا با لمس، آن‌ها را ببینید. این فقط روی نمایش در همین دستگاه اثر می‌گذارد.'
        : 'Incoming messages containing these words are hidden behind a tap-to-reveal placeholder. This only affects how they look on this device.'}
    </div>
    <div style="padding:0 16px 10px;display:flex;gap:8px">
      <input id="filterKeywordInput" class="inp" placeholder="${S.lang==='fa'?'کلمه یا عبارت…':'Word or phrase…'}" style="flex:1"/>
      <button onclick="addMessageFilter()" style="padding:0 18px;border-radius:12px;border:none;background:var(--blue);color:#fff;font-weight:600;cursor:pointer;font-family:inherit">${S.lang==='fa'?'افزودن':'Add'}</button>
    </div>
    <div class="info-section" id="filterListBody">
      ${S.messageFilters.length ? S.messageFilters.map((k,i)=>`
        <div class="info-row">
          <span class="info-icon">${IC.filter}</span>
          <div class="info-info"><div class="info-val">${esc(k)}</div></div>
          <span class="info-action" onclick="removeMessageFilter(${i})">${IC.close}</span>
        </div>`).join('') : `<div style="padding:20px 16px;text-align:center;color:var(--text3);font-size:13.5px">${S.lang==='fa'?'فیلتری اضافه نشده':'No filters added yet'}</div>`}
    </div>`;
  $('filterKeywordInput').addEventListener('keydown', e=>{ if(e.key==='Enter') addMessageFilter(); });
}
function addMessageFilter(){
  const inp=$('filterKeywordInput'), val=inp.value.trim();
  if(!val) return;
  if(S.messageFilters.some(k=>k.toLowerCase()===val.toLowerCase())){ toast(S.lang==='fa'?'قبلاً اضافه شده':'Already added'); return; }
  S.messageFilters.push(val); savePrefs(); renderMessageFilters();
}
function removeMessageFilter(i){
  S.messageFilters.splice(i,1); savePrefs(); renderMessageFilters();
}

/* ── GHOST MODE (quick shortcut over real, existing privacy settings) ── */
async function toggleGhostMode(enabled){
  if(enabled){
    const cur=await api('privacy/get');
    S.ghostPrevLastSeen = cur?.privacy?.lastSeen || 'everyone';
    const res=await api('privacy/set',{key:'lastSeen', value:'nobody'});
    if(res.error){ toast('⚠️ '+res.error); return false; }
  }else{
    const restore = S.ghostPrevLastSeen || 'contacts';
    const res=await api('privacy/set',{key:'lastSeen', value:restore});
    if(res.error){ toast('⚠️ '+res.error); return false; }
  }
  S.ghostMode=enabled; savePrefs();
  toast(enabled ? (S.lang==='fa'?'حالت روح فعال شد — آخرین بازدید مخفی است':'Ghost mode on — last seen hidden')
                : (S.lang==='fa'?'حالت روح خاموش شد':'Ghost mode off'));
  return true;
}

/* ── NOTIFICATIONS ──────────────────────────────────────── */
function renderNotifications(){
  $('rpTitle').textContent=t('title_notifications');
  $('rpBody').innerHTML=`
    <div class="info-section">
      <div class="tog-row">
        <span class="tog-icon">${IC.bell}</span>
        <div class="tog-info"><div class="tog-title">Notifications</div><div class="tog-sub">Show message notifications</div></div>
        <label class="tog"><input type="checkbox" ${S.notifications?'checked':''} onchange="S.notifications=this.checked;savePrefs();toast(this.checked?'Notifications on':'Notifications off')"><div class="tog-track"></div><div class="tog-thumb"></div></label>
      </div>
      <div class="tog-row">
        <span class="tog-icon">${IC.unmute}</span>
        <div class="tog-info"><div class="tog-title">Sound</div><div class="tog-sub">Play notification sound</div></div>
        <label class="tog"><input type="checkbox" ${S.soundEnabled?'checked':''} onchange="S.soundEnabled=this.checked;savePrefs()"><div class="tog-track"></div><div class="tog-thumb"></div></label>
      </div>
      <div class="tog-row">
        <span class="tog-icon">${IC.chat}</span>
        <div class="tog-info"><div class="tog-title">Message Preview</div><div class="tog-sub">Show text in notifications</div></div>
        <label class="tog">${prefBox('zg_n_preview')}<div class="tog-track"></div><div class="tog-thumb"></div></label>
      </div>
    </div>
    <div class="info-section">
      <div class="section-hdr" style="padding-top:8px">Groups & Channels</div>
      <div class="tog-row">
        <span class="tog-icon">${IC.people}</span>
        <div class="tog-info"><div class="tog-title">Group Messages</div></div>
        <label class="tog">${prefBox('zg_n_group')}<div class="tog-track"></div><div class="tog-thumb"></div></label>
      </div>
      <div class="tog-row">
        <span class="tog-icon">${IC.forward}</span>
        <div class="tog-info"><div class="tog-title">Channel Posts</div></div>
        <label class="tog">${prefBox('zg_n_channel')}<div class="tog-track"></div><div class="tog-thumb"></div></label>
      </div>
    </div>`;
}

/* ── PREMIUM ─────────────────────────────────────────────── */
function renderPremium(){
  $('rpTitle').textContent=t('title_premium');
  const features=[
    {icon:IC.file2,name:'Increased File Size',desc:'Upload files up to 4 GB'},
    {icon:IC.sparkle,name:'Animated Emoji',desc:'Send animated emoji in chats'},
    {icon:IC.noads,name:'No Ads',desc:'Completely ad-free experience'},
    {icon:IC.bookmark,name:'Infinite Bookmarks',desc:'Save unlimited messages'},
    {icon:IC.mic2,name:'Voice-to-Text',desc:'Transcribe voice messages'},
    {icon:IC.pin2,name:'4 Pinned Chats',desc:'Pin up to 4 chats'},
    {icon:IC.themes,name:'Exclusive Themes',desc:'Premium chat themes'},
    {icon:IC.speed,name:'Faster Downloads',desc:'Priority download speeds'},
    {icon:IC.unlock,name:'No Restrictions',desc:'Access from anywhere'},
    {icon:IC.textlen,name:'Longer Messages',desc:'Up to 16,000 characters'},
  ];
  $('rpBody').innerHTML=`
    <div class="premium-toggle">
      <span class="pt-label">${IC.star} Zgram Premium</span>
      <label class="tog"><input type="checkbox" id="premiumTog" ${S.premium?'checked':''}><div class="tog-track" style="background:${S.premium?'rgba(255,255,255,.4)':''}"></div><div class="tog-thumb"></div></label>
    </div>
    <div style="padding:12px 16px;color:var(--text2);font-size:13px;line-height:1.6">
      Zgram Premium gives you access to exclusive features built into the app — no payment needed.
    </div>
    ${features.map(f=>`
      <div class="premium-feature">
        <div class="premium-feature-icon">${f.icon}</div>
        <div class="premium-feature-info"><div class="pf-name">${f.name}</div><div class="pf-desc">${f.desc}</div></div>
        <span class="premium-check">${IC.mark}</span>
      </div>`).join('')}`;
  $('premiumTog').addEventListener('change', e=>{
    S.premium=e.target.checked;
    if(S.premium) document.documentElement.setAttribute('data-premium','');
    else document.documentElement.removeAttribute('data-premium');
    savePrefs(); toast(S.premium?'Premium activated!':'Premium deactivated');
  });
}

/* ── SESSIONS (live from Telegram account) ─────────────── */
function platformIcon(platform=''){
  const p=platform.toLowerCase();
  if(p.includes('android')||p.includes('ios')) return IC.phone;
  return IC.phone;
}
function fmtLastActive(ts){
  if(!ts) return 'Unknown';
  const diff=(Date.now()/1000)-ts;
  if(diff<60) return 'just now';
  if(diff<3600) return Math.floor(diff/60)+' min ago';
  if(diff<86400) return Math.floor(diff/3600)+' hours ago';
  if(diff<2592000) return Math.floor(diff/86400)+' days ago';
  return new Date(ts*1000).toLocaleDateString('en',{day:'numeric',month:'short',year:'numeric'});
}
async function renderSessions(){
  $('rpTitle').textContent=t('title_sessions');
  $('rpBody').innerHTML=`<div class="msg-loading"><div class="spin2"></div> Loading sessions…</div>`;

  const res = await api('sessions');
  if(res.error){
    $('rpBody').innerHTML=`
      <div style="padding:28px;text-align:center;color:var(--red);font-size:13.5px;line-height:1.6">
        Could not load sessions.<br><span style="color:var(--text3);font-size:12.5px">${esc(res.error)}</span>
      </div>`;
    return;
  }

  S.sessions = res.sessions || [];
  const current = S.sessions.find(s=>s.current);
  const others  = S.sessions.filter(s=>!s.current);

  const renderCard = s => `
    <div class="session-card${s.current?' current':''}" data-hash="${s.hash}">
      <div class="session-card-top">
        <div class="session-card-icon">${platformIcon(s.platform)}</div>
        <div class="session-card-info">
          <div class="session-card-name">${esc(s.appName||'Unknown app')} ${s.appVersion?esc(s.appVersion):''}</div>
          <div class="session-card-device">${esc(s.deviceModel||'')}${s.platform?' · '+esc(s.platform):''}${s.systemVersion?' '+esc(s.systemVersion):''}</div>
        </div>
        ${s.current?'<span style="color:var(--green);font-size:12px;font-weight:600;flex-shrink:0">Current</span>'
                   :`<button onclick="terminateSession('${s.hash}')" style="background:none;border:none;color:var(--red);cursor:pointer;flex-shrink:0;padding:6px;border-radius:50%;display:flex" title="Terminate">${IC.close}</button>`}
      </div>
      <div class="session-card-meta">
        <span>${fmtLastActive(s.dateActive)}</span>
        <span>${esc(s.country||'')}${s.ip?' · '+ltr(s.ip):''}</span>
      </div>
    </div>`;

  $('rpBody').innerHTML = `
    <div style="padding:12px 16px 6px;font-size:13px;color:var(--text2)">
      These are all devices currently logged into this Telegram account.
    </div>
    ${current ? renderCard(current) : ''}
    ${others.length ? `<div style="padding:4px 16px 12px"><button id="zgTermAll" onclick="terminateAllSessions()" style="width:100%;padding:13px;background:var(--red);color:#fff;border:none;border-radius:12px;font-size:14.5px;font-weight:700;cursor:pointer;font-family:inherit">${S.lang==='fa'?'پایان همه‌ی نشست‌های دیگر':'Terminate All Other Sessions'}</button></div>` : ''}
    ${others.length ? `<div class="section-hdr">Other Sessions (${others.length})</div>${others.map(renderCard).join('')}` : `
      <div style="padding:20px 16px;color:var(--text3);font-size:13.5px;text-align:center">
        No other active sessions.
      </div>`}
    <div class="section-hdr">Export</div>
    <div style="padding:0 16px 8px;font-size:12px;color:var(--text3);line-height:1.5">
      Exports device, location and activity details for every session above — including others, not just this one. Telegram never lets any app read another device's actual login key, so that part can't be included; terminating a session remotely (below) is the real equivalent of "logging it out".
    </div>
    <div style="padding:0 16px 10px;display:flex;gap:8px">
      <button onclick="copySessionsAsText()" style="flex:1;padding:11px;background:var(--bg2);color:var(--text);border:1.5px solid var(--border);border-radius:11px;font-size:13.5px;font-weight:600;cursor:pointer;font-family:inherit;display:flex;align-items:center;justify-content:center;gap:6px">${IC.copy} Copy as Text</button>
      <button onclick="downloadSessionsFile()" style="flex:1;padding:11px;background:var(--bg2);color:var(--text);border:1.5px solid var(--border);border-radius:11px;font-size:13.5px;font-weight:600;cursor:pointer;font-family:inherit;display:flex;align-items:center;justify-content:center;gap:6px">${IC.download} Download File</button>
    </div>
    ${others.length ? `
    <div style="padding:6px 16px 16px">
      <button onclick="terminateAllSessions()" style="width:100%;padding:12px;background:var(--red);color:#fff;border:none;border-radius:11px;font-size:14.5px;font-weight:600;cursor:pointer;font-family:inherit">
        Terminate All Other Sessions
      </button>
    </div>` : ''}`;
}
function formatSessionsAsText(){
  const lines=[`Zgram — Active Sessions Export`,`Exported: ${new Date().toLocaleString()}`,``];
  S.sessions.forEach((s,i)=>{
    lines.push(`${i+1}. ${s.appName||'Unknown app'} ${s.appVersion||''}${s.current?' (Current session)':''}`);
    lines.push(`   Device: ${s.deviceModel||'—'} · ${s.platform||''} ${s.systemVersion||''}`);
    lines.push(`   Location: ${s.country||'—'}${s.ip?' · '+s.ip:''}`);
    lines.push(`   Last active: ${s.dateActive?new Date(s.dateActive*1000).toLocaleString():'—'}`);
    lines.push(`   Created: ${s.dateCreated?new Date(s.dateCreated*1000).toLocaleString():'—'}`);
    lines.push('');
  });
  lines.push('Generated by Zgram · t.me/zanshin_channel');
  return lines.join('\n');
}
function copySessionsAsText(){
  if(!S.sessions.length){ toast('No sessions loaded'); return; }
  navigator.clipboard.writeText(formatSessionsAsText()).then(()=>toast('Sessions copied as text')).catch(()=>toast('Copy failed'));
}
function downloadSessionsFile(){
  if(!S.sessions.length){ toast('No sessions loaded'); return; }
  const text=formatSessionsAsText();
  const blob=new Blob([text],{type:'text/plain;charset=utf-8'});
  ZG.saveFile(blob,`zgram-sessions-${new Date().toISOString().slice(0,10)}.txt`);
}
async function terminateSession(hash){
  if(!(await ZG.confirm((S.lang==='fa'?'پایان نشست':'Terminate session'),(S.lang==='fa'?'این دستگاه بلافاصله از حساب خارج می‌شود.':'This device will be logged out immediately.'),(S.lang==='fa'?'پایان نشست':'Terminate'),true))) return;
  const res = await api('sessions/terminate', { hash });
  if(res.error){ toast('⚠️ '+(/FRESH/.test(res.error)?(S.lang==='fa'?'نشست تازه است؛ ۲۴ ساعت بعد از ورود می‌توانید نشست‌های دیگر را ببندید':'This session is too new — Telegram allows this 24 hours after login'):res.error)); return; }
  toast(S.lang==='fa'?'نشست بسته شد':'Session terminated');
  renderSessions();
}
async function terminateAllSessions(){
  if(!(await ZG.confirm((S.lang==='fa'?'پایان همه‌ی نشست‌های دیگر':'Terminate all other sessions'),(S.lang==='fa'?'همه‌ی دستگاه‌های دیگر از این حساب خارج می‌شوند. همین دستگاه وارد می‌ماند.':'Every other device using this account will be logged out. This device stays signed in.'),(S.lang==='fa'?'پایان همه':'Terminate all'),true))) return;
  const before = S.sessions.filter(s=>!s.current).length;
  let res = await api('sessions/terminate-others', {});
  if(res.error){
    // fallback: one by one (also gives per-session errors)
    let ok = 0, last = '';
    for(const s of S.sessions.filter(x=>!x.current)){ const r = await api('sessions/terminate', { hash: s.hash }); if(!r.error) ok++; else last = r.error; }
    if(!ok && last){ toast('⚠️ '+(/FRESH/.test(last)?(S.lang==='fa'?'نشست تازه است؛ ۲۴ ساعت بعد از ورود می‌توانید نشست‌های دیگر را ببندید':'This session is too new — Telegram allows this 24 hours after login'):last)); return; }
  }
  toast(S.lang==='fa'?`${before} نشست بسته شد`:`${before} session(s) terminated`);
  renderSessions();
}

/* ── CONTACTS ──────────────────────────────────────────── */
async function renderContacts(){
  $('rpTitle').textContent=t('title_contacts');
  $('rpBody').innerHTML=`<div class="msg-loading"><div class="spin2"></div> Loading contacts…</div>`;
  const res=await api('contacts');
  let contacts=res.contacts||[];
  if(!contacts.length) contacts=S.dialogs.filter(d=>d.type==='user').map(d=>({name:d.name,id:d.id}));
  if(!contacts.length){$('rpBody').innerHTML='<div style="padding:28px;text-align:center;color:var(--text3)">No contacts found</div>';return;}
  contacts.sort((a,b)=>(a.name||'').localeCompare(b.name||''));
  let html=`<div style="padding:8px 14px"><input placeholder="Search contacts…" oninput="filterContacts(this.value)" style="width:100%;padding:8px 12px;border:1.5px solid var(--border);border-radius:20px;font-size:14px;outline:none;background:var(--bg-input);color:var(--text);font-family:inherit;transition:border-color .2s" onfocus="this.style.borderColor='var(--blue)'" onblur="this.style.borderColor='var(--border)'"/></div>
    <div id="contactsList">`;
  let lastLetter='';
  for(const c of contacts){
    const first=(c.name||'?')[0].toUpperCase();
    if(first!==lastLetter){lastLetter=first;html+=`<div class="sb-section-hdr">${first}</div>`;}
    html+=`<div class="contact-item" onclick="openChat('${c.id}');$('rp').classList.remove('open')">
      <div class="contact-av">${avatarBlock(c.id, c.name)}</div>
      <div class="contact-info">
        <div class="contact-name">${esc(c.name)}</div>
        <div class="contact-phone">${c.phone?ltr('+'+c.phone):c.username?ltr('@'+c.username):'Telegram'}</div>
      </div>
    </div>`;
  }
  html+='</div>';
  $('rpBody').innerHTML=html;
  hydrateAvatars($('rpBody'));
}
function filterContacts(q){
  const list=$('contactsList');if(!list)return;
  list.querySelectorAll('.contact-item').forEach(el=>{el.style.display=el.textContent.toLowerCase().includes(q.toLowerCase())?'':'none';});
}

/* ── BACKUP ─ categorized by chat type, with real media & device export ── */
const BACKUP_CATS=[
  {key:'user',    label:'Private Chats', icon:IC.person},
  {key:'group',   label:'Groups',        icon:IC.people},
  {key:'channel', label:'Channels',      icon:IC.forward},
  {key:'bot',     label:'Bots',          icon:IC.chat},
];
function renderBackup(){
  $('rpTitle').textContent=t('title_backup');
  window._msgLimit = window._msgLimit ?? 100;
  window._bkMediaMB = window._bkMediaMB ?? S.autoDownloadMaxMB ?? 10;

  const sections=BACKUP_CATS.map(cat=>{
    const items=S.dialogs.filter(d=>d.type===cat.key);
    if(!items.length) return '';
    return `
    <div class="backup-cat" data-cat="${cat.key}" style="border-bottom:1px solid var(--border)">
      <label style="display:flex;align-items:center;gap:10px;padding:12px 16px;cursor:pointer;background:var(--bg2)">
        <input type="checkbox" class="backup-cat-all" data-cat="${cat.key}" style="width:17px;height:17px;cursor:pointer;accent-color:var(--blue)" onchange="toggleBackupCategory('${cat.key}',this.checked)"/>
        <span class="backup-cat-icon" style="color:var(--blue);display:flex;width:20px;height:20px;flex-shrink:0">${cat.icon}</span>
        <span style="flex:1;font-size:14.5px;font-weight:600;color:var(--text)">${cat.label}</span>
        <span style="font-size:12.5px;color:var(--text3)">${items.length}</span>
      </label>
      <div style="max-height:180px;overflow-y:auto">
        ${items.map(d=>`
          <label style="display:flex;align-items:center;gap:10px;padding:8px 16px 8px 40px;cursor:pointer" onmouseover="this.style.background='var(--bg2)'" onmouseout="this.style.background=''">
            <input type="checkbox" value="${d.id}" class="backup-chat-chk" data-cat="${cat.key}" style="width:16px;height:16px;cursor:pointer;accent-color:var(--blue)"/>
            <span style="font-size:13.5px;color:var(--text);overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(d.name)}</span>
          </label>`).join('')}
      </div>
    </div>`;
  }).join('');

  $('rpBody').innerHTML=`
    <div style="padding:14px 16px;color:var(--text2);font-size:13.5px;line-height:1.6">
      Export your chats, contacts, media, and devices as a beautiful HTML file that looks just like the real app — open it anytime, even offline.
    </div>
    <div class="section-hdr">What to Export</div>
    <div class="info-section">
      <label class="tog-row" style="cursor:pointer">
        <span class="tog-icon">${IC.chat}</span>
        <div class="tog-info"><div class="tog-title">Messages</div><div class="tog-sub">Full conversations, exactly as shown in the app</div></div>
        <label class="tog"><input type="checkbox" id="bkMsgs" checked><div class="tog-track"></div><div class="tog-thumb"></div></label>
      </label>
      <label class="tog-row" style="cursor:pointer">
        <span class="tog-icon">${IC.photo}</span>
        <div class="tog-info"><div class="tog-title">Media in Messages</div><div class="tog-sub">Photos, videos & files under the size limit below</div></div>
        <label class="tog"><input type="checkbox" id="bkMedia"><div class="tog-track"></div><div class="tog-thumb"></div></label>
      </label>
      <label class="tog-row" style="cursor:pointer">
        <span class="tog-icon">${IC.people}</span>
        <div class="tog-info"><div class="tog-title">Contacts</div><div class="tog-sub">Your contact list</div></div>
        <label class="tog"><input type="checkbox" id="bkContacts" checked><div class="tog-track"></div><div class="tog-thumb"></div></label>
      </label>
      <label class="tog-row" style="cursor:pointer">
        <span class="tog-icon">${IC.id}</span>
        <div class="tog-info"><div class="tog-title">Chat List</div><div class="tog-sub">All dialog names & dates</div></div>
        <label class="tog"><input type="checkbox" id="bkList" checked><div class="tog-track"></div><div class="tog-thumb"></div></label>
      </label>
      <label class="tog-row" style="cursor:pointer">
        <span class="tog-icon">${IC.phone}</span>
        <div class="tog-info"><div class="tog-title">Devices & Sessions</div><div class="tog-sub">Snapshot of all active sessions on this account</div></div>
        <label class="tog"><input type="checkbox" id="bkSessions"><div class="tog-track"></div><div class="tog-thumb"></div></label>
      </label>
    </div>
    <div class="section-hdr">Media Size Limit</div>
    <div style="padding:4px 16px 14px">
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px">
        <span style="font-size:14px;color:var(--text)">Skip media larger than</span>
        <span style="font-size:14px;color:var(--blue);font-weight:600" id="bkMediaLabel">${window._bkMediaMB} MB</span>
      </div>
      <input type="range" min="1" max="200" step="1" value="${window._bkMediaMB}" id="bkMediaSlider" style="width:100%;accent-color:var(--blue)"/>
      <div style="font-size:12.5px;color:var(--text3);margin-top:6px">Applies per file. Bigger files are listed by name & size but not downloaded.</div>
    </div>
    <div class="section-hdr">Message Limit Per Chat</div>
    <div style="padding:0 16px 12px;display:flex;gap:8px;flex-wrap:wrap" id="msgLimitBtns">
      ${[50,100,500,1000,'All'].map(n=>`<button onclick="setMsgLimit(${n==='All'?-1:n},this)" style="padding:6px 14px;border-radius:16px;border:2px solid var(--border);background:transparent;cursor:pointer;font-family:inherit;font-size:13.5px;color:var(--text);transition:all .2s">${n}</button>`).join('')}
    </div>
    <div class="section-hdr">Select Chats by Type</div>
    <div style="padding:0 0 4px">
      <div style="padding:4px 16px 10px;display:flex;gap:10px">
        <button onclick="qA('.backup-chat-chk').forEach(c=>c.checked=true);qA('.backup-cat-all').forEach(c=>c.checked=true)" style="flex:1;padding:7px;border-radius:8px;border:1px solid var(--border);background:transparent;cursor:pointer;font-size:13px;font-family:inherit;color:var(--text)">Select All</button>
        <button onclick="qA('.backup-chat-chk').forEach(c=>c.checked=false);qA('.backup-cat-all').forEach(c=>c.checked=false)" style="flex:1;padding:7px;border-radius:8px;border:1px solid var(--border);background:transparent;cursor:pointer;font-size:13px;font-family:inherit;color:var(--text)">None</button>
      </div>
      ${sections || '<div style="padding:16px;text-align:center;color:var(--text3);font-size:13.5px">No chats loaded yet</div>'}
    </div>
    <div style="padding:16px">
      <button id="exportBtn" onclick="startBackup()" style="width:100%;padding:13px;background:linear-gradient(135deg,var(--blue),var(--blue-dark));color:#fff;border:none;border-radius:11px;font-size:15px;font-weight:600;cursor:pointer;font-family:inherit;transition:all .2s">
        Export as HTML
      </button>
    </div>
    <div id="backupProgress" style="display:none;padding:0 16px 16px">
      <div style="background:var(--bg3);border-radius:10px;padding:12px;font-size:13px;color:var(--text2);text-align:center" id="backupStatus">Starting export…</div>
      <div style="height:6px;background:var(--bg3);border-radius:3px;margin-top:8px;overflow:hidden"><div id="backupBar" style="height:100%;width:0%;background:var(--blue);transition:width .3s"></div></div>
    </div>`;
  const btns=$('msgLimitBtns')?.querySelectorAll('button');
  const idx=[50,100,500,1000,-1].indexOf(window._msgLimit);
  if(btns?.[idx>=0?idx:1]){const b=btns[idx>=0?idx:1];b.style.borderColor='var(--blue)';b.style.color='var(--blue)';b.style.background='var(--blue-light)';}
  $('bkMediaSlider').addEventListener('input', e=>{ window._bkMediaMB=parseInt(e.target.value,10); $('bkMediaLabel').textContent=window._bkMediaMB+' MB'; });
}
function toggleBackupCategory(cat,checked){
  qA(`.backup-chat-chk[data-cat="${cat}"]`).forEach(c=>c.checked=checked);
}
function setMsgLimit(n,btn){
  window._msgLimit=n;
  btn.closest('#msgLimitBtns').querySelectorAll('button').forEach(b=>{b.style.borderColor='var(--border)';b.style.color='var(--text)';b.style.background='transparent';});
  btn.style.borderColor='var(--blue)'; btn.style.color='var(--blue)'; btn.style.background='var(--blue-light)';
}
function fmtBytes(n){
  if(!n) return '0 B';
  const u=['B','KB','MB','GB'];let i=0;
  while(n>=1024&&i<u.length-1){n/=1024;i++;}
  return n.toFixed(i?1:0)+' '+u[i];
}
async function startBackup(){
  const prog=$('backupProgress'),status=$('backupStatus'),bar=$('backupBar'),exportBtn=$('exportBtn');
  if(!prog||!status||exportBtn.disabled) return;
  const fa=S.lang==='fa', T=(en,f)=>fa?f:en;
  const bkMsgs=$('bkMsgs')?.checked,bkContacts=$('bkContacts')?.checked,bkList=$('bkList')?.checked;
  const bkMedia=$('bkMedia')?.checked,bkSessions=$('bkSessions')?.checked;
  const msgLimit=window._msgLimit||100, mediaCapBytes=(window._bkMediaMB||10)*1024*1024;
  const selectedIds=[...qA('.backup-chat-chk')].filter(c=>c.checked).map(c=>c.value);
  if(!selectedIds.length&&bkMsgs){toast(T('Select at least one chat','حداقل یک چت انتخاب کنید'));return;}
  exportBtn.disabled=true; exportBtn.textContent=T('Exporting…','در حال ساخت بکاپ…'); prog.style.display='block'; status.style.color=''; bar.style.width='2%';
  const u=S.user||{},userName=[u.firstName,u.lastName].filter(Boolean).join(' ')||'Unknown';
  let chatData=[],contactsData=[],sessionsData=[];
  const stat={messages:0,media:0,skipped:0,failed:0}, errors=[];
  try{
    if(bkMsgs){
      for(let i=0;i<selectedIds.length;i++){
        const cid=selectedIds[i],chat=S.dialogs.find(d=>d.id===cid);if(!chat) continue;
        status.textContent=`${T('Fetching','دریافت')} ${chat.name} (${i+1}/${selectedIds.length})…`;
        bar.style.width=Math.round((i/selectedIds.length)*60)+'%';
        // page backwards until the requested amount (or the whole history) is collected
        const want=msgLimit===-1?20000:msgLimit; let messages=[],offsetId;
        while(messages.length<want){
          const res=await api('messages',{chatId:cid,limit:Math.min(100,want-messages.length),offsetId});
          if(res.error){ errors.push(`${chat.name}: ${res.error}`); break; }
          const page=res.messages||[]; if(!page.length) break;
          messages=page.concat(messages); offsetId=Number(page[0].id);
          status.textContent=`${chat.name}: ${messages.length} ${T('messages','پیام')}…`;
        }
        stat.messages+=messages.length;
        if(bkMedia){
          const withMedia=messages.filter(m=>m.media&&m.media.kind!=='webpage');
          for(let j=0;j<withMedia.length;j++){
            const m=withMedia[j];
            status.textContent=`${chat.name}: ${T('media','مدیا')} ${j+1}/${withMedia.length}…`;
            try{
              const mr=await api('media/download',{chatId:cid,msgId:m.id,maxSizeBytes:mediaCapBytes});
              if(mr&&mr.data){ m.mediaData={kind:mr.kind,mimeType:mr.mimeType,fileName:mr.fileName,size:mr.size,data:mr.data}; stat.media++; }
              else if(mr&&mr.skipped){ stat.skipped++; m.mediaSkipped=mr.reason==='too-large'?`Skipped (${fmtBytes(mr.size||0)}, over limit)`:null; }
              else stat.failed++;
            }catch(_){ stat.failed++; }
          }
        }
        chatData.push({chat,messages});
      }
    }
    bar.style.width='70%';
    if(bkContacts){status.textContent=T('Fetching contacts…','دریافت مخاطبین…');const res=await api('contacts');if(res.error) errors.push(res.error);contactsData=res.contacts||S.dialogs.filter(d=>d.type==='user').map(d=>({name:d.name,id:d.id}));}
    bar.style.width='82%';
    if(bkSessions){status.textContent=T('Fetching devices…','دریافت دستگاه‌ها…');const res=await api('sessions');if(res.error) errors.push(res.error);sessionsData=res.sessions||[];}
    bar.style.width='90%';
    status.textContent=T('Building file…','ساخت فایل…');
    const html=buildBackupHTML({user:{name:userName,...u},chats:bkList?S.dialogs:[],chatMessages:chatData,contacts:contactsData,sessions:sessionsData,exportDate:new Date().toLocaleString(),msgLimit});
    const blob=new Blob([html],{type:'text/html;charset=utf-8'});
    const name=`zgram-backup-${new Date().toISOString().slice(0,16).replace(/[:T]/g,'-')}.html`;
    status.textContent=T('Saving file…','در حال ذخیره‌ی فایل…');
    const saved=await ZG.saveFile(blob,name,p=>{ bar.style.width=(90+p*10)+'%'; });
    bar.style.width='100%';
    status.style.color=saved.ok?'var(--green)':'var(--red)';
    status.style.whiteSpace='pre-line';
    status.textContent=[
      saved.ok?T('Backup saved','بکاپ ذخیره شد ✓'):T('Saving failed','ذخیره نشد: ')+(saved.error||''),
      `${name} — ${fmtBytes(blob.size)}`,
      saved.where||'',
      `${T('Chats','چت')}: ${chatData.length} · ${T('Messages','پیام')}: ${stat.messages}`,
      bkMedia?`${T('Media','مدیا')}: ${stat.media} · ${T('skipped','رد شده')}: ${stat.skipped} · ${T('failed','ناموفق')}: ${stat.failed}`:'',
      errors.length?`${T('Errors','خطاها')}: ${errors.slice(0,3).join(' | ')}`:''
    ].filter(Boolean).join('\n');
  }catch(e){
    status.style.color='var(--red)'; status.textContent=T('Backup failed: ','بکاپ ناموفق بود: ')+e.message;
  }finally{
    exportBtn.disabled=false; exportBtn.textContent='Export as HTML';
  }
}

/* ── BACKUP HTML BUILDER — a real mini "app" with neon glow & animation ──── */
function typeLabel(type){ return type==='channel'?'Channel':type==='group'?'Group':type==='bot'?'Bot':'Private'; }
function typeBadgeSVG(type){
  if(type==='channel') return '<svg viewBox="0 0 24 24" width="13" height="13"><path d="M12 11c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm6 1c-1.1 0-2 .9-2 2v4h-2v-3c0-1.1-.9-2-2-2s-2 .9-2 2v3H8v-4c0-1.1-.9-2-2-2s-2 .9-2 2v6h16v-6c0-1.1-.9-2-2-2z"/></svg>';
  if(type==='group')   return '<svg viewBox="0 0 24 24" width="13" height="13"><path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/></svg>';
  if(type==='bot')     return '<svg viewBox="0 0 24 24" width="13" height="13"><path d="M20 9V7c0-1.1-.9-2-2-2h-3c0-1.66-1.34-3-3-3S9 3.34 9 5H6c-1.1 0-2 .9-2 2v2c-1.66 0-3 1.34-3 3s1.34 3 3 3v4c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2v-4c1.66 0 3-1.34 3-3s-1.34-3-3-3z"/></svg>';
  return '<svg viewBox="0 0 24 24" width="13" height="13"><path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"/></svg>';
}
function mediaBlockHTML(m, e2){
  if(m.mediaData){
    const d=m.mediaData, uri=`data:${d.mimeType||'application/octet-stream'};base64,${d.data}`;
    if(d.kind==='photo') return `<div class="msg-media"><img src="${uri}" alt="photo" loading="lazy"/></div>`;
    if(d.kind==='video') return `<div class="msg-media"><video src="${uri}" controls preload="none"></video></div>`;
    if(d.kind==='audio') return `<div class="msg-media"><audio src="${uri}" controls></audio></div>`;
    return `<a class="msg-file" href="${uri}" download="${e2(d.fileName||'file')}"><span class="mf-icon">📄</span><span class="mf-info"><b>${e2(d.fileName||'File')}</b><small>${fmtBytes(d.size)}</small></span></a>`;
  }
  if(m.mediaSkipped) return `<div class="msg-file-skip">${e2(m.mediaSkipped)}</div>`;
  if(m.media) return `<div class="msg-file-skip">${m.media.kind==='photo'?'Photo':m.media.kind==='video'?'Video':m.media.kind==='audio'?'Audio':'File'} not included${m.media.fileName?': '+e2(m.media.fileName):''}</div>`;
  return '';
}
function avatarColorFor(name){
  const COLORS=['#E53935','#D81B60','#8E24AA','#5E35B1','#3949AB','#1E88E5','#039BE5','#00ACC1','#00897B','#43A047','#7CB342','#FB8C00'];
  let h=0; for(const c of String(name||'')) h=(h*31+c.charCodeAt(0))&0xffff;
  return COLORS[h%COLORS.length];
}
function buildBackupHTML({user,chats,chatMessages,contacts,sessions,exportDate,msgLimit}){
  const e2=s=>String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  sessions = sessions || [];
  const totalMediaIncluded = chatMessages.reduce((a,c)=>a+c.messages.filter(m=>m.mediaData).length,0);
  const totalMessages = chatMessages.reduce((a,c)=>a+c.messages.length,0);

  // Build one "chat module" per conversation: a self-contained screen that looks
  // and feels like opening that chat inside the real app (own header, own bubbles).
  const catMeta = { user:{label:'Private Chats',icon:'user'}, group:{label:'Groups',icon:'group'}, channel:{label:'Channels',icon:'channel'}, bot:{label:'Bots',icon:'bot'} };
  const catOrder = ['user','group','channel','bot'];
  const byCat = {}; chatMessages.forEach(cm=>{ const t=cm.chat.type||'user'; (byCat[t]=byCat[t]||[]).push(cm); });

  let navHTML = '';
  let screensHTML = '';
  let firstId = null;
  catOrder.forEach(cat=>{
    const group = byCat[cat]; if(!group || !group.length) return;
    navHTML += `<div class="nav-cat-label">${catMeta[cat].label}</div>`;
    group.forEach(({chat,messages})=>{
      const chatUid = 'chat_' + String(chat.id).replace(/[^a-zA-Z0-9]/g,'_');
      if(!firstId) firstId = chatUid;
      const col = avatarColorFor(chat.name);
      const lastMsg = messages[messages.length-1];
      const preview = lastMsg ? (lastMsg.text || (lastMsg.media ? '📎 Media' : '')) : '';
      navHTML += `
        <button class="nav-item" data-target="${chatUid}" onclick="zOpenChat('${chatUid}')">
          <span class="nav-av" style="background:${col}">${e2((chat.name||'?')[0].toUpperCase())}</span>
          <span class="nav-info">
            <span class="nav-name">${e2(chat.name)}</span>
            <span class="nav-preview">${e2((preview||'').slice(0,42))}</span>
          </span>
          <span class="nav-count">${messages.length}</span>
        </button>`;

      const msgsHtml = messages.map((m,i)=>{
        const isOut=m.out, sender=isOut?user.name:(m.senderName||chat.name);
        const time=new Date(m.date*1000).toLocaleTimeString('en',{hour:'2-digit',minute:'2-digit'});
        const date=new Date(m.date*1000).toLocaleDateString('en',{month:'short',day:'numeric'});
        const sCol = avatarColorFor(sender);
        return `<div class="zmsg ${isOut?'out':'in'}" style="--d:${Math.min(i*18,600)}ms">
          <div class="zbubble">
            ${!isOut && (chat.type==='group'||chat.type==='channel') ?`<div class="zsender" style="color:${sCol}">${e2(sender)}</div>`:''}
            ${mediaBlockHTML(m, e2)}
            ${m.text?`<div class="ztext">${e2(m.text).replace(/\n/g,'<br>').replace(/(https?:\/\/[^\s<>"]+)/g,'<a href="$1" target="_blank">$1</a>')}</div>`:''}
            <div class="ztime">${date} ${time}${isOut?' <span class="zticks">✓✓</span>':''}</div>
          </div>
        </div>`;
      }).join('');

      screensHTML += `
      <section class="chat-screen" id="${chatUid}">
        <header class="chat-screen-hdr">
          <button class="csh-back" onclick="zCloseChat()" aria-label="Back">
            <svg viewBox="0 0 24 24" width="22" height="22"><path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/></svg>
          </button>
          <span class="csh-av" style="background:${col}">${e2((chat.name||'?')[0].toUpperCase())}</span>
          <span class="csh-name">${e2(chat.name)} ${typeBadgeSVG(chat.type)}</span>
        </header>
        <div class="chat-screen-body">${msgsHtml || '<p class="no-msgs">No messages</p>'}</div>
      </section>`;
    });
  });

  const chatListHTML = chats.length ? `
    <section class="panel" data-reveal>
      <h2><span class="dot"></span>Chat List <em>${chats.length}</em></h2>
      <div class="tbl-wrap"><table>
        <tr><th>Name</th><th>Type</th><th>Unread</th><th>Last Message</th><th>Last Active</th></tr>
        ${chats.map(c=>`<tr>
          <td><strong>${e2(c.name)}</strong></td>
          <td class="muted">${typeBadgeSVG(c.type)} ${typeLabel(c.type)}</td>
          <td>${c.unreadCount||0}</td>
          <td class="muted">${e2(c.message||'').slice(0,50)}</td>
          <td class="muted">${c.date?new Date(c.date*1000).toLocaleString():''}</td>
        </tr>`).join('')}
      </table></div>
    </section>` : '';

  const contactsHTML = contacts.length ? `
    <section class="panel" data-reveal>
      <h2><span class="dot"></span>Contacts <em>${contacts.length}</em></h2>
      <div class="contact-grid">
        ${contacts.map(c=>`
          <div class="contact-card">
            <span class="cc-av" style="background:${avatarColorFor(c.name)}">${e2((c.name||'?')[0].toUpperCase())}</span>
            <div><strong>${e2(c.name)}</strong><br><small class="muted">${c.phone?'+'+e2(c.phone):c.username?'@'+e2(c.username):''}</small></div>
          </div>`).join('')}
      </div>
    </section>` : '';

  const sessionsHTML = sessions.length ? `
    <section class="panel" data-reveal>
      <h2><span class="dot gold"></span>Devices &amp; Active Sessions <em>${sessions.length}</em></h2>
      <div class="tbl-wrap"><table>
        <tr><th>App</th><th>Device</th><th>Location</th><th>Last Active</th><th></th></tr>
        ${sessions.map(s=>`<tr>
          <td><strong>${e2(s.appName||'Unknown')}</strong> <span class="muted">${e2(s.appVersion||'')}</span></td>
          <td class="muted">${e2(s.deviceModel||'')} · ${e2(s.platform||'')} ${e2(s.systemVersion||'')}</td>
          <td class="muted">${e2(s.country||'')} ${s.ip?'· '+e2(s.ip):''}</td>
          <td class="muted">${s.dateActive?new Date(s.dateActive*1000).toLocaleString():''}</td>
          <td>${s.current?'<span class="cur-badge">Current</span>':''}</td>
        </tr>`).join('')}
      </table></div>
    </section>` : '';

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1"/>
<title>Zgram Backup — ${e2(user.name)}</title>
<style>
:root{
  --bg:#0a0e17; --bg2:#0f1420; --card:#131a28; --card2:#171f30;
  --neon:#2ad8ff; --neon2:#7b5cff; --neon3:#ff5ca8; --green:#31ff9c;
  --text:#eaf2ff; --text2:#8ea0bf; --text3:#546padd; --border:rgba(255,255,255,.08);
  --glow:0 0 18px rgba(42,216,255,.35); --glow-soft:0 0 24px rgba(123,92,255,.25);
}
*{box-sizing:border-box;margin:0;padding:0}
html{scroll-behavior:smooth}
body{
  font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',system-ui,sans-serif;
  background:
    radial-gradient(ellipse 800px 500px at 10% -10%, rgba(123,92,255,.18), transparent 60%),
    radial-gradient(ellipse 700px 500px at 110% 10%, rgba(42,216,255,.14), transparent 60%),
    var(--bg);
  color:var(--text); font-size:14px; min-height:100vh;
}
::-webkit-scrollbar{width:9px;height:9px}
::-webkit-scrollbar-track{background:rgba(255,255,255,.03)}
::-webkit-scrollbar-thumb{background:linear-gradient(180deg,var(--neon),var(--neon2));border-radius:5px;box-shadow:0 0 8px rgba(42,216,255,.5)}
::-webkit-scrollbar-thumb:hover{background:linear-gradient(180deg,var(--neon3),var(--neon2))}
* { scrollbar-width:thin; scrollbar-color:var(--neon) rgba(255,255,255,.05); }

/* ── HERO ─────────────────────────────────────────── */
.hero{position:relative;padding:48px 24px 36px;text-align:center;overflow:hidden;border-bottom:1px solid var(--border)}
.hero::before{content:'';position:absolute;inset:0;background:
  radial-gradient(circle at 20% 30%, rgba(42,216,255,.12), transparent 40%),
  radial-gradient(circle at 80% 70%, rgba(255,92,168,.1), transparent 40%);
  pointer-events:none;animation:driftBg 14s ease-in-out infinite alternate}
@keyframes driftBg{from{transform:translate(0,0)}to{transform:translate(2%,-2%)}}
.hero-logo{width:64px;height:64px;margin:0 auto 10px;filter:drop-shadow(0 0 14px rgba(42,216,255,.6));animation:floaty 3.4s ease-in-out infinite}
@keyframes floaty{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}
.hero h1{
  font-size:clamp(26px,5vw,38px);font-weight:800;letter-spacing:-.5px;margin-bottom:8px;
  background:linear-gradient(90deg,var(--neon),var(--neon2) 50%,var(--neon3));
  -webkit-background-clip:text;background-clip:text;color:transparent;
  background-size:200% auto;animation:shine 5s linear infinite;
}
@keyframes shine{to{background-position:200% center}}
.hero .sub{color:var(--text2);font-size:13.5px}
.stats{display:flex;gap:14px;justify-content:center;margin-top:24px;flex-wrap:wrap;position:relative}
.stat{
  background:rgba(255,255,255,.04);border:1px solid var(--border);border-radius:16px;
  padding:14px 22px;text-align:center;backdrop-filter:blur(10px);min-width:84px;
  transition:transform .25s,box-shadow .25s,border-color .25s;
}
.stat:hover{transform:translateY(-3px);box-shadow:var(--glow);border-color:rgba(42,216,255,.4)}
.stat .n{font-size:24px;font-weight:800;color:#fff;text-shadow:0 0 12px rgba(42,216,255,.5)}
.stat .l{font-size:11px;color:var(--text2);margin-top:2px;text-transform:uppercase;letter-spacing:.4px}

/* ── LAYOUT: app-like two-pane navigator ─────────────── */
.container{max-width:1080px;margin:0 auto;padding:22px 16px 60px}
.app-shell{
  display:grid;grid-template-columns:300px 1fr;gap:16px;
  background:var(--card);border:1px solid var(--border);border-radius:20px;overflow:hidden;
  box-shadow:0 20px 60px rgba(0,0,0,.4),var(--glow-soft);margin-bottom:22px;min-height:560px;
}
.app-nav{background:var(--card2);border-right:1px solid var(--border);overflow-y:auto;max-height:720px}
.nav-cat-label{font-size:11px;font-weight:700;color:var(--neon);text-transform:uppercase;letter-spacing:.6px;padding:14px 16px 6px}
.nav-item{
  display:flex;align-items:center;gap:10px;width:100%;padding:10px 14px;border:none;background:none;
  cursor:pointer;text-align:left;color:var(--text);transition:background .15s;border-radius:0;
}
.nav-item:hover{background:rgba(255,255,255,.04)}
.nav-item.active{background:rgba(42,216,255,.1);box-shadow:inset 3px 0 0 var(--neon)}
.nav-av{width:38px;height:38px;border-radius:50%;flex-shrink:0;display:flex;align-items:center;justify-content:center;font-size:14px;font-weight:700;color:#fff}
.nav-info{flex:1;min-width:0;text-align:left}
.nav-name{display:block;font-size:13.5px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.nav-preview{display:block;font-size:12px;color:var(--text2);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.nav-count{font-size:10.5px;color:var(--text2);background:rgba(255,255,255,.06);border-radius:10px;padding:2px 7px;flex-shrink:0}

.app-main{position:relative;min-height:560px;max-height:720px;overflow:hidden}
.app-placeholder{display:flex;align-items:center;justify-content:center;height:100%;min-height:560px;color:var(--text2);flex-direction:column;gap:10px}
.app-placeholder svg{width:56px;height:56px;opacity:.25;fill:var(--neon)}

.chat-screen{
  display:none;flex-direction:column;height:100%;min-height:560px;max-height:720px;
  animation:screenIn .35s cubic-bezier(.4,0,.2,1);
}
.chat-screen.open{display:flex}
@keyframes screenIn{from{opacity:0;transform:translateX(14px)}to{opacity:1;transform:translateX(0)}}
.chat-screen-hdr{
  display:flex;align-items:center;gap:10px;padding:12px 16px;
  background:linear-gradient(135deg,rgba(42,216,255,.14),rgba(123,92,255,.1));
  border-bottom:1px solid var(--border);flex-shrink:0;
}
.csh-back{background:none;border:none;color:var(--text);cursor:pointer;display:flex;padding:4px;border-radius:50%;transition:background .15s}
.csh-back:hover{background:rgba(255,255,255,.08)}
.csh-back svg{fill:currentColor}
.csh-av{width:34px;height:34px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:700;color:#fff;flex-shrink:0}
.csh-name{font-size:15px;font-weight:700;display:flex;align-items:center;gap:4px}
.csh-name svg{fill:var(--text2)}
.chat-screen-body{
  flex:1;overflow-y:auto;padding:18px 16px;display:flex;flex-direction:column;gap:3px;
  background-image:radial-gradient(rgba(255,255,255,.025) 1px,transparent 1px);background-size:22px 22px;
}
.no-msgs{text-align:center;color:var(--text2);padding:40px}

.zmsg{display:flex;margin-bottom:2px;opacity:0;animation:msgIn .45s ease forwards;animation-delay:var(--d,0ms)}
@keyframes msgIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}
.zmsg.out{justify-content:flex-end}
.zmsg.in{justify-content:flex-start}
.zbubble{
  max-width:72%;padding:9px 13px 7px;border-radius:4px 16px 16px 16px;word-break:break-word;
  border:1px solid var(--border);backdrop-filter:blur(6px);
}
.zmsg.in .zbubble{background:rgba(255,255,255,.045)}
.zmsg.out .zbubble{background:linear-gradient(135deg,rgba(42,216,255,.18),rgba(123,92,255,.14));border-radius:16px 4px 16px 16px;box-shadow:0 0 16px rgba(42,216,255,.08)}
.zsender{font-size:12.5px;font-weight:700;margin-bottom:3px}
.ztext{font-size:14px;line-height:1.5;color:var(--text)}
.ztext a{color:var(--neon)}
.ztime{font-size:10.5px;color:var(--text2);text-align:right;margin-top:4px}
.zticks{color:var(--neon)}
.msg-media{margin:2px 0 6px;border-radius:10px;overflow:hidden}
.msg-media img,.msg-media video{max-width:100%;max-height:320px;display:block;border-radius:10px}
.msg-media audio{width:100%;min-width:220px}
.msg-file{display:flex;align-items:center;gap:10px;background:rgba(255,255,255,.05);border-radius:10px;padding:8px 10px;margin-bottom:6px;text-decoration:none;color:inherit;border:1px solid var(--border)}
.mf-icon{font-size:22px}
.mf-info b{display:block;font-size:13px}
.mf-info small{font-size:11.5px;color:var(--text2)}
.msg-file-skip{font-size:11.5px;color:var(--text2);font-style:italic;margin-bottom:6px;padding:6px 8px;background:rgba(255,255,255,.03);border-radius:8px}

/* ── PANELS (chat list / contacts / sessions) ─────────── */
.panel{
  background:var(--card);border:1px solid var(--border);border-radius:18px;padding:20px;margin-bottom:18px;
  opacity:0;transform:translateY(16px);transition:opacity .5s ease,transform .5s ease;
}
.panel.in-view{opacity:1;transform:translateY(0)}
.panel h2{font-size:15.5px;font-weight:700;margin-bottom:14px;display:flex;align-items:center;gap:8px}
.dot{width:8px;height:8px;border-radius:50%;background:var(--neon);box-shadow:0 0 8px var(--neon);display:inline-block}
.dot.gold{background:#ffcf5c;box-shadow:0 0 8px #ffcf5c}
.panel h2 em{font-style:normal;color:var(--text2);font-weight:500;font-size:13px;margin-left:4px}
.tbl-wrap{overflow-x:auto}
table{width:100%;border-collapse:collapse;font-size:12.5px;min-width:480px}
th{text-align:left;padding:9px 10px;color:var(--text2);font-weight:600;border-bottom:1px solid var(--border);white-space:nowrap}
td{padding:9px 10px;border-bottom:1px solid rgba(255,255,255,.04);vertical-align:top}
tr:hover td{background:rgba(255,255,255,.025)}
.muted{color:var(--text2)}
.cur-badge{background:var(--green);color:#042;font-size:10.5px;font-weight:700;padding:3px 9px;border-radius:10px;box-shadow:0 0 10px rgba(49,255,156,.4)}
.contact-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:10px}
.contact-card{display:flex;align-items:center;gap:10px;padding:11px;background:rgba(255,255,255,.03);border:1px solid var(--border);border-radius:12px;transition:border-color .2s}
.contact-card:hover{border-color:rgba(42,216,255,.3)}
.cc-av{width:36px;height:36px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:14px;font-weight:700;color:#fff;flex-shrink:0}

footer{text-align:center;padding:28px 16px;color:var(--text2);font-size:12.5px}
footer a{color:var(--neon);text-decoration:none}
footer a:hover{text-decoration:underline}

@media(max-width:760px){
  .app-shell{grid-template-columns:1fr;grid-template-rows:auto 1fr}
  .app-nav{max-height:280px;border-right:none;border-bottom:1px solid var(--border)}
  .zbubble{max-width:86%}
}
</style>
</head>
<body>
<div class="hero">
  <div class="hero-logo">${ZGRAM_LOGO}</div>
  <h1>Zgram Backup</h1>
  <div class="sub">Account: ${e2(user.name)} ${user.username?'(@'+e2(user.username)+')':''} · Exported ${exportDate}</div>
  <div class="stats">
    <div class="stat"><div class="n">${chats.length||chatMessages.length}</div><div class="l">Chats</div></div>
    <div class="stat"><div class="n">${totalMessages}</div><div class="l">Messages</div></div>
    <div class="stat"><div class="n">${totalMediaIncluded}</div><div class="l">Media</div></div>
    <div class="stat"><div class="n">${contacts.length}</div><div class="l">Contacts</div></div>
    ${sessions.length?`<div class="stat"><div class="n">${sessions.length}</div><div class="l">Devices</div></div>`:''}
  </div>
</div>
<div class="container">
  ${screensHTML ? `
  <div class="app-shell">
    <nav class="app-nav">${navHTML}</nav>
    <main class="app-main">
      <div class="app-placeholder" id="appPlaceholder">
        <svg viewBox="0 0 24 24"><path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"/></svg>
        <span>Select a chat to open it — just like in the app</span>
      </div>
      ${screensHTML}
    </main>
  </div>` : ''}
  ${chatListHTML}${contactsHTML}${sessionsHTML}
</div>
<footer>Generated by <strong>Zgram</strong> · <a href="https://t.me/zanshin_channel">t.me/zanshin_channel</a></footer>
<script>
function zOpenChat(id){
  document.querySelectorAll('.chat-screen').forEach(function(s){ s.classList.remove('open'); });
  document.querySelectorAll('.nav-item').forEach(function(b){ b.classList.remove('active'); });
  var el = document.getElementById(id);
  if(el){
    el.classList.add('open');
    var ph = document.getElementById('appPlaceholder'); if(ph) ph.style.display='none';
    var btn = document.querySelector('.nav-item[data-target="'+id+'"]'); if(btn) btn.classList.add('active');
    // Re-trigger the staggered message entrance animation each time a chat is opened
    el.querySelectorAll('.zmsg').forEach(function(m){ m.style.animation='none'; void m.offsetHeight; m.style.animation=''; });
    var body = el.querySelector('.chat-screen-body'); if(body) body.scrollTop = body.scrollHeight;
  }
}
function zCloseChat(){
  document.querySelectorAll('.chat-screen').forEach(function(s){ s.classList.remove('open'); });
  document.querySelectorAll('.nav-item').forEach(function(b){ b.classList.remove('active'); });
  var ph = document.getElementById('appPlaceholder'); if(ph) ph.style.display='flex';
}
${firstId ? `zOpenChat('${firstId}');` : ''}
// Fade sections in as they scroll into view
if('IntersectionObserver' in window){
  var io = new IntersectionObserver(function(entries){
    entries.forEach(function(en){ if(en.isIntersecting) en.target.classList.add('in-view'); });
  }, {threshold:.12});
  document.querySelectorAll('[data-reveal]').forEach(function(el){ io.observe(el); });
} else {
  document.querySelectorAll('[data-reveal]').forEach(function(el){ el.classList.add('in-view'); });
}
</script>
</body>
</html>`;
}

/* ════════════════════════════════════════════════════════
   MODAL HELPERS
════════════════════════════════════════════════════════ */
function openModal(title,body,footer=''){
  $('modalTitle').textContent=title;$('modalBody').innerHTML=body;
  $('modalFooter').innerHTML=footer||'<button class="modal-btn secondary" onclick="closeModal()">Close</button>';
  $('modal').classList.add('show');$('modalOverlay').classList.add('show');
}
function closeModal(){$('modal').classList.remove('show');$('modalOverlay').classList.remove('show');}

/* ════════════════════════════════════════════════════════
   TOP MENU
════════════════════════════════════════════════════════ */
function openTopMenu(e){
  const ctx=$('ctxMenu');
  ctx.innerHTML=`
    <button class="ctx-item" onclick="openRp('contacts');hideCtx()">${IC.people}Contacts</button>
    <button class="ctx-item" onclick="openRp('sessions');hideCtx()">${IC.phone}Devices</button>
    <button class="ctx-item" onclick="openRp('backup');hideCtx()">${IC.download}Export data</button>
    <button class="ctx-item" onclick="openRp('premium');hideCtx()">${IC.star}Zgram Premium</button>
    <button class="ctx-item" onclick="openRp('profile');hideCtx()">${IC.person}My Profile</button>
    <div class="ctx-sep"></div>
    <button class="ctx-item danger" onclick="doLogout();hideCtx()">${IC.logout}Log Out</button>`;
  posCtx(ctx, e);
}

/* ════════════════════════════════════════════════════════
   EVENT BINDINGS
════════════════════════════════════════════════════════ */
function bindEvents(){
  $('sendBtn').addEventListener('click', sendMsg);
  bindScheduleLongPress();
  $('msgInput').addEventListener('keydown', e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();sendMsg();}});
  $('msgInput').addEventListener('input', function(){this.style.height='auto';this.style.height=Math.min(this.scrollHeight,140)+'px';});
  $('backBtn').addEventListener('click', ()=>{
    $('ca').classList.remove('slide-in');$('sb').classList.remove('slide-out');
    $('chatView').classList.remove('open');$('emptyState').style.display='';
    S.activeChat=null;S.activeChatObj=null;renderDialogs();
  });
  const navRoot=document.querySelector('.sb-nav');
  navRoot?.addEventListener('click', e=>{
    const btn=e.target.closest('.sb-nav-btn');if(!btn) return;
    const nav=btn.dataset.nav;
    qA('.sb-nav-btn').forEach(b=>{const a=b===btn;b.classList.toggle('on',a);b.setAttribute('aria-current',a?'page':'false');});
    if(nav==='chats'){
      $('rp').classList.remove('open');$('ca').classList.remove('slide-in');$('sb').classList.remove('slide-out');
      $('chatView').classList.remove('open');$('emptyState').style.display='';
      S.activeChat=null;S.activeChatObj=null;renderDialogs();
    }else if(nav==='settings'){openRp('settings');}
    else if(nav==='contacts'){openRp('contacts');}
    else if(nav==='profile'){openRp('profile');}
  });
  $('menuBtn').addEventListener('click', openTopMenu);
  $('drawerOverlay').addEventListener('click', closeDrawer);
  $('rpClose').addEventListener('click', ()=>{
    $('rp').classList.remove('open');
    qA('.sb-nav-btn').forEach(b=>{const a=b.dataset.nav==='chats';b.classList.toggle('on',a);b.setAttribute('aria-current',a?'page':'false');});
  });
  $('chatInfoBtn').addEventListener('click', ()=>openChatOrUserInfo());
  $('chatHdrAv').addEventListener('click', ()=>openChatOrUserInfo());
  $('chatHdrInfo').addEventListener('click', ()=>openChatOrUserInfo());
  $('callBtn').addEventListener('click', ()=>toast('Voice calls are not supported in web client'));
  $('videoBtn').addEventListener('click', ()=>toast('Video calls are not supported in web client'));
  $('chatMoreBtn').addEventListener('click', e=>{
    const ctx=$('ctxMenu');
    ctx.innerHTML=`
      <button class="ctx-item" onclick="toast('Pinned');hideCtx()">${IC.pin}Pin Chat</button>
      <button class="ctx-item" onclick="toast('Muted');hideCtx()">${IC.mute}Mute</button>
      <button class="ctx-item" onclick="openRp('info');hideCtx()">${IC.info}Info</button>
      <button class="ctx-item" onclick="openScheduledList();hideCtx()">${IC.clock}Scheduled Messages</button>
      <button class="ctx-item" onclick="openRp('backup');hideCtx()">${IC.download}Backup This Chat</button>
      <div class="ctx-sep"></div>
      <button class="ctx-item danger" onclick="toast('Not supported');hideCtx()">${IC.trash}Delete Chat</button>`;
    posCtx(ctx, e);
  });
  $('searchInput').addEventListener('input', e=>{S.search=e.target.value;$('searchClear').classList.toggle('hidden',!S.search);renderDialogs();});
  $('searchClear').addEventListener('click', ()=>{$('searchInput').value='';S.search='';$('searchClear').classList.add('hidden');renderDialogs();});
  $('filtersBar').addEventListener('click', e=>{const btn=e.target.closest('.pill');if(!btn) return;qA('.pill').forEach(p=>p.classList.remove('on'));btn.classList.add('on');S.filter=btn.dataset.f;renderDialogs();});
  $('emojiBtn').addEventListener('click', e=>{e.stopPropagation();const p=$('emojiPanel');if(p.classList.contains('hidden')) showEmojiPanel();else hideEmojiPanel();});
  $('attachBtn').addEventListener('click', e=>{e.stopPropagation();const m=$('attachMenu');if(m.classList.contains('hidden')) showAttachMenu();else hideAttach();});
  $('replyClose').addEventListener('click', cancelReply);
  $('ctxOverlay').addEventListener('click', hideCtx);
  $('modalOverlay').addEventListener('click', closeModal);
  document.addEventListener('click', e=>{
    if(!$('emojiPanel')?.contains(e.target)&&e.target.id!=='emojiBtn') hideEmojiPanel();
    if(!$('attachMenu')?.contains(e.target)&&e.target.id!=='attachBtn') hideAttach();
  });
  document.addEventListener('keydown', e=>{
    if(e.key==='Escape'){
      hideCtx();hideEmojiPanel();hideAttach();closeModal();
      $('rp').classList.remove('open');
      qA('.sb-nav-btn').forEach(b=>{const a=b.dataset.nav==='chats';b.classList.toggle('on',a);b.setAttribute('aria-current',a?'page':'false');});
    }
  });
  $('searchChatBtn').addEventListener('click', openChatSearch);
  $('chatSearchClose').addEventListener('click', closeChatSearch);
  let _searchDebounce=null;
  $('chatSearchInput').addEventListener('input', e=>{
    clearTimeout(_searchDebounce);
    const query=e.target.value.trim();
    if(!query){ $('chatSearchResults').innerHTML=`<div class="chat-search-empty">${S.lang==='fa'?'برای جستجو در این گفتگو تایپ کنید':'Type to search in this chat'}</div>`; return; }
    _searchDebounce=setTimeout(()=>runChatSearch(query), 350);
  });
}

/* ════════════════════════════════════════════════════════
   MISC
════════════════════════════════════════════════════════ */
function copySession(){if(S.session) navigator.clipboard.writeText(S.session).then(()=>toast('Session string copied')).catch(()=>toast('Copy failed'));}
async function doLogout(){
  if(!(await ZG.confirm((S.lang==='fa'?'خروج':'Log out'),(S.lang==='fa'?'از زگرام در این دستگاه خارج می‌شوید؟':'Log out of Zgram on this device?'),(S.lang==='fa'?'خروج':'Log out'),true))) return;
  await api('logout',{});
  if(S.pollTimer) clearInterval(S.pollTimer);
  const loggedOutSession=S.session;
  saveAccounts(getAccounts().filter(a=>a.session!==loggedOutSession));
  localStorage.removeItem('tg_session');localStorage.removeItem('tg_user');
  Object.keys(localStorage).filter(k=>k.startsWith('zg_dlg_')).forEach(k=>localStorage.removeItem(k));
  S.session=null;S.user=null;S.dialogs=[];S.messages={};
  const remaining=getAccounts();
  if(remaining.length){
    await switchAccount(remaining[0].session);
  }else{
    buildLogin();
  }
}

/* ════════════════════════════════════════════════════════
   LOGIN SCREEN
════════════════════════════════════════════════════════ */
function buildLogin(){
  if(window.ZG && typeof ZG.buildLogin==='function') return ZG.buildLogin();
  return buildLoginLegacy();
}
function buildLoginLegacy(){
  document.body.innerHTML=`
<div id="loginWrap">
  <div class="login-card">
    <div class="login-top">
      <div class="login-logo">${ZGRAM_LOGO}</div>
      <div class="login-title">Zgram</div>
      <div class="login-sub">Real Telegram Client · t.me/zanshin_channel</div>
    </div>
    <div class="login-body">
      <div class="src-tabs">
        <button class="src-tab active" data-src="paste" onclick="switchSrc(this)">Paste</button>
        <button class="src-tab" data-src="file" onclick="switchSrc(this)">File</button>
      </div>
      <div id="src-paste" class="src-panel active">
        <label class="lbl">Session String</label>
        <textarea id="sessIn" class="inp" rows="4"
          placeholder="Pyrogram:  BQA...&#10;Telethon:  1ApW...&#10;GramJS:    1Bk5...&#10;&#10;All formats are auto-detected"
          oninput="onSessInput(this.value)"></textarea>
        <div id="typeHint" class="type-hint"></div>
      </div>
      <div id="src-file" class="src-panel">
        <div class="file-info-box">Supports: <strong>.session</strong> (SQLite — Telethon/Pyrogram) and <strong>.txt / .env</strong></div>
        <div class="file-drop" id="fileDrop" onclick="document.getElementById('fi').click()">
          <div class="di">📂</div>
          <div>Drop your session file here or click to browse</div>
          <div style="font-size:11px;margin-top:4px;opacity:.4">.session · .txt · .env</div>
        </div>
        <input type="file" id="fi" accept=".session,.txt,.env" style="display:none"/>
        <div class="file-loaded hidden" id="fl">
          <span>✅</span>
          <span class="fn" id="fn"></span>
          <button onclick="clearFile()" style="background:none;border:none;color:var(--red);cursor:pointer;font-size:16px;padding:0;line-height:1">✕</button>
        </div>
        <div id="fileHint" class="type-hint"></div>
      </div>
      <button class="btn btn-blue" id="loginBtn" onclick="doLogin()">Sign In to Telegram</button>
      <div class="info-box">Your session string gives access to your Telegram account. It stays on your device and is never shared with anyone.</div>
      <div class="warn-box">Never share your session string. It provides full account access.</div>
      <div id="ldr" class="ldr hidden"><div class="spin"></div><span id="ldrTxt">Connecting…</span></div>
      <div id="errBox" class="err-box hidden"></div>
    </div>
  </div>
</div>
<div class="toast" id="toast"></div>`;
  const drop=$('fileDrop'),fi=$('fi');
  if(drop&&fi){
    drop.addEventListener('dragover', e=>{e.preventDefault();drop.classList.add('over');});
    drop.addEventListener('dragleave', ()=>drop.classList.remove('over'));
    drop.addEventListener('drop', e=>{e.preventDefault();drop.classList.remove('over');handleFile(e.dataTransfer.files[0]);});
    fi.addEventListener('change', e=>handleFile(e.target.files[0]));
  }
}
function onSessInput(val){
  const h=$('typeHint');if(!h) return;
  if(!val.trim()){h.textContent='';return;}
  const t=detectLocal(val);
  h.style.color=t==='Unknown'?'rgba(245,158,11,.8)':'rgba(42,171,238,.9)';
  h.textContent=t==='Unknown'?'Unknown format — check your session':'Detected: '+t;
}
function switchSrc(btn){
  qA('.src-tab').forEach(b=>b.classList.remove('active')); btn.classList.add('active');
  qA('.src-panel').forEach(p=>p.classList.remove('active')); $('src-'+btn.dataset.src)?.classList.add('active');
}
function handleFile(file){
  if(!file) return;
  const isSQLite=file.name.endsWith('.session'),reader=new FileReader();
  reader.onload=async e=>{
    const h=$('fileHint');
    if(isSQLite){
      if(h){h.style.color='rgba(255,255,255,.5)';h.textContent='Reading SQLite file…';}
      const base64=btoa(String.fromCharCode(...new Uint8Array(e.target.result)));
      try{
        const res=await fetch(API_BASE+'/api/read-session-file',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({fileBase64:base64})}).then(r=>r.json());
        if(res.error){if(h){h.style.color='rgba(239,68,68,.8)';h.textContent='Error: '+res.error;}return;}
        $('fileDrop').dataset.sess=res.sessionString;$('fn').textContent=file.name+' ('+res.type+')';
        $('fl').classList.remove('hidden');$('fileDrop').style.display='none';
        if(h){h.style.color='rgba(42,171,238,.9)';h.textContent='Read OK — Format: '+res.type;}
      }catch(err){if(h){h.style.color='rgba(239,68,68,.8)';h.textContent='Server error';}}
    }else{
      const content=(typeof e.target.result==='string'?e.target.result:new TextDecoder().decode(e.target.result)).trim();
      const m=content.match(/(?:SESSION|STRING|SESSION_STRING)[^\n=]*=\s*["']?([A-Za-z0-9+\/=_\-]{20,})["']?/i);
      const sess=m?m[1]:content.replace(/\s+/g,'');
      $('fileDrop').dataset.sess=sess;$('fn').textContent=file.name;$('fl').classList.remove('hidden');$('fileDrop').style.display='none';
      onSessInput(sess);if(h) h.textContent=$('typeHint')?.textContent||'';
    }
  };
  if(isSQLite) reader.readAsArrayBuffer(file); else reader.readAsText(file);
}
function clearFile(){$('fileDrop').dataset.sess='';$('fl').classList.add('hidden');$('fileDrop').style.display='';$('fi').value='';const h=$('fileHint');if(h) h.textContent='';}
async function doLogin(){
  const tab=qA('.src-tab').length&&q('.src-tab.active')?.dataset.src;
  let sess=tab==='paste'?($('sessIn')?.value||'').trim():($('fileDrop')?.dataset.sess||'').trim();
  if(!sess){showErr('Please enter your session string.');return;}
  if(sess.length<20){showErr('Session string is too short. Please verify it is correct.');return;}
  clearErr();const localType=detectLocal(sess);showLdr('Connecting ('+localType+')…');$('loginBtn').disabled=true;
  try{
    const res=await fetch(API_BASE+'/api/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({sessionString:sess})}).then(r=>r.json());
    if(res.error){hideLdr();$('loginBtn').disabled=false;showErr(res.error+(res.hint?'\n\n'+res.hint:''));return;}
    S.session=sess;S.user=res.user;S.sessionLabel=res.sessionType||localType||'Session';
    localStorage.setItem('tg_session',sess);localStorage.setItem('tg_user',JSON.stringify(S.user));
    localStorage.setItem('zg_session_label',S.sessionLabel);hideLdr();registerCurrentAccount();initApp();
  }catch(err){hideLdr();$('loginBtn').disabled=false;showErr('Network error: '+err.message);}
}
function showLdr(t){$('ldrTxt').textContent=t;$('ldr').classList.remove('hidden');}
function hideLdr(){$('ldr').classList.add('hidden');}
function showErr(m){const e=$('errBox');e.style.whiteSpace='pre-line';e.textContent=m;e.classList.remove('hidden');}
function clearErr(){$('errBox').classList.add('hidden');}

/* ════════════════════════════════════════════════════════
   ENTRY POINT
════════════════════════════════════════════════════════ */
function checkNativeConfig(){
  const origin = window.location.origin;
  const isNativeShell = origin.startsWith('capacitor://') || origin.startsWith('file://') || origin === 'null';
  if (isNativeShell && !ZGRAM_RAILWAY_URL) {
    document.body.innerHTML = `<div style="min-height:100vh;display:flex;align-items:center;justify-content:center;padding:24px;background:#17212B;color:#fff;font-family:-apple-system,sans-serif;text-align:center">
      <div>
        <div style="font-size:40px;margin-bottom:12px">⚠️</div>
        <div style="font-size:18px;font-weight:700;margin-bottom:8px">Server URL not set</div>
        <div style="font-size:14px;color:#8ea0bf;line-height:1.6">
          This app was built without its Railway server address.<br>
          Open <code>public/app.js</code>, set <code>ZGRAM_RAILWAY_URL</code> to your deployed URL, then rebuild.<br>
          See README-APK.md for the full guide.
        </div>
      </div>
    </div>`;
    return false;
  }
  return true;
}

window.zgMain = async function main(){
  if (!checkNativeConfig()) return;
  const savedSess=localStorage.getItem('tg_session'),savedUser=localStorage.getItem('tg_user');
  if(savedSess&&savedUser){
    S.session=savedSess;
    try{S.user=JSON.parse(savedUser);}catch(_){}
    document.body.innerHTML=`
      <div class="loading-screen">
        <div class="ls-logo">${ZGRAM_LOGO}</div>
        <div class="ls-title">Zgram</div>
        <div class="spin2"></div>
        <div class="ls-sub">Loading your account…</div>
      </div>
      <div class="toast" id="toast"></div>`;
    try{
      const v=await fetch(API_BASE+'/api/me',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({sessionString:savedSess})}).then(r=>r.json());
      if(v.error){localStorage.removeItem('tg_session');localStorage.removeItem('tg_user');buildLogin();}
      else{S.user=v.user;initApp();}
    }catch(_){localStorage.removeItem('tg_session');localStorage.removeItem('tg_user');buildLogin();}
  }else{buildLogin();}
};
