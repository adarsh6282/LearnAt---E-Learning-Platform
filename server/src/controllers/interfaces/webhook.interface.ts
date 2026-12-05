import { Request, Response } from "express";

export interface IWebhookController {
  handleRazorpayWebhook(
    req: Request,
    res: Response
  ): Promise<void>;
}