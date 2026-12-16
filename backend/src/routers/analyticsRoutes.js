import { Router } from "express";
import { checkplanMiddleware } from "../middlewares/checkplanMiddleware.js";

import {
  exportAnalyticsCSV,
  getAnalyticsById,
  getTimeSeriesData,
} from "../controllers/analyticsController.js";

const router = Router();

router.get(
  "/:urlId",
  checkplanMiddleware("ANALYTICS_URL"),
  getAnalyticsById,
);

router.get("/timeSeries/:urlId", getTimeSeriesData);

router.get(
  "/csvExport/:urlId",
  checkplanMiddleware("CSV_EXPORT"),
  exportAnalyticsCSV,
);

export default router;
