import express from "express";
import { addToCart, getCarts, deleteShopCart, clearAllCarts } from "../Controllers/cart.controller.js";
import { protectroute } from "../Middleware/auth.middleware.js";

const router = express.Router();

router.post("/add", protectroute, addToCart);
router.get("/", protectroute, getCarts);
router.delete("/:shopId", protectroute, deleteShopCart);
router.delete("/", protectroute, clearAllCarts);

export default router;


