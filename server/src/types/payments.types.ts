export interface CapturedPayment {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  amount: number;
  currency: string;
}

export interface PaymentResult {
  success: boolean;
  status: "paid" | "pending";
}