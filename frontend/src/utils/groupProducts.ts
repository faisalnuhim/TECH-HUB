import type { Product } from "../types/Product";

// ===== تجميع نسخ المنتج في كرت واحد (للصفحة الرئيسية بس) =====
// المنتجات اللي لها نفس variantGroup (مو فاضي) تطلع كرت واحد.
// المنتج اللي ما له مجموعة (أو لحاله في مجموعته) يبقى كرت عادي مثل قبل.
// صفحة الأدمن ما تستخدم هذا، فتبقى تعرض كل نسخة لحالها.

export interface ProductListing {
  key: string; // مفتاح ثابت للكرت: id المنتج، أو "group:" + اسم المجموعة
  grouped: boolean; // true = كرت مجموعة (زر Choose بدل Add)
  title: string; // اسم الكرت: للمجموعة بدون السعة واللون
  // النسخة اللي الكرت يعرض صورتها ويفتحها:
  // أرخص نسخة متوفرة من النسخ المطابقة للبحث، وإذا كلها خلصت فأرخص وحدة
  primary: Product;
  minPrice: number; // أقل سعر بين النسخ المطابقة (للعرض والترتيب)
  priceVaries: boolean; // true = نكتب "From" قبل السعر
  inStock: boolean; // فيه ولو نسخة مطابقة وحدة متوفرة؟
  colors: { name: string; hex: string }[]; // كل ألوان المجموعة، بدون تكرار
  storageCount: number; // كم سعة في المجموعة
}

// الأرخص أول
const cheapestFirst = (list: Product[]) =>
  [...list].sort((a, b) => a.price - b.price);
// أرخص نسخة متوفرة، وإذا كلها خلصت فأرخص وحدة
const pickPrimary = (list: Product[]) => {
  const sorted = cheapestFirst(list);
  return sorted.find((p) => p.stock > 0) ?? sorted[0]!;
};

// نهرّب الرموز الخاصة عشان نستخدم النص داخل RegExp بأمان
const escapeRegExp = (text: string) =>
  text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// اسم المجموعة = اسم المنتج بعد ما نشيل منه سعته ولونه
// "Apple iPhone 18 Pro Max 256GB - Black" ← "Apple iPhone 18 Pro Max"
// ما فيه أسماء ثابتة: نشيل بس القيم المكتوبة في حقول المنتج نفسه
export const baseTitle = (product: Product) => {
  let title = product.title;
  for (const value of [product.storage, product.color]) {
    const v = value?.trim();
    if (!v) continue;
    // \b عشان "Black" ما تنشال من وسط كلمة ثانية
    title = title.replace(new RegExp(`\\b${escapeRegExp(v)}\\b`, "gi"), " ");
  }
  const cleaned = title
    .replace(/\(\s*\)|\[\s*\]/g, " ") // أقواس فضت
    .replace(/(\s*[-–—|/,·:]\s*){2,}/g, " - ") // فواصل ورا بعض صارت وحدة
    .replace(/^[\s\-–—|/,·:]+|[\s\-–—|/,·:]+$/g, "") // فواصل في البداية أو النهاية
    .replace(/\s{2,}/g, " ")
    .trim();
  return cleaned || product.title; // لو فضى كله نرجع للاسم الأصلي
};

// النص اللي ندوّر فيه لكل نسخة: الاسم والسعة واللون
const searchText = (p: Product) =>
  [p.title, p.storage, p.color].filter(Boolean).join(" ").toLowerCase();

// كل كلمة في البحث لازم تكون موجودة، فـ "black 512gb" يلقى "512GB - Black"
export const matchesSearch = (p: Product, query: string) => {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const text = searchText(p);
  return words.every((w) => text.includes(w));
};

/**
 * يحوّل قائمة المنتجات لكروت.
 * matches = شرط الفلترة (البحث والتصنيف) على مستوى النسخة الواحدة:
 * المجموعة تطلع إذا ولو نسخة وحدة منها طابقت، والكرت يفتح نسخة مطابقة.
 * الترتيب = ترتيب أول ظهور في القائمة الأصلية.
 */
export const groupProducts = (
  products: Product[],
  matches: (p: Product) => boolean = () => true,
): ProductListing[] => {
  // 1) نقسم المنتجات: كل مجموعة في سلة، وكل منتج بدون مجموعة في سلة لحاله
  const buckets = new Map<string, Product[]>();
  for (const p of products) {
    const group = p.variantGroup?.trim();
    const key = group ? `group:${group}` : p._id;
    const bucket = buckets.get(key);
    if (bucket) bucket.push(p);
    else buckets.set(key, [p]);
  }

  // 2) كل سلة تصير كرت (إذا فيها شي طابق)
  const listings: ProductListing[] = [];
  for (const [key, all] of buckets) {
    const matching = all.filter(matches);
    if (matching.length === 0) continue;

    // منتج لحاله (حتى لو له مجموعة): كرت عادي مثل قبل
    if (all.length === 1) {
      const p = all[0]!;
      listings.push({
        key: p._id,
        grouped: false,
        title: p.title,
        primary: p,
        minPrice: p.price,
        priceVaries: false,
        inStock: p.stock > 0,
        colors: [],
        storageCount: 0,
      });
      continue;
    }

    const primary = pickPrimary(matching);
    const prices = matching.map((p) => p.price);
    const minPrice = Math.min(...prices);

    // الألوان: من كل المجموعة (مو بس المطابقة)، عشان الكرت يوري كل الخيارات
    const colors = new Map<string, string>();
    for (const p of all) {
      const name = p.color?.trim();
      if (name && !colors.get(name)) colors.set(name, p.colorHex ?? "");
    }

    listings.push({
      key,
      grouped: true,
      title: baseTitle(primary),
      primary,
      minPrice,
      priceVaries: prices.some((price) => price !== minPrice),
      inStock: matching.some((p) => p.stock > 0),
      colors: [...colors].map(([name, hex]) => ({ name, hex })),
      storageCount: new Set(all.map((p) => p.storage?.trim()).filter(Boolean)).size,
    });
  }
  return listings;
};
