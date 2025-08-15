import mongoose from "mongoose";

const itemSchema = new mongoose.Schema({
    name: String,
    category: String,
    description: String,
    imageUrl: String,
    units: [String],
    defaultPrice: Object,
    defaultMRP: Object,
    available: Boolean,
});


const Item = mongoose.model("Items", itemSchema);
export default Item;