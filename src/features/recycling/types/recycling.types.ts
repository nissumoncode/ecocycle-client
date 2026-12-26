import type { CollectionRequest } from "@/features/requests/types/request.types";

export interface RecyclingRecord {
  _id: string;
  requestId: string;
  requestNumber: string;
  customerId: string;
  operatorId: string;
  categoryId: string;
  categoryName: string;
  actualWeight: number;
  recyclableWeight: number;
  nonRecyclableWeight: number;
  recyclingCenterId?: string;
  recyclingCenterName?: string;
  notes?: string;
  status: "PENDING" | "PROCESSED";
  processedAt?: string;
}

export interface OperatorRecyclingRequest extends CollectionRequest {
  recyclingRecords: RecyclingRecord[];
}

export interface SaveRecyclingPayload {
  categories: Array<{
    categoryId: string;
    recyclableWeight: number;
    nonRecyclableWeight: number;
    recyclingCenterId?: string;
    notes?: string;
  }>;
}
