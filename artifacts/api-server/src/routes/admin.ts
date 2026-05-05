import { Router } from "express";
import { User } from "../models/User";
import { Order } from "../models/Order";
import { Product } from "../models/Product";
import { requireAdmin } from "../lib/auth";

const router = Router();

// GET /api/admin/stats
router.get("/admin/stats", requireAdmin, async (req, res) => {
  try {
    const [totalUsers, totalProducts, totalOrders, orders] = await Promise.all([
      User.countDocuments({ role: "user" }),
      Product.countDocuments(),
      Order.countDocuments(),
      Order.find()
        .populate("user", "name email phone")
        .populate("items.product")
        .sort({ createdAt: -1 }),
    ]);

    const totalRevenue = orders
      .filter((o) => o.paymentStatus === "paid")
      .reduce((sum, o) => sum + o.total, 0);

    const ordersByStatus: Record<string, number> = {};
    for (const order of orders) {
      ordersByStatus[order.status] = (ordersByStatus[order.status] || 0) + 1;
    }

    const recentOrders = orders.slice(0, 10);

    res.json({
      totalOrders,
      totalRevenue,
      totalUsers,
      totalProducts,
      recentOrders,
      ordersByStatus,
    });
  } catch (err) {
    req.log.error({ err }, "Admin stats error");
    res.status(500).json({ error: "ServerError", message: "Internal server error" });
  }
});

// GET /api/admin/users
router.get("/admin/users", requireAdmin, async (req, res) => {
  try {
    const users = await User.find().select("-password").sort({ createdAt: -1 });
    res.json({ users, total: users.length });
  } catch (err) {
    req.log.error({ err }, "List users error");
    res.status(500).json({ error: "ServerError", message: "Internal server error" });
  }
});

export default router;
