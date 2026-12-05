"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const passport_config_1 = __importDefault(require("../config/passport.config"));
const multer_1 = __importDefault(require("../utils/multer"));
const authRole_1 = __importDefault(require("../middlewares/authRole"));
const user_dependencyhandler_1 = require("../dependencyHandlers/user.dependencyhandler");
const multer_2 = __importDefault(require("multer"));
const routes_1 = require("../constants/routes");
const storage = multer_2.default.memoryStorage();
const uploadCertificate = (0, multer_2.default)({ storage });
const router = (0, express_1.Router)();
router.post(routes_1.USER_ROUTES.REGISTER, user_dependencyhandler_1.authController.signup.bind(user_dependencyhandler_1.authController));
router.post(routes_1.USER_ROUTES.REFRESH_TOKEN, user_dependencyhandler_1.authController.refreshToken.bind(user_dependencyhandler_1.authController));
router.post(routes_1.USER_ROUTES.LOGIN, user_dependencyhandler_1.authController.signin.bind(user_dependencyhandler_1.authController));
router.post(routes_1.USER_ROUTES.VERIFY_OTP, user_dependencyhandler_1.authController.verifyOtp.bind(user_dependencyhandler_1.authController));
router.post(routes_1.USER_ROUTES.FORGOT_PASSWORD, user_dependencyhandler_1.authController.forgotPassword.bind(user_dependencyhandler_1.authController));
router.post(routes_1.USER_ROUTES.RESET_VERIFY_OTP, user_dependencyhandler_1.authController.verifyForgotOtp.bind(user_dependencyhandler_1.authController));
router.put(routes_1.USER_ROUTES.RESET_PASSWORD, user_dependencyhandler_1.authController.resetPassword.bind(user_dependencyhandler_1.authController));
router.post(routes_1.USER_ROUTES.VERIFY_GOOGLE, user_dependencyhandler_1.authController.verifyGoogle.bind(user_dependencyhandler_1.authController));
router.post(routes_1.USER_ROUTES.RESEND_OTP, user_dependencyhandler_1.authController.resentOtp.bind(user_dependencyhandler_1.authController));
router.get(routes_1.USER_ROUTES.PROFILE, (0, authRole_1.default)(["user"]), user_dependencyhandler_1.authController.getProfile.bind(user_dependencyhandler_1.authController));
router.patch(routes_1.USER_ROUTES.PROFILE, (0, authRole_1.default)(["user"]), multer_1.default.single("profilePicture"), user_dependencyhandler_1.authController.updateProfile.bind(user_dependencyhandler_1.authController));
router.get(routes_1.USER_ROUTES.COURSES, user_dependencyhandler_1.authController.getCourses.bind(user_dependencyhandler_1.authController));
router.get(routes_1.USER_ROUTES.CATEGORY, user_dependencyhandler_1.authController.getCategory.bind(user_dependencyhandler_1.authController));
router.post(routes_1.USER_ROUTES.ORDERS, (0, authRole_1.default)(["user"]), user_dependencyhandler_1.authController.buyCourse.bind(user_dependencyhandler_1.authController));
router.get(routes_1.USER_ROUTES.COURSE_ORDER, (0, authRole_1.default)(["user"]), user_dependencyhandler_1.authController.getPreviousOrder.bind(user_dependencyhandler_1.authController));
router.put(routes_1.USER_ROUTES.RETRY_PAYMENT, (0, authRole_1.default)(["user"]), user_dependencyhandler_1.authController.retryPayment.bind(user_dependencyhandler_1.authController));
router.post(routes_1.USER_ROUTES.VERIFY_ORDER, (0, authRole_1.default)(["user"]), user_dependencyhandler_1.authController.verifyOrder.bind(user_dependencyhandler_1.authController));
router.get(routes_1.USER_ROUTES.COURSE_BY_ID, (0, authRole_1.default)(["user"]), user_dependencyhandler_1.authController.findCourseById.bind(user_dependencyhandler_1.authController));
router.post(routes_1.USER_ROUTES.COURSE_PROGRESS, (0, authRole_1.default)(["user"]), user_dependencyhandler_1.authController.markLectureWatched.bind(user_dependencyhandler_1.authController));
router.get(routes_1.USER_ROUTES.COURSE_PROGRESS, (0, authRole_1.default)(["user"]), user_dependencyhandler_1.authController.getCourseProgress.bind(user_dependencyhandler_1.authController));
router.get(routes_1.USER_ROUTES.COURSE_STATUS, (0, authRole_1.default)(["user"]), user_dependencyhandler_1.authController.checkStatus.bind(user_dependencyhandler_1.authController));
router.get(routes_1.USER_ROUTES.GOOGLE_AUTH, passport_config_1.default.authenticate("google", {
    scope: ["profile", "email"],
    session: false,
}));
router.get(routes_1.USER_ROUTES.GOOGLE_CALLBACK, passport_config_1.default.authenticate("google", {
    failureRedirect: "/register",
    session: false,
}), user_dependencyhandler_1.authController.googleAuth.bind(user_dependencyhandler_1.authController));
router.get(routes_1.USER_ROUTES.PURCHASED_INSTRUCTORS, (0, authRole_1.default)(["user"]), user_dependencyhandler_1.authController.getPurchasedInstructors.bind(user_dependencyhandler_1.authController));
router.post(routes_1.USER_ROUTES.COMPLAINTS, (0, authRole_1.default)(["user"]), user_dependencyhandler_1.authController.submitComplaint.bind(user_dependencyhandler_1.authController));
router.get(routes_1.USER_ROUTES.NOTIFICATIONS, user_dependencyhandler_1.authController.getNotifications.bind(user_dependencyhandler_1.authController));
router.put(routes_1.USER_ROUTES.MARK_NOTIFICATION_READ, user_dependencyhandler_1.authController.markAsRead.bind(user_dependencyhandler_1.authController));
router.get(routes_1.USER_ROUTES.PURCHASE_HISTORY, (0, authRole_1.default)(["user"]), user_dependencyhandler_1.authController.getPurchases.bind(user_dependencyhandler_1.authController));
router.get(routes_1.USER_ROUTES.PURCHASED_COURSES, (0, authRole_1.default)(["user"]), user_dependencyhandler_1.authController.purchasedCourses.bind(user_dependencyhandler_1.authController));
router.post(routes_1.USER_ROUTES.CHANGE_PASSWORD, (0, authRole_1.default)(["user"]), user_dependencyhandler_1.authController.changePassword.bind(user_dependencyhandler_1.authController));
router.get(routes_1.USER_ROUTES.COURSE_INSTRUCTOR, (0, authRole_1.default)(["user"]), user_dependencyhandler_1.authController.courseInstructorView.bind(user_dependencyhandler_1.authController));
router.get(routes_1.USER_ROUTES.CERTIFICATES, (0, authRole_1.default)(["user"]), user_dependencyhandler_1.authController.getCertificates.bind(user_dependencyhandler_1.authController));
router.get(routes_1.USER_ROUTES.UNREAD_CHAT_COUNTS, (0, authRole_1.default)(["user"]), user_dependencyhandler_1.authController.getUnreadCounts.bind(user_dependencyhandler_1.authController));
router.post(routes_1.USER_ROUTES.MARK_MESSAGES_READ, (0, authRole_1.default)(["user"]), user_dependencyhandler_1.authController.markRead.bind(user_dependencyhandler_1.authController));
router.get(routes_1.USER_ROUTES.QUIZ, (0, authRole_1.default)(["user"]), user_dependencyhandler_1.authController.getQuiz.bind(user_dependencyhandler_1.authController));
router.post(routes_1.USER_ROUTES.SUBMIT_QUIZ, (0, authRole_1.default)(["user"]), user_dependencyhandler_1.authController.submitQuiz.bind(user_dependencyhandler_1.authController));
router.post(routes_1.USER_ROUTES.CREATE_CERTIFICATE, uploadCertificate.single("certificate"), user_dependencyhandler_1.authController.createCertificate.bind(user_dependencyhandler_1.authController));
router.get(routes_1.USER_ROUTES.LIVE_TOKEN, (0, authRole_1.default)(["user"]), user_dependencyhandler_1.authController.getSessionToken.bind(user_dependencyhandler_1.authController));
router.get(routes_1.USER_ROUTES.COURSE_LIVE, (0, authRole_1.default)(["user"]), user_dependencyhandler_1.authController.getLiveSessionByCourseId.bind(user_dependencyhandler_1.authController));
router.get(routes_1.USER_ROUTES.COURSE_COUPONS, (0, authRole_1.default)(["user"]), user_dependencyhandler_1.authController.getCouponsForCourse.bind(user_dependencyhandler_1.authController));
router.post(routes_1.USER_ROUTES.LOGOUT, user_dependencyhandler_1.authController.logOut.bind(user_dependencyhandler_1.authController));
exports.default = router;
