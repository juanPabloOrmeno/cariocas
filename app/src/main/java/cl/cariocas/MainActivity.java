package cl.cariocas;

import android.app.Activity;
import android.os.Bundle;
import android.webkit.*;
import android.widget.FrameLayout;
import java.io.IOException;

public class MainActivity extends Activity {
    private WebView web;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        FrameLayout frame = new FrameLayout(this);
        frame.setBackgroundColor(0xff083e34);
        frame.setFitsSystemWindows(true);
        web = new WebView(this);
        web.setBackgroundColor(0xff083e34);
        frame.addView(web);
        setContentView(frame);
        WebSettings settings = web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest req) {
                return true;
            }
            @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest req) {
                String path = req.getUrl().getPath();
                if (!"cariocas.invalid".equals(req.getUrl().getHost()) ||
                    path == null || !path.matches("/(index.html|style.css|game.js|app.js)")) return null;
                String mime = path.endsWith(".html") ? "text/html" :
                    path.endsWith(".css") ? "text/css" : "application/javascript";
                try {
                    return new WebResourceResponse(mime, "UTF-8", getAssets().open(path.substring(1)));
                } catch (IOException e) { return null; }
            }
        });
        web.loadUrl("https://cariocas.invalid/index.html");
    }

    @Override public void onBackPressed() {
        web.evaluateJavascript("window.goBack && window.goBack()", handled -> {
            if (!"true".equals(handled)) moveTaskToBack(true);
        });
    }
}
