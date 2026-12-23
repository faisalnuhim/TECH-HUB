// حركات جاهزة (variants) نستخدمها في أكثر من مكان
import type { Variants } from "framer-motion";
import { duration, ease, stagger } from "./tokens";

// عنصر يطلع من تحت لفوق ويظهر
export const fadeUp = (reduce: boolean, y = 24): Variants => ({
  hidden: reduce ? { opacity: 0 } : { opacity: 0, y },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: duration.base, ease: ease.out },
  },
});

// حاوية توزّع ظهور أولادها واحد بعد الثاني
export const staggerContainer = (gap: number = stagger.base, delay = 0): Variants => ({
  hidden: {},
  show: { transition: { staggerChildren: gap, delayChildren: delay } },
});

// ===== انتقال الصفحات =====
// ثلاث أنواع:
// "curtain" = الستارة الملونة (الافتراضي)
// "shared"  = من كرت المنتج لصفحته: بدون ستارة، عشان تبان الصورة وهي تكبر
// "calm"    = بين صفحات الأدمن: بدون ستارة، fade سريع وهادي
export type TransitionKind = "curtain" | "shared" | "calm";

// نرسله مع الرابط: navigate(to, { state: CALM_TRANSITION })
export const CALM_TRANSITION = { transition: "calm" } as const;

// ===== التبديل بين نسخ المنتج (السعة واللون) =====
// ما نبي انتقال صفحة أبداً: نفس الصفحة تبقى وتتبدل بياناتها بس.
// PageTransition يغير الصفحة لما يتغير "مفتاحها" (عادة الرابط)،
// فنرسل مع الرابط الجديد مفتاح الصفحة الحالية، عشان يبقى نفسه
type LocationLike = { pathname: string; state: unknown };

export const routeKeyOf = ({ pathname, state }: LocationLike) => {
  const s = state as { transition?: unknown; routeKey?: unknown } | null;
  return s?.transition === "variant" && typeof s.routeKey === "string"
    ? s.routeKey
    : pathname;
};

// navigate(to, { replace: true, state: variantState(location) })
export const variantState = (from: LocationLike) => ({
  transition: "variant",
  routeKey: routeKeyOf(from),
});

// الصفحة: تختفي وتطلع لفوق شوي، والجديدة تدخل من تحت وتكبر شوي
export const pageVariants = (reduce: boolean): Variants =>
  reduce
    ? {
        initial: { opacity: 0 },
        enter: { opacity: 1, transition: { duration: duration.fast } },
        exit: { opacity: 0, transition: { duration: duration.fast } },
      }
    : {
        initial: (kind: TransitionKind) =>
          kind !== "curtain"
            ? { opacity: 0 }
            : { opacity: 0, y: 28, scale: 0.985 },
        enter: (kind: TransitionKind) => ({
          opacity: 1,
          y: 0,
          scale: 1,
          transition:
            kind !== "curtain"
              ? { duration: 0.25, ease: ease.out }
              : { duration: 0.38, ease: ease.out, delay: 0.06 },
        }),
        exit: (kind: TransitionKind) =>
          kind !== "curtain"
            ? { opacity: 0, transition: { duration: 0.18, ease: ease.in } }
            : {
                opacity: 0,
                y: -18,
                scale: 0.985,
                transition: { duration: duration.page, ease: ease.in },
              },
      };

// الستارة الملونة: تطلع من تحت وتغطي الشاشة، وبعدين تكمل لفوق وتختفي
// فيه طبقتين: layer 0 = الخلفية، layer 1 = الأمامية (التدرج)
// الخروج: الخلفية تطلع أول وبعدها الأمامية. الدخول: العكس
const LAYER_GAP = 0.06;
const HIDDEN = { y: "-100%", transition: { duration: 0 } };
export const curtainVariants = (layer: 0 | 1): Variants => ({
  initial: (kind: TransitionKind) =>
    kind !== "curtain" ? HIDDEN : { y: "0%" },
  enter: (kind: TransitionKind) =>
    kind !== "curtain"
      ? HIDDEN
      : {
          y: ["0%", "-100%"],
          transition: {
            duration: duration.curtain,
            ease: ease.inOut,
            delay: (1 - layer) * LAYER_GAP,
          },
        },
  exit: (kind: TransitionKind) =>
    kind !== "curtain"
      ? HIDDEN
      : {
          y: ["100%", "0%"],
          transition: {
            duration: duration.curtain,
            ease: ease.inOut,
            delay: layer * LAYER_GAP,
          },
        },
});
