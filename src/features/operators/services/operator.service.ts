import apiClient from "@/services/api/api-client";
import type { ApiResponse } from "@/services/api/api.types";
import type { PaginatedResult } from "@/features/categories/types/category.types";
import type {
  CreateOperatorPayload,
  OperatorDetail,
  OperatorItem,
  UpdateOperatorPayload,
} from "../types/operator.types";

export const operatorService = {
  async getOperators(params?: {
    search?: string;
    status?: string;
    sort?: "newest" | "oldest" | "name-asc" | "name-desc";
    page?: number;
    limit?: number;
  }): Promise<PaginatedResult<OperatorItem>> {
    const response = await apiClient.get<
      ApiResponse<PaginatedResult<OperatorItem>>
    >("/operators", { params });
    return response.data.data;
  },

  async getOperatorById(id: string): Promise<OperatorDetail> {
    const response = await apiClient.get<ApiResponse<OperatorDetail>>(
      `/operators/${encodeURIComponent(id)}`
    );
    return response.data.data;
  },

  async createOperator(payload: CreateOperatorPayload): Promise<OperatorItem> {
    const response = await apiClient.post<ApiResponse<OperatorItem>>(
      "/operators",
      payload
    );
    return response.data.data;
  },

  async updateOperator(
    id: string,
    payload: UpdateOperatorPayload
  ): Promise<OperatorItem> {
    const response = await apiClient.patch<ApiResponse<OperatorItem>>(
      `/operators/${encodeURIComponent(id)}`,
      payload
    );
    return response.data.data;
  },

  async deleteOperator(id: string): Promise<void> {
    await apiClient.delete(`/operators/${encodeURIComponent(id)}`);
  },
};
