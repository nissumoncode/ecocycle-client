import { apiClient } from "@/services/api";
import type { ApiResponse } from "@/services/api/api.types";
import type { CollectionRequest } from "../types/request.types";

export interface RequestFilters {
  status?: string;
  search?: string;
  sort?: "newest" | "oldest";
}

export const requestService = {
  async getMyRequests(filters?: RequestFilters) {
    const response = await apiClient.get<
      ApiResponse<CollectionRequest[]>
    >("/requests", {
      params: filters,
    });

    return response.data.data;
  },

  async getRequestById(id: string) {
    const response = await apiClient.get<
      ApiResponse<CollectionRequest>
    >(`/requests/${encodeURIComponent(id)}`);

    return response.data.data;
  },

  async cancelRequest(id: string) {
    const response = await apiClient.patch<
      ApiResponse<CollectionRequest>
    >(`/requests/${encodeURIComponent(id)}/cancel`);

    return response.data.data;
  },
};
