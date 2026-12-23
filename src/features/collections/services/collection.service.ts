import { apiClient } from "@/services/api";
import type { ApiResponse } from "@/services/api/api.types";
import type { CollectionRequest } from "@/features/requests/types/request.types";
import type { UpdateCollectionStatusInput } from "../types/collection.types";

export const collectionService = {
  async getMyAssignments(status?: string) {
    const response = await apiClient.get<
      ApiResponse<CollectionRequest[]>
    >("/collections/my-assignments", {
      params: status ? { status } : undefined,
    });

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
};
