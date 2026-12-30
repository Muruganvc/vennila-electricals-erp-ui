import { TestBed } from '@angular/core/testing';
import { DOCUMENT } from '@angular/common';
import { Router } from '@angular/router';
import { of } from 'rxjs';
import { ApiService } from '../services/api.service';
import { ConfirmationService } from '../../shared/services/confirmation.service';
import { AuthService } from './auth.service';
import { AuthSession } from './auth.models';

const INACTIVITY_TIMEOUT_MS = 1 * 60 * 1000;
const session: AuthSession = {
  accessToken: 'test-token',
  expiresAt: '2027-01-01T00:00:00.000Z',
  mustChangePassword: false,
  user: {
    id: 1,
    displayName: 'Test User',
    email: 'test@example.com',
    roles: [],
    permissions: [],
  },
};

describe('AuthService inactivity timeout', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
    vi.useRealTimers();
  });

  it('keeps the session active when the user declines logout', () => {
    vi.useFakeTimers();
    const confirm = vi.fn().mockReturnValue(of(false));
    const post = vi.fn((path: string) => (path === 'auth/login' ? of(session) : of(undefined)));
    TestBed.configureTestingModule({
      providers: [
        AuthService,
        { provide: ApiService, useValue: { post } },
        { provide: ConfirmationService, useValue: { confirm } },
        { provide: Router, useValue: { navigateByUrl: vi.fn() } },
      ],
    });
    const auth = TestBed.inject(AuthService);
    auth.login({ email: session.user.email, password: 'password' }).subscribe();

    vi.setSystemTime(Date.now() + INACTIVITY_TIMEOUT_MS);
    TestBed.inject(DOCUMENT).dispatchEvent(new Event('click'));
    expect(confirm).toHaveBeenCalledTimes(1);
    expect(auth.isAuthenticated()).toBe(true);
    expect(post).toHaveBeenCalledTimes(1);
  });

  it('logs out and navigates to the public page when logout is confirmed', async () => {
    vi.useFakeTimers();
    const confirm = vi.fn().mockReturnValue(of(true));
    const post = vi.fn((path: string) => (path === 'auth/login' ? of(session) : of(undefined)));
    const navigateByUrl = vi.fn();
    TestBed.configureTestingModule({
      providers: [
        AuthService,
        { provide: ApiService, useValue: { post } },
        { provide: ConfirmationService, useValue: { confirm } },
        { provide: Router, useValue: { navigateByUrl } },
      ],
    });
    const auth = TestBed.inject(AuthService);
    auth.login({ email: session.user.email, password: 'password' }).subscribe();

    await vi.advanceTimersByTimeAsync(INACTIVITY_TIMEOUT_MS);

    expect(confirm).toHaveBeenCalledTimes(1);
    expect(auth.isAuthenticated()).toBe(false);
    expect(post).toHaveBeenCalledTimes(2);
    expect(navigateByUrl).toHaveBeenCalledWith('/');
  });
});
