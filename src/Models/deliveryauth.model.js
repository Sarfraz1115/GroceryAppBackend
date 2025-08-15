import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    fullName: {
        type: String,
        required: true,
    },
    password:{
        type: String,
        required: true,
    },
    phone:{
        type:String,
        unique: true,
        required: true,
    },
    photo: {
        type: String,
        required: true,
    },
    uploadAdharCard:{
        type: String,
        required: true,
    },

},{timestamps: true});

const Delivery = mongoose.model("DeliveryAuthDetails", userSchema);
export default Delivery;