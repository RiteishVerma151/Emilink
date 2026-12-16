import User from "../models/User.js";
import Payment from "../models/Payment.js";
import { PLANS } from "../config/plans.js";
import Razorpay from "razorpay";
import crypto from "crypto";

const PLAN_HIERARCHY = {
  BASIC: 0,
  STANDARD: 1,
  PREMIUM: 2,
};

const DAY_IN_MS = 24 * 60 * 60 * 1000;

const getCheckoutData = (user, selectedPlan) => {
  if (!PLANS[selectedPlan]) {
    return { error: "Invalid plan selected" };
  }

  if (selectedPlan === "BASIC") {
    return { error: "BASIC plan does not require payment" };
  }

  const now = new Date();

  const storedPlan = user.subscription.plan || "BASIC";
  const storedEndDate = user.subscription.endDate;

  const isActive =
    storedPlan !== "BASIC" &&
    storedEndDate &&
    new Date(storedEndDate) > now;

  const currentPlan = isActive ? storedPlan : "BASIC";

  if (selectedPlan === currentPlan) {
    return { error: "You are already subscribed to this plan" };
  }

  if (PLAN_HIERARCHY[selectedPlan] < PLAN_HIERARCHY[currentPlan]) {
    return { error: "Downgrade is not allowed" };
  }

  const planPrice = PLANS[selectedPlan].price;
  const durationDays = PLANS[selectedPlan].durationDays;

  let remainingCredit = 0;
  let remainingDays = 0;

  if (currentPlan === "STANDARD" && selectedPlan === "PREMIUM") {
    const remainingTime =
      new Date(storedEndDate).getTime() - now.getTime();

    remainingDays = Math.ceil(remainingTime / DAY_IN_MS);

    remainingCredit =
      (PLANS.STANDARD.price * remainingTime) /
      (PLANS.STANDARD.durationDays * DAY_IN_MS);

    remainingCredit = Number(remainingCredit.toFixed(2));
  }

  const payableAmount = Number(
    (planPrice - remainingCredit).toFixed(2),
  );

  const startDate = now;

  const endDate = new Date(
    now.getTime() + durationDays * DAY_IN_MS,
  );

  return {
    checkout: {
      username: user.username,
      currentPlan,
      selectedPlan,
      currency: "INR",
      planPrice,
      remainingCredit,
      payableAmount,
      remainingDays,
      durationDays,
      startDate,
      endDate,
    },
  };
};

export const getCheckoutDetails = async (req, res) => {
  try {
    const selectedPlan = req.params.planName.toUpperCase();

    const user = await User.findById(req.user);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const result = getCheckoutData(user, selectedPlan);

    if (result.error) {
      return res.status(400).json({
        success: false,
        message: result.error,
      });
    }

    return res.status(200).json({
      success: true,
      message: "Checkout details generated successfully",
      checkout: result.checkout,
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

export const createRazorpayOrder = async (req, res) => {
  try {
    const selectedPlan = req.body.planName?.toUpperCase();

    const user = await User.findById(req.user);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const result = getCheckoutData(user, selectedPlan);

    if (result.error) {
      return res.status(400).json({
        success: false,
        message: result.error,
      });
    }

    if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
      return res.status(500).json({
        success: false,
        message: "Razorpay keys are missing",
      });
    }

    const checkout = result.checkout;

    const razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });

    const amount = Math.round(checkout.payableAmount * 100);

    const order = await razorpay.orders.create({
      amount,
      currency: "INR",
      receipt: `sub_${Date.now()}`,
      notes: {
        userId: user._id.toString(),
        plan: selectedPlan,
      },
    });

    await Payment.create({
      user: user._id,
      plan: selectedPlan,
      currentPlan: checkout.currentPlan,
      razorpayOrderId: order.id,
      amount: order.amount,
      currency: order.currency,
      planPrice: checkout.planPrice,
      remainingCredit: checkout.remainingCredit,
      durationDays: checkout.durationDays,
      startDate: checkout.startDate,
      endDate: checkout.endDate,
    });

    return res.status(201).json({
      success: true,
      message: "Razorpay order created successfully",
      order: {
        orderId: order.id,
        amount: order.amount,
        currency: order.currency,
        keyId: process.env.RAZORPAY_KEY_ID,
        plan: checkout.selectedPlan,
      },
    });
  } catch (error) {
    console.log("Create Order Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create payment order",
    });
  }
};

export const verifyRazorpayPayment = async (req, res) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = req.body;

    if (
      !razorpay_order_id ||
      !razorpay_payment_id ||
      !razorpay_signature
    ) {
      return res.status(400).json({
        success: false,
        message: "Payment details are missing",
      });
    }

    const payment = await Payment.findOne({
      razorpayOrderId: razorpay_order_id,
      user: req.user,
    });

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "Payment order not found",
      });
    }

    if (payment.status === "SUCCESS") {
      return res.status(200).json({
        success: true,
        message: "Payment already verified",
      });
    }

    const generatedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${payment.razorpayOrderId}|${razorpay_payment_id}`)
      .digest("hex");

    const signatureBuffer = Buffer.from(generatedSignature);
    const receivedSignatureBuffer = Buffer.from(razorpay_signature);

    if (
      signatureBuffer.length !== receivedSignatureBuffer.length ||
      !crypto.timingSafeEqual(
        signatureBuffer,
        receivedSignatureBuffer,
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment signature",
      });
    }

    const razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });

    const paymentDetails = await razorpay.payments.fetch(
      razorpay_payment_id,
    );

    if (
      paymentDetails.order_id !== payment.razorpayOrderId ||
      paymentDetails.amount !== payment.amount ||
      paymentDetails.currency !== payment.currency ||
      paymentDetails.status !== "captured"
    ) {
      return res.status(400).json({
        success: false,
        message: "Payment is not captured or details do not match",
      });
    }

    const user = await User.findById(req.user);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    user.subscription.plan = payment.plan;
    user.subscription.startDate = payment.startDate;
    user.subscription.endDate = payment.endDate;

    await user.save();

    payment.razorpayPaymentId = razorpay_payment_id;
    payment.status = "SUCCESS";

    await payment.save();

    return res.status(200).json({
      success: true,
      message: "Payment verified and subscription activated",
      subscription: {
        plan: user.subscription.plan,
        startDate: user.subscription.startDate,
        endDate: user.subscription.endDate,
      },
    });
  } catch (error) {
    console.log("Payment Verification Error:", error);

    return res.status(500).json({
      success: false,
      message: "Payment verification failed",
    });
  }
};

export const handleRazorpayWebhook = async (req, res) => {
  try {
    console.log("webhook triggered")
    const webhookSignature = req.headers["x-razorpay-signature"];

    if (!webhookSignature || !Buffer.isBuffer(req.body)) {
      return res.status(400).json({
        success: false,
        message: "Invalid webhook request",
      });
    }

    const generatedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_WEBHOOK_SECRET)
      .update(req.body)
      .digest("hex");

    const generatedBuffer = Buffer.from(generatedSignature);
    const receivedBuffer = Buffer.from(webhookSignature);

    if (
      generatedBuffer.length !== receivedBuffer.length ||
      !crypto.timingSafeEqual(generatedBuffer, receivedBuffer)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid webhook signature",
      });
    }

    const event = JSON.parse(req.body.toString("utf8"));

    if (event.event !== "payment.captured") {
      return res.status(200).json({
        success: true,
        message: "Event ignored",
      });
    }

    const capturedPayment = event.payload.payment.entity;

    if (
      capturedPayment.status !== "captured" ||
      capturedPayment.captured !== true
    ) {
      return res.status(200).json({
        success: true,
        message: "Payment is not captured",
      });
    }

    const payment = await Payment.findOne({
      razorpayOrderId: capturedPayment.order_id,
      amount: capturedPayment.amount,
      currency: capturedPayment.currency,
    });

    if (!payment) {
      console.log("Webhook payment record not found:", capturedPayment.order_id);

      return res.status(200).json({
        success: true,
        message: "Payment record not found",
      });
    }

    if (payment.status === "SUCCESS") {
      return res.status(200).json({
        success: true,
        message: "Payment already processed",
      });
    }

    const user = await User.findById(payment.user);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    user.subscription.plan = payment.plan;
    user.subscription.startDate = payment.startDate;
    user.subscription.endDate = payment.endDate;

    await user.save();

    payment.razorpayPaymentId = capturedPayment.id;
    payment.status = "SUCCESS";

    await payment.save();

    return res.status(200).json({
      success: true,
      message: "Webhook processed successfully",
    });
  } catch (error) {
    console.log("Razorpay Webhook Error:", error);

    return res.status(500).json({
      success: false,
      message: "Webhook processing failed",
    });
  }
};

export const redeemReferralPlan = async (req, res) => {
  try {
    const userId = req.user;
    const { plan } = req.params;

    const redeemPlans = {
      STANDARD: 500,
      PREMIUM: 1500,
    };

    const requiredPoints = redeemPlans[plan];

    if (!requiredPoints) {
      return res.status(400).json({
        success: false,
        message: "Invalid redemption plan",
      });
    }

    const startDate = new Date();
    const endDate = new Date(
      startDate.getTime() + 28 * 24 * 60 * 60 * 1000,
    );

    const updatedUser = await User.findOneAndUpdate(
      {
        _id: userId,
        "subscription.plan": "BASIC",
        referralPoints: { $gte: requiredPoints },
      },
      {
        $inc: {
          referralPoints: -requiredPoints,
        },
        $set: {
          "subscription.plan": plan,
          "subscription.startDate": startDate,
          "subscription.endDate": endDate,
        },
      },
      { new: true },
    ).select("subscription referralPoints");

    if (!updatedUser) {
      const user = await User.findById(userId).select(
        "subscription.plan referralPoints",
      );

      if (!user) {
        return res.status(404).json({
          success: false,
          message: "User not found",
        });
      }

      if (user.subscription?.plan !== "BASIC") {
        return res.status(400).json({
          success: false,
          message: "Only BASIC plan users can redeem referral points",
        });
      }

      if ((user.referralPoints ?? 0) < requiredPoints) {
        return res.status(400).json({
          success: false,
          message: `You need ${requiredPoints} referral points`,
        });
      }

      return res.status(409).json({
        success: false,
        message: "Redemption failed. Please try again.",
      });
    }

    return res.status(200).json({
      success: true,
      message: `${plan} plan activated for 28 days`,
      subscription: updatedUser.subscription,
      referralPoints: updatedUser.referralPoints,
    });
  } catch (error) {
    console.error("Redeem Referral Plan Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};
