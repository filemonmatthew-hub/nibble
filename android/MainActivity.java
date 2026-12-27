package com.filemon.nibble;

import android.app.Activity;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.*;
import java.io.ByteArrayInputStream;
import java.io.IOException;

/** Shows the bundled web app. No internet permission: every file comes from the APK. */
public class MainActivity extends Activity {
    private static final String HOST = "nibble.app";
    private WebView web;

    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        web = new WebView(this);
        web.getSettings().setJavaScriptEnabled(true);
        web.getSettings().setDomStorageEnabled(true);
        web.addJavascriptInterface(new Object() {
            @JavascriptInterface public void setReminder(int hour, int minute) {
                Reminder.save(MainActivity.this, hour, minute);
                Reminder.schedule(MainActivity.this);
                if (android.os.Build.VERSION.SDK_INT >= 33)
                    requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"}, 2);
            }
            @JavascriptInterface public void cancelReminder() { Reminder.cancel(MainActivity.this); }
        }, "Android");
        web.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                Uri u = r.getUrl();
                if (!HOST.equals(u.getHost())) return null;
                String path = u.getPath() == null || u.getPath().equals("/") ? "index.html" : u.getPath().substring(1);
                String type = path.endsWith(".js") ? "application/javascript" : path.endsWith(".html") ? "text/html" : path.endsWith(".svg") ? "image/svg+xml" : "application/octet-stream";
                try {
                    return new WebResourceResponse(type, "UTF-8", getAssets().open(path));
                } catch (IOException e) {
                    return new WebResourceResponse("text/plain", "UTF-8", 404, "Not found", null, new ByteArrayInputStream(new byte[0]));
                }
            }
        });
        setContentView(web);
        web.loadUrl("https://" + HOST + "/");
    }

    /** Back closes the sheet or goes home first, then leaves the app. */
    @Override public void onBackPressed() {
        web.evaluateJavascript("backStep()", new ValueCallback<String>() {
            public void onReceiveValue(String moved) { if (!"true".equals(moved)) finish(); }
        });
    }
}
