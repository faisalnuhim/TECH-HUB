// كل قيم الحركة في مكان واحد: المدد، المنحنيات، والسبرينقات
// لو تبي الموقع كله أسرع أو أهدأ، غيّر هنا بس
import type { Transition } from "framer-motion";

// المدد بالثواني
export const duration = {
  instant: 0.12, // ضغطة زر
  fast: 0.2, // hover وأشياء صغيرة
  base: 0.35, // ظهور عنصر
  slow: 0.55, // عناوين كبيرة
  page: 0.3, // نصف انتقال الصفحة (خروج أو دخول)
  curtain: 0.32, // الستارة الملونة
} as const;

// منحنيات الحركة (cubic-bezier)
export const ease = {
  out: [0.22, 1, 0.36, 1], // يبدأ سريع ويهدى (الأكثر استخدام)
  inOut: [0.65, 0, 0.35, 1], // ناعم من الطرفين (الستارة)
  in: [0.4, 0, 1, 1], // للخروج
} as const satisfies Record<string, [number, number, number, number]>;

// السبرينقات: حركة فيها "نطّة" طبيعية
export const spring = {
  // للأزرار والبادج: سريع وفيه نطة خفيفة
  snappy: { type: "spring", stiffness: 500, damping: 30, mass: 0.6 },
  // للكروت والمؤشرات
  soft: { type: "spring", stiffness: 260, damping: 26 },
  // للزر المغناطيسي والميلان
  magnetic: { type: "spring", stiffness: 180, damping: 15, mass: 0.4 },
} as const satisfies Record<string, Transition>;

// تنعيم قيم السكرول (useSpring) عشان النص ما يرجف
export const scrollSpring = { stiffness: 140, damping: 28, mass: 0.35 };

// الفرق الزمني بين كل عنصر والثاني في الـ stagger
export const stagger = {
  fast: 0.04,
  base: 0.07,
  slow: 0.12,
} as const;

// متى يعتبر العنصر "ظهر" في الشاشة
export const viewport = { once: true, amount: 0.2 } as const;

// تدرج البراند
export const brandGradient = "linear-gradient(135deg, #2563eb 0%, #7c3aed 100%)";
