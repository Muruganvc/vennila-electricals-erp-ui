import { Injectable } from '@angular/core';
import { Capacitor, registerPlugin } from '@capacitor/core';

interface NativeFileDownloadPlugin {
  save(options: {
    fileName: string;
    mimeType: string;
    data: string;
  }): Promise<{ location: string }>;
}

const nativeFileDownload = registerPlugin<NativeFileDownloadPlugin>('FileDownload');

@Injectable({ providedIn: 'root' })
export class FileDownloadService {
  download = async (blob: Blob, fileName: string): Promise<{ location?: string }> => {
    if (Capacitor.isNativePlatform()) {
      const data = await this.toBase64(blob);
      const { location } = await nativeFileDownload.save({
        fileName,
        mimeType: blob.type || 'application/octet-stream',
        data,
      });
      return { location };
    }

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    return {};
  };

  private toBase64 = (blob: Blob): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result;
        if (typeof result !== 'string') {
          reject(new Error('The file could not be encoded.'));
          return;
        }
        resolve(result.slice(result.indexOf(',') + 1));
      };
      reader.onerror = () => reject(reader.error ?? new Error('The file could not be read.'));
      reader.readAsDataURL(blob);
    });
}
