import { Router } from "express";
import { Review } from "../models/Review";
import { requireAuth } from "../lib/auth";

const router = Router();

// GET /api/products/:id/reviews
router.get("/products/:id/reviews", async (req, res) => {
  try {
    const reviews = await Review.find({ product: req.params.id })
      .populate("user", "name email")
      .sort({ createdAt: -1 });

    const total = reviews.length;
    const averageRating =
      total > 0
        ? Math.round((reviews.reduce((sum, r) => sum + r.rating, 0) / total) * 10) / 10
        : 0;

    res.json({ reviews, total, averageRating });
  } catch (err) {
    req.log.error({ err }, "Get reviews error");
    res.status(500).json({ error: "ServerError", message: "Internal server error" });
  }
});

// POST /api/products/:id/reviews
router.post("/products/:id/reviews", requireAuth, async (req, res) => {
  try {
    const { rating, comment } = req.body;

    if (!rating || rating < 1 || rating > 5) {
      res.status(400).json({ error: "ValidationError", message: "Rating must be between 1 and 5" });
      return;
    }

    const existing = await Review.findOne({ product: req.params.id, user: req.user!._id });
    if (existing) {
      res.status(400).json({ error: "DuplicateError", message: "You have already reviewed this product" });
      return;
    }

    const review = await Review.create({
      product: req.params.id,
      user: req.user!._id,
      rating,
      comment,
    });

    await review.populate("user", "name email");
    res.status(201).json(review);
  } catch (err) {
    req.log.error({ err }, "Create review error");
    res.status(500).json({ error: "ServerError", message: "Internal server error" });
  }
});

// DELETE /api/reviews/:reviewId
router.delete("/reviews/:reviewId", requireAuth, async (req, res) => {
  try {
    const review = await Review.findById(req.params.reviewId);
    if (!review) {
      res.status(404).json({ error: "NotFound", message: "Review not found" });
      return;
    }

    const isOwner = String(review.user) === String(req.user!._id);
    const isAdmin = req.user!.role === "admin";

    if (!isOwner && !isAdmin) {
      res.status(403).json({ error: "Forbidden", message: "Cannot delete this review" });
      return;
    }

    await review.deleteOne();
    res.json({ success: true, message: "Review deleted" });
  } catch (err) {
    req.log.error({ err }, "Delete review error");
    res.status(500).json({ error: "ServerError", message: "Internal server error" });
  }
});

export default router;
