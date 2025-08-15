import express from "express";
import { protectroute } from "../Middleware/auth.middleware.js";
import { getNearbyShops } from "../Controllers/getnearbyshops.controller.js";

const router = express.Router();

router.get("/nearby", protectroute, getNearbyShops);

export default router;