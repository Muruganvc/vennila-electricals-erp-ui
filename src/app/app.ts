import { Component, HostListener, effect, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ThemeService } from './core/services/theme.service';
import { LoadingService } from './core/services/loading.service';
import { AppUpdateService } from './core/services/app-update.service';

@Component({
  imports: [RouterOutlet],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {
  readonly theme = inject(ThemeService);
  private readonly loading = inject(LoadingService);
  private readonly appUpdate = inject(AppUpdateService);

  constructor() {
    void this.appUpdate.checkOnOpen();
    const splash = document.getElementById('app-splash');
    if (splash) {
      splash.classList.add('leaving');
      window.setTimeout(() => splash.remove(), 420);
    }

    effect(() => {
      if (this.loading.isLoading()) return;
      queueMicrotask(() => {
        document
          .querySelectorAll<HTMLButtonElement>('button.api-button-loading')
          .forEach((button) => this.clearButtonLoading(button));
      });
    });
  }

  @HostListener('document:click', ['$event'])
  handleButtonClick = (event: MouseEvent): void => {
    const target = event.target instanceof Element ? event.target : null;
    const button = target?.closest<HTMLButtonElement>('button:not([disabled])');
    if (!button) return;

    button.classList.add('api-button-loading');
    if (!button.querySelector('.api-button-spinner')) {
      const spinner = document.createElement('span');
      spinner.className = 'api-button-spinner';
      spinner.setAttribute('aria-hidden', 'true');
      button.appendChild(spinner);
    }

    window.setTimeout(() => {
      if (!this.loading.isLoading()) this.clearButtonLoading(button);
    }, 350);
  };

  private clearButtonLoading = (button: HTMLButtonElement): void => {
    button.classList.remove('api-button-loading');
    button.querySelector('.api-button-spinner')?.remove();
  };
}
