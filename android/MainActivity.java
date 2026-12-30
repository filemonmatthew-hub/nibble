package com.filemon.nibble;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.*;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.OutputStream;

/** Shows the bundled web app. Every file comes from the APK; the network is only used for the optional login and sync. */
public class MainActivity extends Activity {
    private static final String HOST = "nibble.app";
    private WebView web;
    private static final int SAVE = 3, OPEN = 4;
    private String saveName, saveContent;
    private ValueCallback<Uri[]> picker;

    private static final String LOGIN = "https://tozapthygvqcebepanel.supabase.co/auth/v1/authorize?";
    private String loginResult;

    /** Keeps the link Google login came back with until the page asks for it. */
    private synchronized String login(String next) { String old = loginResult; loginResult = next; return old; }

    @Override protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        if (intent.getData() == null) return;
        login(intent.getDataString());
        web.evaluateJavascript("window.akunKembali&&akunKembali()", null);
    }

    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        if (state == null && getIntent().getData() != null && (getIntent().getFlags() & Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY) == 0)
            login(getIntent().getDataString());
        web = new WebView(this);
        web.getSettings().setJavaScriptEnabled(true);
        web.getSettings().setDomStorageEnabled(true);
        web.addJavascriptInterface(new Object() {
            /** Google refuses to sign in inside a WebView, so the login page opens in the browser. */
            @JavascriptInterface public void openLogin(String url) {
                if (url.startsWith(LOGIN)) startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url)));
            }
            @JavascriptInterface public String takeLogin() { return login(null); }
            @JavascriptInterface public void setReminder(int hour, int minute) {
                Reminder.save(MainActivity.this, hour, minute);
                Reminder.schedule(MainActivity.this);
                if (android.os.Build.VERSION.SDK_INT >= 33)
                    requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"}, 2);
            }
            @JavascriptInterface public void cancelReminder() { Reminder.cancel(MainActivity.this); }
            /** Lets the person choose where to put a backup or CSV file. */
            @JavascriptInterface public void saveFile(final String name, final String type, final String content) {
                runOnUiThread(new Runnable() { public void run() {
                    saveName = name; saveContent = content;
                    startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT)
                        .addCategory(Intent.CATEGORY_OPENABLE).setType(type).putExtra(Intent.EXTRA_TITLE, name), SAVE);
                } });
            }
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
            // Only the bundled app may open here: other sites must not reach the Android bridge.
            // API 24+ (the build jar is API 23, so no @Override)
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                return !HOST.equals(r.getUrl().getHost());
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> callback, FileChooserParams params) {
                if (picker != null) picker.onReceiveValue(null);
                picker = callback;
                startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT)
                    .addCategory(Intent.CATEGORY_OPENABLE).setType("*/*"), OPEN);
                return true;
            }
        });
        setContentView(web);
        web.loadUrl("https://" + HOST + "/");
    }

    @Override protected void onActivityResult(int request, int result, Intent data) {
        Uri uri = result == RESULT_OK && data != null ? data.getData() : null;
        if (request == OPEN && picker != null) {
            picker.onReceiveValue(uri == null ? null : new Uri[]{uri});
            picker = null;
        } else if (request == SAVE && uri != null && saveContent != null) {
            try (OutputStream out = getContentResolver().openOutputStream(uri, "wt")) {
                out.write(saveContent.getBytes("UTF-8"));
                web.evaluateJavascript("fileSaved(" + org.json.JSONObject.quote(saveName) + ")", null);
            } catch (IOException e) {
                web.evaluateJavascript("toast('Gagal menyimpan file')", null);
            }
            saveContent = null;
        }
    }

    /** Back closes the sheet or goes home first, then leaves the app. */
    @Override public void onBackPressed() {
        web.evaluateJavascript("backStep()", new ValueCallback<String>() {
            public void onReceiveValue(String moved) { if (!"true".equals(moved)) finish(); }
        });
    }
}
