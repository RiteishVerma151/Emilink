import Apikeys from "../models/Apikeys.js";
import User from "../models/User.js";
import argon2 from "argon2";
import { PLANS } from "../config/plans.js";

export const checkApiKey = async (req, res, next) => {
  try {
    const apiKey = req.headers["api-key"];

    if (!apiKey) {
      return res.status(401).json({
        success: false,
        message: "API Key is required",
      });
    }

    if (apiKey.length <= 24) {
      return res.status(401).json({
        success: false,
        message: "Invalid API Key",
      });
    }

    const apiId = apiKey.slice(0, 24);
    const actualApiKey = apiKey.slice(24);

    const keyObj = await Apikeys.findById(apiId).select("+key");

    if (!keyObj) {
      return res.status(401).json({
        success: false,
        message: "Invalid API Key",
      });
    }

    const isValid = await argon2.verify(keyObj.key, actualApiKey);

    if (!isValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid API Key",
      });
    }

    const user = await User.findById(keyObj.user).select(
      "subscription.plan usage.apiRequests",
    );

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User not found",
      });
    }

    const plan = PLANS[user.subscription.plan];

    if (!plan) {
      return res.status(403).json({
        success: false,
        message: "Invalid subscription plan",
      });
    }

    const maxApiRequests = plan.monthlyLimits.maxApiRequests;

    if (user.usage.apiRequests >= maxApiRequests) {
      return res.status(429).json({
        success: false,
        message: "Monthly API request limit reached",
        limit: maxApiRequests,
        used: user.usage.apiRequests,
      });
    }

    await User.findOneAndUpdate(
      {
        _id: keyObj.user,
        "usage.apiRequests": {
          $lt: maxApiRequests,
        },
      },
      {
        $inc: {
          "usage.apiRequests": 1,
        },
      },
    );

    req.user = keyObj.user;

    next();
  } catch (error) {
    console.log(error);

    return res.status(401).json({
      success: false,
      message: "Invalid Api Key",
    });
  }
};