import apiClient from "@/services/api/api-client";
import type { ApiResponse } from "@/services/api/api.types";
import type { PaginatedResult } from "@/features/categories/types/category.types";
import type {
  RecyclingCenter,
  RecyclingCenterInput,
} from "../types/recycling-center.types";

export const recyclingCenterService = {
  async getActiveCenters(): Promise<RecyclingCenter[]> {
    const response = await apiClient.get<ApiResponse<RecyclingCenter[]>>(
      "/recycling-centers"
    );
    return response.data.data;
  },

  async getAdminCenters(params?: {
    search?: string;
    status?: string;
    page?: number;
    limit?: number;
  }): Promise<PaginatedResult<RecyclingCenter>> {
    const response = await apiClient.get<
      ApiResponse<PaginatedResult<RecyclingCenter>>
    >("/recycling-centers/admin", { params });
    return response.data.data;
  },

  async createCenter(payload: RecyclingCenterInput): Promise<RecyclingCenter> {
    const response = await apiClient.post<ApiResponse<RecyclingCenter>>(
      "/recycling-centers",
      payload
    );
    return response.data.data;
  },

  async updateCenter(
    id: string,
    payload: Partial<RecyclingCenterInput>
  ): Promise<RecyclingCenter> {
    const response = await apiClient.patch<ApiResponse<RecyclingCenter>>(
      `/recycling-centers/${encodeURIComponent(id)}`,
      payload
    );
    return response.data.data;
  },

  async deleteCenter(id: string): Promise<void> {
    await apiClient.delete(`/recycling-centers/${encodeURIComponent(id)}`);
  },
};
