export type PaymentStatus =
  | "UNPAID"
  | "PENDING"
  | "PAID"
  | "FAILED"
  | "REFUNDED";

export interface CheckoutSession {
  checkoutUrl: string;
  sessionId: string;
  paymentId: string;
}

export interface PaymentRecord {
  _id: string;
  customerId: string;
  requestId: string;
  requestNumber: string;
  transactionId?: string;
  stripeCheckoutSessionId?: string;
  amount: number;
  currency: string;
  method?: string;
  gateway?: string;
  status: PaymentStatus;
  paidAt?: string;
  gatewayReference?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PaymentApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}
