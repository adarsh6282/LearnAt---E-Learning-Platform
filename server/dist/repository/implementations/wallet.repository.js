"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.WalletRepository = void 0;
const walletModel_1 = __importDefault(require("../../models/implementations/walletModel"));
const mongoose_1 = __importDefault(require("mongoose"));
class WalletRepository {
    async creditWallet(data, session) {
        const { ownerType, ownerId, courseId, amount, description, } = data;
        if (ownerType === "instructors" && !ownerId) {
            throw new Error("Instructor ID is required");
        }
        const query = ownerType === "admin"
            ? { ownerType }
            : { ownerType, ownerId };
        const wallet = await walletModel_1.default.findOneAndUpdate(query, {
            $inc: { balance: amount },
            $push: {
                transactions: {
                    type: "credit",
                    amount,
                    courseId,
                    description,
                },
            },
        }, {
            new: true,
            upsert: true,
            session,
        });
        if (!wallet) {
            throw new Error("Failed to credit wallet");
        }
    }
    async findWalletOfInstructor(InstructorId, page, limit) {
        const skip = (page - 1) * limit;
        const wallet = await walletModel_1.default.findOne({ ownerId: InstructorId })
            .select("balance transactions")
            .lean();
        const allTransactions = wallet?.transactions || [];
        const total = allTransactions.length;
        const totalPages = Math.ceil(total / limit);
        const paginatedTransactions = allTransactions
            .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
            .slice(skip, skip + limit);
        return {
            wallet: { balance: wallet?.balance || 0 },
            transactions: paginatedTransactions,
            total,
            totalPages,
        };
    }
    async findWalletOfAdmin(page, limit) {
        const skip = (page - 1) * limit;
        const wallet = await walletModel_1.default.findOne({ ownerType: "admin" })
            .select("balance transactions")
            .lean();
        const allTransactions = wallet?.transactions || [];
        const total = allTransactions.length;
        const totalPages = Math.ceil(total / limit);
        const paginatedTransactions = allTransactions
            .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
            .slice(skip, skip + limit);
        return {
            wallet: { balance: wallet?.balance || 0 },
            transactions: paginatedTransactions,
            total,
            totalPages,
        };
    }
    async getIncomeStats() {
        const results = await walletModel_1.default.aggregate([
            { $match: { ownerType: "admin" } },
            { $unwind: "$transactions" },
            {
                $group: {
                    _id: {
                        year: { $year: "$transactions.createdAt" },
                        month: { $month: "$transactions.createdAt" },
                    },
                    totalRevenue: { $sum: "$transactions.amount" },
                },
            },
            { $sort: { "_id.year": 1, "_id.month": 1 } },
            {
                $project: {
                    _id: 0,
                    month: {
                        $concat: [
                            {
                                $arrayElemAt: [
                                    [
                                        "",
                                        "Jan",
                                        "Feb",
                                        "Mar",
                                        "Apr",
                                        "May",
                                        "Jun",
                                        "Jul",
                                        "Aug",
                                        "Sep",
                                        "Oct",
                                        "Nov",
                                        "Dec",
                                    ],
                                    "$_id.month",
                                ],
                            },
                            " ",
                            { $toString: "$_id.year" },
                        ],
                    },
                    revenue: { $toDouble: "$totalRevenue" },
                },
            },
        ]);
        return results.map((item) => ({
            month: item.month,
            revenue: Number(item.revenue),
        }));
    }
    async getIncome(instructorId) {
        const results = await walletModel_1.default.aggregate([
            {
                $match: {
                    ownerType: "instructors",
                    ownerId: new mongoose_1.default.Types.ObjectId(instructorId),
                },
            },
            { $unwind: "$transactions" },
            {
                $group: {
                    _id: {
                        year: { $year: "$transactions.createdAt" },
                        month: { $month: "$transactions.createdAt" },
                    },
                    totalRevenue: { $sum: "$transactions.amount" },
                },
            },
            { $sort: { "_id.year": 1, "_id.month": 1 } },
            {
                $project: {
                    _id: 0,
                    month: {
                        $concat: [
                            {
                                $arrayElemAt: [
                                    [
                                        "",
                                        "Jan",
                                        "Feb",
                                        "Mar",
                                        "Apr",
                                        "May",
                                        "Jun",
                                        "Jul",
                                        "Aug",
                                        "Sep",
                                        "Oct",
                                        "Nov",
                                        "Dec",
                                    ],
                                    "$_id.month",
                                ],
                            },
                            " ",
                            { $toString: "$_id.year" },
                        ],
                    },
                    revenue: { $toDouble: "$totalRevenue" },
                },
            },
        ]);
        return results.map((item) => ({
            month: item.month,
            revenue: Number(item.revenue),
        }));
    }
}
exports.WalletRepository = WalletRepository;
