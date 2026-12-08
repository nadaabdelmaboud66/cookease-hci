import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const user = inject(AuthService).currentUserValue;
  if (user?.id) {
    return next(req.clone({ setHeaders: { 'X-User-Id': user.id } }));
  }
  return next(req);
};
