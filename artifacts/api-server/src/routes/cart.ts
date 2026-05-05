import { Router } from "express";
import { Cart } from "../models/Cart";
import { Product } from "../models/Product";
import { requireAuth } from "../lib/auth";

const router = Router();

function formatCart(cart: Awaited<ReturnType<typeof Cart.findOne>> & { items: any[] } | null) {
  if (!cart) return { items: [], total: 0, itemCount: 0 };
  let total = 0;
  let itemCount = 0;
  const items = cart.items.map((item: any) => {
    const product = item.product;
    const subtotal = product.price * item.quantity;
    total += subtotal;
    itemCount += item.quantity;
    return { product, quantity: item.quantity };
  });
  return { items, total, itemCount };
}

// GET /api/cart
router.get("/cart", requireAuth, async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user!._id }).populate("items.product");
    res.json(formatCart(cart as any));
  } catch (err) {
    req.log.error({ err }, "Get cart error");
    res.status(500).json({ error: "ServerError", message: "Internal server error" });
  }
});

// POST /api/cart
router.post("/cart", requireAuth, async (req, res) => {
  try {
    const { productId, quantity } = req.body;
    if (!productId || !quantity || quantity < 1) {
      res.status(400).json({ error: "ValidationError", message: "productId and quantity are required" });
      return;
    }

    const product = await Product.findById(productId);
    if (!product) {
      res.status(404).json({ error: "NotFound", message: "Product not found" });
      return;
    }

    let cart = await Cart.findOne({ user: req.user!._id });
    if (!cart) {
      cart = await Cart.create({ user: req.user!._id, items: [] });
    }

    const existingItem = cart.items.find((item: any) => String(item.product) === productId);
    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      cart.items.push({ product: product._id, quantity } as any);
    }

    await cart.save();
    await cart.populate("items.product");
    res.json(formatCart(cart as any));
  } catch (err) {
    req.log.error({ err }, "Add to cart error");
    res.status(500).json({ error: "ServerError", message: "Internal server error" });
  }
});

// PUT /api/cart/:productId
router.put("/cart/:productId", requireAuth, async (req, res) => {
  try {
    const { quantity } = req.body;
    if (!quantity || quantity < 1) {
      res.status(400).json({ error: "ValidationError", message: "Quantity must be at least 1" });
      return;
    }

    const cart = await Cart.findOne({ user: req.user!._id });
    if (!cart) {
      res.status(404).json({ error: "NotFound", message: "Cart not found" });
      return;
    }

    const item = cart.items.find((i: any) => String(i.product) === req.params.productId);
    if (!item) {
      res.status(404).json({ error: "NotFound", message: "Item not in cart" });
      return;
    }

    item.quantity = quantity;
    await cart.save();
    await cart.populate("items.product");
    res.json(formatCart(cart as any));
  } catch (err) {
    req.log.error({ err }, "Update cart item error");
    res.status(500).json({ error: "ServerError", message: "Internal server error" });
  }
});

// DELETE /api/cart/:productId
router.delete("/cart/:productId", requireAuth, async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user!._id });
    if (!cart) {
      res.status(404).json({ error: "NotFound", message: "Cart not found" });
      return;
    }

    cart.items = cart.items.filter((i: any) => String(i.product) !== req.params.productId) as any;
    await cart.save();
    await cart.populate("items.product");
    res.json(formatCart(cart as any));
  } catch (err) {
    req.log.error({ err }, "Remove from cart error");
    res.status(500).json({ error: "ServerError", message: "Internal server error" });
  }
});

// DELETE /api/cart
router.delete("/cart", requireAuth, async (req, res) => {
  try {
    await Cart.findOneAndUpdate({ user: req.user!._id }, { items: [] });
    res.json({ success: true, message: "Cart cleared" });
  } catch (err) {
    req.log.error({ err }, "Clear cart error");
    res.status(500).json({ error: "ServerError", message: "Internal server error" });
  }
});

export default router;
