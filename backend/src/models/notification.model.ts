import { Types } from "mongoose";

import { notificationModel } from "../schemas";
import { INotificationDocument, INotification } from "../types";

class NotificationModel {
  async create(data: INotification): Promise<INotificationDocument> {
    return notificationModel.create(data);
  }

  async getByUser(
    userId: string | Types.ObjectId,
    options: { page?: number; limit?: number; onlyUnread?: boolean } = {}
  ): Promise<{
    notifications: INotificationDocument[];
    totalItems: number;
    currentPage: number;
    totalPages: number;
  }> {
    const page = Math.max(1, Number(options.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(options.limit) || 50));
    const skip = (page - 1) * limit;

    const filter: any = { userId };
    if (options.onlyUnread) filter.read = false;

    const [notifications, totalItems] = await Promise.all([
      notificationModel
        .find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean() as unknown as Promise<INotificationDocument[]>,
      notificationModel.countDocuments(filter),
    ]);

    return {
      notifications,
      totalItems,
      currentPage: page,
      totalPages: Math.ceil(totalItems / limit) || 1,
    };
  }

  async markAsRead(
    notificationId: string,
    userId: string | Types.ObjectId
  ): Promise<INotificationDocument | null> {
    return notificationModel.findOneAndUpdate(
      { _id: notificationId, userId },
      { read: true },
      { new: true }
    );
  }

  async markAllAsRead(userId: string | Types.ObjectId): Promise<void> {
    await notificationModel.updateMany({ userId, read: false }, { read: true });
  }

  async getUnreadCount(userId: string | Types.ObjectId): Promise<number> {
    return notificationModel.countDocuments({ userId, read: false });
  }

  async delete(
    notificationId: string,
    userId: string | Types.ObjectId
  ): Promise<INotificationDocument | null> {
    return notificationModel.findOneAndDelete({ _id: notificationId, userId });
  }
}

export default new NotificationModel();
