import { Types } from "mongoose";

export interface OrderDTO {
  _id?: string| Types.ObjectId;
  courseId: Types.ObjectId | string;
  userId: Types.ObjectId | string;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  razorpaySignature?: string;
  amount: number;
  payableAmount: number;
  status: "created" | "paid" | "failed";
  currency?: string;
}
