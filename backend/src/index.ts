import dotenv from "dotenv";
import express from "express";
import mongoose from "mongoose";
import userRoute from "./routes/userRoute.js";
import productRoute from "./routes/productRoute.js";
import { seedInitialproducts } from "./services/productService.js";
import cartRoute from "./routes/cartRoute.js";
import cors from "cors";


dotenv.config(); 

const app = express();
const port = 3001;

app.use(express.json())
app.use(cors());

console.log(process.env.DATABASE_URL)

// to connect in localhost (mongodb)
mongoose
  .connect(process.env.DATABASE_URL || '')
  .then(() => console.log("Mongo connected!"))
  .catch((err) => console.log("Failed to connect!",err));

// seed the products to database
seedInitialproducts()


// must write app.use when create new router
app.use('/user', userRoute)
app.use('/product', productRoute)
app.use('/cart', cartRoute)

app.listen(port, () => {
    console.log(`Server is running at: http://localhost:${port}`)
})



