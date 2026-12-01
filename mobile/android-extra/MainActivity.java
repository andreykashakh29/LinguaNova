package com.linguanova.app;

import android.content.Context;
import android.os.Bundle;
import android.print.PrintAttributes;
import android.print.PrintManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
  private WebView printView;

  @Override
  public void onCreate(Bundle savedInstanceState) {
    super.onCreate(savedInstanceState);
    getBridge().getWebView().addJavascriptInterface(new PrintBridge(), "AndroidPrint");
  }

  private class PrintBridge {
    @JavascriptInterface
    public void print(final String html, final String name) {
      runOnUiThread(() -> {
        printView = new WebView(MainActivity.this);
        printView.setWebViewClient(new WebViewClient() {
          @Override
          public void onPageFinished(WebView view, String url) {
            PrintManager pm = (PrintManager) getSystemService(Context.PRINT_SERVICE);
            String job = (name == null || name.isEmpty()) ? "LinguaNova" : name;
            pm.print(job, view.createPrintDocumentAdapter(job),
              new PrintAttributes.Builder().setMediaSize(PrintAttributes.MediaSize.ISO_A4).build());
          }
        });
        printView.loadDataWithBaseURL("https://localhost/", html, "text/html", "UTF-8", null);
      });
    }
  }
}
