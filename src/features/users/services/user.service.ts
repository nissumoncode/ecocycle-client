import apiClient from "@/services/api/api-client";
import type { ApiResponse } from "@/services/api/api.types";
import type { PaginatedResult } from "@/features/categories/types/category.types";
import type { UserProfile } from "../types/user.types";

export const userService = {
  async getMe(): Promise<UserProfile> {
    const response = await apiClient.get<ApiResponse<UserProfile>>("/users/me");
    return response.data.data;
  },

  async updateMe(formData: FormData): Promise<UserProfile> {
    const response = await apiClient.patch<ApiResponse<UserProfile>>(
      "/users/me",
      formData,
      { headers: { "Content-Type": undefined } }
    );
    return response.data.data;
  },

  async getAdminUsers(params?: {
    search?: string;
    role?: string;
    page?: number;
    limit?: number;
  }): Promise<PaginatedResult<UserProfile>> {
    const response = await apiClient.get<
      ApiResponse<PaginatedResult<UserProfile>>
    >("/users/admin", { params });
    return response.data.data;
  },
};
