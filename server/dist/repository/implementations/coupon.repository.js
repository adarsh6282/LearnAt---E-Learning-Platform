"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CouponRepository = void 0;
const couponModel_1 = __importDefault(require("../../models/implementations/couponModel"));
class CouponRepository {
    async addCoupon(courseId, code, discount, expiresAt, maxUses, instructorId) {
        return await couponModel_1.default.create({
            courseId,
            code: code.toUpperCase(),
            discount,
            expiresAt,
            maxUses,
            instructorId
        });
    }
    async findCouponByCode(code) {
        return await couponModel_1.default.findOne({ code: code.toUpperCase() });
    }
    async findCouponsForCourse(courseId) {
        return await couponModel_1.default.find({ courseId: courseId });
    }
    async updateUsedCount(couponCode, session) {
        const result = await couponModel_1.default.findOneAndUpdate({ code: couponCode }, {
            $inc: {
                usedCount: 1,
            },
        }, { session });
        if (!result) {
            throw new Error("Failed to update coupon");
        }
    }
    async getCouponsForInstructors(instructorId) {
        return await couponModel_1.default.find({ instructorId: instructorId });
    }
    async findCouponById(id) {
        return await couponModel_1.default.findById(id);
    }
    async updateCoupon(id, code, discount, expiresAt, maxUses) {
        return await couponModel_1.default.findByIdAndUpdate(id, { code, discount, expiresAt, maxUses }, { new: true });
    }
}
exports.CouponRepository = CouponRepository;
