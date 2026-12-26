export type RequestStatus =
  | "REQUESTED"
  | "APPROVED"
  | "REJECTED"
  | "SCHEDULED"
  | "COLLECTED"
  | "AWAITING_PAYMENT"
  | "PAID"
  | "COMPLETED"
  | "CANCELLED";

export type PaymentStatus =
  | "UNPAID"
  | "PENDING"
  | "PAID"
  | "FAILED"
  | "REFUNDED";

export interface RequestCategory {
  categoryId: string;
  categoryName: string;
  estimatedWeight: number;
  actualWeight?: number;
  unitPrice: number;
  estimatedFee: number;
  description?: string;
  imageUrl?: string;
}

export interface RequestTimelineItem {
  status: string;
  note?: string;
  createdAt: string;
}

export interface CollectionRequest {
  _id: string;
  requestNumber: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  categories: RequestCategory[];
  pickupAddress: string;
  city: string;
  areaId: string;
  areaName: string;
  preferredDate: string;
  timeSlot: string;
  instructions?: string;
  status: RequestStatus;
  paymentStatus: PaymentStatus;
  estimatedTotalFee: number;
  actualWeight?: number | null;
  finalFee?: number | null;
  assignedOperatorId?: string;
  assignedOperatorName?: string;
  scheduledPickupDate?: string;
  scheduledPickupTime?: string;
  collectionDate?: string;
  collectionProofImage?: string;
  operatorNotes?: string;
  rejectionReason?: string;
  recyclingSummary?: string;
  timeline: RequestTimelineItem[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateRequestPayload {
  categories: Array<{
    categoryId: string;
    estimatedWeight: number;
    description?: string;
    imageUrl?: string;
  }>;
  pickupAddress: string;
  city: string;
  areaId: string;
  preferredDate: string;
  timeSlot: string;
  instructions?: string;
}
