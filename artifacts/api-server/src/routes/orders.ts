import { Router } from "express";
import { Order } from "../models/Order";
import { Cart } from "../models/Cart";
import { Product } from "../models/Product";
import { requireAuth, requireAdmin } from "../lib/auth";
import { sendOrderNotification } from "../lib/whatsapp";

const router = Router();

// GET /api/orders
router.get("/orders", requireAuth, async (req, res) => {
  try {
    const filter: Record<string, unknown> = {};
    if (req.user!.role !== "admin") {
      filter.user = req.user!._id;
    }

    const orders = await Order.find(filter)
      .populate("user", "name email phone")
      .populate("items.product")
      .sort({ createdAt: -1 });

    res.json({ orders, total: orders.length });
  } catch (err) {
    req.log.error({ err }, "List orders error");
    res.status(500).json({ error: "ServerError", message: "Internal server error" });
  }
});

// GET /api/orders/:id
router.get("/orders/:id", requireAuth, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate("user", "name email phone")
      .populate("items.product");

    if (!order) {
      res.status(404).json({ error: "NotFound", message: "Order not found" });
      return;
    }

    // Non-admins can only see their own orders
    if (req.user!.role !== "admin" && String(order.user) !== String(req.user!._id)) {
      res.status(403).json({ error: "Forbidden", message: "Access denied" });
      return;
    }

    res.json(order);
  } catch (err) {
    req.log.error({ err }, "Get order error");
    res.status(500).json({ error: "ServerError", message: "Internal server error" });
  }
});

// POST /api/orders
router.post("/orders", requireAuth, async (req, res) => {
  try {
    const { shippingAddress, paymentId, razorpayOrderId, razorpaySignature } = req.body;

    if (!shippingAddress) {
      res.status(400).json({ error: "ValidationError", message: "Shipping address is required" });
      return;
    }

    // Get cart
    const cart = await Cart.findOne({ user: req.user!._id }).populate("items.product");
    if (!cart || cart.items.length === 0) {
      res.status(400).json({ error: "ValidationError", message: "Cart is empty" });
      return;
    }

    // Build order items and calculate total
    let total = 0;
    const orderItems: { product: any; quantity: number; price: number }[] = [];

    for (const item of cart.items) {
      const product = item.product as any;
      if (!product) continue;
      const price = product.price;
      total += price * item.quantity;
      orderItems.push({ product: product._id, quantity: item.quantity, price });
    }

    const order = await Order.create({
      user: req.user!._id,
      items: orderItems,
      total,
      shippingAddress,
      paymentId,
      razorpayOrderId,
      razorpaySignature,
      paymentStatus: paymentId ? "paid" : "pending",
      status: paymentId ? "confirmed" : "pending",
    });

    // Clear cart after order
    await Cart.findOneAndUpdate({ user: req.user!._id }, { items: [] });

    // Send WhatsApp notification to admin
    const populatedOrder = await Order.findById(order._id).populate("items.product");
    if (populatedOrder) {
      const notifItems = populatedOrder.items.map((item) => ({
        name: (item.product as any)?.name || "Unknown",
        quantity: item.quantity,
        price: item.price,
      }));

      sendOrderNotification({
        orderId: String(order._id),
        customerName: req.user!.name,
        address: shippingAddress,
        items: notifItems,
        total,
      }).catch((err) => req.log.error({ err }, "WhatsApp notification failed"));
    }

    await order.populate("user", "name email phone");
    await order.populate("items.product");

    res.status(201).json(order);
  } catch (err) {
    req.log.error({ err }, "Create order error");
    res.status(500).json({ error: "ServerError", message: "Internal server error" });
  }
});

// PUT /api/orders/:id/status (admin)
router.put("/orders/:id/status", requireAdmin, async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled"];
    if (!validStatuses.includes(status)) {
      res.status(400).json({ error: "ValidationError", message: "Invalid status" });
      return;
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    )
      .populate("user", "name email phone")
      .populate("items.product");

    if (!order) {
      res.status(404).json({ error: "NotFound", message: "Order not found" });
      return;
    }

    res.json(order);
  } catch (err) {
    req.log.error({ err }, "Update order status error");
    res.status(500).json({ error: "ServerError", message: "Internal server error" });
  }
});

export default router;
