import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

interface InstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

@Injectable({ providedIn: 'root' })
export class PwaInstallService {
  readonly canInstall = signal(false);
  readonly isInstalled = signal(false);
  readonly isIos = signal(false);

  private deferredPrompt: InstallPromptEvent | null = null;
  private readonly platformId = inject(PLATFORM_ID);

  constructor() {
    if (!isPlatformBrowser(this.platformId)) return;

    const standaloneNavigator = navigator as Navigator & { standalone?: boolean };
    this.isInstalled.set(
      window.matchMedia('(display-mode: standalone)').matches ||
        standaloneNavigator.standalone === true,
    );
    this.isIos.set(/iphone|ipad|ipod/i.test(navigator.userAgent) && !this.isInstalled());

    window.addEventListener('beforeinstallprompt', (event: Event) => {
      event.preventDefault();
      this.deferredPrompt = event as InstallPromptEvent;
      this.canInstall.set(true);
    });
    window.addEventListener('appinstalled', () => {
      this.deferredPrompt = null;
      this.canInstall.set(false);
      this.isInstalled.set(true);
    });
  }

  install = async (): Promise<boolean> => {
    if (!this.deferredPrompt) return false;
    const prompt = this.deferredPrompt;
    this.deferredPrompt = null;
    this.canInstall.set(false);
    await prompt.prompt();
    const choice = await prompt.userChoice;
    if (choice.outcome === 'accepted') this.isInstalled.set(true);
    return choice.outcome === 'accepted';
  };
}
