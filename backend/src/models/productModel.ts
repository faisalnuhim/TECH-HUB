import mongoose, { Schema, Document } from "mongoose";

export interface IProduct extends Document {
  title: string;
  image: string;
  price: number;
  stock: number;
  description: string;
  category: string;
  images: string[];
  // نسخ المنتج (السعة واللون): المنتجات اللي لها نفس variantGroup مربوطة ببعض
  variantGroup: string;
  storage: string;
  color: string;
  colorHex: string;
}

const productSchema = new Schema<IProduct>({
  title: { type: String, required: true },
  image: { type: String, required: true },
  price: { type: Number, required: true, min: 0 },
  stock: { type: Number, required: true, default: 0, min: 0 },
  description: { type: String, default: "" }, // وصف المنتج
  category: { type: String, default: "" }, // التصنيف
  images: { type: [String], default: [] }, // الصور الإضافية: قائمة روابط
  // كلها اختيارية: المنتجات القديمة اللي ما عندها هذي الحقول تشتغل عادي
  variantGroup: { type: String, default: "" }, // اسم المجموعة، مثل iphone-18-pro-max
  storage: { type: String, default: "" }, // السعة، مثل 256GB
  color: { type: String, default: "" }, // اسم اللون، مثل Black
  colorHex: { type: String, default: "" }, // لون الدائرة، مثل #1f1f21
});

export const productModel = mongoose.model<IProduct>("product", productSchema);
