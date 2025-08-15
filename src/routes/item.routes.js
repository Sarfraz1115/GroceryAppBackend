import express from "express";
import {
  getItems,
  AddnewItems,
  assignCategoryItemsToShop,
  getShopItems,
  updateShopItems,
  updateShopItemImage,
  deleteShopItem
} from "../Controllers/items.controller.js";

const router = express.Router();
import multer from "multer";
const storage = multer.memoryStorage();
const upload = multer({ storage });


router.get("/:category", getItems);
router.post("/assign-category-items", assignCategoryItemsToShop);
router.get("/shop/:shopId", getShopItems);
router.post("/shop/update", updateShopItems);
router.post("/AddNewItem", upload.single("file"), AddnewItems);
router.post("/shop/update-image/:itemId", upload.single("file"), updateShopItemImage);
router.delete("/shop/:shopId/item/:itemId", deleteShopItem);

export default router;