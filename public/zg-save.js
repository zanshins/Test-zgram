/* Zgram — one reliable way to save a file, on the web and inside the Android app, with progress and a result. */
(function () {
  'use strict';
  const ZG = window.ZG || (window.ZG = {});
  const CHUNK = 384 * 1024; // divisible by 3, so every base64 piece decodes on its own
  const b64 = blob => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result.slice(r.result.indexOf(',') + 1)); r.onerror = () => rej(r.error); r.readAsDataURL(blob); });
  const fa = () => typeof S !== 'undefined' && S.lang === 'fa';
  const safeName = n => String(n || 'zgram-file').replace(/[\\/:*?"<>|\u0000-\u001f]/g, '_').slice(0, 150);

  /** @returns {Promise<{ok:boolean, where?:string, error?:string}>} */
  ZG.saveFile = async function (source, name, onProgress) {
    name = safeName(name);
    try {
      const blob = typeof source === 'string' ? await (await fetch(source)).blob() : source;
      const mime = (blob.type || 'application/octet-stream').split(';')[0];
      const app = window.ZgramAndroid;
      if (app && app.beginSave) {            // app 4.1+: streamed in pieces, real result + system notification
        const id = app.beginSave(name, mime);
        if (!id) throw new Error(fa() ? 'ساخت فایل ممکن نشد' : 'could not create the file');
        for (let at = 0; at < blob.size; at += CHUNK) {
          if (!app.appendSave(id, await b64(blob.slice(at, at + CHUNK)))) throw new Error(fa() ? 'نوشتن فایل ناموفق بود (حافظه‌ی گوشی را بررسی کنید)' : 'writing failed (check free space)');
          onProgress && onProgress(Math.min(1, (at + CHUNK) / blob.size));
          await new Promise(r => setTimeout(r));
        }
        const where = app.endSave(id);
        if (!where) throw new Error(fa() ? 'پایان ذخیره ناموفق بود' : 'could not finish the file');
        toast((fa() ? 'ذخیره شد: ' : 'Saved: ') + name);
        return { ok: true, where };
      }
      if (app && app.saveBase64) {           // older app
        app.saveBase64(name, mime, await b64(blob));
        onProgress && onProgress(1);
        return { ok: true, where: fa() ? 'پوشه‌ی Downloads/Zgram' : 'Downloads/Zgram' };
      }
      const url = URL.createObjectURL(blob), a = document.createElement('a');
      a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60000); // revoking immediately cancels the download on some browsers
      onProgress && onProgress(1);
      toast((fa() ? 'دانلود شد: ' : 'Downloaded: ') + name);
      return { ok: true, where: fa() ? 'پوشه‌ی دانلودهای مرورگر' : "your browser's downloads folder" };
    } catch (e) {
      const error = e && e.message || String(e);
      toast('⚠️ ' + (fa() ? 'ذخیره نشد: ' : 'Save failed: ') + error);
      return { ok: false, error };
    }
  };
})();
