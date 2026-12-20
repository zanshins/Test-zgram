/* ══════════════════════════════════════════════════════════
   ZGRAM v4 — Login screen with a real 3D logo
   Keeps the legacy element ids/classes (sessIn, fileDrop, fi, fl, fn,
   fileHint, typeHint, loginBtn, ldr, ldrTxt, errBox, .src-tab/.src-panel)
   so doLogin / handleFile / switchSrc keep working unchanged.
══════════════════════════════════════════════════════════ */
'use strict';
(function (ZG) {
  ZG.addStrings({
    en: {
      login_sub: 'Telegram, beautifully reimagined', login_paste: 'Paste', login_file: 'File', login_ph: 'Paste your session string',
      login_drop: 'Drop a .session / .txt file or tap to browse', login_btn: 'Sign in', login_detected: 'Detected: {t}', login_unknown: 'Unknown format',
      login_reading: 'Reading file…', login_ok: 'File read — {t}',
    },
    fa: {
      login_sub: 'تلگرام، زیباتر از همیشه', login_paste: 'چسباندن', login_file: 'فایل', login_ph: 'رشته‌ی Session را اینجا بچسبانید',
      login_drop: 'فایل .session یا .txt را رها کنید یا لمس کنید', login_btn: 'ورود', login_detected: 'تشخیص داده شد: {t}', login_unknown: 'فرمت ناشناخته',
      login_reading: 'در حال خواندن فایل…', login_ok: 'فایل خوانده شد — {t}',
    },
  });

  /* ───── 3D coin built from stacked SVG layers (real depth, real parallax) ───── */
  const Z_PATH = 'M15 16.5 C15 15.67 15.67 15 16.5 15 L30.5 15 C31.76 15 32.44 16.48 31.62 17.44 L19.8 31.3 C19.3 31.9 19.72 33 20.5 33 L32.5 33 C33.33 33 34 33.67 34 34.5 C34 35.33 33.33 36 32.5 36 L17.5 36 C16.26 36 15.57 34.55 16.36 33.58 L28.07 19.7 C28.56 19.1 28.14 18 27.37 18 L16.5 18 C15.67 18 15 17.33 15 16.5 Z';
  const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
  function coin3D() {
    const BODY = 11, STEP = 1.25, LETTER = 6, LSTEP = 0.9;
    const cs = getComputedStyle(document.documentElement);
    const acc = (cs.getPropertyValue('--blue').trim() || '#2AABEE');
    const rgb = /^#/.test(acc) ? [1, 3, 5].map(i => parseInt(acc.slice(i, i + 2), 16)) : [42, 171, 238];
    const front = mix(rgb, [255, 255, 255], .18), back = mix(rgb, [0, 0, 0], .55);
    let html = '';
    for (let i = BODY; i >= 0; i--) {                         // coin body, back → front
      const k = i / BODY, c = mix(front, back, k * .9), z = (BODY / 2 - i) * STEP * -1;
      html += `<svg class="zg3d-l" viewBox="0 0 48 48" style="transform:translateZ(${(-i * STEP + BODY * STEP / 2).toFixed(2)}px)"><circle cx="24" cy="24" r="24" fill="rgb(${c})"/></svg>`;
    }
    const zTop = BODY * STEP / 2;
    for (let i = 0; i < LETTER; i++) {                        // raised "Z"
      const k = i / LETTER, c = mix([255, 255, 255], [190, 205, 220], 1 - k);
      html += `<svg class="zg3d-l" viewBox="0 0 48 48" style="transform:translateZ(${(zTop + 0.6 + i * LSTEP).toFixed(2)}px)"><path d="${Z_PATH}" fill="rgb(${c})"/></svg>`;
    }
    const zf = zTop + 0.6 + LETTER * LSTEP;
    html += `<svg class="zg3d-l zg3d-front" viewBox="0 0 48 48" style="transform:translateZ(${zf.toFixed(2)}px)">
      <defs><linearGradient id="zgSheen" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".55" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#cfe3f5" stop-opacity=".9"/></linearGradient>
      <linearGradient id="zgRim" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></linearGradient></defs>
      <circle cx="24" cy="24" r="23.5" fill="none" stroke="url(#zgRim)" stroke-width="1"/>
      <path d="${Z_PATH}" fill="url(#zgSheen)"/></svg>`;
    return html;
  }

  let raf = 0, stopFn = null;
  function start3D(root) {
    const obj = root.querySelector('.zg3d-obj'); if (!obj) return;
    let tx = 0, ty = 0, cx = 0, cy = 0, last = performance.now(), idleSince = performance.now(), t0 = performance.now();
    const reduced = ZG.reduced();
    const setTarget = (nx, ny) => { ty = nx * 26; tx = -ny * 22; idleSince = performance.now(); };
    const onMove = e => { const p = e.touches ? e.touches[0] : e; setTarget((p.clientX / innerWidth - .5) * 2, (p.clientY / innerHeight - .5) * 2); };
    const onOri = e => { if (e.gamma == null) return; setTarget(Math.max(-1, Math.min(1, e.gamma / 35)), Math.max(-1, Math.min(1, ((e.beta || 0) - 50) / 35))); };
    addEventListener('pointermove', onMove, { passive: true });
    addEventListener('touchmove', onMove, { passive: true });
    addEventListener('deviceorientation', onOri, { passive: true });
    const sh = root.querySelector('.zg3d-shadow'), gl = root.querySelector('.zg3d-glow');
    function frame(now) {
      raf = requestAnimationFrame(frame);
      if (document.hidden) return;
      const dt = Math.min(48, now - last); last = now;
      const idle = now - idleSince > 2200;
      const t = (now - t0) / 1000;
      const gx = idle ? Math.sin(t * .9) * 10 : tx, gy = idle ? Math.sin(t * .6) * 24 + Math.cos(t * .33) * 8 : ty;
      const k = 1 - Math.pow(.0016, dt / 1000);
      cx += (gx - cx) * k; cy += (gy - cy) * k;
      obj.style.transform = `rotateX(${cx.toFixed(2)}deg) rotateY(${cy.toFixed(2)}deg)`;
      if (sh) sh.style.transform = `translateX(${(cy * -1.2).toFixed(1)}px) scale(${(1 - Math.abs(cx) / 160).toFixed(3)})`;
      if (gl) gl.style.transform = `translate(${(cy * .9).toFixed(1)}px,${(cx * -.9).toFixed(1)}px)`;
    }
    if (!reduced) raf = requestAnimationFrame(frame); else obj.style.transform = 'rotateX(-6deg) rotateY(14deg)';
    stopFn = () => { cancelAnimationFrame(raf); removeEventListener('pointermove', onMove); removeEventListener('touchmove', onMove); removeEventListener('deviceorientation', onOri); };
  }
  ZG.stop3D = () => { if (stopFn) { stopFn(); stopFn = null; } };

  /* ───── override session-type hint with a friendlier chip ───── */
  window.onSessInput = function (val) {
    const h = document.getElementById('typeHint'); if (!h) return;
    if (!String(val || '').trim()) { h.className = 'type-hint'; h.textContent = ''; return; }
    const tp = detectLocal(val);
    const ok = tp && tp !== 'Unknown';
    h.className = 'type-hint show ' + (ok ? 'ok' : 'warn');
    h.removeAttribute('style');
    h.textContent = ok ? ZG.t('login_detected', { t: tp }) : ZG.t('login_unknown');
  };
  const legacyShowErr = window.showErr;
  window.showErr = function (m) {
    legacyShowErr(m);
    const e = document.getElementById('errBox'); if (!e) return;
    e.classList.remove('shake'); void e.offsetWidth; e.classList.add('shake'); ZG.vibrate(30);
  };

  ZG.buildLogin = function () {
    ZG.stop3D();
    const themes = ZG.themes.map(t => `<button class="zgl-dot${ZG.pref().theme === t.id ? ' on' : ''}" data-id="${t.id}" title="${ZG.themeName(t.id)}" style="background:${t.v['--hdr-bg']}"></button>`).join('');
    const stars = Array.from({ length: 16 }, (_, i) => `<i style="left:${(i * 37 + 11) % 100}%;top:${(i * 53 + 7) % 100}%;animation-delay:${(i * .43) % 5}s;--s:${.5 + (i % 4) * .3}"></i>`).join('');
    document.body.innerHTML = `
<div id="loginWrap" class="zgl">
  <div class="zgl-bg"><i class="b1"></i><i class="b2"></i><i class="b3"></i><div class="zgl-stars">${stars}</div></div>
  <button class="zgl-lang" id="zglLang" aria-label="Language">${S.lang === 'fa' ? 'EN' : 'فا'}</button>
  <main class="zgl-main">
    <div class="zg3d" id="zg3d" aria-hidden="true">
      <div class="zg3d-glow"></div>
      <div class="zg3d-ring r1"><i></i></div><div class="zg3d-ring r2"><i></i></div>
      <div class="zg3d-scene"><div class="zg3d-intro"><div class="zg3d-obj">${coin3D()}</div></div></div>
      <div class="zg3d-shadow"></div>
    </div>
    <h1 class="zgl-title">Zgram</h1>
    <p class="zgl-sub">${ZG.t('login_sub')}</p>
    <section class="zgl-card">
      <div class="src-tabs zgl-tabs">
        <i class="zgl-ind"></i>
        <button class="src-tab active" data-src="paste" onclick="switchSrc(this);ZG.moveInd()">${ZG.t('login_paste')}</button>
        <button class="src-tab" data-src="file" onclick="switchSrc(this);ZG.moveInd()">${ZG.t('login_file')}</button>
      </div>
      <div id="src-paste" class="src-panel active">
        <textarea id="sessIn" class="inp zgl-inp" rows="4" spellcheck="false" autocomplete="off" autocapitalize="off" placeholder="${ZG.t('login_ph')}" oninput="onSessInput(this.value)"></textarea>
        <div id="typeHint" class="type-hint"></div>
      </div>
      <div id="src-file" class="src-panel">
        <div class="file-drop zgl-drop" id="fileDrop" onclick="document.getElementById('fi').click()">
          <svg viewBox="0 0 24 24"><path d="M19.35 10.04A7.49 7.49 0 0 0 12 4C9.11 4 6.6 5.64 5.35 8.04A5.994 5.994 0 0 0 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96zM14 13v4h-4v-4H7l5-5 5 5h-3z"/></svg>
          <span>${ZG.t('login_drop')}</span>
        </div>
        <input type="file" id="fi" accept=".session,.txt,.env" style="display:none"/>
        <div class="file-loaded hidden" id="fl"><span class="ok">✓</span><span class="fn" id="fn"></span><button onclick="clearFile()" aria-label="Remove">✕</button></div>
        <div id="fileHint" class="type-hint"></div>
      </div>
      <button class="zgl-btn" id="loginBtn" onclick="doLogin()"><span class="t">${ZG.t('login_btn')}</span><i class="sh"></i><i class="sp"></i></button>
      <div id="ldr" class="ldr hidden"><div class="spin"></div><span id="ldrTxt">…</span></div>
      <div id="errBox" class="err-box hidden"></div>
    </section>
  </main>
  <footer class="zgl-themes">${themes}</footer>
</div>
<div class="toast" id="toast"></div>`;
    const drop = document.getElementById('fileDrop'), fi = document.getElementById('fi');
    if (drop && fi) {
      drop.addEventListener('dragover', e => { e.preventDefault(); drop.classList.add('over'); });
      drop.addEventListener('dragleave', () => drop.classList.remove('over'));
      drop.addEventListener('drop', e => { e.preventDefault(); drop.classList.remove('over'); handleFile(e.dataTransfer.files[0]); });
      fi.addEventListener('change', e => handleFile(e.target.files[0]));
    }
    document.getElementById('zglLang').addEventListener('click', () => { setLanguage(S.lang === 'fa' ? 'en' : 'fa'); ZG.buildLogin(); });
    document.querySelectorAll('.zgl-dot').forEach(b => b.addEventListener('click', () => {
      ZG.setTheme(b.dataset.id); document.querySelectorAll('.zgl-dot').forEach(x => x.classList.toggle('on', x === b));
      const wasPaste = document.getElementById('sessIn').value; ZG.rebuild3D();
    }));
    document.getElementById('sessIn').addEventListener('keydown', e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) doLogin(); });
    ZG.moveInd();
    start3D(document.getElementById('zg3d'));
  };
  ZG.rebuild3D = function () {
    const root = document.getElementById('zg3d'); if (!root) return;
    ZG.stop3D();
    const obj = root.querySelector('.zg3d-obj'); if (obj) obj.innerHTML = coin3D();
    start3D(root);
  };
  ZG.moveInd = function () {
    const tabs = document.querySelector('.zgl-tabs'); if (!tabs) return;
    const on = tabs.querySelector('.src-tab.active'), ind = tabs.querySelector('.zgl-ind'); if (!on || !ind) return;
    ind.style.width = on.offsetWidth + 'px'; ind.style.transform = `translateX(${on.offsetLeft}px)`;
  };

  /* ── used by the legacy handleFile() — keep localized hint text ── */
  const _handleFile = window.handleFile;
  window.handleFile = function (file) {
    const h = document.getElementById('fileHint');
    if (h) { h.className = 'type-hint show ok'; h.removeAttribute('style'); h.textContent = ZG.t('login_reading'); }
    _handleFile(file);
    setTimeout(() => { const hh = document.getElementById('fileHint'); if (hh && hh.textContent && !/Error|Server/i.test(hh.textContent)) { hh.className = 'type-hint show ok'; hh.removeAttribute('style'); } else if (hh) { hh.className = 'type-hint show warn'; hh.removeAttribute('style'); } }, 700);
  };

  ZG.onBoot(() => { /* login is built by app.js → buildLogin() → ZG.buildLogin() */ });
})(window.ZG);
