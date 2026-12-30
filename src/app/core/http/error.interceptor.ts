import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { NotificationService } from '../services/notification.service';
import { SILENT_HTTP_ERRORS } from './http-context.tokens';

export const errorInterceptor: HttpInterceptorFn = (request, next) => {
  const notifications = inject(NotificationService);
  return next(request).pipe(
    catchError((error: unknown) => {
      if (
        !request.context.get(SILENT_HTTP_ERRORS) &&
        error instanceof HttpErrorResponse &&
        error.status !== 401
      ) {
        if (error.status === 403)
          notifications.error('You do not have permission to perform this action.');
        else if (error.status >= 500)
          notifications.error('The service is temporarily unavailable. Please try again.');
        else {
          const message =
            typeof error.error?.message === 'string'
              ? error.error.message
              : 'The request could not be completed.';
          notifications.error(message);
        }
      }
      return throwError(() => error);
    }),
  );
};
