export type NotificationType =
  | 'adoption_approved'
  | 'adoption_rejected'
  | 'adoption_cancelled'
  | 'adoption_created';

export interface INotificationMetadata {
  requestId?: string;
  petName?: string;
}

export interface INotification {
  _id: string;
  userId?: string;
  type: NotificationType;
  title: string;
  message: string;
  read: boolean;
  metadata?: INotificationMetadata;
  createdAt: string;
  updatedAt?: string;
}

export interface NotificationsListData {
  notifications: INotification[];
  currentPage?: number;
  totalPages?: number;
  totalItems?: number;
}

export interface UnreadCountResponse {
  count: number;
}
