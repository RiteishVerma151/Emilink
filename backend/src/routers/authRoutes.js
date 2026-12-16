import {Router} from "express";
import { getMe, loginUser, logoutUser, registerUser, resetPassword, sendValidEmail, verifyEmail, verifyRefreshToken } from "../controllers/authController.js";
import { verifyToken } from "../middlewares/authMiddleware.js";
import { googleAuth, googleCallback } from "../controllers/googleAuthController.js";

const router = Router();


router.post("/register", registerUser);

router.post("/login",loginUser)

router.post("/logout",logoutUser)

router.get("/google", googleAuth);
router.get("/google/callback", googleCallback);

router.post("/verifyRefreshToken",verifyRefreshToken)

router.post("/verifyEmail",verifyEmail)

router.post("/sendValidEmail",sendValidEmail)

router.post("/resetPassword",resetPassword)

router.get("/me",verifyToken,getMe)

export default router;
