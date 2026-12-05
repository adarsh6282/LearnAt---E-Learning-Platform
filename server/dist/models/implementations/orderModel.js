"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const orderSchema = new mongoose_1.default.Schema({
    courseId: { type: mongoose_1.default.Schema.Types.ObjectId, ref: 'Course', required: true },
    userId: { type: mongoose_1.default.Schema.Types.ObjectId, ref: 'User', required: true },
    razorpayOrderId: { type: String },
    razorpayPaymentId: { type: String },
    razorpaySignature: { type: String },
    amount: { type: Number },
    paidAt: { type: Date },
    payableAmount: { type: Number, min: 0, validate: Number.isSafeInteger },
    currency: { type: String, default: "INR" },
    status: { type: String, enum: ['created', 'paid', 'failed'], default: 'created' },
    couponCode: { type: String },
    discountAmount: { type: Number },
    createdAt: { type: Date, default: Date.now },
});
orderSchema.index({ razorpayOrderId: 1 }, {
    unique: true,
    partialFilterExpression: {
        razorpayOrderId: { $type: "string" },
    },
});
orderSchema.index({ razorpayPaymentId: 1 }, {
    unique: true,
    partialFilterExpression: {
        razorpayPaymentId: { $type: "string" },
    },
});
exports.default = mongoose_1.default.model('Order', orderSchema);
