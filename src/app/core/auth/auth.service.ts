import { DOCUMENT } from '@angular/common';
import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, catchError, finalize, map, of, shareReplay, tap } from 'rxjs';
import { ApiService } from '../services/api.service';
import { AuthSession, AuthUser, LoginRequest } from './auth.models';
import { ConfirmationService } from '../../shared/services/confirmation.service';

const INACTIVITY_TIMEOUT_MS = 15 * 60 * 1000;
const INACTIVITY_TIMEOUT_MINUTES = Math.ceil(INACTIVITY_TIMEOUT_MS / 60_000);

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly api = inject(ApiService);
  private readonly document = inject(DOCUMENT);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly confirmation = inject(ConfirmationService);
  private readonly accessTokenState = signal<string | null>(null);
  private readonly userState = signal<AuthUser | null>(null);
  private readonly mustChangePasswordState = signal(false);
  private refreshRequest?: Observable<boolean>;
  private inactivityTimer?: number;
  private sessionDurationTimer?: number;
  private lastActivityAt = 0;
  private sessionStartedAt = 0;
  private inactivityPromptOpen = false;

  readonly user = this.userState.asReadonly();
  readonly isAuthenticated = computed(() => this.accessTokenState() !== null);
  readonly accessToken = this.accessTokenState.asReadonly();
  readonly mustChangePassword = this.mustChangePasswordState.asReadonly();
  readonly sessionElapsedTime = signal<string | null>(null);

  constructor() {
    const activityEvents = ['click', 'keydown', 'mousemove', 'scroll', 'touchstart'];
    for (const eventName of activityEvents) {
      this.document.addEventListener(eventName, this.handleActivity, { passive: true });
    }
    this.document.addEventListener('visibilitychange', this.handleVisibilityChange);
    this.destroyRef.onDestroy(() => {
      for (const eventName of activityEvents) {
        this.document.removeEventListener(eventName, this.handleActivity);
      }
      this.document.removeEventListener('visibilitychange', this.handleVisibilityChange);
      this.clearInactivityTimer();
      this.clearSessionDurationTimer();
    });
  }

  login = (request: LoginRequest): Observable<AuthSession> => {
    return this.api
      .post<AuthSession, LoginRequest>('auth/login', request)
      .pipe(tap((session) => this.acceptSession(session)));
  };

  refresh = (): Observable<boolean> => {
    if (this.refreshRequest) return this.refreshRequest;
    this.refreshRequest = this.api
      .post<AuthSession, Record<string, never>>('auth/refresh', {})
      .pipe(
        tap((session) => this.acceptSession(session)),
        map(() => true),
        catchError(() => {
          this.clearSession();
          return of(false);
        }),
        finalize(() => (this.refreshRequest = undefined)),
        shareReplay({ bufferSize: 1, refCount: false }),
      );
    return this.refreshRequest;
  };

  logout = (): Observable<void> => {
    return this.api.post<void, Record<string, never>>('auth/logout', {}).pipe(
      catchError(() => of(undefined)),
      tap(() => this.clearSession()),
    );
  };

  completePasswordChange = (session: AuthSession): void => this.acceptSession(session);

  requestPasswordReset = (email: string): Observable<{ message: string }> =>
    this.api.post<{ message: string }, { email: string }>('auth/password-reset-request', { email });

  resetPasswordForUser = (userId: number): Observable<{ defaultPassword: string }> =>
    this.api.post<{ defaultPassword: string }, Record<string, never>>(
      `auth/password-reset/${userId}`,
      {},
    );

  hasPermission = (permission: string): boolean => {
    const user = this.userState();
    return (
      user?.roles.some((role) => role.toLowerCase() === 'super admin') ||
      user?.permissions.includes(permission) ||
      false
    );
  };

  hasRole = (role: string): boolean => {
    return (
      this.userState()?.roles.some((userRole) => userRole.toLowerCase() === role.toLowerCase()) ??
      false
    );
  };

  clearSession = (): void => {
    this.inactivityPromptOpen = false;
    this.clearInactivityTimer();
    this.clearSessionDurationTimer();
    this.accessTokenState.set(null);
    this.userState.set(null);
    this.mustChangePasswordState.set(false);
  };

  private acceptSession = (session: AuthSession): void => {
    const isNewSession = !this.isAuthenticated();
    this.accessTokenState.set(session.accessToken);
    this.userState.set(session.user);
    this.mustChangePasswordState.set(session.mustChangePassword);
    if (isNewSession) {
      this.sessionStartedAt = Date.now();
      this.resetInactivityTimer();
      this.updateSessionDuration();
    }
  };

  private handleActivity = (): void => {
    if (!this.isAuthenticated() || this.inactivityPromptOpen) return;
    if (Date.now() - this.lastActivityAt >= INACTIVITY_TIMEOUT_MS) {
      this.expireInactiveSession();
      return;
    }
    this.resetInactivityTimer();
  };

  private handleVisibilityChange = (): void => {
    if (
      this.document.visibilityState === 'visible' &&
      this.isAuthenticated() &&
      Date.now() - this.lastActivityAt >= INACTIVITY_TIMEOUT_MS
    ) {
      this.expireInactiveSession();
    }
  };

  private resetInactivityTimer = (): void => {
    this.clearInactivityTimer();
    this.lastActivityAt = Date.now();
    this.inactivityTimer = this.document.defaultView?.setTimeout(
      this.expireInactiveSession,
      INACTIVITY_TIMEOUT_MS,
    );
  };

  private clearInactivityTimer = (): void => {
    if (this.inactivityTimer !== undefined) {
      this.document.defaultView?.clearTimeout(this.inactivityTimer);
      this.inactivityTimer = undefined;
    }
  };

  private clearSessionDurationTimer = (): void => {
    if (this.sessionDurationTimer !== undefined) {
      this.document.defaultView?.clearTimeout(this.sessionDurationTimer);
      this.sessionDurationTimer = undefined;
    }
    this.sessionElapsedTime.set(null);
  };

  private updateSessionDuration = (): void => {
    if (!this.isAuthenticated()) return;
    this.setSessionElapsedTime();
    this.sessionDurationTimer = this.document.defaultView?.setTimeout(
      this.updateSessionDuration,
      1000,
    );
  };

  private setSessionElapsedTime = (): void => {
    const elapsedSeconds = Math.floor((Date.now() - this.sessionStartedAt) / 1000);
    const hours = Math.floor(elapsedSeconds / 3600)
      .toString()
      .padStart(2, '0');
    const minutes = (Math.floor(elapsedSeconds / 60) % 60).toString().padStart(2, '0');
    const seconds = (elapsedSeconds % 60).toString().padStart(2, '0');
    this.sessionElapsedTime.set(`${hours}:${minutes}:${seconds}`);
  };

  private expireInactiveSession = (): void => {
    if (!this.isAuthenticated() || this.inactivityPromptOpen) return;
    this.clearInactivityTimer();
    this.inactivityPromptOpen = true;
    const sessionStartedAt = this.sessionStartedAt;
    this.confirmation
      .confirm({
        title: 'Session timeout',
        message: `You have been inactive for ${INACTIVITY_TIMEOUT_MINUTES} minute${INACTIVITY_TIMEOUT_MINUTES === 1 ? '' : 's'}. Do you want to log out?`,
        confirmLabel: 'Log out',
        cancelLabel: 'Stay signed in',
      })
      .pipe(finalize(() => (this.inactivityPromptOpen = false)))
      .subscribe((shouldLogout) => {
        if (!this.isAuthenticated() || sessionStartedAt !== this.sessionStartedAt) return;
        if (shouldLogout) {
          this.logout().subscribe();
          this.clearSession();
          void this.router.navigateByUrl('/');
          return;
        }
        this.resetInactivityTimer();
      });
  };
}
