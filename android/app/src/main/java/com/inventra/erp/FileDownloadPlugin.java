package com.inventra.erp;

import android.app.Activity;
import android.content.ContentValues;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.provider.MediaStore;
import android.util.Base64;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.IOException;
import java.io.OutputStream;

@CapacitorPlugin(name = "FileDownload")
public class FileDownloadPlugin extends Plugin {

    @PluginMethod
    public void save(PluginCall call) {
        String fileName = call.getString("fileName");
        String mimeType = call.getString("mimeType", "application/octet-stream");
        String data = call.getString("data");
        if (fileName == null || fileName.trim().isEmpty() || data == null) {
            call.reject("A file name and file data are required.");
            return;
        }

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            saveToDownloads(call, fileName, mimeType, data);
            return;
        }

        Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT);
        intent.addCategory(Intent.CATEGORY_OPENABLE);
        intent.setType(mimeType);
        intent.putExtra(Intent.EXTRA_TITLE, fileName);
        startActivityForResult(call, intent, "saveFileResult");
    }

    private void saveToDownloads(PluginCall call, String fileName, String mimeType, String data) {
        Uri fileUri = null;
        try {
            ContentValues values = new ContentValues();
            values.put(MediaStore.Downloads.DISPLAY_NAME, fileName);
            values.put(MediaStore.Downloads.MIME_TYPE, mimeType);
            values.put(
                MediaStore.Downloads.RELATIVE_PATH,
                Environment.DIRECTORY_DOWNLOADS + "/Inventra ERP"
            );
            values.put(MediaStore.Downloads.IS_PENDING, 1);

            fileUri = getContext()
                .getContentResolver()
                .insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values);
            if (fileUri == null) {
                throw new IOException("Android could not create the download.");
            }

            byte[] fileData = Base64.decode(data, Base64.DEFAULT);
            try (
                OutputStream output = getContext().getContentResolver().openOutputStream(fileUri)
            ) {
                if (output == null) {
                    throw new IOException("Android could not open the download.");
                }
                output.write(fileData);
            }

            ContentValues completed = new ContentValues();
            completed.put(MediaStore.Downloads.IS_PENDING, 0);
            getContext().getContentResolver().update(fileUri, completed, null, null);

            JSObject result = new JSObject();
            result.put("location", "Downloads/Inventra ERP");
            call.resolve(result);
        } catch (Exception error) {
            if (fileUri != null) {
                getContext().getContentResolver().delete(fileUri, null, null);
            }
            call.reject("The file could not be saved to Downloads.", error);
        }
    }

    @ActivityCallback
    private void saveFileResult(PluginCall call, ActivityResult result) {
        if (result.getResultCode() != Activity.RESULT_OK || result.getData() == null) {
            call.reject("File save was cancelled.");
            return;
        }

        Uri fileUri = result.getData().getData();
        String data = call.getString("data");
        if (fileUri == null || data == null) {
            call.reject("The selected file could not be saved.");
            return;
        }

        try (
            OutputStream output = getContext().getContentResolver().openOutputStream(fileUri)
        ) {
            if (output == null) {
                throw new IOException("Android could not open the selected file.");
            }
            output.write(Base64.decode(data, Base64.DEFAULT));
            JSObject saved = new JSObject();
            saved.put("location", "the selected folder");
            call.resolve(saved);
        } catch (Exception error) {
            call.reject("The file could not be saved.", error);
        }
    }
}
