import Delivery from "../Models/deliveryauth.model.js";
import { generateToken } from "../lib/utils.js";
import bcrypt from 'bcrypt';
import uploadToImageKit from "../lib/imagekit.js";



export const deliveryboysignup = async (req, res) => {
    const { fullName, password, phone } = req.body;
    const photoFile = req.files["photo"]?.[0];
    const aadharFile = req.files["aadhar"]?.[0];
    try {
        if (!fullName || !password || !phone || !aadharFile || !photoFile) {
            return res.status(400).json({ message: "Please fill all the fields" });
        }
        const existingpatner = await Delivery.findOne({ phone })
        if (existingpatner) return res.status(400).json({ message: "Delivery patner already exists" });

        const salt = await bcrypt.genSalt(10);
        const shophashpassword = await bcrypt.hash(password, salt);


        const photoURL = await uploadToImageKit(photoFile.path, photoFile.originalname, "deliveryPhotos");
        const aadharURL = await uploadToImageKit(aadharFile.path, aadharFile.originalname, "deliveryAadhar");

        const newPartner = await Delivery.create({
            fullName,
            phone,
            password: shophashpassword,
            photo: photoURL,
            uploadAdharCard: aadharURL,
        });
        const token = generateToken(newPartner._id, res);

        res.status(201).json({
            _id: newPartner._id,
            fullName: newPartner.name,
            phone: newPartner.phone,
            photo: newPartner.photo,
            uploadAdharCard: newPartner.aadhar,
            token,
        });


    } catch (error) {
        console.log("Signup Error in delivery:", error.message);
        res.status(500).json({ message: "Internal server error of delivery" });
    }
}


export const deliveryboylogin = async (req, res) => {
    const { phone, password } = req.body;
    try {
        if (!phone || !password) {
            return res.status(400).json({ message: "Please fill all the fields" });
        }

        const delivery = await Delivery.findOne({ phone });
        if (!delivery) return res.status(400).json({ message: "Delivery partner not found" });

        const isMatch = await bcrypt.compare(password, delivery.password);
        if (!isMatch) return res.status(400).json({ message: "Invalid credentials" });

        const token = generateToken(delivery._id, res);

        res.status(200).json({
            _id: delivery._id,
            fullName: delivery.fullName,
            phone: delivery.phone,
            photo: delivery.photo,
            uploadAdharCard: delivery.uploadAdharCard,
            token,
        });
    } catch (error) {
        console.log("Login Error in delivery:", error.message);
        res.status(500).json({ message: "Internal server error of delivery" });
    }
}

export const deliveryboylogout = async (req, res) => {
    try {
        res.clearCookie("jwt", {
            httpOnly: true,
            sameSite: "strict",
            secure: process.env.NODE_ENV === "production"
        });
        res.status(200).json({ message: "Delivery partner logged out successfully" });
    } catch (error) {
        console.log("Logout error:", error.message);
        res.status(500).json({ message: "Internal server error" });
    }
}
