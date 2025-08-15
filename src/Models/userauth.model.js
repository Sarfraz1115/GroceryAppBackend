// import mongoose from "mongoose";

// const userSchema = new mongoose.Schema({

//     fullName: {
//         type: String,
//         // required: true,
//     },
//     phone: {
//         type: String,
//         unique: true,
//         required: true,
//     },
//     location: {
//         latitude: { type: Number },
//         longitude: { type: Number },
//     },
//     // location: {
//     //     type: { type: String, enum: ["Point"], required: true, default: "Point" },
//     //     coordinates: { type: [Number], required: true }, // [longitude, latitude]
//     // },
//     acceptedTerms: { type: Boolean, default: false, required: true },

// },
//     { timestamps: true });

// const User = mongoose.model("User", userSchema);
// export default User;


import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    fullName: { type: String },
    phone: { type: String, unique: true, required: true },
    address: { type: String }, // Store readable address
    location: {
        type: { type: String, enum: ["Point"], required: true, default: "Point" },
        coordinates: { type: [Number], required: true }, // [longitude, latitude]
    },
    acceptedTerms: { type: Boolean, default: false, required: true }
}, { timestamps: true });

// Create geospatial index
userSchema.index({ location: "2dsphere" });

const User = mongoose.model("User", userSchema);
export default User;