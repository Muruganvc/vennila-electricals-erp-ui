import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { AdministrationService, PasswordResetRequestRecord } from './administration.service';
import { NotificationService } from '../../core/services/notification.service';

@Component({
  selector: 'app-password-reset-requests-page',
  standalone: true,
  imports: [MatButtonModule, MatIconModule],
  templateUrl: './password-reset-requests-page.component.html',
  styleUrl: './password-reset-requests-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PasswordResetRequestsPageComponent {
  readonly requests = signal<readonly PasswordResetRequestRecord[]>([]);
  readonly resetResult = signal<{ userName: string; defaultPassword: string } | null>(null);
  readonly loading = signal(false);
  readonly resettingUserId = signal<number | null>(null);
  readonly service = inject(AdministrationService);
  private readonly notifications = inject(NotificationService);
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    this.load();
  }

  load = (): void => {
    this.loading.set(true);
    this.service
      .passwordResetRequests()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (requests) => {
          this.requests.set(requests);
          this.loading.set(false);
        },
        error: () => {
          this.notifications.error('Password reset requests could not be loaded.');
          this.loading.set(false);
        },
      });
  };

  reset = (request: PasswordResetRequestRecord): void => {
    this.resettingUserId.set(request.userId);
    this.service
      .resetUserPassword(request.userId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (result) => {
          this.resetResult.set({
            userName: request.userName || request.email || 'User',
            defaultPassword: result.defaultPassword,
          });
          this.resettingUserId.set(null);
          this.load();
        },
        error: () => {
          this.notifications.error('Password could not be reset.');
          this.resettingUserId.set(null);
        },
      });
  };
}
