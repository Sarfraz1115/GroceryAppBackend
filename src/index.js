import express from 'express';
import "dotenv/config";
import authroutes from './routes/auth.routes.js';
import { connectDB } from './lib/db.js';
import cookieparser from 'cookie-parser';
import shoproutes from './routes/shop.routes.js';
import itemsroutes from './routes/item.routes.js';
import cors from 'cors';
import searchroutes from './routes/search.routes.js';
import cartroutes from './routes/cart.routes.js';

const PORT = process.env.PORT || 3000;
const app = express();
app.use(express.json()); // Middleware to parse JSON bodies
app.use(express.urlencoded({ extended: true }));
app.use(cookieparser()); // Middleware to parse cookies
app.use(cors());

app.use("/api/auth", authroutes);
app.use("/api/NearByshops", shoproutes);
app.use("/api/items", itemsroutes)
app.use("/api/search", searchroutes)
app.use("/api/cart", cartroutes)


app.listen(PORT, () => {
    connectDB();
    console.log('Server is running on port :' + PORT);
})