import dotenv from "dotenv";
dotenv.config();
import express from "express";
import connectDb from "./src/config/db.js";
import authRouter from "./src/routers/authRoutes.js";
import urlsRouter from "./src/routers/urlsRoutes.js";
import analyticsRouter from "./src/routers/analyticsRoutes.js";
import redirectRouter from "./src/routers/redirectRoutes.js";
import apiKeysRouter from "./src/routers/apiKeysRoutes.js";
import plansRouter from "./src/routers/plansRoutes.js";
import cookieParser from "cookie-parser";
import subscriptionRouter from "./src/routers/subscriptionRoutes.js";
import { verifyToken } from "./src/middlewares/authMiddleware.js";
import { checkApiKey } from "./src/middlewares/checkApiKeyMiddleware.js";
import cors from "cors";
import { handleRazorpayWebhook } from "./src/controllers/subscriptionController.js";
import { startSubscriptionExpiry } from "./src/jobs/subscriptionExpiry.job.js";
import { checkSubscriptionExpiryMiddleware } from "./src/middlewares/checkSubscriptionExpiry.js";

const app = express();

app.set("trust proxy", 1);

app.post(
  "/subscription/webhook",
  express.raw({ type: "application/json" }),
  handleRazorpayWebhook,
);

dotenv.config();

app.use(
  cors({
    origin: ["http://localhost:5173", "https://emilink.vercel.app"],
    credentials: true,
  }),
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(cookieParser());

app.use("/auth", authRouter);
app.use("/url", verifyToken, checkSubscriptionExpiryMiddleware, urlsRouter);
app.use(
  "/analytics",
  verifyToken,
  checkSubscriptionExpiryMiddleware,
  analyticsRouter,
);
app.use("/plans", plansRouter);

app.use("/subscription", subscriptionRouter);

app.use(
  "/apiKey",
  verifyToken,
  checkSubscriptionExpiryMiddleware,
  apiKeysRouter,
);

app.use("/api/url", checkApiKey, checkSubscriptionExpiryMiddleware, urlsRouter);
app.use(
  "/api/analytics",
  checkApiKey,
  checkSubscriptionExpiryMiddleware,
  analyticsRouter,
);

app.use("/r", redirectRouter);

const startServer = async () => {
  try {
    await connectDb();

    startSubscriptionExpiry();
    console.log("Database Connected Successfully");
    app.listen(process.env.PORT, () => {
      console.log(
        `Listening on PORT http://localhost:${process.env.PORT}/auth`,
      );
    });
  } catch (error) {
    console.log(error);
    process.exit(1);
  }
};

startServer();
