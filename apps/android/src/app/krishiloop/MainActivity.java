package app.krishiloop;

import android.Manifest;
import android.app.Activity;
import android.content.ClipData;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.graphics.Insets;
import android.hardware.Sensor;
import android.hardware.SensorEvent;
import android.hardware.SensorEventListener;
import android.hardware.SensorManager;
import android.net.ConnectivityManager;
import android.net.Network;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.MediaStore;
import android.view.HapticFeedbackConstants;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.webkit.GeolocationPermissions;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.window.OnBackInvokedDispatcher;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;

/**
 * KrishiLoop for Android: the built web app (apps/web/dist), packed inside the APK and shown in a WebView.
 *
 * Offline by construction: every request for the site's own address is answered from the APK's assets, so the pages,
 * the leaf model and the voice clips need no network. The page keeps the site's real address as its origin, so a
 * receipt's QR code and link made on this phone open the public website on any other phone.
 *
 * Only the live server's answers (/api, /status, /.well-known) are left to the network: a receipt check or a recall
 * must never be answered from a packed copy.
 */
public class MainActivity extends Activity {
    static final String HOST = "krishiloop.vercel.app";
    static final String ORIGIN = "https://" + HOST;
    private static final String CREAM = "#faf6ee", FOREST = "#0e2419"; // the site's two page colours (lib/theme.ts)
    private static final int REQ_FILE = 1, REQ_CAM_FILE = 2, REQ_CAM_PAGE = 3, REQ_GEO = 4;

    private FrameLayout root;
    private WebView web;
    private ValueCallback<Uri[]> fileCb;
    private WebChromeClient.FileChooserParams fileParams;
    private Uri photo;
    private PermissionRequest camAsk;
    private String geoOrigin;
    private GeolocationPermissions.Callback geoCb;

    /**
     * A WebView does not notice the network by itself: without this the page's navigator.onLine stays true for ever, and
     * the app would neither say "No internet" nor check its receipts again when the signal returns.
     */
    private final ConnectivityManager.NetworkCallback network = new ConnectivityManager.NetworkCallback() {
        @Override
        public void onAvailable(Network n) {
            runOnUiThread(() -> web.setNetworkAvailable(true));
        }

        @Override
        public void onLost(Network n) {
            runOnUiThread(() -> web.setNetworkAvailable(false));
        }
    };

    @Override
    protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        root = new FrameLayout(this);
        web = new WebView(this);
        root.addView(web, new FrameLayout.LayoutParams(FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT));
        setContentView(root);
        // Until the first page has painted, the app's mark on cream shows through the (still empty) WebView: a cold
        // start takes a moment on an old phone, and it must not look like a blank app.
        web.setBackgroundColor(Color.TRANSPARENT);
        root.setBackgroundResource(getResources().getIdentifier("splash", "drawable", getPackageName()));
        bars(false);
        // Android 15+ draws every app edge to edge: keep the page clear of the status bar, the gesture bar, the notch
        // and the keyboard. Older versions inset the window themselves and report nothing here.
        root.setOnApplyWindowInsetsListener((v, in) -> {
            if (Build.VERSION.SDK_INT < 30) return in;
            Insets i = in.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
            v.setPadding(i.left, i.top, i.right, i.bottom);
            return WindowInsets.CONSUMED;
        });

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true); // receipts saved on the phone live in localStorage
        s.setAllowFileAccess(false);
        s.setUserAgentString(s.getUserAgentString() + " KrishiLoopApp/" + version());
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.addJavascriptInterface(new Bridge(), "KrishiLoopNative");
        web.setWebViewClient(new Client());
        web.setWebChromeClient(new Chrome());
        if (Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::back);
        }
        ConnectivityManager cm = getSystemService(ConnectivityManager.class);
        web.setNetworkAvailable(cm.getActiveNetwork() != null);
        cm.registerDefaultNetworkCallback(network);
        if (webViewTooOld(s.getUserAgentString())) web.loadDataWithBaseURL(null, OLD_WEBVIEW, "text/html", "utf-8", null);
        else if (saved == null || web.restoreState(saved) == null) web.loadUrl(startUrl(getIntent()));
    }

    /** The phone app, or one of its tabs when the app was opened from an icon shortcut (res/xml/shortcuts.xml). */
    private static String startUrl(Intent intent) {
        Uri d = intent == null ? null : intent.getData();
        String tab = d != null && "krishiloop".equals(d.getScheme()) ? d.getLastPathSegment() : null;
        boolean known = "leaf".equals(tab) || "ask".equals(tab) || "receipts".equals(tab);
        return ORIGIN + "/m" + (known ? "?tab=" + tab : "");
    }

    /**
     * The pages need Chrome 111 or newer inside "Android System WebView" (their CSS colour functions). An older one
     * would show a blank or broken page, so the app says what to do instead. Old phones get this update from Play Store.
     */
    static final int MIN_WEBVIEW = 111;

    static boolean webViewTooOld(String userAgent) {
        java.util.regex.Matcher m = java.util.regex.Pattern.compile("Chrome/(\\d+)").matcher(userAgent);
        return m.find() && Integer.parseInt(m.group(1)) < MIN_WEBVIEW;
    }

    private static final String OLD_WEBVIEW = "<meta name=viewport content='width=device-width'>"
            + "<body style='font:18px/1.5 sans-serif;padding:24px;background:#faf6ee;color:#14261c'><h2>KrishiLoop</h2>"
            + "<p>This phone's <b>Android System WebView</b> is too old to show the app. Open Play Store, update "
            + "<b>Android System WebView</b> (or Chrome), then open KrishiLoop again.</p>"
            + "<p lang=bn>এই ফোনের <b>Android System WebView</b> পুরোনো, তাই অ্যাপটি দেখানো যাচ্ছে না। প্লে স্টোর খুলে "
            + "<b>Android System WebView</b> (বা Chrome) আপডেট করুন, তারপর কৃষিলুপ আবার খুলুন।</p>";

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        if (intent.getData() != null) web.loadUrl(startUrl(intent)); // a shortcut, while the app was already open
    }

    @Override
    protected void onDestroy() {
        getSystemService(ConnectivityManager.class).unregisterNetworkCallback(network);
        super.onDestroy();
    }

    /* ------------------------------------------------------------------ sun mode: the phone's light sensor */

    private float lux;
    private boolean luxQueued;
    private final Runnable sendLux = () -> {
        luxQueued = false;
        web.evaluateJavascript("window.dispatchEvent(new CustomEvent('kl:lux',{detail:" + Math.round(lux) + "}))", null);
    };
    /**
     * The page hears the light level (apps/web/src/lib/sun.ts turns sun mode on in bright light): the newest reading,
     * at most once a second. The sensor only speaks when the light changes, so the last reading of a burst must not
     * be dropped. No permission is needed; the listener runs only while the app is on screen.
     */
    private final SensorEventListener light = new SensorEventListener() {
        @Override
        public void onSensorChanged(SensorEvent e) {
            lux = e.values[0];
            if (luxQueued) return;
            luxQueued = true;
            web.postDelayed(sendLux, 1000);
        }

        @Override
        public void onAccuracyChanged(Sensor sensor, int accuracy) {
        }
    };

    @Override
    protected void onResume() {
        super.onResume();
        SensorManager sm = getSystemService(SensorManager.class);
        Sensor sensor = sm == null ? null : sm.getDefaultSensor(Sensor.TYPE_LIGHT);
        if (sensor != null) sm.registerListener(light, sensor, SensorManager.SENSOR_DELAY_NORMAL);
    }

    @Override
    protected void onPause() {
        SensorManager sm = getSystemService(SensorManager.class);
        if (sm != null) sm.unregisterListener(light);
        super.onPause();
    }

    @Override
    protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        web.saveState(out);
    }

    /** Back goes to the previous page, and leaves the app from the first one. */
    private void back() {
        if (web.canGoBack()) web.goBack();
        else finish();
    }

    @Override
    public void onBackPressed() {
        back();
    }

    private String version() {
        try {
            return getPackageManager().getPackageInfo(getPackageName(), 0).versionName;
        } catch (PackageManager.NameNotFoundException e) {
            return "0";
        }
    }

    private boolean dark;

    /** The page changed its theme: the area behind the bars follows it (cream, or forest in the dark theme). */
    private void paint(boolean toDark) {
        if (toDark == dark) return; // also keeps the launch mark in place when the page first reports "light"
        dark = toDark;
        root.setBackgroundColor(Color.parseColor(dark ? FOREST : CREAM));
        bars(dark);
    }

    /** Dark icons on the cream bars, light icons on the forest ones. */
    private void bars(boolean dark) {
        int c = Color.parseColor(dark ? FOREST : CREAM);
        if (Build.VERSION.SDK_INT < 35) {
            getWindow().setStatusBarColor(c);
            getWindow().setNavigationBarColor(c);
        }
        if (Build.VERSION.SDK_INT >= 30) {
            int light = WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS | WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS;
            WindowInsetsController bars = getWindow().getInsetsController();
            if (bars != null) bars.setSystemBarsAppearance(dark ? 0 : light, light);
        } else {
            View d = getWindow().getDecorView();
            int light = View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | (Build.VERSION.SDK_INT >= 26 ? View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR : 0);
            d.setSystemUiVisibility(dark ? d.getSystemUiVisibility() & ~light : d.getSystemUiVisibility() | light);
        }
    }

    /* ------------------------------------------------------------------ the pages, from inside the APK */

    private static boolean live(String path) {
        return path.startsWith("/api/") || path.startsWith("/status/") || path.startsWith("/.well-known/");
    }

    /** Parts of the website that are not packed (static docs, the APK download itself): they open in the browser. */
    private static boolean notPacked(String path) {
        return path.startsWith("/docs") || path.startsWith("/design-system") || path.startsWith("/download");
    }

    private InputStream open(String file) {
        if (file.isEmpty() || file.endsWith("/")) return null;
        try {
            return getAssets().open("www/" + file);
        } catch (IOException e) {
            return null;
        }
    }

    private WebResourceResponse serve(WebResourceRequest r) {
        Uri u = r.getUrl();
        String p = u.getPath();
        if (!HOST.equals(u.getHost()) || p == null || !"GET".equalsIgnoreCase(r.getMethod()) || live(p)) return null;
        String file = p.substring(1);
        InputStream in = open(file);
        // an app route (/m, /verify/<id>, /v/<code>) has no file of its own: the single page answers it
        boolean route = r.isForMainFrame() || file.lastIndexOf('.') <= file.lastIndexOf('/');
        if (in == null && route) {
            file = "index.html";
            in = open(file);
        }
        if (in == null) return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", null, new ByteArrayInputStream(new byte[0]));
        String mime = mime(file);
        boolean text = mime.startsWith("text/") || mime.endsWith("json") || mime.endsWith("xml");
        Map<String, String> headers = new HashMap<>();
        headers.put("Cache-Control", "no-cache"); // the APK is the cache; an updated app must never show old pages
        return new WebResourceResponse(mime, text ? "utf-8" : null, 200, "OK", headers, in);
    }

    private static String mime(String file) {
        switch (file.substring(file.lastIndexOf('.') + 1).toLowerCase(Locale.ROOT)) {
            case "html": return "text/html";
            case "js": case "mjs": return "text/javascript";
            case "css": return "text/css";
            case "json": return "application/json";
            case "webmanifest": return "application/manifest+json";
            case "svg": return "image/svg+xml";
            case "png": return "image/png";
            case "webp": return "image/webp";
            case "jpg": case "jpeg": return "image/jpeg";
            case "woff2": return "font/woff2";
            case "woff": return "font/woff";
            case "wasm": return "application/wasm";
            case "ogg": return "audio/ogg";
            case "txt": case "md": return "text/plain";
            default: return "application/octet-stream"; // .onnx
        }
    }

    private class Client extends WebViewClient {
        @Override
        public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
            return serve(r);
        }

        @Override
        public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
            Uri u = r.getUrl();
            String p = u.getPath();
            if (HOST.equals(u.getHost()) && p != null && !notPacked(p)) return false;
            // phone calls, maps, other websites: the phone's own apps
            try {
                String link = u.toString();
                if (link.startsWith("sms:")) {
                    // "Send by SMS": the phone's own SMS app with the text ready (an sms: link is not a web address,
                    // so its body is read from the text itself); the farmer picks who gets it
                    int at = link.indexOf("body=");
                    startActivity(new Intent(Intent.ACTION_SENDTO, Uri.parse("smsto:")).putExtra("sms_body", at < 0 ? "" : Uri.decode(link.substring(at + 5))));
                    return true;
                }
                startActivity(new Intent(Intent.ACTION_VIEW, u));
            } catch (Exception e) {
                // no app on this phone opens that link: stay on the page
            }
            return true;
        }
    }

    /* ------------------------------------------------------------------ camera, gallery, location */

    private boolean granted(String permission) {
        return checkSelfPermission(permission) == PackageManager.PERMISSION_GRANTED;
    }

    private boolean ours(String origin) {
        return origin != null && HOST.equals(Uri.parse(origin).getHost());
    }

    private class Chrome extends WebChromeClient {
        /** <input type="file">: the leaf photo. */
        @Override
        public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams params) {
            if (fileCb != null) fileCb.onReceiveValue(null);
            fileCb = cb;
            fileParams = params;
            // the camera permission is asked only for "Take a photo", never for "Choose a photo"
            boolean camera = params.isCaptureEnabled() && getPackageManager().hasSystemFeature(PackageManager.FEATURE_CAMERA_ANY);
            if (camera && !granted(Manifest.permission.CAMERA)) requestPermissions(new String[] { Manifest.permission.CAMERA }, REQ_CAM_FILE);
            else chooseFile();
            return true;
        }

        /** getUserMedia: the receipt QR scanner. Video only, and only for our own pages. */
        @Override
        public void onPermissionRequest(PermissionRequest req) {
            boolean video = false;
            for (String res : req.getResources()) video |= PermissionRequest.RESOURCE_VIDEO_CAPTURE.equals(res);
            if (!video || !HOST.equals(req.getOrigin().getHost())) {
                req.deny();
                return;
            }
            camAsk = req;
            if (granted(Manifest.permission.CAMERA)) grantCamera(true);
            else requestPermissions(new String[] { Manifest.permission.CAMERA }, REQ_CAM_PAGE);
        }

        /** navigator.geolocation: the nearest Krishi office. */
        @Override
        public void onGeolocationPermissionsShowPrompt(String origin, GeolocationPermissions.Callback cb) {
            if (!ours(origin)) {
                cb.invoke(origin, false, false);
                return;
            }
            if (granted(Manifest.permission.ACCESS_COARSE_LOCATION)) {
                cb.invoke(origin, true, false);
                return;
            }
            geoOrigin = origin;
            geoCb = cb;
            requestPermissions(new String[] { Manifest.permission.ACCESS_COARSE_LOCATION }, REQ_GEO);
        }
    }

    /** The camera straight away when the page asks for a fresh photo, else the gallery with the camera as a choice. */
    private void chooseFile() {
        Intent cam = null;
        photo = null;
        if (getPackageManager().hasSystemFeature(PackageManager.FEATURE_CAMERA_ANY) && granted(Manifest.permission.CAMERA)) {
            photo = Files.newPhoto(this);
            cam = new Intent(MediaStore.ACTION_IMAGE_CAPTURE)
                    .putExtra(MediaStore.EXTRA_OUTPUT, photo)
                    .addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION | Intent.FLAG_GRANT_READ_URI_PERMISSION);
            cam.setClipData(ClipData.newRawUri("", photo));
        }
        Intent go;
        if (cam != null && fileParams.isCaptureEnabled()) {
            go = cam;
        } else {
            go = Intent.createChooser(fileParams.createIntent(), null);
            if (cam != null) go.putExtra(Intent.EXTRA_INITIAL_INTENTS, new Intent[] { cam });
        }
        try {
            startActivityForResult(go, REQ_FILE);
        } catch (Exception e) {
            fileCb.onReceiveValue(null);
            fileCb = null;
        }
    }

    @Override
    protected void onActivityResult(int req, int res, Intent data) {
        super.onActivityResult(req, res, data);
        if (req != REQ_FILE || fileCb == null) return;
        Uri[] picked = null;
        if (res == RESULT_OK) {
            picked = WebChromeClient.FileChooserParams.parseResult(res, data); // from the gallery
            if (picked == null && photo != null) {
                java.io.File f = Files.file(this, photo);
                if (f != null && f.length() > 0) picked = new Uri[] { photo }; // from the camera
            }
        }
        fileCb.onReceiveValue(picked);
        fileCb = null;
    }

    private void grantCamera(boolean ok) {
        if (camAsk == null) return;
        if (ok) camAsk.grant(new String[] { PermissionRequest.RESOURCE_VIDEO_CAPTURE });
        else camAsk.deny();
        camAsk = null;
    }

    @Override
    public void onRequestPermissionsResult(int req, String[] permissions, int[] results) {
        boolean ok = results.length > 0 && results[0] == PackageManager.PERMISSION_GRANTED;
        if (req == REQ_CAM_FILE && fileCb != null) {
            chooseFile(); // without the camera when it was refused: the gallery still works
        } else if (req == REQ_CAM_PAGE) {
            grantCamera(ok);
        } else if (req == REQ_GEO && geoCb != null) {
            geoCb.invoke(geoOrigin, ok, false);
            geoCb = null;
        }
    }

    /* ------------------------------------------------------------------ what the page may ask the phone */

    /** window.KrishiLoopNative in the page (apps/web/src/lib/native.ts). */
    private class Bridge {
        @JavascriptInterface
        public String version() {
            return MainActivity.this.version();
        }

        /** Pass the app to the next phone with no internet: the installed APK goes to Quick Share, Bluetooth and the like. */
        @JavascriptInterface
        public void shareApp() {
            runOnUiThread(() -> {
                Intent send = new Intent(Intent.ACTION_SEND)
                        .setType("application/vnd.android.package-archive")
                        .putExtra(Intent.EXTRA_STREAM, Files.apk())
                        .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                send.setClipData(ClipData.newRawUri("KrishiLoop", Files.apk()));
                try {
                    startActivity(Intent.createChooser(send, null));
                } catch (Exception e) {
                    // nothing on this phone can send a file
                }
            });
        }

        /** A receipt's check link, through the phone's share sheet (WhatsApp, SMS). */
        @JavascriptInterface
        public void shareText(String text) {
            runOnUiThread(() -> {
                try {
                    startActivity(Intent.createChooser(new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, text), null));
                } catch (Exception e) {
                    // nothing on this phone can send text
                }
            });
        }

        /** One light tick under the thumb (a tab changed, a photo was read). */
        @JavascriptInterface
        public void haptic() {
            runOnUiThread(() -> web.performHapticFeedback(HapticFeedbackConstants.CONTEXT_CLICK));
        }

        @JavascriptInterface
        public void setDark(boolean dark) {
            runOnUiThread(() -> paint(dark));
        }
    }
}
