import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { TranslationService } from './translation.service';
import { NotificationService } from './notification.service';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  const translationService = inject(TranslationService);
  const notificationService = inject(NotificationService);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      const isLoginRequest = req.url.includes('/api/v1/auth/login');

      if (isLoginRequest) {
        return throwError(() => error);
      }

      // 401 Unauthorized handling (skip login endpoint to avoid redirect loop)
      if (error.status === 401 && !isLoginRequest) {
        localStorage.removeItem('token');
        localStorage.removeItem('role');

        notificationService.warning(
          translationService.translate('Please login again to continue using the application'),
          translationService.translate('Your session expired')
        );
        router.navigate(['/login']);
        return throwError(() => error);
      }

      // Handle translation of other standard errors
      let titleKey = 'Error!';
      let msgKey = 'Something went wrong. Please try again.';

      if (error.status === 0) {
        msgKey = 'Something went wrong with your request please check your internet.';
      } else if (isLoginRequest && error.status === 401) {
        titleKey = 'Login Failed';
        msgKey =
          'The username or password you entered is incorrect. Please double-check your spelling and try again.';
      } else if (error.status === 403) {
        titleKey = 'Error!';
        msgKey = 'You do not have permission to perform this action.';
      } else if (error.status === 500) {
        msgKey = 'Unexpected error — please try again later';
      } else if (error.error && typeof error.error === 'string') {
        msgKey = error.error;
      } else if (error.error && error.error.message) {
        msgKey = error.error.message;
      }

      notificationService.error(
        translationService.translate(msgKey),
        translationService.translate(titleKey)
      );

      return throwError(() => error);
    }),
  );
};
