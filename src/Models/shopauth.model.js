import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    shopName: {
        type: String,
        required: true,
    },
    shopOwnerName: {
        type: String,
        required: true,
    },
    shopCategory: {
        type: String,
        required: true,
    },
    shopAddress: {
        type: String,
        required: true,
    },
    location: {
        type: { type: String, enum: ["Point"], default: "Point" },
        coordinates: { type: [Number], required: true }, // [longitude, latitude]
    },
    shopPhone: {
        type: String,
        unique: true,
        required: true,
    },
    shopPassword: {
        type: String,
        required: true,
    },
    shopPhoto: {
        type: String,
        required: true,
    },
    shopfssaiCertificate: {
        type: String,
        required: false,
    },
    acceptedTerms: { type: Boolean, default: false, required: true },



}, { timestamps: true });
userSchema.index({ location: "2dsphere" }); // Index for geospatial queries

const Shop = mongoose.model("ShopDetails", userSchema);
export default Shop;