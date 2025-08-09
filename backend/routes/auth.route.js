import express from "express";
import { login, logout, signup, refreshToken, getProfile ,verifyEmail} from "../controllers/auth.controller.js";
import { protectRoute } from "../middlewares/auth.middleware.js";
import upload from "../middlewares/uploadMulter.middleware.js";
const router = express.Router();
// router.post("/signup", upload.single("avatar"), signup);
router.post("/signup", signup);
router.post("/login", login);
router.post("/refresh-token", refreshToken);

router.post("/logout", protectRoute, logout);
router.get("/profile", protectRoute, getProfile);
router.get("/verify-email", verifyEmail);
router.post("/refresh-token", refreshToken);

export default router;