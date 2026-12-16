import express from "express";
import { verifyToken } from "../middlewares/authMiddleware.js";

import {
  getCheckoutDetails,
  createRazorpayOrder,
  verifyRazorpayPayment,
  redeemReferralPlan,
} from "../controllers/subscriptionController.js";

const router = express.Router();

router.get("/checkout/:planName", verifyToken, getCheckoutDetails);

router.post("/create-order", verifyToken, createRazorpayOrder);

router.post("/verify-payment", verifyToken, verifyRazorpayPayment);

router.post("/redeem/:plan", verifyToken, redeemReferralPlan);

export default router;
