import { Request, Response } from "express";
import { IWebhookController } from "../interfaces/webhook.interface";
import { IAuthService } from "../../services/interfaces/auth.services";
import { verifySignature } from "../../utils/verifySignature";

export class WebhookController implements IWebhookController {

  constructor(
    private _authService: IAuthService
  ) {}

  async handleRazorpayWebhook(
    req: Request,
    res: Response
  ): Promise<void> {

    const signature = req.get("x-razorpay-signature");
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET;

    if (!secret) {
      res.sendStatus(500);
      return;
    }

    if (!signature || !Buffer.isBuffer(req.body)) {
      res.sendStatus(400);
      return;
    }

    const isValid = verifySignature(
      req.body,
      signature,
      secret
    );

    if (!isValid) {
      res.status(401).json({
        message: "Invalid webhook signature",
      });
      return;
    }

    try {

      const event = JSON.parse(
        req.body.toString("utf8")
      );

      switch (event.event) {

        case "payment.captured": {

          const payment = event.payload?.payment?.entity;

          if (
            !payment ||
            !payment.order_id ||
            !payment.id ||
            !Number.isSafeInteger(payment.amount) ||
            payment.amount <= 0 ||
            payment.currency !== "INR" ||
            payment.status !== "captured"
          ) {
            res.sendStatus(400);
            return;
          }

          await this._authService.processSuccessfulPayment({
            razorpayOrderId: payment.order_id,
            razorpayPaymentId: payment.id,
            amount: payment.amount,
            currency: payment.currency,
          });

          break;
        }

        default:
          console.log("Ignored event:", event.event);
      }

      res.sendStatus(200);

    } catch (error) {

      console.error("Webhook processing failed:", error);

      res.sendStatus(500);
    }
  }
}