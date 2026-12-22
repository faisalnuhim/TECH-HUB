import mongoose from "mongoose";
import { productModel } from "../models/productModel.js";

export const getAllproducts = async () => {
  return await productModel.find();
};

// يجيب منتج واحد بالـ id حقه
export const getProductById = async (id: string) => {
  // إذا الـ id شكله غلط نرجع null بدل ما يطلع خطأ
  if (!mongoose.isValidObjectId(id)) return null;
  return await productModel.findById(id);
};
export const seedInitialproducts = async () => {
  try {
    const products = [
      {
        title: "Dell Laptop",
        image:
          "https://imgs.search.brave.com/ODeEc5Djlyh4fW5-LwIhKlNB6FfHevxa5SL-aA8IajM/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly9pLmVi/YXlpbWcuY29tL2lt/YWdlcy9nL0ZXSUFB/ZVN3fktOcXl0QWcv/cy1sNDAwLndlYnA",
        price: 2500,
        stock: 10,
        description: "A reliable laptop for office work and meetings.",
        category: "Business",
      },
      {
        title: "Asus Laptop",
        image:
          "https://imgs.search.brave.com/KX-vbCPFvKNpbH-rXXIdsSY3syq8BOw3exPIRdgYYgs/rs:fit:500:0:1:0/g:ce/aHR0cHM6Ly9jMS5u/ZXdlZ2dpbWFnZXMu/Y29tL3Byb2R1Y3Rp/bWFnZS9uYjMwMC8z/NC0yMzYtNzY1LTE0/LmpwZw",
        price: 4000,
        stock: 44,
        description: "A powerful laptop for gaming and heavy work.",
        category: "Gaming",
      },
      {
        title: "Acer Laptop",
        image:
          "https://imgs.search.brave.com/fS8iK8VO_aHap4djzs0MFT0UhDRFvx0mJNFtXmXA2vI/rs:fit:500:0:1:0/g:ce/aHR0cHM6Ly9tLm1l/ZGlhLWFtYXpvbi5j/b20vaW1hZ2VzL0kv/NjFxbU1mZ2d0Zkwu/anBn",
        price: 1800,
        stock: 22,
        description:
          "A light and affordable laptop for study and everyday tasks.",
        category: "Student",
      },
    ];

    const existingProducts = await getAllproducts();

    // do insert if not found any products
    if (existingProducts.length === 0) {
      await productModel.insertMany(products);
    } else {
      // المنتجات القديمة: نضيف الوصف والتصنيف للي ما عنده بس
      for (const { title, description, category } of products) {
        await productModel.updateOne(
          { title, description: { $exists: false } },
          { $set: { description, category } },
        );
      }
    }
  } catch (err) {
    console.error("cannot see database", err);
  }
};
