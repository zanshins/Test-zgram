/* 6.7 — voice messages (tap to record, tap send) and double-tap quick reaction */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const fa = () => (window.ZG && ZG.isRTL && ZG.isRTL()) || document.documentElement.dir === 'rtl';
  const L = (e, f) => (fa() ? f : e);
  const say = m => window.toast && window.toast(m);
  let rec = null, chunks = [], t0 = 0, tick = 0, cancelled = false, chatId = null, stream = null;

  function bar() { return document.querySelector('.input-bar'); }
  setInterval(() => {
    const b = bar(), i = $('msgInput'), v = $('voiceBtn'); if (!b || !i) return;
    b.classList.toggle('zg-typing', !!i.value.trim());
    b.classList.toggle('zg-can-voice', !!(v && window.MediaRecorder && navigator.mediaDevices));
    if (rec && S.activeChat !== chatId) stop(true);
  }, 200);

  function ui(on) {
    let el = $('zgRec');
    if (!on) { el && el.remove(); clearInterval(tick); return; }
    el = document.createElement('div'); el.id = 'zgRec'; el.className = 'zg-rec';
    el.innerHTML = `<button class="zr-x" aria-label="cancel">✕</button><i></i><span class="zr-t">0:00</span><em>${L('Recording…', 'در حال ضبط…')}</em><button class="zr-ok" aria-label="send">➤</button>`;
    bar().appendChild(el);
    el.querySelector('.zr-x').onclick = () => stop(true);
    el.querySelector('.zr-ok').onclick = () => stop(false);
    tick = setInterval(() => { const s = Math.floor((Date.now() - t0) / 1000); el.querySelector('.zr-t').textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); if (s >= 600) stop(false); }, 250);
  }
  async function start() {
    if (rec || !S.activeChat) return;
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); }
    catch (_) { say('⚠️ ' + L('Microphone permission denied', 'اجازه‌ی میکروفون داده نشد')); return; }
    const type = ['audio/ogg;codecs=opus', 'audio/mp4', 'audio/webm;codecs=opus'].find(m => MediaRecorder.isTypeSupported(m)) || '';
    rec = new MediaRecorder(stream, type ? { mimeType: type } : undefined);
    chunks = []; cancelled = false; chatId = S.activeChat; t0 = Date.now();
    rec.ondataavailable = e => e.data.size && chunks.push(e.data);
    rec.onstop = send;
    rec.start(); ui(true); window.ZG && ZG.vibrate && ZG.vibrate(14);
  }
  function stop(drop) { if (!rec) return; cancelled = drop; rec.state !== 'inactive' && rec.stop(); ui(false); }
  function send() {
    const mime = rec.mimeType || 'audio/webm', secs = (Date.now() - t0) / 1000, to = chatId;
    rec = null; stream && stream.getTracks().forEach(x => x.stop()); stream = null;
    if (cancelled || secs < 0.7 || !chunks.length) return;
    const ext = /ogg/.test(mime) ? 'ogg' : /mp4/.test(mime) ? 'm4a' : 'webm';
    const r = new FileReader();
    r.onload = async () => {
      say(L('Sending…', 'در حال ارسال…'));
      if (await ZG.act('send-file', { chatId: to, data: r.result, fileName: 'voice.' + ext, kind: 'voice', duration: secs }) && S.activeChat === to) ZG.pollNow && ZG.pollNow();
    };
    r.readAsDataURL(new Blob(chunks, { type: mime }));
  }
  document.addEventListener('click', e => { if (e.target.closest && e.target.closest('#voiceBtn')) { e.preventDefault(); e.stopPropagation(); start(); } }, true);

  /* double tap / double click on a bubble → ❤ */
  let last = 0, lastRow = null;
  document.addEventListener('click', e => {
    const bub = e.target.closest && e.target.closest('.msgs .bubble');
    if (!bub || e.target.closest('a,button,input,.spoil,blockquote,pre,code,img,video,audio,canvas,[data-act],.kb-inline,.poll,.reacts')) return;
    const row = bub.closest('.msg-row'), now = Date.now();
    if (row && row === lastRow && now - last < 320 && row._msg && !row._msg.pending && !document.querySelector('.msgs.selecting')) {
      last = 0; getSelection && getSelection().removeAllRanges(); window.ZG && ZG.react && ZG.react(row._msg, '❤');
    } else { last = now; lastRow = row; }
  });
})();
