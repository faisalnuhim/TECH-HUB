export interface Product {
  _id: string;
  title: string;
  price: number;
  image: string;
  stock: number;
  description: string;
  category: string;
  images: string[]; // الصور الإضافية
}
