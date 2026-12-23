// فحص رقم الجوال والمدينة قبل الطلب (نفس القواعد في backend/src/utils/orderContact.ts)
// السيرفر يفحص مرة ثانية، هذا بس عشان نعرض الخطأ تحت الحقل على طول

// الأرقام العربية ٠-٩ (والفارسية ۰-۹) نحولها لإنجليزية
const toLatinDigits = (text: string) =>
  text.replace(/[\u0660-\u0669\u06F0-\u06F9]/g, (d) =>
    String(d.charCodeAt(0) & 0xf),
  );

const SAUDI_MOBILE = /^(?:\+966|00966|966|0)?(5\d{8})$/;

// يرجع الرقم بصيغة +9665XXXXXXXX، أو null إذا مو رقم جوال سعودي
export const normalizeSaudiPhone = (value: string) => {
  const compact = toLatinDigits(value).replace(/[\s\-‐-―]/g, "");
  const match = SAUDI_MOBILE.exec(compact);
  return match ? `+966${match[1]}` : null;
};

export const phoneError = (value: string) => {
  if (!value.trim()) return "Please enter your phone number.";
  if (!normalizeSaudiPhone(value))
    return "Please enter a Saudi mobile number, like 05XXXXXXXX.";
  return "";
};

export const cityError = (value: string) => {
  const city = value.trim();
  if (!city) return "Please enter your city.";
  const length = Array.from(city).length;
  if (length < 2 || length > 50) return "City must be 2 to 50 characters.";
  return "";
};

// المدن الرئيسية: اقتراحات بس، والزبون يقدر يكتب أي مدينة ثانية
export const SAUDI_CITIES = [
  "Riyadh",
  "Jeddah",
  "Makkah",
  "Madinah",
  "Dammam",
  "Khobar",
  "Dhahran",
  "Al Ahsa",
  "Qatif",
  "Jubail",
  "Taif",
  "Tabuk",
  "Buraidah",
  "Unaizah",
  "Hail",
  "Abha",
  "Khamis Mushait",
  "Jazan",
  "Najran",
  "Al Baha",
  "Yanbu",
  "Al Kharj",
  "Hafar Al Batin",
  "Arar",
  "Sakaka",
];

// "العنوان، المدينة": الطلبات القديمة بدون مدينة تطلع العنوان بس
export const deliveryLine = (order: { address?: string; city?: string }) =>
  [order.address, order.city].filter(Boolean).join(", ");
