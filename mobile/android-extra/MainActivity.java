package com.linguanova.app;

import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.print.PdfExporter;
import android.widget.Toast;
import androidx.core.content.FileProvider;
import java.io.File;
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
    /** PDF -> системное меню «Поделиться» (Canon PRINT, PrintStudio, Telegram, Файлы…) */
    @JavascriptInterface
    public void sharePdf(final String html, final String name) {
      runOnUiThread(() -> {
        final WebView wv = new WebView(MainActivity.this);
        wv.setWebViewClient(new WebViewClient() {
          @Override
          public void onPageFinished(final WebView view, String url) {
            view.postDelayed(() -> {
              final String job = (name == null || name.isEmpty()) ? "LinguaNova" : name;
              try {
                File dir = new File(getCacheDir(), "print"); dir.mkdirs();
                final File out = new File(dir, job.replaceAll("[^\\p{L}\\p{N}._-]+", "_") + ".pdf");
                PdfExporter.export(view.createPrintDocumentAdapter(job), out, new PdfExporter.Done() {
                  @Override public void ok() {
                    try {
                      Uri u = FileProvider.getUriForFile(MainActivity.this, getPackageName() + ".fileprovider", out);
                      Intent i = new Intent(Intent.ACTION_SEND); i.setType("application/pdf");
                      i.putExtra(Intent.EXTRA_STREAM, u); i.putExtra(Intent.EXTRA_SUBJECT, job);
                      i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                      startActivity(Intent.createChooser(i, "Отправить PDF на печать"));
                    } catch (Throwable t) { fallback(view, job); }
                  }
                  @Override public void fail(String err) { fallback(view, job); }
                });
              } catch (Throwable t) { fallback(view, job); }
            }, 500);
          }
        });
        wv.loadDataWithBaseURL("https://localhost/", html, "text/html", "UTF-8", null);
        printView = wv;
      });
    }

    private void fallback(WebView view, String job) {
      Toast.makeText(MainActivity.this, "PDF не получился — открываю обычную печать", Toast.LENGTH_LONG).show();
      PrintManager pm = (PrintManager) getSystemService(Context.PRINT_SERVICE);
      pm.print(job, view.createPrintDocumentAdapter(job), new PrintAttributes.Builder().setMediaSize(PrintAttributes.MediaSize.ISO_A4).build());
    }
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
