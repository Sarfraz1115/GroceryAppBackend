import User from '../Models/userauth.model.js';
import { generateToken } from '../lib/utils.js';
import { otpStore } from '../lib/otpstore.js';

// export const usersignup = async (req, res) => {
//     // Logic for user signup
//     const { fullName, phone, location, acceptedTerms } = req.body;
//     try {
//         if (!phone) return res.status(400).json({ message: "Missing required fields" });
//         if (!acceptedTerms) return res.status(400).json({ message: "Please accept Terms & Conditions" });

//         const existuser = await User.findOne({ phone });
//         if (existuser) return res.status(400).json({ message: "User already exists" });

//         const otp = Math.floor(100000 + Math.random() * 900000);
//         otpStore[phone] = { otp, user: { fullName, phone, location, acceptedTerms } };

//         console.log("OTP:", otp);
//         res.status(200).json({ message: "OTP sent", tempUser: phone }); // you can send otp in dev
//     } catch (err) {
//         res.status(500).json({ message: "Server error" });
//     }
// }

// export const userlogin = async (req, res) => {
//     // Logic for user login
//     const { phone } = req.body;
//     try {
//         if (!phone) {
//             return res.status(400).json({ message: "Please provide a phone number" });
//         }

//         const user = await User.findOne({ phone });
//         if (!user) {
//             return res.status(404).json({ message: "User not found" });
//         }

//         // generate jwt token here
//         const token = generateToken(user._id, res);

//         res.status(200).json({
//             _id: user._id,
//             fullName: user.fullName,
//             phone: user.phone,
//             location: user.location,
//             token: token,
//         });
//     } catch (error) {
//         console.log("error in login", error.message);
//         res.status(500).json({ message: "Internal server error" });
//     }
// }

// export const verifyOTP = async (req, res) => {
//     const { phone, otp } = req.body;
//     const stored = otpStore[phone];
//     if (!stored || stored.otp !== parseInt(otp)) {
//         return res.status(400).json({ message: "Invalid OTP" });
//     }

//     try {
//         const newUser = await User.create(stored.user);
//         delete otpStore[phone];
//         const token = generateToken(newUser._id, res);

//         res.status(201).json({
//             _id: newUser._id,
//             fullName: newUser.fullName,
//             phone: newUser.phone,
//             location: newUser.location,
//             token
//         });
//     } catch (err) {
//         res.status(500).json({ message: "Could not verify user" });
//     }
// }


export const usersignup = async (req, res) => {
    const { fullName, phone, location, address, acceptedTerms } = req.body;
    try {
        if (!phone || !acceptedTerms || !location || !address) {
            return res.status(400).json({ message: "All fields required" });
        }

        const existuser = await User.findOne({ phone });
        if (existuser) return res.status(400).json({ message: "User already exists" });

        const otp = Math.floor(100000 + Math.random() * 900000);
        otpStore[phone] = {
            otp,
            user: {
                fullName,
                phone,
                address,
                location: { type: "Point", coordinates: [location.longitude, location.latitude] },
                acceptedTerms
            }
        };

        console.log("OTP:", otp);
        res.status(200).json({ message: "OTP sent", tempUser: phone });
    } catch (err) {
        res.status(500).json({ message: "Server error" });
    }
};

export const verifyOTP = async (req, res) => {
    const { phone, otp } = req.body;
    const stored = otpStore[phone];
    if (!stored || stored.otp !== parseInt(otp)) {
        return res.status(400).json({ message: "Invalid OTP" });
    }

    try {
        const newUser = await User.create(stored.user);
        delete otpStore[phone];
        const token = generateToken(newUser._id, res);

        res.status(201).json({
            _id: newUser._id,
            fullName: newUser.fullName,
            phone: newUser.phone,
            address: newUser.address,
            location: newUser.location,
            token
        });
    } catch (err) {
        res.status(500).json({ message: "Could not verify user" });
    }
};

export const userlogin = async (req, res) => {
    const { phone } = req.body;
    try {
        const user = await User.findOne({ phone });
        if (!user) return res.status(404).json({ message: "User not found" });

        const token = generateToken(user._id, res);

        res.status(200).json({
            _id: user._id,
            fullName: user.fullName,
            phone: user.phone,
            address: user.address,
            location: user.location,
            token
        });
    } catch (error) {
        res.status(500).json({ message: "Internal server error" });
    }
};


export const userlogout = async (req, res) => {
    // Logic for user logout
    try {
        res.clearCookie('token'); // Clear the token cookie
        res.status(200).json({ message: "User logged out successfully" });
    } catch (error) {
        console.log("error in logout", error.message);
        res.status(500).json({ message: "Internal server error" });
    }
}