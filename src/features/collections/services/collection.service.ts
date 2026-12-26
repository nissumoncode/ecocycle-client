import { apiClient } from "@/services/api";
import type { ApiResponse } from "@/services/api/api.types";
import type { CollectionRequest } from "@/features/requests/types/request.types";
import type { UpdateCollectionStatusInput } from "../types/collection.types";

export const collectionService = {
  async getMyAssignments(params?: {
    status?: string;
    search?: string;
    sort?: "newest" | "oldest" | "date-asc" | "date-desc";
    page?: number;
    limit?: number;
    collectionView?: boolean;
  }) {
    const response = await apiClient.get<
      ApiResponse<{
        items: CollectionRequest[];
        pagination: {
          page: number;
          limit: number;
          total: number;
          totalPages: number;
        };
        counts: {
          total: number;
          new: number;
          scheduled: number;
          collected: number;
          completed: number;
        };
      }>
    >("/collections/my-assignments", { params });

    return response.data.data;
  },

  async getAssignmentById(id: string) {
    const response = await apiClient.get<
      ApiResponse<CollectionRequest>
    >(`/collections/my-assignments/${encodeURIComponent(id)}`);

    return response.data.data;
  },

  async updateStatus(
    id: string,
    input: UpdateCollectionStatusInput
  ) {
    let payload: UpdateCollectionStatusInput | FormData = input;
    let config = {};

    if (input.collectionProof) {
      const formData = new FormData();

      formData.append("status", input.status);

      if (input.scheduledPickupDate) {
        formData.append("scheduledPickupDate", input.scheduledPickupDate);
      }

      if (input.scheduledPickupTime) {
        formData.append("scheduledPickupTime", input.scheduledPickupTime);
      }

      if (input.actualWeights) {
        formData.append("actualWeights", JSON.stringify(input.actualWeights));
      }

      if (input.operatorNotes) {
        formData.append("operatorNotes", input.operatorNotes);
      }

      if (input.recyclingSummary) {
        formData.append("recyclingSummary", input.recyclingSummary);
      }

      formData.append("collectionProof", input.collectionProof);

      payload = formData;

      // Let Axios/browser set the multipart boundary automatically.
      config = {
        headers: {
          "Content-Type": undefined,
        },
      };
    }

    const response = await apiClient.patch<
      ApiResponse<CollectionRequest>
    >(
      `/collections/my-assignments/${encodeURIComponent(id)}/status`,
      payload,
      config
    );

    return response.data.data;
  },

  async assignOperator(requestId: string, operatorId: string) {
    const response = await apiClient.post<ApiResponse<CollectionRequest>>(
      `/collections/${encodeURIComponent(requestId)}/assign`,
      { operatorId }
    );
    return response.data.data;
  },

  async reassignOperator(requestId: string, operatorId: string) {
    const response = await apiClient.patch<ApiResponse<CollectionRequest>>(
      `/collections/${encodeURIComponent(requestId)}/reassign`,
      { operatorId }
    );
    return response.data.data;
  },

  async rejectRequest(requestId: string, rejectionReason: string) {
    const response = await apiClient.patch<ApiResponse<CollectionRequest>>(
      `/collections/${encodeURIComponent(requestId)}/reject`,
      { rejectionReason }
    );
    return response.data.data;
  },
};
