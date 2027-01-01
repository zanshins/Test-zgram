package app.zgram.client;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.app.DownloadManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.pm.PackageManager;
import android.content.ActivityNotFoundException;
import android.content.ContentValues;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.Color;
import android.net.ConnectivityManager;
import android.net.NetworkInfo;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.provider.MediaStore;
import android.util.Base64;
import android.view.View;
import android.view.Window;
import android.view.WindowManager;
import android.webkit.CookieManager;
import android.webkit.DownloadListener;
import android.webkit.GeolocationPermissions;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import android.webkit.URLUtil;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import java.io.File;
import java.io.FileOutputStream;
import java.io.OutputStream;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

/** Zgram for Android: a hardened, native-feeling shell around the Zgram web client. */
public class MainActivity extends Activity {
    private static final int REQ_FILE = 4001;
    private static final int REQ_MIC = 4002;
    private static final int REQ_GEO = 4003;
    private static final int REQ_NOTIFY = 4004;
    private static final int REQ_STORAGE = 4005;
    private PermissionRequest pendingMic;
    private GeolocationPermissions.Callback pendingGeo;
    private String pendingGeoOrigin;
    private WebView web;
    private ValueCallback<Uri[]> filePathCallback;
    private String baseHost;
    private boolean offlineShown = false;

    @SuppressLint({"SetJavaScriptEnabled", "AddJavascriptInterface"})
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        baseHost = Uri.parse(BuildConfig.ZGRAM_URL).getHost();

        web = new WebView(this);
        web.setBackgroundColor(Color.TRANSPARENT);
        web.setVisibility(View.INVISIBLE); // the splash (window background) shows until the first page is ready
        setContentView(web);

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        s.setSupportZoom(false);
        s.setBuiltInZoomControls(false);
        s.setTextZoom(100);
        s.setCacheMode(WebSettings.LOAD_DEFAULT);
        s.setUserAgentString(s.getUserAgentString() + " ZgramAndroid/4.1");
        CookieManager.getInstance().setAcceptCookie(true);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);

        web.addJavascriptInterface(new Bridge(), "ZgramAndroid");
        web.setWebViewClient(new Client());
        web.setWebChromeClient(new Chrome());
        web.setDownloadListener(new DownloadListener() {
            @Override
            public void onDownloadStart(String url, String ua, String cd, String mime, long len) {
                handleDownload(url, cd, mime);
            }
        });

        if (savedInstanceState != null) web.restoreState(savedInstanceState);
        else web.loadUrl(BuildConfig.ZGRAM_URL);
        handleIntent(getIntent());
    }

    @Override
    protected void onNewIntent(Intent intent) { super.onNewIntent(intent); handleIntent(intent); }

    private void handleIntent(Intent i) { /* reserved for t.me deep links */ }

    @Override protected void onSaveInstanceState(Bundle out) { super.onSaveInstanceState(out); web.saveState(out); }
    @Override protected void onPause() { super.onPause(); web.onPause(); CookieManager.getInstance().flush(); }
    @Override protected void onResume() { super.onResume(); web.onResume(); }
    @Override protected void onDestroy() { if (web != null) { web.destroy(); } super.onDestroy(); }

    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        if (offlineShown) { moveTaskToBack(true); return; }
        // Ask the web app to step back first: viewer -> menu -> sub-menu -> panel -> chat -> filters.
        web.evaluateJavascript("(function(){try{return !!(window.zgBack&&window.zgBack())}catch(e){return false}})()", new ValueCallback<String>() {
            @Override public void onReceiveValue(String v) {
                // Nothing left to close: go to the home screen but keep the app (and its state) alive,
                // so coming back never reloads it.
                if (!"true".equals(v)) moveTaskToBack(true);
            }
        });
    }

    private boolean online() {
        ConnectivityManager cm = (ConnectivityManager) getSystemService(CONNECTIVITY_SERVICE);
        NetworkInfo n = cm == null ? null : cm.getActiveNetworkInfo();
        return n != null && n.isConnected();
    }

    private void showOffline() {
        offlineShown = true;
        web.setVisibility(View.VISIBLE);
        String html = "<html><head><meta name='viewport' content='width=device-width,initial-scale=1'/><style>"
            + "body{margin:0;height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;font-family:sans-serif;"
            + "background:linear-gradient(135deg,#34B4F2,#1672B8);color:#fff;text-align:center;padding:24px;box-sizing:border-box}"
            + "h2{margin:0;font-size:22px}p{margin:0;opacity:.85;font-size:15px;line-height:1.6}"
            + "button{margin-top:10px;border:0;border-radius:16px;padding:13px 34px;font-size:16px;font-weight:700;color:#1672B8;background:#fff}"
            + "</style></head><body><h2>No connection</h2><p>Zgram can't reach the server.<br/>Check your internet and try again.<br/>"
            + "<span dir='rtl'>اتصال برقرار نیست؛ اینترنت را بررسی و دوباره تلاش کنید.</span></p>"
            + "<button onclick='ZgramAndroid.retry()'>Retry · تلاش دوباره</button></body></html>";
        web.loadDataWithBaseURL(null, html, "text/html", "UTF-8", null);
    }

    private void handleDownload(final String url, String cd, String mime) {
        if (url.startsWith("blob:") || url.startsWith("data:")) {
            final String name = URLUtil.guessFileName(url, cd, mime);
            final String m = mime == null ? "application/octet-stream" : mime;
            String js = "(function(){var x=new XMLHttpRequest();x.open('GET','" + url.replace("'", "") + "',true);x.responseType='blob';"
                + "x.onload=function(){var r=new FileReader();r.onloadend=function(){var d=r.result;"
                + "ZgramAndroid.saveBase64('" + name.replace("'", "") + "','" + m + "',d.substring(d.indexOf(',')+1));};r.readAsDataURL(x.response);};x.send();})();";
            web.evaluateJavascript(js, null);
            return;
        }
        try {
            DownloadManager.Request r = new DownloadManager.Request(Uri.parse(url));
            r.setMimeType(mime);
            r.setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED);
            r.setDestinationInExternalPublicDir(Environment.DIRECTORY_DOWNLOADS, URLUtil.guessFileName(url, cd, mime));
            ((DownloadManager) getSystemService(DOWNLOAD_SERVICE)).enqueue(r);
            Toast.makeText(this, "Downloading…", Toast.LENGTH_SHORT).show();
        } catch (Exception e) {
            try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url))); } catch (Exception ignored) { }
        }
    }

    private void saveFile(String name, String mime, String b64) {
        try {
            byte[] data = Base64.decode(b64, Base64.DEFAULT);
            if (name == null || name.trim().isEmpty()) name = "zgram-file";
            name = name.replaceAll("[\\\\/:*?\"<>|]", "_");
            if (Build.VERSION.SDK_INT >= 29) {
                ContentValues v = new ContentValues();
                v.put(MediaStore.Downloads.DISPLAY_NAME, name);
                v.put(MediaStore.Downloads.MIME_TYPE, mime);
                v.put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS + "/Zgram");
                Uri uri = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, v);
                if (uri == null) throw new Exception("insert failed");
                OutputStream o = getContentResolver().openOutputStream(uri);
                o.write(data); o.close();
            } else {
                File dir = getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS);
                FileOutputStream o = new FileOutputStream(new File(dir, name));
                o.write(data); o.close();
            }
            toast("Saved to Downloads/Zgram: " + name);
        } catch (Exception e) {
            toast("Save failed: " + e.getMessage());
        }
    }

    /* ───── streamed saving: beginSave → appendSave… → endSave, with a system notification ───── */
    private static final String CHANNEL = "downloads";
    private final Map<String, Pending> saves = new HashMap<>();

    private static final class Pending { OutputStream out; Uri uri; File file; String name, mime; long size; }

    private boolean canWritePublic() {
        return checkSelfPermission(android.Manifest.permission.WRITE_EXTERNAL_STORAGE) == PackageManager.PERMISSION_GRANTED;
    }

    private void askNotifications() {
        if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission("android.permission.POST_NOTIFICATIONS") != PackageManager.PERMISSION_GRANTED)
            requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"}, REQ_NOTIFY);
    }

    private String beginFile(String name, String mime) {
        try {
            if (name == null || name.trim().isEmpty()) name = "zgram-file";
            Pending p = new Pending();
            p.name = name.replaceAll("[\\\\/:*?\"<>|]", "_");
            p.mime = mime == null || mime.isEmpty() ? "application/octet-stream" : mime;
            if (Build.VERSION.SDK_INT >= 29) {
                ContentValues v = new ContentValues();
                v.put(MediaStore.Downloads.DISPLAY_NAME, p.name);
                v.put(MediaStore.Downloads.MIME_TYPE, p.mime);
                v.put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS + "/Zgram");
                v.put(MediaStore.Downloads.IS_PENDING, 1);
                p.uri = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, v);
                if (p.uri == null) return "";
                p.out = getContentResolver().openOutputStream(p.uri);
            } else {
                File dir = canWritePublic()
                        ? new File(Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS), "Zgram")
                        : getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS);
                if (!dir.exists() && !dir.mkdirs()) return "";
                p.file = new File(dir, p.name);
                p.out = new FileOutputStream(p.file);
            }
            String id = UUID.randomUUID().toString();
            saves.put(id, p);
            runOnUiThread(new Runnable() { public void run() {
                askNotifications();
                if (Build.VERSION.SDK_INT < 29 && !canWritePublic())
                    requestPermissions(new String[]{android.Manifest.permission.WRITE_EXTERNAL_STORAGE}, REQ_STORAGE);
            } });
            return id;
        } catch (Exception e) { return ""; }
    }

    private boolean appendFile(String id, String b64) {
        Pending p = saves.get(id);
        if (p == null) return false;
        try {
            byte[] data = Base64.decode(b64, Base64.DEFAULT);
            p.out.write(data);
            p.size += data.length;
            return true;
        } catch (Exception e) { discard(id); return false; }
    }

    private void discard(String id) {
        Pending p = saves.remove(id);
        if (p == null) return;
        try { p.out.close(); } catch (Exception ignored) { }
        if (p.uri != null) getContentResolver().delete(p.uri, null, null);
        if (p.file != null) p.file.delete();
    }

    private String endFile(String id) {
        Pending p = saves.get(id);
        if (p == null) return "";
        try {
            p.out.close();
            if (p.uri != null) {
                ContentValues v = new ContentValues();
                v.put(MediaStore.Downloads.IS_PENDING, 0);
                getContentResolver().update(p.uri, v, null, null);
            }
            saves.remove(id);
            notifySaved(p);
            return p.uri != null ? "Downloads/Zgram" : p.file.getAbsolutePath();
        } catch (Exception e) { discard(id); return ""; }
    }

    private void notifySaved(Pending p) {
        try {
            NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
            if (Build.VERSION.SDK_INT >= 26) nm.createNotificationChannel(new NotificationChannel(CHANNEL, "Downloads", NotificationManager.IMPORTANCE_DEFAULT));
            Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(this, CHANNEL) : new Notification.Builder(this);
            b.setSmallIcon(android.R.drawable.stat_sys_download_done).setContentTitle(p.name)
             .setContentText("Downloads/Zgram").setAutoCancel(true);
            Intent open = p.uri != null
                    ? new Intent(Intent.ACTION_VIEW).setDataAndType(p.uri, p.mime).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
                    : new Intent(DownloadManager.ACTION_VIEW_DOWNLOADS);
            b.setContentIntent(PendingIntent.getActivity(this, p.name.hashCode(), open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));
            nm.notify(p.name.hashCode(), b.build());
        } catch (Exception ignored) { }
    }

    private void toast(final String m) { runOnUiThread(new Runnable() { public void run() { Toast.makeText(MainActivity.this, m, Toast.LENGTH_LONG).show(); } }); }

    private void setBars(final String hdr, final String nav, final boolean lightNav) {
        runOnUiThread(new Runnable() {
            public void run() {
                try {
                    Window w = getWindow();
                    w.addFlags(WindowManager.LayoutParams.FLAG_DRAWS_SYSTEM_BAR_BACKGROUNDS);
                    w.setStatusBarColor(Color.parseColor(hdr));
                    w.setNavigationBarColor(Color.parseColor(nav));
                    int f = web.getSystemUiVisibility();
                    f = lightNav ? (f | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR) : (f & ~View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR);
                    web.setSystemUiVisibility(f);
                } catch (Exception ignored) { }
            }
        });
    }

    /** Methods callable from the web app as window.ZgramAndroid.* */
    public class Bridge {
        @JavascriptInterface public void setBars(String hdr, String nav, boolean lightNav) { MainActivity.this.setBars(hdr, nav, lightNav); }
        @JavascriptInterface public void saveBase64(String name, String mime, String b64) { saveFile(name, mime, b64); }
        @JavascriptInterface public String beginSave(String name, String mime) { return beginFile(name, mime); }
        @JavascriptInterface public boolean appendSave(String id, String b64) { return appendFile(id, b64); }
        @JavascriptInterface public String endSave(String id) { return endFile(id); }
        @JavascriptInterface public void haptic() { /* handled by navigator.vibrate */ }
        @JavascriptInterface public void retry() {
            runOnUiThread(new Runnable() { public void run() { offlineShown = false; web.loadUrl(BuildConfig.ZGRAM_URL); } });
        }
    }

    private class Client extends WebViewClient {
        // The system may kill the web renderer in the background; rebuild instead of crashing.
        @Override
        public boolean onRenderProcessGone(WebView v, android.webkit.RenderProcessGoneDetail d) { recreate(); return true; }

        @Override
        public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest req) {
            Uri u = req.getUrl();
            String host = u.getHost();
            if ("https".equals(u.getScheme()) && host != null && host.equals(baseHost)) return false;
            // Telegram links open inside Zgram (channel / group / invite) instead of leaving the app.
            if (host != null && (host.equals("t.me") || host.equals("www.t.me") || host.equals("telegram.me") || host.equals("telegram.dog")) || "tg".equals(u.getScheme())) {
                final String js = "window.ZG&&ZG.openTme&&ZG.openTme(" + org.json.JSONObject.quote(u.toString()) + ")";
                web.post(new Runnable() { public void run() { web.evaluateJavascript(js, null); } });
                return true;
            }
            try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (ActivityNotFoundException ignored) { }
            return true;
        }
        @Override public void onPageStarted(WebView v, String url, Bitmap f) { if (url != null && url.startsWith("http")) offlineShown = false; }
        @Override
        public void onPageFinished(WebView v, String url) {
            if (!offlineShown) web.setVisibility(View.VISIBLE);
            CookieManager.getInstance().flush();
        }
        @Override
        public void onReceivedError(WebView v, WebResourceRequest req, WebResourceError err) {
            if (req.isForMainFrame()) showOffline();
        }
    }

    private class Chrome extends WebChromeClient {
        @Override
        public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams params) {
            if (filePathCallback != null) filePathCallback.onReceiveValue(null);
            filePathCallback = cb;
            try {
                Intent i = new Intent(Intent.ACTION_GET_CONTENT);
                i.addCategory(Intent.CATEGORY_OPENABLE);
                // Only real MIME types are usable; extensions like ".session" are not.
                // Anything else falls back to */* so every file (e.g. a session file) is selectable.
                java.util.ArrayList<String> mimes = new java.util.ArrayList<>();
                boolean onlyMime = true;
                String[] types = params.getAcceptTypes();
                if (types != null) for (String raw : types) {
                    if (raw == null) continue;
                    for (String x : raw.split(",")) {
                        x = x.trim();
                        if (x.isEmpty()) continue;
                        if (x.matches("[\\w.+-]+/[\\w.+*-]+")) mimes.add(x); else onlyMime = false;
                    }
                }
                if (onlyMime && mimes.size() == 1) i.setType(mimes.get(0));
                else if (onlyMime && mimes.size() > 1) { i.setType("*/*"); i.putExtra(Intent.EXTRA_MIME_TYPES, mimes.toArray(new String[0])); }
                else i.setType("*/*");
                if (params.getMode() == FileChooserParams.MODE_OPEN_MULTIPLE) i.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
                i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                startActivityForResult(Intent.createChooser(i, null), REQ_FILE);
            } catch (Exception e) { filePathCallback = null; return false; }
            return true;
        }
        // Only the Zgram origin may use the microphone, and only after Android's own prompt.
        @Override public void onPermissionRequest(final PermissionRequest r) {
            boolean audioOnly = r.getResources().length == 1 && PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(r.getResources()[0]);
            if (!audioOnly || !baseHost.equals(r.getOrigin().getHost())) { r.deny(); return; }
            if (Build.VERSION.SDK_INT < 23 || checkSelfPermission(android.Manifest.permission.RECORD_AUDIO) == android.content.pm.PackageManager.PERMISSION_GRANTED) { r.grant(r.getResources()); return; }
            if (pendingMic != null) pendingMic.deny();
            pendingMic = r;
            requestPermissions(new String[]{android.Manifest.permission.RECORD_AUDIO}, REQ_MIC);
        }
        @Override public void onGeolocationPermissionsShowPrompt(String origin, GeolocationPermissions.Callback cb) {
            if (!baseHost.equals(Uri.parse(origin).getHost())) { cb.invoke(origin, false, false); return; }
            if (Build.VERSION.SDK_INT < 23 || checkSelfPermission(android.Manifest.permission.ACCESS_FINE_LOCATION) == android.content.pm.PackageManager.PERMISSION_GRANTED) { cb.invoke(origin, true, false); return; }
            pendingGeo = cb; pendingGeoOrigin = origin;
            requestPermissions(new String[]{android.Manifest.permission.ACCESS_FINE_LOCATION, android.Manifest.permission.ACCESS_COARSE_LOCATION}, REQ_GEO);
        }
    }

    @Override
    public void onRequestPermissionsResult(int req, String[] perms, int[] res) {
        boolean ok = false;
        for (int x : res) ok |= x == android.content.pm.PackageManager.PERMISSION_GRANTED;
        if (req == REQ_MIC && pendingMic != null) { if (ok) pendingMic.grant(pendingMic.getResources()); else pendingMic.deny(); pendingMic = null; }
        if (req == REQ_GEO && pendingGeo != null) { pendingGeo.invoke(pendingGeoOrigin, ok, false); pendingGeo = null; }
    }

    @Override
    protected void onActivityResult(int req, int res, Intent data) {
        if (req == REQ_FILE && filePathCallback != null) {
            Uri[] r = null;
            if (res == RESULT_OK && data != null) {
                if (data.getClipData() != null) {
                    int n = data.getClipData().getItemCount();
                    r = new Uri[n];
                    for (int k = 0; k < n; k++) r[k] = data.getClipData().getItemAt(k).getUri();
                } else if (data.getData() != null) r = new Uri[]{data.getData()};
            }
            filePathCallback.onReceiveValue(r);
            filePathCallback = null;
            return;
        }
        super.onActivityResult(req, res, data);
    }
}
