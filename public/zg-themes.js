/* ══════════════════════════════════════════════════════════
   ZGRAM v4 — core: namespace, i18n, theme engine, avatars
══════════════════════════════════════════════════════════ */
'use strict';
window.ZG = window.ZG || {};
(function (ZG) {
  ZG._boot = [];
  ZG.boot = function () { ZG._boot.forEach(fn => { try { fn(); } catch (e) { console.error('[ZG boot]', e); } }); };
  ZG.onBoot = fn => ZG._boot.push(fn);
  ZG.isRTL = () => document.documentElement.getAttribute('dir') === 'rtl';
  ZG.reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches || (typeof S !== 'undefined' && S.powerSaving);
  ZG.esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  ZG.vibrate = ms => { try { navigator.vibrate && navigator.vibrate(ms); } catch (_) {} };

  /* ── i18n (new strings; the legacy I18N table in app.js keeps working) ── */
  ZG.strings = { en: {}, fa: {} };
  ZG.addStrings = d => { for (const l of ['en', 'fa']) Object.assign(ZG.strings[l], d[l] || {}); };
  ZG.t = (k, vars) => {
    const l = (typeof S !== 'undefined' && S.lang) || 'en';
    let s = (ZG.strings[l] && ZG.strings[l][k]) || ZG.strings.en[k] || k;
    if (vars) for (const v in vars) s = s.replace('{' + v + '}', vars[v]);
    return s;
  };
  ZG.addStrings({
    en: {
      theme_title: 'Chat themes', theme_auto: 'Auto (follow system)', theme_auto_sub: 'Switches between Day and Night',
      accent: 'Accent color', th_day: 'Day', th_night: 'Night', th_midnight: 'Midnight', th_sunset: 'Sunset', th_beach: 'Beach',
      th_dusk: 'Dusk', th_aurora: 'Aurora', th_rose: 'Rose', th_applied: 'Theme applied',
    },
    fa: {
      theme_title: 'تم‌های چت', theme_auto: 'خودکار (مطابق سیستم)', theme_auto_sub: 'بین روز و شب جابه‌جا می‌شود',
      accent: 'رنگ اصلی', th_day: 'روز', th_night: 'شب', th_midnight: 'نیمه‌شب', th_sunset: 'غروب', th_beach: 'ساحل',
      th_dusk: 'گرگ‌ومیش', th_aurora: 'شفق', th_rose: 'رز', th_applied: 'تم اعمال شد',
    },
  });

  /* ════════════ THEMES ════════════ */
  const wave = (c1, c2) => `url("data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='640' height='140' viewBox='0 0 640 140' preserveAspectRatio='none'>
       <path d='M0 60 C80 20 160 100 240 60 S400 20 480 60 S600 90 640 60 V140 H0Z' fill='${c1}' opacity='.55'/>
       <path d='M0 85 C90 55 170 120 260 85 S420 50 500 85 S610 110 640 85 V140 H0Z' fill='${c2}'/></svg>`)}")`;
  const dots = (c, o) => `url("data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120'><g fill='${c}' opacity='${o}'><circle cx='10' cy='12' r='1.6'/><circle cx='70' cy='34' r='1.2'/><circle cx='36' cy='80' r='1.4'/><circle cx='100' cy='96' r='1.8'/><circle cx='84' cy='8' r='1'/><circle cx='12' cy='104' r='1.1'/></g></svg>`)}")`;

  const T = (id, dark, accent, v) => ({ id, dark, accent, v });
  ZG.themes = [
    T('day', false, '#2AABEE', {
      '--bg': '#FFFFFF', '--bg2': '#F4F5F7', '--bg3': '#E9ECEF', '--bg-input': '#F1F3F5', '--bg-chat': '#DCE6EE',
      '--bg-bubble-in': '#FFFFFF', '--bg-bubble-out': '#E3F6D3', '--text': '#0D1217', '--text2': '#6B7780', '--text3': '#A3ADB5',
      '--text-link': '#1688CB', '--border': '#ECEFF2', '--divider': 'rgba(0,0,0,.07)', '--shadow': 'rgba(20,40,60,.14)',
      '--hdr-bg': 'linear-gradient(135deg,#34B4F2 0%,#1F96D6 100%)', '--hdr-text': '#FFFFFF',
      '--glass-bg': 'rgba(255,255,255,.74)', '--glass-border': 'rgba(255,255,255,.6)', '--nav-inactive': '#8E99A2',
      '--chat-wall': `${dots('#2a6f97', .16)},radial-gradient(900px 560px at 8% 0%,#C9E2F3 0%,transparent 62%),radial-gradient(800px 560px at 100% 100%,#D3EBCB 0%,transparent 58%),#DCE7EF`,
    }),
    T('night', true, '#5EB5F7', {
      '--bg': '#17212B', '--bg2': '#1D2935', '--bg3': '#0F1923', '--bg-input': '#1F2C39', '--bg-chat': '#0E1621',
      '--bg-bubble-in': '#202E3C', '--bg-bubble-out': '#2B5278', '--text': '#F3F7FA', '--text2': '#8FA1B0', '--text3': '#586979',
      '--text-link': '#7CC0F2', '--border': '#0F1923', '--divider': 'rgba(255,255,255,.06)', '--shadow': 'rgba(0,0,0,.45)',
      '--hdr-bg': 'linear-gradient(135deg,#1D2B39 0%,#17212B 100%)', '--hdr-text': '#FFFFFF',
      '--glass-bg': 'rgba(23,33,43,.72)', '--glass-border': 'rgba(255,255,255,.08)', '--nav-inactive': '#6B7D8C',
      '--chat-wall': `${dots('#9ecbff', .1)},radial-gradient(800px 520px at 12% 0%,#16324d 0%,transparent 62%),radial-gradient(700px 520px at 100% 100%,#14283a 0%,transparent 60%),#0E1621`,
    }),
    T('midnight', true, '#9A8CFF', {
      '--bg': '#07070B', '--bg2': '#101018', '--bg3': '#000000', '--bg-input': '#14141E', '--bg-chat': '#000000',
      '--bg-bubble-in': '#15151F', '--bg-bubble-out': '#4B35C9', '--text': '#F5F4FF', '--text2': '#9593AD', '--text3': '#5C5A73',
      '--text-link': '#A99DFF', '--border': '#16161F', '--divider': 'rgba(255,255,255,.06)', '--shadow': 'rgba(0,0,0,.6)',
      '--hdr-bg': 'linear-gradient(135deg,#14102A 0%,#07070B 100%)', '--hdr-text': '#FFFFFF',
      '--glass-bg': 'rgba(12,12,18,.74)', '--glass-border': 'rgba(154,140,255,.18)', '--nav-inactive': '#6E6C8A',
      '--chat-wall': `${dots('#b6adff', .09)},radial-gradient(700px 480px at 20% 0%,rgba(110,80,255,.22) 0%,transparent 60%),radial-gradient(640px 480px at 90% 100%,rgba(255,70,160,.14) 0%,transparent 60%),#000`,
    }),
    T('sunset', false, '#FF6B4A', {
      '--bg': '#FFFBF8', '--bg2': '#FFF1E9', '--bg3': '#FFE3D4', '--bg-input': '#FFF1E9', '--bg-chat': '#FFC9B0',
      '--bg-bubble-in': '#FFFFFF', '--bg-bubble-out': '#FFD7C2', '--text': '#2B1814', '--text2': '#8A6458', '--text3': '#C1A397',
      '--text-link': '#D8452A', '--border': '#F7E2D6', '--divider': 'rgba(90,40,20,.08)', '--shadow': 'rgba(120,40,20,.18)',
      '--hdr-bg': 'linear-gradient(135deg,#FF7A4D 0%,#F0407A 100%)', '--hdr-text': '#FFFFFF',
      '--glass-bg': 'rgba(255,250,246,.78)', '--glass-border': 'rgba(255,255,255,.65)', '--nav-inactive': '#B48F82',
      '--chat-wall': `radial-gradient(420px 420px at 50% 112%,rgba(255,236,160,.95) 0%,rgba(255,190,110,.55) 38%,transparent 70%),${dots('#ffffff', .35)},linear-gradient(180deg,#FFDCA8 0%,#FFB59B 42%,#F59AB4 72%,#B98BE0 100%)`,
    }),
    T('beach', false, '#0AA5C2', {
      '--bg': '#FBFEFE', '--bg2': '#EAF7F7', '--bg3': '#D8EEEF', '--bg-input': '#EAF7F7', '--bg-chat': '#BFE9EE',
      '--bg-bubble-in': '#FFFFFF', '--bg-bubble-out': '#C8F0EA', '--text': '#0E2A2F', '--text2': '#5A8187', '--text3': '#9BBBBF',
      '--text-link': '#087F95', '--border': '#DCEEEF', '--divider': 'rgba(0,60,70,.08)', '--shadow': 'rgba(0,70,90,.16)',
      '--hdr-bg': 'linear-gradient(135deg,#0AA5C2 0%,#13C7A8 100%)', '--hdr-text': '#FFFFFF',
      '--glass-bg': 'rgba(250,255,255,.76)', '--glass-border': 'rgba(255,255,255,.65)', '--nav-inactive': '#85AAAE',
      '--chat-wall': `${wave('#8fe0e6', '#f6e6bf')},linear-gradient(180deg,#CBF0F7 0%,#9EE0EA 46%,#79D2DD 70%,#F3E3BA 88%,#EFD9A3 100%)`,
    }),
    T('dusk', true, '#FF8A5B', {
      '--bg': '#1B1428', '--bg2': '#251B36', '--bg3': '#120D1E', '--bg-input': '#2A1F3D', '--bg-chat': '#1B1230',
      '--bg-bubble-in': '#2C2140', '--bg-bubble-out': '#9C3F68', '--text': '#F8EEF8', '--text2': '#B9A5C9', '--text3': '#7E6C91',
      '--text-link': '#FFA27F', '--border': '#120D1E', '--divider': 'rgba(255,255,255,.07)', '--shadow': 'rgba(0,0,0,.5)',
      '--hdr-bg': 'linear-gradient(135deg,#3B1F5E 0%,#8E3A6B 62%,#D1604D 100%)', '--hdr-text': '#FFFFFF',
      '--glass-bg': 'rgba(32,22,48,.74)', '--glass-border': 'rgba(255,255,255,.1)', '--nav-inactive': '#8D7AA1',
      '--chat-wall': `radial-gradient(520px 420px at 50% 116%,rgba(255,170,100,.55) 0%,rgba(230,90,110,.35) 40%,transparent 72%),${dots('#ffd2c0', .1)},linear-gradient(180deg,#1A1130 0%,#34194D 38%,#6F2A5E 70%,#C25A5E 100%)`,
    }),
    T('aurora', true, '#3DDC97', {
      '--bg': '#0F1A1E', '--bg2': '#15252B', '--bg3': '#0A1215', '--bg-input': '#172A31', '--bg-chat': '#0A1418',
      '--bg-bubble-in': '#17292F', '--bg-bubble-out': '#1D7A62', '--text': '#EAFBF4', '--text2': '#8FB5A8', '--text3': '#58786E',
      '--text-link': '#5BE3B1', '--border': '#0A1215', '--divider': 'rgba(255,255,255,.06)', '--shadow': 'rgba(0,0,0,.5)',
      '--hdr-bg': 'linear-gradient(135deg,#10343A 0%,#15614F 100%)', '--hdr-text': '#FFFFFF',
      '--glass-bg': 'rgba(14,26,31,.74)', '--glass-border': 'rgba(61,220,151,.16)', '--nav-inactive': '#6E9387',
      '--chat-wall': `${dots('#9bffd5', .09)},radial-gradient(640px 420px at 18% 8%,rgba(61,220,151,.30) 0%,transparent 62%),radial-gradient(620px 460px at 88% 18%,rgba(140,90,255,.26) 0%,transparent 62%),radial-gradient(700px 420px at 50% 110%,rgba(40,170,200,.22) 0%,transparent 60%),#08120F`,
    }),
    T('rose', false, '#E5447B', {
      '--bg': '#FFFAFC', '--bg2': '#FFEFF5', '--bg3': '#FFDFEA', '--bg-input': '#FFEFF5', '--bg-chat': '#FFE3EE',
      '--bg-bubble-in': '#FFFFFF', '--bg-bubble-out': '#FFD3E2', '--text': '#2A1320', '--text2': '#8A5E72', '--text3': '#C3A1B2',
      '--text-link': '#C22A63', '--border': '#F8E2EA', '--divider': 'rgba(90,20,50,.08)', '--shadow': 'rgba(120,20,60,.16)',
      '--hdr-bg': 'linear-gradient(135deg,#F0508A 0%,#B83AB0 100%)', '--hdr-text': '#FFFFFF',
      '--glass-bg': 'rgba(255,250,252,.78)', '--glass-border': 'rgba(255,255,255,.65)', '--nav-inactive': '#BB93A5',
      '--chat-wall': `${dots('#e5447b', .18)},radial-gradient(800px 520px at 0 0,#FFC7DD 0%,transparent 62%),radial-gradient(700px 520px at 100% 100%,#E4CFFF 0%,transparent 60%),#FFEAF2`,
    }),
  ];
  ZG.themeById = id => ZG.themes.find(t => t.id === id) || ZG.themes[0];
  ZG.themeName = id => ZG.t('th_' + id);

  const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
  const shade = (hex, k) => '#' + rgb(hex).map(v => Math.max(0, Math.min(255, Math.round(v + k * (k < 0 ? v : 255 - v)))).toString(16).padStart(2, '0')).join('');
  const ls = {
    get: (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : v; } catch (_) { return d; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch (_) {} },
    del: k => { try { localStorage.removeItem(k); } catch (_) {} },
  };
  ZG.ls = ls;
  ZG.pref = () => ({ theme: ls.get('zg_theme', 'auto'), accent: ls.get('zg_accent', ''), bubbleCustom: ls.get('zg_bubble_custom', '') === '1' });

  ZG.resolveTheme = () => {
    const p = ZG.pref().theme;
    if (p === 'auto') return ZG.themeById(matchMedia('(prefers-color-scheme: dark)').matches ? 'night' : 'day');
    return ZG.themeById(p);
  };

  ZG.applyTheme = function (opts = {}) {
    const th = ZG.resolveTheme(), pref = ZG.pref(), root = document.documentElement, st = root.style;
    if (opts.animate !== false && !ZG.reduced()) { root.classList.add('zg-theming'); clearTimeout(ZG._thT); ZG._thT = setTimeout(() => root.classList.remove('zg-theming'), 520); }
    for (const k in th.v) st.setProperty(k, th.v[k]);
    const accent = /^#[0-9a-f]{6}$/i.test(pref.accent) ? pref.accent : th.accent;
    const dk = shade(accent, -0.2), [r, g, b] = rgb(accent);
    st.setProperty('--blue', accent); st.setProperty('--blue-dark', dk); st.setProperty('--blue-light', `rgba(${r},${g},${b},.13)`);
    st.setProperty('--reply-accent', accent); st.setProperty('--reply-bg', `rgba(${r},${g},${b},.1)`);
    st.setProperty('--accent-grad', `linear-gradient(135deg,${shade(accent, 0.12)},${dk})`);
    st.setProperty('--nav-bg', th.v['--bg']); st.setProperty('--nav-active', accent); st.setProperty('--nav-border', th.v['--divider']);
    if (pref.bubbleCustom && typeof S !== 'undefined' && /^#[0-9a-f]{6}$/i.test(S.bubbleColor)) st.setProperty('--bg-bubble-out', S.bubbleColor);
    const outHex = pref.bubbleCustom && typeof S !== 'undefined' ? S.bubbleColor : th.v['--bg-bubble-out'];
    if (window.applyBubbleContrast && /^#[0-9a-f]{6}$/i.test(outHex)) applyBubbleContrast(outHex);
    root.setAttribute('data-theme', th.id);
    if (th.dark) root.setAttribute('data-dark', ''); else root.removeAttribute('data-dark');
    if (typeof S !== 'undefined') { S.dark = th.dark; S.themeColor = accent; }
    const hdr = th.v['--hdr-bg'].match(/#[0-9a-f]{6}/i);
    let m = document.querySelector('meta[name="theme-color"]');
    if (m && hdr) m.setAttribute('content', hdr[0]);
    try { if (window.ZgramAndroid) ZgramAndroid.setBars(hdr ? hdr[0] : '#1F96D6', /^#[0-9a-f]{6}$/i.test(th.v['--bg']) ? th.v['--bg'] : '#FFFFFF', !th.dark); } catch (_) {}
    document.dispatchEvent(new CustomEvent('zg-theme', { detail: th }));
  };
  ZG.setTheme = function (id) { ls.set('zg_theme', id); ZG.applyTheme(); };
  ZG.setAccent = function (hex) { if (hex) ls.set('zg_accent', hex); else ls.del('zg_accent'); ZG.applyTheme({ animate: false }); };

  /* ════════════ AVATARS — generative Zgram avatars ════════════ */
  const PALETTES = [
    ['#FF7A59', '#FF3D81'], ['#FFB347', '#FF6B4A'], ['#F9D423', '#FF8A3D'], ['#52D681', '#12A594'],
    ['#2DD4D4', '#2A8DF0'], ['#4DA3FF', '#6C5CE7'], ['#A78BFA', '#EC4899'], ['#F472B6', '#F59E0B'],
    ['#34D399', '#3B82F6'], ['#FB7185', '#8B5CF6'],
  ];
  const hash = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const rnd = seed => { let s = seed >>> 0; return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296); };
  function art(seed, style) {
    const R = rnd(seed), f = (o) => `fill="#fff" fill-opacity="${o}"`;
    switch (style) {
      case 0: return `<circle cx="${20 + R() * 20}" cy="${75 + R() * 15}" r="${34 + R() * 12}" ${f(.16)}/><circle cx="${70 + R() * 20}" cy="${18 + R() * 14}" r="${22 + R() * 10}" ${f(.2)}/>`;
      case 1: return `<path d="M-5 ${60 + R() * 12} C 25 ${30 + R() * 14}, 50 ${90 - R() * 10}, 105 ${50 + R() * 12} V105 H-5Z" ${f(.18)}/><path d="M-5 ${80 + R() * 8} C 30 ${55 + R() * 10}, 60 ${100 - R() * 6}, 105 ${72 + R() * 8} V105 H-5Z" ${f(.16)}/>`;
      case 2: { const cx = 20 + R() * 60, cy = 20 + R() * 60; return [18, 32, 48].map((r, i) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#fff" stroke-opacity="${.26 - i * .06}" stroke-width="5"/>`).join(''); }
      case 3: { let d = ''; for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) if (R() > .45) d += `<circle cx="${10 + x * 20}" cy="${10 + y * 20}" r="${2 + R() * 3.4}" ${f(.22)}/>`; return d; }
      case 4: return `<path d="M0 0 L${40 + R() * 30} 0 L0 ${50 + R() * 30}Z" ${f(.2)}/><path d="M100 100 L${30 + R() * 30} 100 L100 ${25 + R() * 30}Z" ${f(.18)}/>`;
      default: return `<ellipse cx="${30 + R() * 20}" cy="${28 + R() * 14}" rx="${38 + R() * 14}" ry="${18 + R() * 10}" transform="rotate(${-30 + R() * 60} 50 50)" ${f(.2)}/><ellipse cx="${60 + R() * 20}" cy="${75 + R() * 10}" rx="${30 + R() * 12}" ry="${14 + R() * 8}" transform="rotate(${-30 + R() * 60} 50 50)" ${f(.15)}/>`;
    }
  }
  const cache = new Map();
  ZG.avatarFallback = function (id, name) {
    const key = id + '|' + name;
    if (cache.has(key)) return cache.get(key);
    const h = hash(id || name), pal = PALETTES[h % PALETTES.length], style = (h >> 5) % 6;
    const angle = 120 + (h % 5) * 20;
    const out = { bg: `linear-gradient(${angle}deg,${pal[0]},${pal[1]})`, art: `<svg class="zg-av-art" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${art(h, style)}</svg>`, c1: pal[0] };
    cache.set(key, out); return out;
  };
  const SENDER = ['#E17076', '#E19A3C', '#8E6BD6', '#4CAF6A', '#3AA6C4', '#4C8FE0', '#D1649F'];
  window.aColor = function (n = '') { return SENDER[hash(n) % SENDER.length]; };
  window.initials = function (n = '') {
    const parts = String(n).replace(/[^\p{L}\p{N}\s]/gu, ' ').trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return String(n).trim().slice(0, 1) || '?';
    return (parts.length === 1 ? [...parts[0]].slice(0, 1) : [[...parts[0]][0], [...parts[parts.length - 1]][0]]).join('').toUpperCase();
  };
  window.avatarBlock = function (peerId, name, extraAttrs = '') {
    const cached = S.avatarCache.get(peerId);
    if (cached) return `<img class="zg-av-img" src="${cached}" alt="" draggable="false"/>`;
    const a = ZG.avatarFallback(String(peerId), String(name));
    return `<span class="av-fallback zg-av" data-avatar-peer="${peerId}" data-avatar-name="${ZG.esc(name)}" ${extraAttrs} style="background:${a.bg}">${a.art}<b>${ZG.esc(initials(name))}</b></span>`;
  };
  ZG.avatarHTML = (id, name) => window.avatarBlock(String(id), name);

  /* ════════════ Appearance page: theme gallery on top of the legacy page ════════════ */
  const legacyAppearance = window.renderAppearance;
  window.renderAppearance = function () {
    legacyAppearance();
    const body = document.getElementById('rpBody'); if (!body) return;
    const pref = ZG.pref(), cur = pref.theme;
    // legacy "Dark Mode" toggle is replaced by real themes
    const first = body.querySelector('.info-section'); if (first && first.querySelector('#darkTog')) first.remove();
    body.querySelectorAll('.section-hdr').forEach(h => { if (/Theme Color/i.test(h.textContent)) h.textContent = ZG.t('accent'); });
    const card = th => `<button class="zg-th${cur === th.id ? ' on' : ''}" data-theme-id="${th.id}" style="--p-hdr:${th.v['--hdr-bg']};--p-wall:${th.v['--chat-wall']};--p-in:${th.v['--bg-bubble-in']};--p-out:${th.v['--bg-bubble-out']};--p-bg:${th.v['--bg']};--p-acc:${th.accent}">
      <span class="zg-th-prev"><i class="h"></i><i class="w"><u class="in"></u><u class="out"></u><u class="in s"></u></i></span>
      <em>${ZG.themeName(th.id)}</em><b>✓</b></button>`;
    const gallery = `<div class="section-hdr">${ZG.t('theme_title')}</div>
      <div class="zg-th-auto"><div class="tog-info"><div class="tog-title">${ZG.t('theme_auto')}</div><div class="tog-sub">${ZG.t('theme_auto_sub')}</div></div>
        <label class="tog"><input type="checkbox" id="zgAutoTog" ${cur === 'auto' ? 'checked' : ''}><div class="tog-track"></div><div class="tog-thumb"></div></label></div>
      <div class="zg-th-grid">${ZG.themes.map(card).join('')}</div>`;
    body.insertAdjacentHTML('afterbegin', gallery);
    body.querySelectorAll('.zg-th').forEach(b => b.addEventListener('click', () => { ZG.setTheme(b.dataset.themeId); window.renderAppearance(); toast(ZG.t('th_applied')); }));
    document.getElementById('zgAutoTog')?.addEventListener('change', e => { ZG.setTheme(e.target.checked ? 'auto' : ZG.resolveTheme().id); window.renderAppearance(); });
  };
  window.setThemeColor = function (hex) { ZG.setAccent(hex); window.renderAppearance(); toast(ZG.t('accent')); };
  window.setBubbleColor = function (hex) {
    if (!/^#[0-9a-f]{6}$/i.test(hex)) return;
    S.bubbleColor = hex; ls.set('zg_bubble_custom', '1'); savePrefs(); ZG.applyTheme({ animate: false });
  };

  ZG.onBoot(() => {
    ZG.applyTheme({ animate: false });
    matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', () => { if (ZG.pref().theme === 'auto') ZG.applyTheme(); });
  });
})(window.ZG);
