"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const otpGenerator_1 = __importStar(require("../../utils/otpGenerator"));
const sendMail_1 = require("../../utils/sendMail");
const bcrypt_1 = __importDefault(require("bcrypt"));
const jwt_1 = require("../../utils/jwt");
const cloudinary_config_1 = __importDefault(require("../../config/cloudinary.config"));
const razorpay_config_1 = __importDefault(require("../../config/razorpay.config"));
const crypto_1 = __importDefault(require("crypto"));
const mongoose_1 = __importDefault(require("mongoose"));
const socket_1 = require("../../socket/socket");
const user_mapper_1 = require("../../Mappers/user.mapper");
const instructor_mapper_1 = require("../../Mappers/instructor.mapper");
const course_mapper_1 = require("../../Mappers/course.mapper");
const order_mapper_1 = require("../../Mappers/order.mapper");
const progress_mapper_1 = require("../../Mappers/progress.mapper");
const notification_mapper_1 = require("../../Mappers/notification.mapper");
const complaint_mapper_1 = require("../../Mappers/complaint.mapper");
class AuthService {
    constructor(_userRepository, _otpRepository, _adminRepository, _instructorRepository, _courseRepository, _orderRepsitory, _progressRepository, _walletRepository, _complaintRepository, _notificationRepository, _certificateRepository, _categoryRepository, _quizRepository, _quizResultRepository, _reviewRepository, _couponRepository) {
        this._userRepository = _userRepository;
        this._otpRepository = _otpRepository;
        this._adminRepository = _adminRepository;
        this._instructorRepository = _instructorRepository;
        this._courseRepository = _courseRepository;
        this._orderRepsitory = _orderRepsitory;
        this._progressRepository = _progressRepository;
        this._walletRepository = _walletRepository;
        this._complaintRepository = _complaintRepository;
        this._notificationRepository = _notificationRepository;
        this._certificateRepository = _certificateRepository;
        this._categoryRepository = _categoryRepository;
        this._quizRepository = _quizRepository;
        this._quizResultRepository = _quizResultRepository;
        this._reviewRepository = _reviewRepository;
        this._couponRepository = _couponRepository;
    }
    async registerUser(email) {
        const existingAdmin = await this._adminRepository.findAdminByEmail(email);
        if (existingAdmin) {
            throw new Error("This email is used by admin. Please register with new one");
        }
        const existingInstructor = await this._instructorRepository.findByEmail(email);
        if (existingInstructor) {
            throw new Error("This email is used by instrcutor. Please register with new one");
        }
        const existingUser = await this._userRepository.findByEmail(email);
        if (existingUser)
            throw new Error("User already exists");
        const otp = (0, otpGenerator_1.default)();
        const otpExpiry = (0, otpGenerator_1.generateOtpExpiry)();
        await this._otpRepository.saveOTP({
            email: email,
            otp: otp,
            expiresAt: otpExpiry,
        });
        await (0, sendMail_1.sendMail)(email, otp);
    }
    async verifyOtp(data) {
        const otpRecord = await this._otpRepository.findOtpbyEmail(data.email);
        if (!otpRecord)
            throw new Error("OTP not found");
        if (otpRecord.otp !== data.otp)
            throw new Error("Invalid OTP");
        const hashedPassword = await bcrypt_1.default.hash(data.password, 10);
        const user = await this._userRepository.createUser({
            ...data,
            password: hashedPassword,
        });
        await this._otpRepository.deleteOtpbyEmail(data.email);
        const token = (0, jwt_1.generateToken)(user._id, user.email, "user");
        const userRefreshToken = (0, jwt_1.generateRefreshToken)(user._id, user.email, "user");
        return { user, token, userRefreshToken };
    }
    async loginUser(email, password) {
        const user = await this._userRepository.findByEmail(email);
        if (!user) {
            throw new Error("user doesn't exist");
        }
        if (user.isBlocked) {
            throw new Error("User is blocked");
        }
        const isMatch = await bcrypt_1.default.compare(password, user.password);
        if (!isMatch) {
            throw new Error("Invalid password");
        }
        const token = (0, jwt_1.generateToken)(user._id, user.email, "user");
        const userRefreshToken = (0, jwt_1.generateRefreshToken)(user._id, user.email, "user");
        return { user: (0, user_mapper_1.toUserDTO)(user), token, userRefreshToken };
    }
    async handleForgotPassword(email) {
        const user = await this._userRepository.findByEmail(email);
        if (!user) {
            throw new Error("No user found");
        }
        const otp = (0, otpGenerator_1.default)();
        const otpExpiry = (0, otpGenerator_1.generateOtpExpiry)();
        await this._otpRepository.saveOTP({
            email: email,
            otp: otp,
            expiresAt: otpExpiry,
        });
        await (0, sendMail_1.sendMail)(email, otp);
    }
    async verifyForgotOtp(data) {
        const otpRecord = await this._otpRepository.findOtpbyEmail(data.email);
        if (!otpRecord) {
            throw new Error("Couldn't find otp in email");
        }
        if (otpRecord.otp !== data.otp) {
            throw new Error("otp doesn't match");
        }
        return true;
    }
    async handleResetPassword(data) {
        const user = await this._userRepository.findByEmail(data.email);
        if (!user) {
            throw new Error("User not found");
        }
        if (data.newPassword !== data.confirmPassword) {
            throw new Error("Password didn't match");
        }
        const hashedPassword = await bcrypt_1.default.hash(data.newPassword, 10);
        user.password = hashedPassword;
        await user.save();
        return true;
    }
    async handleResendOtp(email) {
        const user = await this._otpRepository.findOtpbyEmail(email);
        if (!user) {
            throw new Error("NO user found");
        }
        const otp = (0, otpGenerator_1.default)();
        const otpExpiry = (0, otpGenerator_1.generateOtpExpiry)();
        await this._otpRepository.saveOTP({
            email: email,
            otp: otp,
            expiresAt: otpExpiry,
        });
        await (0, sendMail_1.sendMail)(email, otp);
    }
    async getProfileByEmail(email) {
        const user = await this._userRepository.findForProfile(email);
        if (!user) {
            throw new Error("User not exist");
        }
        return (0, user_mapper_1.toUserDTO)(user);
    }
    async updateProfileService(email, { name, phone, profilePicture, }) {
        const updateFields = { name, phone };
        if (profilePicture?.path) {
            const result = await cloudinary_config_1.default.uploader.upload(profilePicture.path, {
                folder: "profilePicture",
                use_filename: true,
                unique_filename: true,
            });
            updateFields.profilePicture = result.secure_url;
        }
        const user = await this._userRepository.updateUserByEmail(email, updateFields);
        if (!user)
            throw new Error("User not found");
        return (0, user_mapper_1.toUserDTO)(user);
    }
    async getCoursesService(page, limit, search, category, minPrice, maxPrice) {
        const { courses, total, totalPages } = await this._courseRepository.findCourses(page, limit, search, category, minPrice, maxPrice);
        const coursesWithRatings = await Promise.all(courses.map(async (course) => {
            const rating = await this._reviewRepository.getAverageRating(course._id.toString());
            return {
                ...course.toObject(),
                rating: rating > 0 ? Number(rating.toFixed(1)) : 0,
            };
        }));
        return { courses: (0, course_mapper_1.toDisplayCourseDTOList)(coursesWithRatings), total, totalPages };
    }
    async getCategory() {
        return await this._categoryRepository.getCategory();
    }
    async findCourseByIdService(courseId, userId) {
        const course = await this._courseRepository.findCourseById(courseId);
        if (!course) {
            throw new Error("course not found");
        }
        const isEnrolled = await this._orderRepsitory.isUserEnrolled(courseId, userId);
        return {
            course: (0, course_mapper_1.toCourseDTO)(course),
            isEnrolled,
        };
    }
    async createOrder(courseId, userId, couponCode) {
        const course = await this._courseRepository.findCourseById(courseId);
        if (!course) {
            throw new Error("Course dont't exist");
        }
        const existing = await this._orderRepsitory.findExistingOrder({
            userId,
            courseId,
            status: {
                $in: ["created", "paid", "failed"],
            },
        });
        if (existing) {
            throw new Error("Course is purchased or payment in progress");
        }
        const originalAmount = course.price;
        let finalAmount = course.price;
        let appliedCoupon = null;
        if (couponCode) {
            const coupon = await this._couponRepository.findCouponByCode(couponCode);
            if (!coupon)
                throw new Error("Invalid coupon");
            if (coupon.courseId.toString() !== courseId)
                throw new Error("Coupon does not belong to this course");
            if (coupon.expiresAt < new Date())
                throw new Error("Coupon has expired");
            if (coupon.usedCount >= coupon.maxUses)
                throw new Error("Coupon usage limit reached");
            const discountAmount = (finalAmount * coupon.discount) / 100;
            finalAmount = Math.round(finalAmount - discountAmount);
            appliedCoupon = coupon;
        }
        const options = {
            amount: finalAmount * 100,
            currency: "INR",
            receipt: `receipt_${Date.now()}`,
        };
        const razorpayOrder = await razorpay_config_1.default.orders.create(options);
        const order = await this._orderRepsitory.createOrderRecord({
            userId,
            courseId,
            amount: originalAmount,
            discountAmount: finalAmount,
            payableAmount: finalAmount * 100,
            currency: "INR",
            razorpayOrderId: razorpayOrder.id,
            status: "created",
            couponCode: appliedCoupon?.code || "",
        });
        if (!order) {
            throw new Error("failed to create order");
        }
        return (0, order_mapper_1.toOrderDTO)(order);
    }
    async retryPayment(orderId, userId) {
        const order = await this._orderRepsitory.getOrderById(orderId);
        if (!order || order.userId.toString() !== userId) {
            throw new Error("Order not found");
        }
        if (order.status === "paid") {
            throw new Error("Order already paid");
        }
        if (!order.razorpayOrderId) {
            throw new Error("Razorpay order ID missing");
        }
        const payments = await razorpay_config_1.default.orders.fetchPayments(order.razorpayOrderId);
        const capturedPayment = payments.items.find((payment) => payment.status === "captured");
        if (capturedPayment) {
            await this.processSuccessfulPayment({
                razorpayOrderId: order.razorpayOrderId,
                razorpayPaymentId: capturedPayment.id,
                amount: Number(capturedPayment.amount),
                currency: capturedPayment.currency,
            });
            throw new Error("Order already paid");
        }
        const pendingPayment = payments.items.some((payment) => payment.status === "authorized" ||
            payment.status === "created");
        if (pendingPayment) {
            throw new Error("Payment confirmation pending");
        }
        const razorpayOrder = await razorpay_config_1.default.orders.fetch(order.razorpayOrderId);
        if (razorpayOrder.status === "paid") {
            throw new Error("Payment confirmation pending");
        }
        return (0, order_mapper_1.toOrderDTO)(order);
    }
    async verifyPayment({ razorpay_order_id, razorpay_payment_id, razorpay_signature, }, userId) {
        console.log("Razorpay Order ID:", razorpay_order_id);
        console.log("Authenticated User ID:", userId);
        const order = await this._orderRepsitory.getOrderByRazorpayId(razorpay_order_id);
        console.log("Order found:", !!order);
        console.log("Database User ID:", order?.userId?.toString());
        console.log("Database Order ID:", order?.razorpayOrderId);
        if (!order || order.userId.toString() !== userId) {
            throw new Error("Order not found");
        }
        const body = order.razorpayOrderId + "|" + razorpay_payment_id;
        const expectedSignature = crypto_1.default
            .createHmac("sha256", process.env.RAZORPAY_SECRET)
            .update(body)
            .digest();
        if (!/^[a-f0-9]{64}$/i.test(razorpay_signature) ||
            !crypto_1.default.timingSafeEqual(expectedSignature, Buffer.from(razorpay_signature, "hex"))) {
            throw new Error("Invalid signature");
        }
        const payment = await razorpay_config_1.default.payments.fetch(razorpay_payment_id);
        if (payment.order_id !== order.razorpayOrderId) {
            throw new Error("Payment order mismatch");
        }
        if (payment.status !== "captured") {
            return {
                success: false,
                status: "pending",
            };
        }
        return await this.processSuccessfulPayment({
            razorpayOrderId: razorpay_order_id,
            razorpayPaymentId: payment.id,
            amount: Number(payment.amount),
            currency: payment.currency,
        });
    }
    async processSuccessfulPayment(payment) {
        const receiverIds = await mongoose_1.default.connection.transaction(async (session) => {
            const order = await this._orderRepsitory.getOrderByRazorpayId(payment.razorpayOrderId, session);
            if (!order) {
                throw new Error("Order not found");
            }
            if (!Number.isSafeInteger(payment.amount) ||
                payment.amount <= 0 ||
                order.payableAmount !== payment.amount ||
                order.currency !== payment.currency) {
                throw new Error("Payment amount or currency mismatch");
            }
            if (order.status === "paid") {
                if (order.razorpayPaymentId !== payment.razorpayPaymentId) {
                    throw new Error("Payment ID mismatch");
                }
                return [];
            }
            const updatedOrder = await this._orderRepsitory.markOrderAsPaidOnce(payment.razorpayOrderId, payment.razorpayPaymentId, session);
            if (!updatedOrder) {
                throw new Error("Unable to process order");
            }
            const course = await this._courseRepository.findCourseById(order.courseId.toString(), session);
            if (!course || !course.instructor) {
                throw new Error("Course or instructor not found");
            }
            const courseId = order.courseId.toString();
            const userId = order.userId.toString();
            const instructorId = course.instructor._id.toString();
            if (order.couponCode) {
                await this._couponRepository.updateUsedCount(order.couponCode, session);
            }
            await this._courseRepository.addEnrolledUser(courseId, userId, session);
            const instructorPaise = Math.round(payment.amount * 0.8);
            const adminPaise = payment.amount - instructorPaise;
            const instructorAmount = instructorPaise / 100;
            const adminCommission = adminPaise / 100;
            await this._walletRepository.creditWallet({
                ownerType: "instructors",
                ownerId: instructorId,
                courseId,
                amount: instructorAmount,
                description: `Payment for ${course.title}`,
            }, session);
            await this._walletRepository.creditWallet({
                ownerType: "admin",
                courseId,
                amount: adminCommission,
                description: `Commission for ${course.title}`,
            }, session);
            const instructorNotification = await this._notificationRepository.createNotification({
                receiverId: instructorId,
                receiverModel: "Instructor",
                message: `Your course "${course.title}" was purchased. ₹${instructorAmount} credited.`,
            }, session);
            const userNotification = await this._notificationRepository.createNotification({
                receiverId: userId,
                receiverModel: "User",
                message: `You successfully purchased "${course.title}".`,
            }, session);
            if (!instructorNotification || !userNotification) {
                throw new Error("Failed to create notifications");
            }
            const recipients = [instructorId, userId];
            const admin = await this._adminRepository.findOneAdmin();
            if (admin) {
                const notification = await this._notificationRepository.createNotification({
                    receiverId: admin.id.toString(),
                    receiverModel: "Admin",
                    message: `₹${adminCommission} credited for ${course.title}.`,
                }, session);
                if (!notification) {
                    throw new Error("Failed to create admin notification");
                }
                recipients.push(admin.id.toString());
            }
            return recipients;
        });
        for (const receiverId of receiverIds) {
            try {
                (0, socket_1.sendNotificationToUser)(receiverId, "you have new notification");
            }
            catch (error) {
                console.error("Socket notification failed", error);
            }
        }
        return {
            success: true,
            status: "paid",
        };
    }
    async getPreviousOrder(userId, courseId) {
        const order = await this._orderRepsitory.getPreviousOrder(userId, courseId);
        if (!order) {
            return null;
        }
        return (0, order_mapper_1.toOrderDTO)(order);
    }
    async updateLectureProgress(userId, courseId, lectureId) {
        let progress = await this._progressRepository.findProgress(userId, courseId);
        if (!progress)
            progress = await this._progressRepository.createProgress(userId, courseId, lectureId);
        else {
            progress = await this._progressRepository.addWatchedLecture(userId, courseId, lectureId);
        }
        const course = await this._courseRepository.findCourseById(courseId);
        const totalLectures = course?.modules?.reduce((moduleAcc, mod) => {
            const chapterLectures = mod.chapters?.reduce((chapAcc, chap) => chapAcc + (chap.lectures?.length ?? 0), 0);
            return moduleAcc + (chapterLectures ?? 0);
        }, 0) ?? 0;
        if (totalLectures &&
            progress?.watchedLectures.length === totalLectures &&
            !progress?.isCompleted) {
            await this._progressRepository.markAsCompleted(userId, courseId);
        }
        if (!progress) {
            throw new Error("failed to update progress");
        }
        return (0, progress_mapper_1.toProgressDTO)(progress);
    }
    async getUserCourseProgress(userId, courseId) {
        const progress = await this._progressRepository.findProgress(userId, courseId);
        if (!progress) {
            throw new Error("failed to fetch progress");
        }
        return (0, progress_mapper_1.toProgressDTO)(progress);
    }
    async fetchPurchasedInstructors(userId) {
        const instructorIds = await this._courseRepository.findByPurchasedUser(userId);
        if (!instructorIds.length)
            return [];
        return this._instructorRepository.findInstructorsByIds(instructorIds);
    }
    async getNotifications(userId) {
        const notification = await this._notificationRepository.getAllNotifications(userId);
        return (0, notification_mapper_1.toNotificationDTOList)(notification);
    }
    async markAsRead(notificationId) {
        const notification = await this._notificationRepository.updateNotification(notificationId);
        if (!notification) {
            throw new Error("failed to update notification");
        }
        return (0, notification_mapper_1.toNotificationDTO)(notification);
    }
    async checkStatus(userId, courseId) {
        const { isCompleted } = await this._progressRepository.CheckStatus(userId, courseId);
        if (!isCompleted) {
            throw new Error("Course is not fully completed");
        }
        return isCompleted;
    }
    async submitComplaint(data) {
        const complaint = await this._complaintRepository.createComplaint(data);
        if (!complaint) {
            throw new Error("failed to submit complaint");
        }
        return (0, complaint_mapper_1.toComplaintDTO)(complaint);
    }
    async getPurchases(userId, page, limit) {
        const purchases = await this._orderRepsitory.getPurchases(userId, page, limit);
        return purchases;
    }
    async changePassword(userId, oldPassword, newPassword, confirmPassword) {
        if (!oldPassword || !newPassword || !confirmPassword) {
            throw new Error("Please fill in all fields");
        }
        if (newPassword != confirmPassword) {
            throw new Error("new password and confirm password dont match");
        }
        const user = await this._userRepository.findById(userId);
        if (!user) {
            throw new Error("User not found");
        }
        const isMatch = await bcrypt_1.default.compare(oldPassword, user.password);
        if (!isMatch) {
            throw new Error("Old password is incorrect");
        }
        const hashedPassword = await bcrypt_1.default.hash(newPassword, 10);
        await this._userRepository.updatePassword(userId, hashedPassword);
    }
    async getSpecificInstructor(instructorId) {
        const instructor = await this._instructorRepository.findById(instructorId);
        if (!instructor) {
            throw new Error("No Instructor Found");
        }
        return (0, instructor_mapper_1.toInstructorDTO)(instructor);
    }
    async purchasedCourses(userId, page, limit) {
        return await this._orderRepsitory.purchasedCourses(userId, page, limit);
    }
    async getCertificates(userId, page, limit) {
        const { certificates, totalPages } = await this._certificateRepository.getCertificates(userId, page, limit);
        return { certificates: certificates, totalPages };
    }
    async getQuiz(courseId) {
        if (!courseId) {
            throw new Error("no course found");
        }
        const quiz = await this._quizRepository.findQuizByCouseId(courseId);
        if (!quiz) {
            throw new Error("Quiz not found");
        }
        return quiz;
    }
    async submitQuiz(quizId, userId, courseId, answers) {
        const quiz = await this._quizRepository.findQuizById(quizId);
        if (!quiz)
            throw new Error("Quiz not found");
        let score = 0;
        quiz.questions.forEach((q) => {
            if (!q._id)
                return;
            const selected = answers[q._id];
            const correct = q.options.find((o) => o.isCorrect);
            if (selected && correct && selected === correct.text) {
                score++;
            }
        });
        const percentage = Math.floor((score / quiz.questions.length) * 100);
        const passed = percentage >= quiz.passPercentage;
        const isCertificateIssued = passed;
        await this._quizResultRepository.create({
            quizId,
            userId,
            courseId,
            answers,
            score,
            percentage,
            passed,
            isCertificateIssued: passed,
        });
        await this._progressRepository.makeCertificateIssued(userId, courseId, isCertificateIssued);
        return { score, percentage, passed, isCertificateIssued, celebrate: isCertificateIssued };
    }
    async getCouponsForCourse(courseId) {
        const coupons = await this._couponRepository.findCouponsForCourse(courseId);
        return coupons;
    }
}
exports.AuthService = AuthService;
