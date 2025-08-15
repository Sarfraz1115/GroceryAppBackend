import express from "express";
import { searchAll } from "../Controllers/search.controller.js";

const router = express.Router();

router.get("/all", searchAll);

export default router;


