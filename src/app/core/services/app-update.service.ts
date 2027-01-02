import { inject, Injectable } from '@angular/core';
import { App } from '@capacitor/app';
import { Browser } from '@capacitor/browser';
import { Capacitor } from '@capacitor/core';
import { ConfirmationService } from '../../shared/services/confirmation.service';

interface AppUpdateManifest {
  version: string;
  apkUrl: string;
}

const UPDATE_CHECK_URL = 'https://vennilaelectrical.onrender.com/app-update.json';
const DISMISSED_VERSION_KEY = 'inventra.dismissed-apk-version';

@Injectable({ providedIn: 'root' })
export class AppUpdateService {
  private readonly confirmation = inject(ConfirmationService);

  checkOnOpen = async (): Promise<void> => {
    if (!Capacitor.isNativePlatform()) return;

    try {
      const response = await fetch(`${UPDATE_CHECK_URL}?t=${Date.now()}`, {
        cache: 'no-store',
      });
      if (!response.ok) return;

      const manifest = (await response.json()) as Partial<AppUpdateManifest>;
      if (
        typeof manifest.version !== 'string' ||
        typeof manifest.apkUrl !== 'string'
      )
        return;

      const installed = await App.getInfo();
      if (!this.isNewerVersion(manifest.version, installed.version)) return;
      if (localStorage.getItem(DISMISSED_VERSION_KEY) === manifest.version) return;

      const shouldUpdate = await this.confirmation
        .confirm({
          title: 'Update available',
          message: `Version ${manifest.version} is available. You are using ${installed.version}.`,
          confirmLabel: 'Update now',
          cancelLabel: 'Later',
        })
        .toPromise();

      if (shouldUpdate) {
        const apkUrl = manifest.apkUrl.startsWith('http')
          ? manifest.apkUrl
          : `https://vennilaelectrical.onrender.com${manifest.apkUrl}`;
        await Browser.open({ url: apkUrl });
        return;
      }

      localStorage.setItem(DISMISSED_VERSION_KEY, manifest.version);
    } catch {
      return;
    }
  };

  private isNewerVersion = (latest: string, installed: string): boolean => {
    const latestParts = latest.split('.').map((part) => Number(part));
    const installedParts = installed.split('.').map((part) => Number(part));
    const length = Math.max(latestParts.length, installedParts.length);

    for (let index = 0; index < length; index += 1) {
      const latestPart = latestParts[index] ?? 0;
      const installedPart = installedParts[index] ?? 0;
      if (latestPart !== installedPart) return latestPart > installedPart;
    }
    return false;
  };
}
