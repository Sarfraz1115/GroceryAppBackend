import express from 'express';
import { usersignup, userlogin, userlogout, verifyOTP } from '../Controllers/userauth.controller.js';
import { registershop, loginshop, logoutshop } from '../Controllers/shopauth.controller.js';
import { deliveryboysignup, deliveryboylogin, deliveryboylogout } from '../Controllers/deliveryauth.controller.js';
import multer from 'multer';


const upload = multer({ dest: 'uploads/' }); // Set the destination for uploaded files

const router = express.Router();

// User authentication routes
router.post('/UserSignup', usersignup);
router.post('/Userlogin', userlogin);
router.post('/Userlogout', userlogout);
router.post('/user/verify-otp', verifyOTP);

// Shop registrating routes
// router.post('/registershop',registershop);
router.post(
  '/registershop',
  upload.fields([
    { name: 'shopPhoto', maxCount: 1 },
    { name: 'shopfssaiCertificate', maxCount: 1 },
  ]),
  registershop
);
router.post('/loginshop',loginshop);
router.post('/logoutshop',logoutshop);


// Delivery Boy authentication routes
router.post(
  "/deliverysignup",
  upload.fields([
    { name: "photo", maxCount: 1 },
    { name: "aadhar", maxCount: 1 }
  ]),
  deliveryboysignup
);
router.post('/DeliveryBoylogin', deliveryboylogin);
router.post('/DeliveryBoylogout', deliveryboylogout);


export default router;
