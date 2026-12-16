import { Router } from "express";
import {
  createShortUrl,
  deleteUrlById,
  getAllUrlsByUserId,
  getUrlById,
  updateUrlByUrlId,
} from "../controllers/urlsController.js";
import { checkplanMiddleware } from "../middlewares/checkplanMiddleware.js";

const router = Router();

router.post(
  "/",
  checkplanMiddleware("CREATE_URL"),
  createShortUrl,
);
router.get("/", getAllUrlsByUserId);
router.get("/:id",getUrlById);
router.patch(
  "/:urlId",
  checkplanMiddleware("UPDATE_URL"),
  updateUrlByUrlId,
);
router.delete("/:urlId", deleteUrlById);

export default router;
