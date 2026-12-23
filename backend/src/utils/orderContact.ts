// فحص رقم الجوال والمدينة في الطلب (نفس القواعد في frontend/src/utils/orderContact.ts)

// الأرقام العربية ٠-٩ (والفارسية ۰-۹) نحولها لإنجليزية
const toLatinDigits = (text: string) =>
  text.replace(/[\u0660-\u0669\u06F0-\u06F9]/g, (d) =>
    String(d.charCodeAt(0) & 0xf),
  );

// جوال سعودي: 05XXXXXXXX أو 5XXXXXXXX أو +9665XXXXXXXX أو 9665XXXXXXXX أو 009665XXXXXXXX
const SAUDI_MOBILE = /^(?:\+966|00966|966|0)?(5\d{8})$/;

export const PHONE_REQUIRED = "Please enter your phone number.";
export const PHONE_INVALID =
  "Please enter a Saudi mobile number, like 05XXXXXXXX.";

// يرجع الرقم بصيغة وحدة +9665XXXXXXXX، أو null إذا مو رقم جوال سعودي
export const normalizeSaudiPhone = (value: unknown) => {
  if (typeof value !== "string") return null;
  // نشيل المسافات والشرطات بس، وأي رمز ثاني يخلي الرقم غلط
  const compact = toLatinDigits(value).replace(/[\s\-‐-―]/g, "");
  const match = SAUDI_MOBILE.exec(compact);
  return match ? `+966${match[1]}` : null;
};

export const CITY_REQUIRED = "Please enter your city.";
export const CITY_LENGTH = "City must be 2 to 50 characters.";

// يرجع { phone, city } جاهزين للحفظ، أو { message } بأول خطأ
export const checkOrderContact = (body: { phone?: unknown; city?: unknown }) => {
  const rawPhone = typeof body.phone === "string" ? body.phone.trim() : "";
  if (!rawPhone) return { message: PHONE_REQUIRED };
  const phone = normalizeSaudiPhone(rawPhone);
  if (!phone) return { message: PHONE_INVALID };

  const city = typeof body.city === "string" ? body.city.trim() : "";
  if (!city) return { message: CITY_REQUIRED };
  // Array.from يعد الحروف صح حتى لو فيها رموز من خارج BMP
  const length = Array.from(city).length;
  if (length < 2 || length > 50) return { message: CITY_LENGTH };

  return { phone, city };
};
