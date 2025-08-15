import mongoose from "mongoose";

const cartItemSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    name: { type: String, required: true },
    qty: { type: Number, required: true, min: 0 },
    price: { type: Number, required: true, min: 0 },
    imageUrl: { type: String },
    unit: { type: String },
  },
  { _id: false }
);

const shopCartSchema = new mongoose.Schema(
  {
    shopId: { type: String, required: true, index: true },
    shopName: { type: String, required: true },
    items: { type: [cartItemSchema], default: [] },
    totalPrice: { type: Number, default: 0 },
    lastUpdated: { type: Date, default: Date.now },
  },
  { _id: false }
);

const userCartSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true, index: true },
    carts: { type: [shopCartSchema], default: [] },
  },
  { timestamps: true }
);

const UserCart = mongoose.model("UserCart", userCartSchema);
export default UserCart;


