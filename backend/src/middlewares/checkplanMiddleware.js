import { PLANS } from "../config/plans.js";
import Url from "../models/Url.js";
import User from "../models/User.js";

export const checkplanMiddleware = (action) => {
  return async (req, res, next) => {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: "Unauthorized",
        });
      }

      const user = await User.findById(req.user).select("-password");

      if (!user) {
        return res.status(401).json({
          success: false,
          message: "User not found",
        });
      }

      const plan = PLANS[user.subscription.plan];
      const monthlyLimits = plan.monthlyLimits;

      switch (action) {
        case "CREATE_URL":
          if (user.usage.urlsCreated >= monthlyLimits.maxUrls) {
            return res.status(403).send({
              success: false,
              message: "Monthly urls Limit exceeded. Please upgrade your plan",
            });
          }

          if (
            req.body.isProtected &&
            user.usage.protectedUrlsCreated >= monthlyLimits.maxProtectedUrls
          ) {
            return res.status(403).send({
              success: false,
              message:
                "Monthly Protected Urls Limit exceeded. Please upgrade your plan",
            });
          }

          if (
            req.body.isCustom &&
            user.usage.customShortUrlsCreated >=
              monthlyLimits.maxCustomShortUrls
          ) {
            return res.status(403).send({
              success: false,
              message:
                "Monthly Custom Urls Limit exceeded. Please upgrade your plan",
            });
          }
          break;

        case "UPDATE_URL":
          const url = await Url.findOne({
            _id: req.params.urlId,
            user: user._id,
          });

          if (!url) {
            return res.status(404).json({
              success: false,
              message: "URL not found or not of yours",
            });
          }

          if (
            req.body.isProtected &&
            url.isProtected === false &&
            user.usage.protectedUrlsCreated >= monthlyLimits.maxProtectedUrls
          ) {
            return res.status(403).send({
              success: false,
              message:
                "Monthly Protected Urls Limit exceeded. Please upgrade your plan",
            });
          }
          break;

        case "ANALYTICS_URL":
          req.analyticsDetails = {
            analyticsLevel: plan.analyticsLevel,
            analyticsCount:plan.analyticsCount,
          };
          break;

        case "CSV_EXPORT":
          req.csvDetails = {
            isAllowed : plan.csvExport.isAllowed,
            csvExportLimit: plan.csvExport.maxClickLogs,
          };
          break;

        default:
          break;
      }

      next();
    } catch (error) {
      console.log(error);
      return res
        .status(500)
        .send({ success: false, message: "Internal Server Error" });
    }
  };
};
