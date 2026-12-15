import { Injectable, NgZone, inject, signal, computed } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { finalize, tap } from 'rxjs/operators';
import { io, Socket } from 'socket.io-client';
import { MessageService } from 'primeng/api';

import { ApiService } from './api.service';
import { AuthService } from './auth.service';
import {
  ApiResponse,
  INotification,
  NotificationType,
  NotificationsListData,
  UnreadCountResponse,
} from '../models';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class NotificationService {
  private apiService = inject(ApiService);
  private authService = inject(AuthService);
  private messageService = inject(MessageService);
  private ngZone = inject(NgZone);

  private socket: Socket | null = null;
  private connectedUserId: string | null = null;

  private notificationsSubject = new BehaviorSubject<INotification[]>([]);
  public notifications$ = this.notificationsSubject.asObservable();

  private unreadCountSubject = new BehaviorSubject<number>(0);
  public unreadCount$ = this.unreadCountSubject.asObservable();

  public notifications = signal<INotification[]>([]);
  public unreadCount = signal<number>(0);
  public loading = signal<boolean>(false);
  public currentPage = signal<number>(1);
  public totalPages = signal<number>(1);
  public hasMore = computed(() => this.currentPage() < this.totalPages());

  constructor() {
    this.authService.currentUser$.subscribe((user) => {
      if (user) {
        if (this.connectedUserId !== user._id) {
          this.disconnectSocket();
          this.connectedUserId = user._id;
          this.initializeSocket();
          this.fetchUnreadCount();
        }
      } else {
        this.connectedUserId = null;
        this.disconnectSocket();
        this.setNotifications([]);
        this.setUnreadCount(0);
        this.currentPage.set(1);
        this.totalPages.set(1);
      }
    });
  }

  private setNotifications(items: INotification[]): void {
    this.notifications.set(items);
    this.notificationsSubject.next(items);
  }

  private setUnreadCount(count: number): void {
    const safeCount = Math.max(0, count);
    this.unreadCount.set(safeCount);
    this.unreadCountSubject.next(safeCount);
  }

  private initializeSocket(): void {
    if (this.socket) {
      return;
    }

    const token = this.authService.getToken();
    if (!token) {
      return;
    }

    this.socket = io(environment.apiUrl, {
      auth: { token },
      transports: ['websocket', 'polling'],
    });

    this.socket.on('connect', () => {
      this.ngZone.run(() => {
        this.fetchUnreadCount();
      });
    });

    this.socket.on('connect_error', (err) => {
      console.warn('Socket.io connection error:', err.message);
    });

    this.socket.on('new_notification', (notification: INotification) => {
      this.ngZone.run(() => {
        const current = this.notifications();
        const alreadyExists = current.some((n) => n._id === notification._id);

        if (!alreadyExists) {
          this.setNotifications([notification, ...current]);
          if (!notification.read) {
            this.setUnreadCount(this.unreadCount() + 1);
          }
          this.showRealtimeToast(notification);
        }
      });
    });
  }

  private showRealtimeToast(notification: INotification): void {
    const severityMap: Record<NotificationType, 'success' | 'error' | 'warn' | 'info'> = {
      adoption_approved: 'success',
      adoption_rejected: 'error',
      adoption_cancelled: 'warn',
      adoption_created: 'info',
    };

    this.messageService.add({
      severity: severityMap[notification.type] ?? 'info',
      summary: notification.title,
      detail: notification.message,
      life: 5000,
    });
  }

  private disconnectSocket(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  getNotifications(page = 1, limit = 15): Observable<ApiResponse<NotificationsListData>> {
    this.loading.set(true);
    return this.apiService
      .get<ApiResponse<NotificationsListData>>('/api/v1/notifications', { page, limit })
      .pipe(
        tap((response) => {
          if (response.status === 'success' && response.data) {
            const incoming = response.data.notifications ?? [];
            if (page === 1) {
              this.setNotifications(incoming);
            } else {
              const existingIds = new Set(this.notifications().map((n) => n._id));
              const merged = [
                ...this.notifications(),
                ...incoming.filter((n) => !existingIds.has(n._id)),
              ];
              this.setNotifications(merged);
            }
            this.currentPage.set(response.data.currentPage ?? page);
            this.totalPages.set(response.data.totalPages ?? 1);
          }
        }),
        finalize(() => this.loading.set(false))
      );
  }

  fetchUnreadCount(): void {
    if (!this.authService.getToken()) {
      return;
    }
    this.apiService
      .get<ApiResponse<UnreadCountResponse>>('/api/v1/notifications/unread-count')
      .subscribe({
        next: (response) => {
          if (response.status === 'success' && response.data !== undefined) {
            this.setUnreadCount(response.data.count ?? 0);
          }
        },
        error: (err) => console.error('Error fetching unread count:', err),
      });
  }

  markAsRead(id: string): Observable<ApiResponse<{ notification: INotification }>> {
    const target = this.notifications().find((n) => n._id === id);
    if (target?.read) {
      return of({ status: 'success', data: { notification: target } });
    }

    return this.apiService
      .patch<ApiResponse<{ notification: INotification }>>(`/api/v1/notifications/${id}/read`, {})
      .pipe(
        tap((response) => {
          if (response.status === 'success') {
            const updatedList = this.notifications().map((n) =>
              n._id === id ? { ...n, read: true } : n
            );
            this.setNotifications(updatedList);
            if (!target || !target.read) {
              this.setUnreadCount(this.unreadCount() - 1);
            }
          }
        })
      );
  }

  markAllAsRead(): Observable<ApiResponse<void>> {
    return this.apiService.patch<ApiResponse<void>>('/api/v1/notifications/read-all', {}).pipe(
      tap((response) => {
        if (response.status === 'success') {
          const updatedList = this.notifications().map((n) => ({ ...n, read: true }));
          this.setNotifications(updatedList);
          this.setUnreadCount(0);
        }
      })
    );
  }

  deleteNotification(id: string): Observable<ApiResponse<void>> {
    return this.apiService.delete<ApiResponse<void>>(`/api/v1/notifications/${id}`).pipe(
      tap((response) => {
        if (response.status === 'success') {
          const toDelete = this.notifications().find((n) => n._id === id);
          const updatedList = this.notifications().filter((n) => n._id !== id);
          this.setNotifications(updatedList);
          if (toDelete && !toDelete.read) {
            this.setUnreadCount(this.unreadCount() - 1);
          }
        }
      })
    );
  }
}
