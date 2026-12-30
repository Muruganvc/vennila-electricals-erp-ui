import { DOCUMENT } from '@angular/common';
import { Injectable, inject, signal } from '@angular/core';

const THEME_STORAGE_KEY = 'inventra-theme';

export type ThemeMode = 'light' | 'dark' | 'green' | 'blue' | 'purple' | 'red';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly document = inject(DOCUMENT);
  private readonly storage = this.document.defaultView?.localStorage;
  readonly modes = [
    { id: 'light', label: 'Light', icon: 'light_mode' },
    { id: 'dark', label: 'Dark', icon: 'dark_mode' },
    { id: 'green', label: 'Green', icon: 'eco' },
    { id: 'red', label: 'Red', icon: 'local_fire_department' },
    { id: 'purple', label: 'Purple', icon: 'filter_vintage' },
    { id: 'blue', label: 'Blue', icon: 'water_drop' },
  ] as const;
  private readonly readSavedMode = (): ThemeMode => {
    const mode = this.storage?.getItem(THEME_STORAGE_KEY);
    return mode === 'dark' ||
      mode === 'green' ||
      mode === 'blue' ||
      mode === 'purple' ||
      mode === 'red'
      ? mode
      : 'light';
  };
  readonly currentMode = signal(this.readSavedMode());

  constructor() {
    this.apply(this.currentMode());
  }

  setMode = (mode: ThemeMode): void => {
    this.storage?.setItem(THEME_STORAGE_KEY, mode);
    this.currentMode.set(mode);
    this.apply(mode);
  };

  private apply = (mode: ThemeMode): void => {
    const root = this.document.documentElement;
    root.dataset['theme'] = mode;
    root.classList.toggle('dark-theme', mode === 'dark');
  };
}
