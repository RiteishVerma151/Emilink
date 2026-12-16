import { Router } from "express";
import { getPlansDetails } from "../controllers/plansController.js";

const router = Router()

router.get("/",getPlansDetails)

export default router