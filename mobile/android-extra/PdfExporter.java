package android.print;

import android.os.CancellationSignal;
import android.os.ParcelFileDescriptor;
import java.io.File;

/** Сохраняет содержимое WebView в PDF-файл без системного диалога печати
 *  (класс лежит в пакете android.print, т.к. колбэки там package-private). */
public class PdfExporter {
  public interface Done { void ok(); void fail(String err); }

  public static void export(final PrintDocumentAdapter ad, final File out, final Done done) {
    try {
      final PrintAttributes attrs = new PrintAttributes.Builder()
        .setMediaSize(PrintAttributes.MediaSize.ISO_A4)
        .setResolution(new PrintAttributes.Resolution("pdf", "pdf", 300, 300))
        .setMinMargins(new PrintAttributes.Margins(300, 300, 300, 300))
        .build();
      ad.onStart();
      ad.onLayout(null, attrs, new CancellationSignal(), new PrintDocumentAdapter.LayoutResultCallback() {
        @Override public void onLayoutFinished(PrintDocumentInfo info, boolean changed) {
          try {
            final ParcelFileDescriptor fd = ParcelFileDescriptor.open(out,
              ParcelFileDescriptor.MODE_READ_WRITE | ParcelFileDescriptor.MODE_CREATE | ParcelFileDescriptor.MODE_TRUNCATE);
            ad.onWrite(new PageRange[] { PageRange.ALL_PAGES }, fd, new CancellationSignal(), new PrintDocumentAdapter.WriteResultCallback() {
              @Override public void onWriteFinished(PageRange[] pages) {
                try { fd.close(); } catch (Exception e) { }
                ad.onFinish(); done.ok();
              }
              @Override public void onWriteFailed(CharSequence error) {
                try { fd.close(); } catch (Exception e) { }
                done.fail(String.valueOf(error));
              }
            });
          } catch (Throwable t) { done.fail(String.valueOf(t)); }
        }
        @Override public void onLayoutFailed(CharSequence error) { done.fail(String.valueOf(error)); }
      }, null);
    } catch (Throwable t) { done.fail(String.valueOf(t)); }
  }
}
