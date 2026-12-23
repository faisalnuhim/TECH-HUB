import mongoose from "mongoose";
import { productModel } from "../models/productModel.js";
import { syncProductInCarts } from "./cartService.js";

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

// تشيّك البيانات: ترجع رسالة الخطأ، أو نص فاضي إذا كل شي تمام
const checkProduct = ({ title, image, images = [], price, stock }: any) => {
  if (typeof title !== "string" || !title.trim()) return "Please enter a title";
  if (typeof image !== "string" || !image.trim())
    return "Please enter an image link";
  if (!Number.isFinite(price) || price <= 0) return "Price must be more than 0";
  // المخزون لازم رقم صحيح، يعني 1.5 ما ينفع
  if (!Number.isInteger(stock) || stock < 0) return "Stock must be 0 or more";
  // some = هل فيه ولو رابط واحد غلط؟
  if (
    !Array.isArray(images) ||
    images.some((i) => typeof i !== "string" || !i.trim())
  )
    return "Please check the extra image links";
  return "";
};

// حقول النسخ (السعة واللون): كلها اختيارية
const VARIANT_FIELDS = ["variantGroup", "storage", "color", "colorHex"] as const;
// #abc أو #aabbcc
const HEX_COLOR = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;

const checkVariant = (body: any) => {
  for (const field of VARIANT_FIELDS) {
    const value = body[field];
    // ما انرسل = فاضي، وإذا انرسل لازم يكون نص قصير
    if (value === undefined || value === null) continue;
    if (typeof value !== "string") return `${field} must be text`;
    if (value.trim().length > 60) return `${field} is too long`;
  }
  const hex = typeof body.colorHex === "string" ? body.colorHex.trim() : "";
  if (hex && !HEX_COLOR.test(hex))
    return "Color hex must be empty or like #1f1f21";
  return "";
};

// ناخذ حقول النسخ من البيانات، والناقص يصير نص فاضي
const pickVariant = (body: any) => {
  const text = (value: unknown) =>
    typeof value === "string" ? value.trim() : "";
  return {
    variantGroup: text(body.variantGroup),
    storage: text(body.storage),
    color: text(body.color),
    colorHex: text(body.colorHex).toLowerCase(),
  };
};

// نسخ المنتج: كل المنتجات اللي لها نفس المجموعة (والمنتج نفسه منها)
// null = المنتج مو موجود، [] = المنتج ما له مجموعة
export const getProductVariants = async (id: string) => {
  const product = await getProductById(id);
  if (!product) return null;
  if (!product.variantGroup) return [];
  return await productModel
    .find({ variantGroup: product.variantGroup })
    .select("_id title price stock image storage color colorHex")
    .sort({ _id: 1 }); // ترتيب ثابت: الأقدم أول
};

// إضافة منتج جديد
export const createProduct = async (body: any) => {
  const error = checkProduct(body) || checkVariant(body);
  if (error) return { data: { message: error }, statusCode: 400 };

  // ناخذ الحقول اللي نعرفها بس
  const {
    title,
    image,
    images = [],
    price,
    stock,
    description = "",
    category = "",
  } = body;
  const product = await productModel.create({
    title,
    image,
    images,
    price,
    stock,
    description,
    category,
    ...pickVariant(body),
  });
  return { data: product, statusCode: 201 }; // 201 = انضاف شي جديد
};

// تعديل منتج
export const updateProduct = async (id: string, body: any) => {
  const error = checkProduct(body) || checkVariant(body);
  if (error) return { data: { message: error }, statusCode: 400 };

  const product = await getProductById(id);
  if (!product)
    return { data: { message: "Product not found" }, statusCode: 404 };

  const {
    title,
    image,
    images = [],
    price,
    stock,
    description = "",
    category = "",
  } = body;
  product.set({
    title,
    image,
    images,
    price,
    stock,
    description,
    category,
    ...pickVariant(body),
  });
  await product.save();

  // نحدّث السعر في سلات الناس
  await syncProductInCarts(id, price);
  return { data: product, statusCode: 200 };
};

// حذف منتج
export const deleteProduct = async (id: string) => {
  const product = await getProductById(id);
  if (!product)
    return { data: { message: "Product not found" }, statusCode: 404 };

  await product.deleteOne();
  // نشيله من سلات الناس
  await syncProductInCarts(id, null);
  return { data: { message: "Product deleted" }, statusCode: 200 };
};
