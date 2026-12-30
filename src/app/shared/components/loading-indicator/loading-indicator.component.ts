import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { LoadingService } from '../../../core/services/loading.service';

@Component({
  selector: 'app-loading-indicator',
  standalone: true,
  template: `<div
    class="global-loader"
    [class.visible]="loading.isLoading()"
    role="progressbar"
    aria-label="Loading"
    [attr.aria-hidden]="!loading.isLoading()"
  >
    <div class="loader-card">
      <span class="spinner" aria-hidden="true"></span><span>Loading…</span>
    </div>
  </div>`,
  styles: [
    `
      .global-loader {
        position: fixed;
        z-index: 10000;
        inset: 0;
        display: grid;
        place-items: center;
        background: rgba(16, 45, 54, 0.28);
        opacity: 0;
        visibility: hidden;
        pointer-events: none;
        transition:
          opacity 0.12s ease,
          visibility 0.12s ease;
      }
      .global-loader.visible {
        opacity: 1;
        visibility: visible;
        pointer-events: auto;
      }
      .loader-card {
        display: flex;
        align-items: center;
        gap: 0.8rem;
        padding: 1rem 1.25rem;
        border: 1px solid var(--border);
        border-radius: 0.8rem;
        background: var(--surface);
        box-shadow: 0 12px 32px #172b4d2e;
        color: var(--text-primary);
        font-size: 0.9rem;
        font-weight: 600;
      }
      .spinner {
        width: 1.35rem;
        height: 1.35rem;
        border: 3px solid #dbe3ea;
        border-top-color: var(--brand);
        border-radius: 50%;
        animation: spin 0.8s linear infinite;
      }
      @keyframes spin {
        to {
          transform: rotate(360deg);
        }
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoadingIndicatorComponent {
  readonly loading = inject(LoadingService);
}
