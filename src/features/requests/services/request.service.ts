import { apiClient } from "@/services/api";
import type { ApiResponse } from "@/services/api/api.types";
import type { PaginatedResult } from "@/features/categories/types/category.types";
import type {
  CollectionRequest,
  CreateRequestPayload,
} from "../types/request.types";

export interface RequestFilters {
  status?: string;
  search?: string;
  sort?: "newest" | "oldest";
}

export interface AdminRequestFilters extends RequestFilters {
  paymentStatus?: string;
  page?: number;
  limit?: number;
}

export interface AdminRequestDetails extends CollectionRequest {
  recyclingRecords?: Array<{
    _id: string;
    categoryId: string;
    categoryName: string;
    actualWeight: number;
    recyclableWeight: number;
    nonRecyclableWeight: number;
    recyclingCenterName?: string;
    notes?: string;
    status: string;
    processedAt?: string;
  }>;
  payment?: {
    _id: string;
    status: string;
    amount: number;
    currency: string;
    transactionId?: string;
    paidAt?: string;
  } | null;
}

export const requestService = {
  async createRequest(payload: CreateRequestPayload) {
    const response = await apiClient.post<ApiResponse<CollectionRequest>>(
      "/requests",
      payload
    );
    return response.data.data;
  },

  async uploadWasteImage(file: File): Promise<{ url: string; publicId: string }> {
    const formData = new FormData();
    formData.append("image", file);
    const response = await apiClient.post<
      ApiResponse<{ url: string; publicId: string }>
    >("/requests/upload-image", formData, {
      headers: { "Content-Type": undefined },
    });
    return response.data.data;
  },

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

  async getAdminRequests(filters?: AdminRequestFilters) {
    const response = await apiClient.get<
      ApiResponse<PaginatedResult<CollectionRequest>>
    >("/requests/admin", { params: filters });
    return response.data.data;
  },

  async getAdminRequestById(id: string) {
    const response = await apiClient.get<ApiResponse<AdminRequestDetails>>(
      `/requests/admin/${encodeURIComponent(id)}`
    );
    return response.data.data;
  },
};
