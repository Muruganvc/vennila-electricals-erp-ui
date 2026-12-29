import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, catchError, finalize, map, of, shareReplay, tap, throwError } from 'rxjs';
import { ApiService } from '../services/api.service';
import { AuthSession, AuthUser, LoginRequest } from './auth.models';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly api = inject(ApiService);
  private readonly accessTokenState = signal<string | null>(null);
  private readonly userState = signal<AuthUser | null>(null);
  private readonly demoSessionState = signal(false);
  private refreshRequest?: Observable<boolean>;

  readonly user = this.userState.asReadonly();
  readonly isAuthenticated = computed(() => this.accessTokenState() !== null);
  readonly accessToken = this.accessTokenState.asReadonly();
  readonly isDemoSession = this.demoSessionState.asReadonly();

  login = (request: LoginRequest): Observable<AuthSession> => {
    if (environment.demoAuthEnabled) {
      const credentials = environment.demoCredentials;
      if (request.email.toLowerCase() === credentials.email && request.password === credentials.password) {
        const session: AuthSession = {
          accessToken: 'development-only-session',
          expiresAt: new Date(Date.now() + 8 * 60 * 60 * 1000).toISOString(),
          user: {
            id: 1,
            displayName: 'Demo Administrator',
            email: credentials.email,
            roles: ['Super Admin'],
            permissions: [
              'dashboard.read',
              'products.read', 'products.create', 'products.update', 'products.delete',
              'categories.read', 'categories.create', 'categories.update', 'categories.delete',
              'subcategories.read', 'subcategories.create', 'subcategories.update', 'subcategories.delete',
              'brands.read', 'brands.create', 'brands.update', 'brands.delete',
              'units.read', 'units.create', 'units.update', 'units.delete',
              'suppliers.read', 'suppliers.create', 'suppliers.update', 'suppliers.delete',
              'customers.read', 'customers.create', 'customers.update', 'customers.delete',
              'tax.read', 'tax.create', 'tax.update', 'tax.delete',
              'inventory.read', 'inventory.adjust', 'inventory.transfer',
              'purchases.read', 'purchases.create', 'purchases.update', 'purchases.return',
              'sales.read', 'sales.create', 'sales.update', 'sales.return',
              'supplier-payments.create', 'customer-payments.create', 'reports.read',
              'users.read', 'users.create', 'users.update', 'users.delete',
              'roles.read', 'roles.create', 'roles.update', 'roles.delete',
              'permissions.read', 'permissions.create', 'permissions.update', 'permissions.delete',
              'settings.read', 'settings.create', 'settings.update', 'settings.delete',
              'profile.read', 'profile.update',
            ],
          },
        };
        this.acceptSession(session, true);
        return of(session);
      }
      return throwError(() => new Error('Invalid development demo credentials.'));
    }
    return this.api.post<AuthSession, LoginRequest>('auth/login', request).pipe(tap((session) => this.acceptSession(session)));
  };

  refresh = (): Observable<boolean> => {
    if (this.demoSessionState()) return of(this.isAuthenticated());
    if (this.refreshRequest) return this.refreshRequest;
    this.refreshRequest = this.api.post<AuthSession, Record<string, never>>('auth/refresh', {}).pipe(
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
    if (this.demoSessionState()) {
      this.clearSession();
      return of(undefined);
    }
    return this.api.post<void, Record<string, never>>('auth/logout', {}).pipe(
      catchError(() => of(undefined)),
      tap(() => this.clearSession()),
    );
  };

  requestPasswordReset = (email: string): Observable<{ message: string }> =>
    this.api.post<{ message: string }, { email: string }>('auth/password-reset-request', { email });

  resetPasswordForUser = (userId: number): Observable<{ defaultPassword: string }> =>
    this.api.post<{ defaultPassword: string }, Record<string, never>>(`auth/password-reset/${userId}`, {});

  hasPermission = (permission: string): boolean => {
    const user = this.userState();
    return user?.roles.some((role) => role.toLowerCase() === 'super admin') || user?.permissions.includes(permission) || false;
  };

  hasRole = (role: string): boolean => {
    return this.userState()?.roles.some((userRole) => userRole.toLowerCase() === role.toLowerCase()) ?? false;
  };

  clearSession = (): void => {
    this.accessTokenState.set(null);
    this.userState.set(null);
    this.demoSessionState.set(false);
  };

  private acceptSession = (session: AuthSession, demo = false): void => {
    this.accessTokenState.set(session.accessToken);
    this.userState.set(session.user);
    this.demoSessionState.set(demo);
  };
}
