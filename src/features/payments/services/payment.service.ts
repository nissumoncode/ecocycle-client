import { apiClient } from "@/services/api";
import type { PaginatedResult } from "@/features/categories/types/category.types";
import type {
  CheckoutSession,
  PaymentApiResponse,
  PaymentRecord,
} from "../types/payment.types";

export interface AdminPaymentResult extends PaginatedResult<PaymentRecord> {
  summary: {
    totalPaidAmount: number;
    paidCount: number;
  };
}

export const paymentService = {
  async createCheckout(requestId: string): Promise<CheckoutSession> {
    const response = await apiClient.post<
      PaymentApiResponse<CheckoutSession>
    >("/payments/checkout", { requestId });

    return response.data.data;
  },

  async getPayments(search?: string): Promise<PaymentRecord[]> {
    const response = await apiClient.get<
      PaymentApiResponse<PaymentRecord[]>
    >("/payments", {
      params: search?.trim() ? { search: search.trim() } : undefined,
    });

    return response.data.data;
  },

  async getPaymentById(paymentId: string): Promise<PaymentRecord> {
    const response = await apiClient.get<
      PaymentApiResponse<PaymentRecord>
    >(`/payments/${encodeURIComponent(paymentId)}`);

    return response.data.data;
  },

  async getPaymentBySessionId(sessionId: string): Promise<PaymentRecord> {
    const response = await apiClient.get<
      PaymentApiResponse<PaymentRecord>
    >(`/payments/session/${encodeURIComponent(sessionId)}`);

    return response.data.data;
  },

  async getAdminPayments(params?: {
    search?: string;
    status?: string;
    sort?: "newest" | "oldest";
    page?: number;
    limit?: number;
  }): Promise<AdminPaymentResult> {
    const response = await apiClient.get<
      PaymentApiResponse<AdminPaymentResult>
    >("/payments/admin", { params });

    return response.data.data;
  },
};

