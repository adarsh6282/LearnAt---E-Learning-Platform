import mongoose from 'mongoose';

const orderSchema = new mongoose.Schema({
  courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  razorpayOrderId: {type:String},
  razorpayPaymentId: {type:String},
  razorpaySignature: {type:String},
  amount: {type:Number},
  paidAt: {type: Date},
  payableAmount: {type: Number,min: 0,validate: Number.isSafeInteger},
  currency: {type: String,default: "INR"},
  status: { type: String, enum: ['created', 'paid', 'failed'], default: 'created' },
  couponCode: { type: String },
  discountAmount: { type: Number },
  createdAt: { type: Date, default: Date.now },
});

orderSchema.index(
  { razorpayOrderId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      razorpayOrderId: { $type: "string" },
    },
  }
);

orderSchema.index(
  { razorpayPaymentId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      razorpayPaymentId: { $type: "string" },
    },
  }
);

export default mongoose.model('Order', orderSchema);
