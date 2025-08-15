import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs/promises";
import mongoose from "mongoose";
import cloudinary from "../lib/cloudinary.js";
import itemsData from "./Itemdata.js";
import Item from "../Models/items.model.js";


// Setup paths
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const imagesDir = path.join(__dirname, "images");

// Load .env
dotenv.config();

// MongoDB Connect
mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
}).then(() => {
  console.log("✅ Connected to MongoDB");
}).catch((err) => {
  console.error("❌ MongoDB Error:", err);
  process.exit(1);
});

// Upload function
const uploadImage = async (imagePath) => {
  try {
    const result = await cloudinary.uploader.upload(imagePath, {
      folder: "GroceryMart_Items",
    });
    return result.secure_url;
  } catch (err) {
    console.error(`❌ Failed to upload ${imagePath}:`, err);
    return null;
  }
};

const seedToCloudinaryAndDB = async () => {
  const finalItems = [];

  for (const [category, items] of Object.entries(itemsData)) {
    for (const item of items) {
      const imagePath = path.join(imagesDir, item.imageName);

      try {
        await fs.access(imagePath); // check file exists
      } catch {
        console.warn(`⚠️ Image not found: ${imagePath}`);
        continue;
      }

      const imageUrl = await uploadImage(imagePath);
      if (!imageUrl) continue;

      const newItem = {
        name: item.name,
        category,
        imageUrl,
        units: item.units,
        defaultPrice: item.defaultPrice,
        defaultMRP: item.defaultMRP || item.defaultPrice,
      };

      finalItems.push(newItem);
    }
  }

  try {
    await Item.deleteMany({});
    await Item.insertMany(finalItems);
    console.log(`✅ Inserted ${finalItems.length} items into MongoDB`);
  } catch (err) {
    console.error("❌ Error saving to MongoDB:", err);
  } finally {
    mongoose.disconnect();
  }
};

seedToCloudinaryAndDB();