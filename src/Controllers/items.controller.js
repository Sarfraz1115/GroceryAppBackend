
import Item from "../Models/items.model.js";
import cloudinary from "../lib/cloudinary.js";
import { Readable } from "stream";
import ShopItem from "../Models/shopitem.model.js";
import mongoose from "mongoose";

export const assignCategoryItemsToShop = async (req, res) => {
  try {
    const { shopId, category } = req.body;

    console.log("➡️ Assigning items for shop:", shopId);
    console.log("➡️ Category received:", category);

    if (!shopId || !category) {
      return res.status(400).json({ message: "shopId and category are required" });
    }

    const defaultItems = await Item.find({ category });

    if (defaultItems.length === 0) {
      console.log("❌ No items found for category:", category);
      return res.status(404).json({ message: "No items found for this category" });
    }
    const existingShopItems = await ShopItem.find({ shopId });
    const existingNames = existingShopItems.map(item => item.name);

    const shopItems = defaultItems
      .filter(item => !existingNames.includes(item.name))
      .map((item) => ({
        shopId,
        name: item.name,
        description: item.description,
        category: item.category,
        imageUrl: item.imageUrl,
        units: item.units,
        price: item.defaultPrice,
        mrp: item.defaultMRP || item.defaultPrice,
        available: true,
      }));

    // const shopItems = defaultItems.map((item) => ({
    //   shopId,
    //   name: item.name,
    //   description: item.description,
    //   category: item.category,
    //   imageUrl: item.imageUrl,
    //   units: item.units,
    //   price: item.defaultPrice,
    //   mrp: item.defaultMRP || item.defaultPrice,  // add this field
    //   available: true,
    // }));

    // await ShopItem.insertMany(shopItems);
    // console.log(`✅ ${shopItems.length} items assigned to shop ${shopId}`);
    // res.status(200).json({ success: true, message: "Items assigned" });
    if(shopItems.length === 0){
      return res.status(200).json({ success: true, message: "No new items to assign", items: [] });
    }
    
    const insertedItems = await ShopItem.insertMany(shopItems);
    console.log(`✅ ${insertedItems.length} items assigned to shop ${shopId}`);
    res.status(200).json({ success: true, message: "Items assigned", items: insertedItems });
  } catch (err) {
    console.log("❌ Error assigning items:", err.message);
    res.status(500).json({ message: "Server error" });
  }
};

// Helper to upload buffer directly
const uploadToCloudinary = (buffer, publicId = null) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: "item-images",
        public_id: publicId || undefined,
        overwrite: true,
        invalidate: true,
        resource_type: "image",
      },
      (error, result) => {
        if (error) {
          console.error("🔴 Cloudinary upload error:", error);
          return reject(error);
        }
        console.log("✅ Uploaded URL:", result.secure_url);
        resolve(result);
      }
    ).end(buffer);

    const readable = new Readable();
    readable._read = () => { };
    readable.push(buffer);
    readable.push(null);
    readable.pipe(stream);
  });
};

export const updateShopItemImage = async (req, res) => {
  try {
    const { itemId } = req.params;

    if (!req.file) {
      return res.status(400).json({ message: "Image file is required" });
    }

    const uploaded = await uploadToCloudinary(req.file.buffer, itemId); // 👈 reuse _id
    const updatedItem = await ShopItem.findByIdAndUpdate(
      itemId,
      { imageUrl: uploaded.secure_url },
      { new: true }
    );

    return res.json({ success: true, item: updatedItem });
  } catch (error) {
    console.error("Image update error:", error);
    return res.status(500).json({ success: false, message: "Image update failed" });
  }
}

// GET /api/items/:category
export const getItems = async (req, res) => {
  const { category } = req.params;
  try {
    const items = await Item.find({ category });
    res.status(200).json(items);
  } catch (error) {
    res.status(500).json({ message: "Error fetching items", error });
  }
};

export const deleteShopItem = async (req, res) => {
  try {
    const { shopId, itemId } = req.params;
    const deleted = await ShopItem.findOneAndDelete({ _id: itemId, shopId });
    if (!deleted) return res.status(404).json({ success: false, message: "Item not found" });
    res.json({ success: true, message: "Item deleted" });
  } catch (err) {
    res.status(500).json({ success: false, message: "Delete failed" });
  }
};

// POST /api/items/AddNewItem

export const AddnewItems = async (req, res) => {
  try {
    const { name, category, units, defaultPrice, defaultMRP, description, shopId } = req.body;

    if (!req.file) return res.status(400).json({ message: "Image is required" });
    if (!shopId || !mongoose.Types.ObjectId.isValid(shopId)) {
      return res.status(400).json({ message: "Valid shopId is required" });
    }

    const uploaded = await uploadToCloudinary(req.file.buffer);

    const unitList = JSON.parse(units); // ["200gm", "500gm"]
    const priceMap = JSON.parse(defaultPrice); // {"200gm": 40, ...}
    const mrpMap = JSON.parse(defaultMRP); // {"200gm": 60, ...}

    const newItem = new Item({
      name,
      category,
      imageUrl: uploaded.secure_url,
      description,
      units: unitList,
      defaultPrice: priceMap,
      defaultMRP: mrpMap,
      available: true,
    });
    await newItem.save();

    const shopItem = new ShopItem({
      shopId,
      name,
      category,
      imageUrl: uploaded.secure_url,
      description,
      units: unitList,
      price: priceMap,
      mrp: mrpMap,
      available: true,
    });
    await shopItem.save();

    res.status(201).json({ success: true, message: "Item added", item: shopItem });
  } catch (error) {
    console.log("Add Item Error:", error);
    res.status(500).json({ message: "Failed to add item", error });
  }
};


export const getShopItems = async (req, res) => {
  try {
    const { shopId } = req.params;
    const items = await ShopItem.find({ shopId });
    res.status(200).json(items);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch items" });
  }
};

export const updateShopItems = async (req, res) => {
  try {
    const { shopId, items } = req.body;

    for (let updatedItem of items) {
      const updateFields = {
        price: updatedItem.price,
        available: updatedItem.available,
        description: updatedItem.description || "",
        units: updatedItem.units || [],
        imageUrl: updatedItem.imageUrl,
        mrp: updatedItem.mrp || {},
      };

      await ShopItem.findOneAndUpdate(
        { shopId, _id: updatedItem._id },
        updateFields,
        { new: true }
      );
    }

    res.status(200).json({ message: "Items updated successfully" });
  } catch (err) {
    console.error("Update error:", err.message);
    res.status(500).json({ message: "Error updating items" });
  }
};