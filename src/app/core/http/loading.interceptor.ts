import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { finalize } from 'rxjs';
import { LoadingService } from '../services/loading.service';

export const loadingInterceptor: HttpInterceptorFn = (request, next) => {
  const loading = inject(LoadingService);
  const useGlobalLoader = !/\/(?:storefront\/(?:products|orders)|guest-orders)(?:[/?]|$)/i.test(request.url);
  if (useGlobalLoader) loading.start();
  return next(request).pipe(finalize(() => {
    if (useGlobalLoader) loading.stop();
  }));
};
