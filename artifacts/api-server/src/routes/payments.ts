import { Router } from "express";
import Razorpay from "razorpay";
import crypto from "crypto";
import { requireAuth } from "../lib/auth";

const router = Router();

let razorpay: Razorpay | null = null;

try {
  razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID || "pk_test_dummy",
    key_secret: process.env.RAZORPAY_KEY_SECRET || "sk_test_dummy",
  });
} catch (err) {
  console.warn("Razorpay not configured, payment endpoints will not work");
}

// POST /api/payments/create-order
router.post("/payments/create-order", requireAuth, async (req, res) => {
  try {
    const { amount } = req.body;
    if (!amount || amount <= 0) {
      res.status(400).json({ error: "ValidationError", message: "Amount is required and must be positive" });
      return;
    }

    const options = {
      amount: Math.round(amount * 100), // Razorpay takes paise
      currency: "INR",
      receipt: `receipt_${Date.now()}`,
    };

    const order = await razorpay.orders.create(options);

    res.json({
      id: order.id,
      amount: order.amount,
      currency: order.currency,
      key: process.env.RAZORPAY_KEY_ID,
    });
  } catch (err) {
    req.log.error({ err }, "Create payment order error");
    res.status(500).json({ error: "ServerError", message: "Failed to create payment order" });
  }
});

// POST /api/payments/verify
router.post("/payments/verify", requireAuth, async (req, res) => {
  try {
    const { razorpayOrderId, razorpayPaymentId, razorpaySignature } = req.body;

    if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
      res.status(400).json({ error: "ValidationError", message: "Payment details are required" });
      return;
    }

    const body = razorpayOrderId + "|" + razorpayPaymentId;
    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET || "")
      .update(body)
      .digest("hex");

    if (expectedSignature !== razorpaySignature) {
      res.status(400).json({ error: "PaymentError", message: "Payment verification failed" });
      return;
    }

    res.json({ success: true, paymentId: razorpayPaymentId });
  } catch (err) {
    req.log.error({ err }, "Verify payment error");
    res.status(500).json({ error: "ServerError", message: "Payment verification failed" });
  }
});

export default router;
