import type { CollectionRequest } from "@/features/requests/types/request.types";

export interface OperatorStats {
  totalAssigned: number;
  scheduledCount: number;
  completedCount: number;
  totalWasteCollected: number;
}

export interface OperatorItem {
  id: string;
  name: string;
  email: string;
  phoneNumber?: string;
  role: string;
  banned?: boolean;
  isActive: boolean;
  createdAt?: string;
  stats: OperatorStats;
}

export interface OperatorDetail extends OperatorItem {
  assignedRequests: CollectionRequest[];
}

export interface CreateOperatorPayload {
  name: string;
  email: string;
  password: string;
  phoneNumber: string;
}

export interface UpdateOperatorPayload {
  name?: string;
  phoneNumber?: string;
  banned?: boolean;
  banReason?: string;
}
