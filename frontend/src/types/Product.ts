export interface Product {
  _id: string;
  title: string;
  price: number;
  image: string;
  stock: number;
  description: string;
  category: string;
  images: string[]; // الصور الإضافية
  // النسخ (السعة واللون): اختيارية، والمنتجات القديمة ما عندها
  variantGroup?: string;
  storage?: string;
  color?: string;
  colorHex?: string;
}

// نسخة من نفس المجموعة، مثل ما يرجعها /product/:id/variants
export type ProductVariant = Pick<
  Product,
  "_id" | "title" | "price" | "stock" | "image" | "storage" | "color" | "colorHex"
>;
