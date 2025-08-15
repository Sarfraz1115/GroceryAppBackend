import mongoose from "mongoose";

const shopItemSchema = new mongoose.Schema({
  shopId: mongoose.Schema.Types.ObjectId,
  name: String,
  category: String,
  description: String,
  imageUrl: String,
  units: [String],
  price: Object,
  mrp: Object,
  available: Boolean,
});

const ShopItem = mongoose.model("ShopItem", shopItemSchema);
export default ShopItem;