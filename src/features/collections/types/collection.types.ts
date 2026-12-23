import type { CollectionRequest } from "@/features/requests/types/request.types";

export interface ActualCategoryWeight {
  categoryId: string;
  actualWeight: number;
}

export interface UpdateCollectionStatusInput {
  status: "SCHEDULED" | "COLLECTED";
  scheduledPickupDate?: string;
  scheduledPickupTime?: string;
  actualWeights?: ActualCategoryWeight[];
  operatorNotes?: string;
  recyclingSummary?: string;
  collectionProof?: File;
}

export type OperatorAssignment = CollectionRequest;
