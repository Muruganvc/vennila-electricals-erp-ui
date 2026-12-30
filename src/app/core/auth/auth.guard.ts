import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { map } from 'rxjs';
import { AuthService } from './auth.service';

export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (auth.isAuthenticated()) return true;
  return auth
    .refresh()
    .pipe(map((authenticated) => (authenticated ? true : router.createUrlTree(['/login']))));
};

export const permissionGuard: CanActivateFn = (route) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (auth.mustChangePassword() && route.paramMap.get('feature') !== 'change-password') {
    return router.createUrlTree(['/administration/change-password']);
  }
  const permission = route.data['permission'] as string | undefined;
  return !permission || auth.hasPermission(permission)
    ? true
    : router.createUrlTree(['/forbidden']);
};
