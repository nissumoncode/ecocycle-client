import apiClient from "@/services/api/api-client";
import type { ApiResponse } from "@/services/api/api.types";
import type {
  OperatorRecyclingRequest,
  RecyclingRecord,
  SaveRecyclingPayload,
} from "../types/recycling.types";
import type { CollectionRequest } from "@/features/requests/types/request.types";

export const recyclingService = {
  async getOperatorQueue(params?: {
    search?: string;
    status?: "PAID" | "COMPLETED";
    sort?: "newest" | "oldest" | "request-asc" | "request-desc";
    page?: number;
    limit?: number;
  }): Promise<{
    items: OperatorRecyclingRequest[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
  }> {
    const response = await apiClient.get<
      ApiResponse<{
        items: OperatorRecyclingRequest[];
        pagination: {
          page: number;
          limit: number;
          total: number;
          totalPages: number;
        };
      }>
    >("/recycling/operator/requests", { params });
    return response.data.data;
  },

  async getByRequestId(requestId: string): Promise<{
    requestId: string;
    requestNumber: string;
    status: string;
    records: RecyclingRecord[];
  }> {
    const response = await apiClient.get<
      ApiResponse<{
        requestId: string;
        requestNumber: string;
        status: string;
        records: RecyclingRecord[];
      }>
    >(`/recycling/request/${encodeURIComponent(requestId)}`);
    return response.data.data;
  },

  async saveRecords(
    requestId: string,
    payload: SaveRecyclingPayload
  ): Promise<RecyclingRecord[]> {
    const response = await apiClient.put<ApiResponse<RecyclingRecord[]>>(
      `/recycling/request/${encodeURIComponent(requestId)}`,
      payload
    );
    return response.data.data;
  },

  async completeRequest(requestId: string): Promise<CollectionRequest> {
    const response = await apiClient.patch<ApiResponse<CollectionRequest>>(
      `/recycling/request/${encodeURIComponent(requestId)}/complete`
    );
    return response.data.data;
  },
};
