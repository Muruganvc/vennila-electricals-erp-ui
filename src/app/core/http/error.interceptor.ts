import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { NotificationService } from '../services/notification.service';
import { SILENT_HTTP_ERRORS } from './http-context.tokens';

const serverErrorMessage = (error: HttpErrorResponse): string | null => {
  if (typeof error.error === 'string') {
    const message = error.error.trim();
    return message ? message : null;
  }
  if (typeof error.error !== 'object' || error.error === null) return null;

  const payload = error.error as {
    message?: unknown;
    detail?: unknown;
    title?: unknown;
    errors?: unknown;
  };
  if (typeof payload.errors === 'object' && payload.errors !== null) {
    const messages = Object.values(payload.errors as Record<string, unknown>).flatMap((value) =>
      Array.isArray(value)
        ? value.filter((message): message is string => typeof message === 'string')
        : [],
    );
    if (messages.length) return messages.join(' ');
  }
  for (const candidate of [payload.detail, payload.message, payload.title]) {
    if (typeof candidate === 'string' && candidate.trim()) return candidate.trim();
  }
  return null;
};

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
        else if (error.status === 429)
          notifications.error('Too many requests. Please wait and try again.');
        else if (error.status === 0)
          notifications.error('The server could not be reached. Check your connection and try again.');
        else if (error.status === 404)
          notifications.error(serverErrorMessage(error) ?? 'The requested resource was not found.');
        else if (error.status === 409)
          notifications.error(serverErrorMessage(error) ?? 'The request conflicts with current data.');
        else if (error.status === 400 || error.status === 422)
          notifications.error(
            serverErrorMessage(error) ?? 'Invalid request. Please check the entered information.',
          );
        else
          notifications.error(
            serverErrorMessage(error) ??
              `The request could not be completed (HTTP ${error.status}).`,
          );
      }
      return throwError(() => error);
    }),
  );
};
