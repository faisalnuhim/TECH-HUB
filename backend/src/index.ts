import dotenv from "dotenv";
import express from "express";
import mongoose from "mongoose";
import userRoute from "./routes/userRoute.js";
import productRoute from "./routes/productRoute.js";
import { seedInitialproducts } from "./services/productService.js";
import cartRoute from "./routes/cartRoute.js";
import orderRoute from "./routes/orderRoute.js";
import cors from "cors";
import rateLimit from "express-rate-limit";


dotenv.config(); 
// السيرفر ما يشتغل اذ في شي ناقص
if (!process.env.JWT_SECRET || !process.env.DATABASE_URL) {
  throw new Error("JWT_SECRET and DATABASE_URL must be set in .env");
}

const app = express();
const port = 3001;

app.use(express.json())
// نسمح بس لموقعنا (الفرونت) يكلم السيرفر، وأي موقع ثاني ينرفض
app.use(cors({ origin: process.env.CLIENT_URL }));

// دالة تسوي عدّاد جديد: 10 محاولات كحد أقصى كل 15 دقيقة لكل IP
const createLimiter = () =>
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    // object بدل نص، عشان الفرونت يقدر يقرأ الرسالة (JSON)
    message: { message: "Too many attempts, please try again later" },
  });

// كل رابط له عدّاد لحاله، فالغلط في الدخول ما يقفل الاستعادة
app.use("/user/login", createLimiter());
app.use("/user/register", createLimiter());
app.use("/user/forgot-password", createLimiter());

// to connect in localhost (mongodb)
mongoose
  .connect(process.env.DATABASE_URL!)
  .then(() => console.log("Mongo connected!"))
  .catch((err) => console.log("Failed to connect!",err));

// seed the products to database
seedInitialproducts()


// must write app.use when create new router
app.use('/user', userRoute)
app.use('/product', productRoute)
app.use('/cart', cartRoute)
app.use("/order", orderRoute); // طلبات الأدمن

app.listen(port, () => {
    console.log(`Server is running at: http://localhost:${port}`)
})



