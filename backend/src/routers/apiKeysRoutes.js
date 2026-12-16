import { Router } from "express";
import { deleteApiKey, generateApiKey, getApiKeys } from "../controllers/apiKeysController.js";

const router = Router();

router.get("/",getApiKeys)
router.post("/",generateApiKey);
router.delete("/:id",deleteApiKey);

export default router;