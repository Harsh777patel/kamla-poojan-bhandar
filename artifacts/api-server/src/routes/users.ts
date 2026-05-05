import { Router } from "express";
import { requireAuth } from "../lib/auth";

const router = Router();

// PUT /api/users/profile
router.put("/users/profile", requireAuth, async (req, res) => {
  try {
    const { name, phone, address } = req.body;
    const user = req.user!;

    if (name) user.name = name;
    if (phone !== undefined) user.phone = phone;
    if (address !== undefined) user.address = address;

    await user.save();

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      address: user.address,
      role: user.role,
      createdAt: user.createdAt,
    });
  } catch (err) {
    req.log.error({ err }, "Update profile error");
    res.status(500).json({ error: "ServerError", message: "Internal server error" });
  }
});

export default router;
