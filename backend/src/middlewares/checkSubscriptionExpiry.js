import User from "../models/User.js";

export const checkSubscriptionExpiryMiddleware = async (req, res, next) => {
  try {
    const userId = req.user;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const now = new Date();

    await User.updateOne(
      {
        _id: userId,
        "subscription.plan": { $in: ["STANDARD", "PREMIUM"] },
        "subscription.endDate": { $lte: now },
      },
      {
        $set: {
          "subscription.plan": "BASIC",
          "subscription.startDate": null,
          "subscription.endDate": null,
        },
      },
    );

    next();
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Subscription verification failed",
    });
  }
};
