import apiClient from "@/services/api/api-client";
import type { ApiResponse } from "@/services/api/api.types";
import type { NotificationsResponse } from "../types/notification.types";

export const notificationService = {
  async getMyNotifications(): Promise<NotificationsResponse> {
    const response =
      await apiClient.get<ApiResponse<NotificationsResponse>>("/notifications");
    return response.data.data;
  },

  async markAsRead(id: string): Promise<void> {
    await apiClient.patch(`/notifications/${encodeURIComponent(id)}/read`);
  },

  async markAllAsRead(): Promise<void> {
    await apiClient.patch("/notifications/read-all");
  },
};
