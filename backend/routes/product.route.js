import express from "express";
import {
  createProduct,
  getAllProducts,
  getProductById,
  deleteProduct,
} from "../controllers/product.controller.js";

import { protectRoute } from "../middlewares/auth.middleware.js";
import upload from "../middlewares/uploadMulter.middleware.js";
import { isAdmin } from "../middlewares/role.middleware.js";
const router = express.Router();

// Must be logged in as admin to create and delete
router.post("/", protectRoute, isAdmin, upload.array("images", 5), createProduct);
router.delete("/:id", protectRoute, isAdmin, deleteProduct);

// Public routes
router.get("/", getAllProducts);
router.get("/:id", getProductById);




export default router;
