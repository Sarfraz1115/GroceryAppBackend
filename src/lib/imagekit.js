import axios from 'axios';
import FormData from 'form-data';
import fs from 'fs';
import dotenv from 'dotenv';
dotenv.config();

const uploadToImageKit = async (filePath, fileName, folder = "ShopDetails") => {
  const form = new FormData();
  form.append("file", fs.createReadStream(filePath));
  form.append("fileName", fileName);
  form.append("folder", folder); // ✅ organize uploads into folders

  try {
    const response = await axios.post("https://upload.imagekit.io/api/v1/files/upload", form, {
      headers: {
        ...form.getHeaders(),
        Authorization: `Basic ${Buffer.from(process.env.IMAGEKIT_PRIVATE_KEY + ':').toString('base64')}`,
      },
    });
    return response.data.url; // ✅ return the URL of the uploaded file
  } catch (error) {
    console.error("❌ Upload failed:", error.response?.data || error.message);
    throw new Error("Image upload failed");
  }

};

export default uploadToImageKit;


