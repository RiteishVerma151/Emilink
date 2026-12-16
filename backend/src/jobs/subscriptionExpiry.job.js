
import cron from "node-cron";
import User from "../models/User.js";

export const checkSubscriptionExpiry = async () => {
  try {
    const now = new Date();

    const result = await User.updateMany(
      {
        "subscription.plan": { $in: ["STANDARD", "PREMIUM"] },
        "subscription.endDate": { $lte: now },
      },
      {
        $set: {
          "subscription.plan": "BASIC",
          "subscription.startDate": null,
          "subscription.endDate": null,
        },
      }
    );

    console.log(
      `Subscription expiry check completed. Downgraded users: ${result.modifiedCount}`
    );
  } catch (error) {
    console.error("Subscription expiry error:", error);
  }
};

export const startSubscriptionExpiry = () => {
  checkSubscriptionExpiry();

  cron.schedule(
    "38 16 * * *",
    () => {
      checkSubscriptionExpiry();
    },
    {
      timezone: "Asia/Kolkata",
    }
  );

  console.log("Subscription expiry cron job started.");
};
