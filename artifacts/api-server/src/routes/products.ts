import { Router } from "express";
import { Product } from "../models/Product";
import { requireAdmin } from "../lib/auth";

const router = Router();

// GET /api/products
router.get("/products", async (req, res) => {
  try {
    const { category, search, featured } = req.query;
    const filter: Record<string, unknown> = {};

    if (category) filter.category = category;
    if (featured === "true") filter.featured = true;
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }

    const products = await Product.find(filter).sort({ createdAt: -1 });
    res.json({ products, total: products.length });
  } catch (err) {
    req.log.error({ err }, "List products error");
    res.status(500).json({ error: "ServerError", message: "Internal server error" });
  }
});

// GET /api/products/:id
router.get("/products/:id", async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      res.status(404).json({ error: "NotFound", message: "Product not found" });
      return;
    }
    res.json(product);
  } catch (err) {
    req.log.error({ err }, "Get product error");
    res.status(500).json({ error: "ServerError", message: "Internal server error" });
  }
});

// POST /api/products (admin)
router.post("/products", requireAdmin, async (req, res) => {
  try {
    const { name, description, price, originalPrice, category, imageUrl, stock, featured, discount } = req.body;

    if (!name || price == null || !category || stock == null) {
      res.status(400).json({ error: "ValidationError", message: "Name, price, category, and stock are required" });
      return;
    }

    const product = await Product.create({
      name, description, price, originalPrice, category, imageUrl, stock,
      featured: featured ?? false,
      discount: discount ?? 0,
    });

    res.status(201).json(product);
  } catch (err) {
    req.log.error({ err }, "Create product error");
    res.status(500).json({ error: "ServerError", message: "Internal server error" });
  }
});

// PUT /api/products/:id (admin)
router.put("/products/:id", requireAdmin, async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!product) {
      res.status(404).json({ error: "NotFound", message: "Product not found" });
      return;
    }
    res.json(product);
  } catch (err) {
    req.log.error({ err }, "Update product error");
    res.status(500).json({ error: "ServerError", message: "Internal server error" });
  }
});

// DELETE /api/products/:id (admin)
router.delete("/products/:id", requireAdmin, async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) {
      res.status(404).json({ error: "NotFound", message: "Product not found" });
      return;
    }
    res.json({ success: true, message: "Product deleted" });
  } catch (err) {
    req.log.error({ err }, "Delete product error");
    res.status(500).json({ error: "ServerError", message: "Internal server error" });
  }
});

export default router;
