import apiClient, { publicApiClient } from "@/services/api/api-client";
import type { ApiResponse } from "@/services/api/api.types";
import type { PaginatedResult } from "@/features/categories/types/category.types";
import type { Area, AreaInput } from "../types/area.types";

export const areaService = {
  async getActiveAreas(city?: string): Promise<Area[]> {
    const response = await publicApiClient.get<ApiResponse<Area[]>>("/areas", {
      params: city ? { city } : undefined,
    });
    return response.data.data;
  },

  async getAdminAreas(params?: {
    search?: string;
    status?: string;
    page?: number;
    limit?: number;
  }): Promise<PaginatedResult<Area>> {
    const response = await apiClient.get<ApiResponse<PaginatedResult<Area>>>(
      "/areas/admin",
      { params }
    );
    return response.data.data;
  },

  async createArea(payload: AreaInput): Promise<Area> {
    const response = await apiClient.post<ApiResponse<Area>>("/areas", payload);
    return response.data.data;
  },

  async updateArea(id: string, payload: Partial<AreaInput>): Promise<Area> {
    const response = await apiClient.patch<ApiResponse<Area>>(
      `/areas/${encodeURIComponent(id)}`,
      payload
    );
    return response.data.data;
  },

  async deleteArea(id: string): Promise<void> {
    await apiClient.delete(`/areas/${encodeURIComponent(id)}`);
  },
};
