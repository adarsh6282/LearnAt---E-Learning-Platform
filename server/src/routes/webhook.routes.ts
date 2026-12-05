import express, { Router } from "express";
import { webHookController } from "../dependencyHandlers/user.dependencyhandler";
import { WEBHOOK_ROUTES } from "../constants/routes";

const router = Router();

router.post(
  WEBHOOK_ROUTES.RAZORPAY,
  express.raw({ type: "application/json" }),
  webHookController.handleRazorpayWebhook.bind(webHookController)
);

export default router;