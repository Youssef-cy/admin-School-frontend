import { Injectable } from '@angular/core';
import { toast } from 'ngx-sonner';

@Injectable({
  providedIn: 'root',
})
export class NotificationService {
  success(message: string, title?: string): void {
    if (title) {
      toast.success(title, { description: message });
    } else {
      toast.success(message);
    }
  }

  error(message: string, title?: string): void {
    if (title) {
      toast.error(title, { description: message });
    } else {
      toast.error(message);
    }
  }

  warning(message: string, title?: string): void {
    if (title) {
      toast.warning(title, { description: message });
    } else {
      toast.warning(message);
    }
  }

  info(message: string, title?: string): void {
    if (title) {
      toast.info(title, { description: message });
    } else {
      toast.info(message);
    }
  }
}
