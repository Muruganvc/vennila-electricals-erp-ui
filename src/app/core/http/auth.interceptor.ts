import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, switchMap, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthService } from '../auth/auth.service';

export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const apiRequest = request.url.startsWith(environment.apiBaseUrl);
  const token = auth.accessToken();
  const demoSession = auth.isDemoSession();
  const authorized =
    apiRequest && token && !demoSession
      ? request.clone({ setHeaders: { Authorization: `Bearer ${token}` }, withCredentials: true })
      : request;

  return next(authorized).pipe(
    catchError((error: unknown) => {
      if (!(error instanceof HttpErrorResponse)) return throwError(() => error);
      if (demoSession) return throwError(() => error);
      if (
        error.status === 401 &&
        apiRequest &&
        !request.url.includes('/auth/refresh') &&
        !request.url.includes('/auth/login') &&
        !request.url.includes('/auth/logout')
      ) {
        return auth.refresh().pipe(
          switchMap((refreshed) => {
            if (!refreshed) {
              auth.clearSession();
              void router.navigateByUrl('/login');
              return throwError(() => error);
            }
            const retry = request.clone({
              setHeaders: { Authorization: `Bearer ${auth.accessToken()}` },
              withCredentials: true,
            });
            return next(retry);
          }),
        );
      }
      return throwError(() => error);
    }),
  );
};
