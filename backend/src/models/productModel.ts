import mongoose, { Schema, Document } from "mongoose";

export interface IProduct extends Document {
  title: string;
  image: string;
  price: number;
  stock: number;
  description: string;
  category: string;
  images: string[];
}

const productSchema = new Schema<IProduct>({
  title: { type: String, required: true },
  image: { type: String, required: true },
  price: { type: Number, required: true, min: 0 },
  stock: { type: Number, required: true, default: 0, min: 0 },
  description: { type: String, default: "" }, // وصف المنتج
  category: { type: String, default: "" }, // التصنيف
  images: { type: [String], default: [] }, // الصور الإضافية: قائمة روابط
});

export const productModel = mongoose.model<IProduct>("product", productSchema);
