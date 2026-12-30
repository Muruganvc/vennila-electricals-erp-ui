import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import { NotificationService } from '../../../core/services/notification.service';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    RouterLink,
  ],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginComponent {
  readonly year = new Date().getFullYear();
  readonly demoAuthEnabled = environment.demoAuthEnabled;
  readonly demoCredentials = environment.demoCredentials;
  readonly submitting = signal(false);
  readonly resetRequestOpen = signal(false);
  readonly resetEmail = signal('');
  readonly resetSubmitting = signal(false);
  readonly error = signal<string | null>(null);
  readonly form = inject(FormBuilder).nonNullable.group({
    email: [
      environment.demoAuthEnabled ? environment.demoCredentials.email : '',
      [Validators.required, Validators.email],
    ],
    password: [
      environment.demoAuthEnabled ? environment.demoCredentials.password : '',
      [Validators.required, Validators.minLength(3)],
    ],
  });

  private readonly auth = inject(AuthService);
  private readonly notifications = inject(NotificationService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  submit = (): void => {
    this.form.markAllAsTouched();
    if (this.form.invalid || this.submitting()) return;
    this.submitting.set(true);
    this.error.set(null);
    this.auth
      .login(this.form.getRawValue())
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (session) =>
          this.router.navigateByUrl(
            session.mustChangePassword ? '/administration/change-password' : '/dashboard',
          ),
        error: () => {
          this.error.set('Sign-in failed. Check your credentials or contact your administrator.');
          this.submitting.set(false);
        },
      });
  };

  requestPasswordReset = (): void => {
    const email = this.resetEmail().trim();
    if (!email || this.resetSubmitting()) return;
    this.resetSubmitting.set(true);
    this.auth
      .requestPasswordReset(email)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response) => {
          this.error.set(null);
          this.resetRequestOpen.set(false);
          this.resetSubmitting.set(false);
          this.notifications.info(response.message);
        },
        error: () => {
          this.resetSubmitting.set(false);
          this.notifications.error('The reset request could not be submitted. Please try again.');
        },
      });
  };
}
