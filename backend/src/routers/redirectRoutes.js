import { Router } from "express"
import { redirectToShortUrl, verifyAndRedirect } from "../controllers/redirectController.js";

const router = Router();

router.get("/:shortCode",redirectToShortUrl)
router.post("/verifyShortUrl",verifyAndRedirect)


export default router