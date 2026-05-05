import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import productsRouter from "./products";
import cartRouter from "./cart";
import ordersRouter from "./orders";
import paymentsRouter from "./payments";
import adminRouter from "./admin";
import usersRouter from "./users";
import reviewsRouter from "./reviews";

const router: IRouter = Router();

// Root endpoint
router.get("/", (_req, res) => {
  res.json({ 
    message: "Kamla Poojan Bhandar API Server",
    status: "running",
    endpoints: [
      "/api/healthz",
      "/api/auth",
      "/api/products",
      "/api/cart",
      "/api/orders",
      "/api/payments",
      "/api/admin",
      "/api/users",
      "/api/reviews"
    ]
  });
});

router.use(healthRouter);
router.use(authRouter);
router.use(productsRouter);
router.use(cartRouter);
router.use(ordersRouter);
router.use(paymentsRouter);
router.use(adminRouter);
router.use(usersRouter);
router.use(reviewsRouter);

export default router;
