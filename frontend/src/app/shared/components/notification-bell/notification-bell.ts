import { DatePipe } from '@angular/common';
import { Component, ElementRef, HostListener, inject, input, signal } from '@angular/core';
import { Router } from '@angular/router';

import { AuthService, NotificationService } from '../../../core/services';
import { INotification, NotificationType } from '../../../core/models';
import { PRIMENG_IMPORTS } from '../../primeng/primeng.imports';

@Component({
  selector: 'app-notification-bell',
  imports: [DatePipe, PRIMENG_IMPORTS],
  templateUrl: './notification-bell.html',
})
export class NotificationBell {
  private notificationService = inject(NotificationService);
  private authService = inject(AuthService);
  private router = inject(Router);
  private elementRef = inject(ElementRef);

  align = input<'left' | 'right'>('right');

  isOpen = signal(false);

  notifications = this.notificationService.notifications;
  unreadCount = this.notificationService.unreadCount;
  loading = this.notificationService.loading;
  hasMore = this.notificationService.hasMore;

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (this.isOpen() && !this.elementRef.nativeElement.contains(event.target)) {
      this.isOpen.set(false);
    }
  }

  @HostListener('document:keydown.escape')
  onEscapeKey(): void {
    this.isOpen.set(false);
  }

  toggle(): void {
    const nextState = !this.isOpen();
    this.isOpen.set(nextState);
    if (nextState) {
      this.notificationService.getNotifications(1, 15).subscribe();
    }
  }

  onNotificationClick(notif: INotification): void {
    if (!notif.read) {
      this.notificationService.markAsRead(notif._id).subscribe();
    }
    this.isOpen.set(false);

    if (notif.type === 'adoption_created' || this.authService.isAdmin()) {
      this.router.navigate(['/admin/adoptions']);
    } else {
      this.router.navigate(['/profile/my-requests']);
    }
  }

  markAsRead(event: Event, id: string): void {
    event.stopPropagation();
    this.notificationService.markAsRead(id).subscribe();
  }

  markAllAsRead(event: Event): void {
    event.stopPropagation();
    this.notificationService.markAllAsRead().subscribe();
  }

  deleteNotification(event: Event, id: string): void {
    event.stopPropagation();
    this.notificationService.deleteNotification(id).subscribe();
  }

  loadMore(event: Event): void {
    event.stopPropagation();
    const nextPage = this.notificationService.currentPage() + 1;
    this.notificationService.getNotifications(nextPage, 15).subscribe();
  }

  getNotificationIcon(type: NotificationType): string {
    const icons: Record<NotificationType, string> = {
      adoption_approved: 'pi pi-check-circle text-green-500',
      adoption_rejected: 'pi pi-times-circle text-red-500',
      adoption_cancelled: 'pi pi-exclamation-triangle text-amber-500',
      adoption_created: 'pi pi-heart text-pink-500',
    };
    return icons[type] ?? 'pi pi-bell text-slate-500';
  }
}

