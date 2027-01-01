package com.kayra880.firsttopfutball;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.view.View;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;

/** Oyunu uygulamanın içindeki dosyalardan açar. Kayıtlar bu sabit adrese bağlıdır, adres değişmemeli. */
public class Oyun extends Activity {
    static final String EV = "oyun.firsttopfutball.invalid";
    WebView w; ValueCallback<Uri[]> dosya; TextToSpeech tts; volatile boolean ses;

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        w = new WebView(this); w.setBackgroundColor(0xff07131f); setContentView(w);
        WebSettings s = w.getSettings(); s.setJavaScriptEnabled(true); s.setDomStorageEnabled(true); s.setMediaPlaybackRequiresUserGesture(false); s.setAllowFileAccess(false); s.setAllowContentAccess(true); s.setTextZoom(100);
        w.setOverScrollMode(View.OVER_SCROLL_NEVER); w.setVerticalScrollBarEnabled(false); w.setHorizontalScrollBarEnabled(false);
        w.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) { return EV.equals(r.getUrl().getHost()) ? ver(r.getUrl().getPath()) : null; }
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                if (EV.equals(r.getUrl().getHost())) return false;
                String t = r.getUrl().getScheme(); if ("https".equals(t) || "http".equals(t)) try { startActivity(new Intent(Intent.ACTION_VIEW, r.getUrl())); } catch (Exception e) { }
                return true;
            }
        });
        w.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> c, FileChooserParams p) {
                if (dosya != null) dosya.onReceiveValue(null); dosya = c;
                try { startActivityForResult(p.createIntent(), 1); } catch (Exception e) { dosya = null; return false; } return true;
            }
        });
        spiker(); w.addJavascriptInterface(new Kopru(), "Android");
        if (b == null || w.restoreState(b) == null) w.loadUrl("https://" + EV + "/");
        tam();
    }

    WebResourceResponse ver(String yol) {
        String ad = yol == null || yol.equals("/") || yol.isEmpty() ? "index.html" : yol.substring(1), t = ad.endsWith(".html") ? "text/html" : ad.endsWith(".js") ? "text/javascript" : ad.endsWith(".css") ? "text/css" : ad.endsWith(".json") ? "application/json" : ad.endsWith(".png") ? "image/png" : "application/octet-stream";
        Map<String, String> h = new HashMap<>(); h.put("Cache-Control", "no-cache");
        try { return new WebResourceResponse(t, t.startsWith("image") ? null : "utf-8", 200, "OK", h, getAssets().open("oyun/" + ad)); }
        catch (IOException e) { return new WebResourceResponse("text/plain", "utf-8", 404, "Yok", h, new ByteArrayInputStream(new byte[0])); }
    }

    /** Spiker: telefonun Türkçe konuşma motoru. */
    void spiker() {
        tts = new TextToSpeech(this, new TextToSpeech.OnInitListener() { @Override public void onInit(int d) {
            if (d != TextToSpeech.SUCCESS || tts == null) return; int k = tts.setLanguage(new Locale("tr", "TR")); ses = k != TextToSpeech.LANG_MISSING_DATA && k != TextToSpeech.LANG_NOT_SUPPORTED;
        } });
        tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
            @Override public void onStart(String i) { } @Override public void onDone(String i) { bitti(i); } @SuppressWarnings("deprecation") @Override public void onError(String i) { bitti(i); }
        });
    }
    void bitti(final String i) { runOnUiThread(new Runnable() { @Override public void run() { if (w != null) w.evaluateJavascript("typeof Spk!=='undefined'&&Spk.bitti(" + Integer.parseInt(i) + ")", null); } }); }
    class Kopru {
        @JavascriptInterface public boolean sesVar() { return ses; }
        @JavascriptInterface public void konus(String t, float hiz, float ton, int i) { if (!ses || tts == null) return; tts.setSpeechRate(hiz); tts.setPitch(ton); tts.speak(t, TextToSpeech.QUEUE_FLUSH, null, String.valueOf(i)); }
        @JavascriptInterface public void sus() { if (tts != null) tts.stop(); }
    }

    /** Çubukları gizler, oyun bütün ekranı kullanır. */
    @SuppressWarnings("deprecation") void tam() { w.setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION); }
    @Override public void onWindowFocusChanged(boolean f) { super.onWindowFocusChanged(f); if (f) tam(); }

    /** Geri tuşu: menüde bir önceki ekran, maçta duraklatma, ana menüde uygulamadan çıkış. */
    @SuppressWarnings("deprecation") @Override public void onBackPressed() {
        w.evaluateJavascript("(()=>{const b=document.querySelector('#ui [data-back]');if(b&&b.offsetParent){b.click();return 1}if(typeof G!=='undefined'&&!G.demo&&G.M){for(const t of['keydown','keyup'])dispatchEvent(new KeyboardEvent(t,{code:'Escape',key:'Escape',bubbles:true}));return 1}return 0})()", new ValueCallback<String>() { @Override public void onReceiveValue(String v) { if (!"1".equals(v)) moveTaskToBack(true); } });
    }

    @Override protected void onActivityResult(int k, int r, Intent d) { if (k == 1 && dosya != null) {
            Uri[] s = WebChromeClient.FileChooserParams.parseResult(r, d); if (r == RESULT_OK && d != null && d.getClipData() != null) { s = new Uri[d.getClipData().getItemCount()]; for (int i = 0; i < s.length; i++) s[i] = d.getClipData().getItemAt(i).getUri(); }
            dosya.onReceiveValue(s); dosya = null; } else super.onActivityResult(k, r, d); }
    @Override protected void onSaveInstanceState(Bundle b) { super.onSaveInstanceState(b); w.saveState(b); }
    @Override protected void onPause() { super.onPause(); if (tts != null) tts.stop(); w.onPause(); w.pauseTimers(); }
    @Override protected void onResume() { super.onResume(); w.resumeTimers(); w.onResume(); tam(); }
    @Override protected void onDestroy() { if (tts != null) { tts.shutdown(); tts = null; } w.destroy(); w = null; super.onDestroy(); }
}