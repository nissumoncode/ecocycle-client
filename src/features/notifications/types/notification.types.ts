export interface NotificationItem {
  _id: string;
  recipientId: string;
  recipientRole: string;
  title: string;
  message: string;
  type: "REQUEST_UPDATE" | "PAYMENT_SUCCESS" | "PAYMENT_FAILED" | "GENERAL";
  link?: string;
  isRead: boolean;
  readAt?: string;
  createdAt: string;
}

export interface NotificationsResponse {
  notifications: NotificationItem[];
  unreadCount: number;
}
