package app.krishiloop;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.content.Context;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;

import java.io.File;
import java.io.FileNotFoundException;

/**
 * The two files this app ever hands to another app, and nothing else:
 *  - leaf-<time>.jpg in the app's cache: where the phone's camera writes a leaf photo for the page to read;
 *  - KrishiLoop.apk: the installed app itself, read-only, so a farmer can pass it to the next phone with no internet.
 * Not exported: another app reaches a file only through a one-time grant on the intent that names it.
 */
public class Files extends ContentProvider {
    static final String AUTHORITY = "app.krishiloop.files";
    static final String APK = "KrishiLoop.apk";

    static Uri apk() {
        return Uri.parse("content://" + AUTHORITY + "/" + APK);
    }

    /** A fresh place for one photo. Older photos are removed first: the page has read them already. */
    static Uri newPhoto(Context c) {
        File[] old = c.getCacheDir().listFiles((dir, name) -> name.matches("leaf-\\d+\\.jpg"));
        if (old != null) for (File f : old) f.delete();
        return Uri.parse("content://" + AUTHORITY + "/leaf-" + System.currentTimeMillis() + ".jpg");
    }

    static File file(Context c, Uri u) {
        String name = u.getLastPathSegment();
        if (APK.equals(name)) return new File(c.getApplicationInfo().sourceDir);
        if (name != null && name.matches("leaf-\\d+\\.jpg")) return new File(c.getCacheDir(), name);
        return null;
    }

    @Override
    public ParcelFileDescriptor openFile(Uri uri, String mode) throws FileNotFoundException {
        File f = file(getContext(), uri);
        if (f == null) throw new FileNotFoundException(uri.toString());
        boolean apk = APK.equals(uri.getLastPathSegment());
        return ParcelFileDescriptor.open(f, apk ? ParcelFileDescriptor.MODE_READ_ONLY : ParcelFileDescriptor.parseMode(mode));
    }

    @Override
    public Cursor query(Uri uri, String[] projection, String selection, String[] args, String sort) {
        File f = file(getContext(), uri);
        if (f == null) return null;
        String[] cols = projection != null ? projection : new String[] { OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE };
        Object[] row = new Object[cols.length];
        for (int i = 0; i < cols.length; i++) {
            if (OpenableColumns.DISPLAY_NAME.equals(cols[i])) row[i] = uri.getLastPathSegment();
            else if (OpenableColumns.SIZE.equals(cols[i])) row[i] = f.length();
        }
        MatrixCursor c = new MatrixCursor(cols, 1);
        c.addRow(row);
        return c;
    }

    @Override
    public String getType(Uri uri) {
        return APK.equals(uri.getLastPathSegment()) ? "application/vnd.android.package-archive" : "image/jpeg";
    }

    @Override
    public boolean onCreate() {
        return true;
    }

    @Override
    public Uri insert(Uri uri, ContentValues values) {
        return null;
    }

    @Override
    public int delete(Uri uri, String selection, String[] args) {
        return 0;
    }

    @Override
    public int update(Uri uri, ContentValues values, String selection, String[] args) {
        return 0;
    }
}
