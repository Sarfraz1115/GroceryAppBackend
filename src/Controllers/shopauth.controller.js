
import { generateToken } from "../lib/utils.js";
import Shop from "../Models/shopauth.model.js";
import bcrypt from 'bcrypt';
import uploadToImageKit from "../lib/imagekit.js";


export const registershop = async (req, res) => {
    const {
        shopName,
        shopOwnerName,
        shopCategory,
        shopAddress,
        shopPhone,
        shopPassword,
        acceptedTerms,
        latitude,
        longitude,
    } = req.body;

    const shopPhotoFile = req.files["shopPhoto"]?.[0];
    const shopfssaiFile = req.files["shopfssaiCertificate"]?.[0];

    const acceptedTermsBool = acceptedTerms === true || acceptedTerms === "true";

    try {
        // Validate all required fields
        if (
            !shopName || !shopOwnerName || !shopCategory || !shopAddress ||
            !shopPhone || !acceptedTermsBool || !shopPassword || !latitude || !longitude
        ) {
            return res.status(400).json({ message: "Please fill all required fields" });
        }

        if (!shopPhotoFile) {
            return res.status(400).json({ message: "Shop photo is required" });
        }

        if (!shopfssaiFile) {
            return res.status(400).json({ message: "FSSAI certificate is required" });
        }

        const existingShop = await Shop.findOne({ shopPhone });
        if (existingShop) {
            return res.status(400).json({ message: "Shop already exists" });
        }

        // Encrypt password
        const salt = await bcrypt.genSalt(10);
        const shophashpassword = await bcrypt.hash(shopPassword, salt);

        // Upload images to ImageKit
        const shopPhotoURL = await uploadToImageKit(
            shopPhotoFile.path,
            shopPhotoFile.originalname,
            "shopPhoto"
        );

        const certificateURL = await uploadToImageKit(
            shopfssaiFile.path,
            shopfssaiFile.originalname,
            "FSSAI"
        );

        // Save new shop
        const newShop = await Shop.create({
            shopName,
            shopOwnerName,
            shopPhoto: shopPhotoURL,
            shopfssaiCertificate: certificateURL,
            shopCategory,
            shopAddress,
            shopPhone,
            shopPassword: shophashpassword,
            acceptedTerms: acceptedTermsBool,
            location: {
                type: "Point",
                coordinates: [parseFloat(longitude), parseFloat(latitude)],
            },
        });

        // Generate token
        const token = generateToken(newShop._id, res);

        res.status(201).json({
            _id: newShop._id,
            shopName: newShop.shopName,
            shopOwnerName: newShop.shopOwnerName,
            shopPhone: newShop.shopPhone,
            shopPhoto: newShop.shopPhoto,
            shopfssaiCertificate: newShop.shopfssaiCertificate,
            shopCategory: newShop.shopCategory,
            shopAddress: newShop.shopAddress,
            token,
        });
        console.log("latitude:", latitude, "longitude:", longitude);
        console.log("shopPhotoFile:", shopPhotoFile, "shopfssaiFile:", shopfssaiFile);
    } catch (error) {
        console.error("error in registershop", error.message);
        res.status(500).json({ message: "Internal server error" });
    }
};

export const loginshop = async (req, res) => {
    const { shopPhone, shopPassword } = req.body;

    try {
        if (!shopPhone || !shopPassword) {
            return res.status(400).json({ message: "Please provide all required fields" });
        }

        const shop = await Shop.findOne({ shopPhone });
        if (!shop) return res.status(400).json({ msg: 'Shop not found' });

        const isMatch = await bcrypt.compare(shopPassword, shop.shopPassword);
        if (!isMatch) return res.status(400).json({ msg: 'Invalid credentials' });

        const token = generateToken(shop._id, res);
        res.status(200).json({
            _id: shop._id,
            shopName: shop.shopName,
            shopOwnerName: shop.shopOwnerName,
            shopPhone: shop.shopPhone,
            shopPhoto: shop.shopPhoto,
            shopfssaiCertificate: shop.shopfssaiCertificate,
            shopCategory: shop.shopCategory,
            shopAddress: shop.shopAddress,
            token: token,
        });
    } catch (error) {
        console.log("error in loginshop", error.message);
        res.status(500).json({ message: "Internal server error" });
    }
}
export const logoutshop = async (req, res) => {
    try {
        // Logic for shop logout
        res.clearCookie("jwt", {
            httpOnly: true,
            sameSite: "strict",
            secure: process.env.NODE_ENV === "production"
        });
        res.status(200).json({ message: "Shop logged out successfully" });
    } catch (error) {
        console.log("error in logoutshop", error.message);
        res.status(500).json({ message: "Internal server error" });
    }
}