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
    [attr.aria-busy]="loading.isLoading()"
    [attr.aria-hidden]="!loading.isLoading()"
  >
    <div class="loader-card">
      <div class="loader-brand" aria-hidden="true">
        <span class="loader-ring"></span>
        <span class="loader-logo"><img src="/icons/inventra-icon.svg?v=3" alt="" /></span>
      </div>
      <div class="loader-copy">
        <strong>Loading workspace</strong>
        <span>Please wait a moment</span>
      </div>
      <div class="loader-progress" aria-hidden="true"><span></span></div>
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
        background: rgb(16 45 54 / 38%);
        backdrop-filter: blur(5px);
        opacity: 0;
        visibility: hidden;
        pointer-events: none;
        transition:
          opacity 0.18s ease,
          visibility 0.18s ease;
      }
      .global-loader.visible {
        opacity: 1;
        visibility: visible;
        pointer-events: auto;
      }
      .loader-card {
        width: min(18rem, calc(100vw - 2rem));
        display: grid;
        grid-template-columns: 4.1rem 1fr;
        align-items: center;
        column-gap: 0.9rem;
        padding: 1.1rem;
        border: 1px solid rgb(255 255 255 / 62%);
        border-radius: 1.15rem;
        background: color-mix(in srgb, var(--surface) 96%, transparent);
        box-shadow:
          0 1.25rem 3.5rem rgb(6 29 35 / 28%),
          0 0 0 1px rgb(19 123 100 / 8%);
        color: var(--text-primary);
        transform: translateY(0) scale(1);
        animation: card-enter 0.22s ease-out;
      }
      .loader-brand {
        position: relative;
        width: 4.1rem;
        height: 4.1rem;
        display: grid;
        place-items: center;
      }
      .loader-logo {
        width: 2.55rem;
        height: 2.55rem;
        display: grid;
        place-items: center;
        overflow: hidden;
        border-radius: 0.78rem;
        background: #fff;
        box-shadow: 0 0.45rem 1.1rem rgb(19 123 100 / 20%);
      }
      .loader-logo img {
        width: 100%;
        height: 100%;
        object-fit: contain;
      }
      .loader-ring {
        position: absolute;
        inset: 0.1rem;
        border: 2px solid color-mix(in srgb, var(--brand) 18%, transparent);
        border-top-color: var(--brand);
        border-right-color: color-mix(in srgb, var(--brand) 55%, transparent);
        border-radius: 50%;
        animation: loader-spin 1.1s linear infinite;
      }
      .loader-ring::after {
        content: '';
        position: absolute;
        top: -0.23rem;
        left: 50%;
        width: 0.42rem;
        height: 0.42rem;
        margin-left: -0.21rem;
        border: 2px solid var(--surface);
        border-radius: 50%;
        background: var(--brand);
        box-shadow: 0 0 0.6rem var(--brand);
      }
      .loader-copy {
        min-width: 0;
        display: grid;
        gap: 0.22rem;
      }
      .loader-copy strong {
        font-size: 0.92rem;
        line-height: 1.2;
      }
      .loader-copy span {
        color: var(--text-secondary);
        font-size: 0.76rem;
        line-height: 1.2;
      }
      .loader-progress {
        grid-column: 1 / -1;
        height: 0.22rem;
        margin-top: 0.9rem;
        overflow: hidden;
        border-radius: 99px;
        background: color-mix(in srgb, var(--brand) 12%, var(--border));
      }
      .loader-progress span {
        width: 38%;
        height: 100%;
        display: block;
        border-radius: inherit;
        background: linear-gradient(90deg, var(--brand), #58c39b);
        box-shadow: 0 0 0.6rem color-mix(in srgb, var(--brand) 60%, transparent);
        animation: loader-progress 1.25s ease-in-out infinite;
      }
      @keyframes loader-spin {
        to { transform: rotate(360deg); }
      }
      @keyframes loader-progress {
        0% { transform: translateX(-115%); }
        55% { width: 58%; }
        100% { transform: translateX(300%); }
      }
      @keyframes card-enter {
        from { opacity: 0; transform: translateY(0.35rem) scale(0.97); }
        to { opacity: 1; transform: translateY(0) scale(1); }
      }
      @media (prefers-reduced-motion: reduce) {
        .global-loader,
        .loader-card {
          transition: none;
          animation: none;
        }
        .loader-ring { animation-duration: 2.5s; }
        .loader-progress span { width: 100%; animation: none; }
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoadingIndicatorComponent {
  readonly loading = inject(LoadingService);
}
