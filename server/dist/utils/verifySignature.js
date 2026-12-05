"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.verifySignature = void 0;
const crypto_1 = __importDefault(require("crypto"));
const verifySignature = (body, signature, secret) => {
    if (!/^[a-f0-9]{64}$/i.test(signature)) {
        return false;
    }
    const expectedSignature = crypto_1.default
        .createHmac("sha256", secret)
        .update(body)
        .digest();
    return crypto_1.default.timingSafeEqual(expectedSignature, Buffer.from(signature, "hex"));
};
exports.verifySignature = verifySignature;
