import { PLANS } from "../config/plans.js";

export const getPlansDetails = (req,res) => {
    return res.status(200).json({
      success: true,
      plans: PLANS,
    });
};
