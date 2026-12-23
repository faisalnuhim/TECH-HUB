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
// الصفحة: تختفي وتطلع لفوق شوي، والجديدة تدخل من تحت وتكبر شوي
export const pageVariants = (reduce: boolean): Variants =>
  reduce
    ? {
        initial: { opacity: 0 },
        enter: { opacity: 1, transition: { duration: duration.fast } },
        exit: { opacity: 0, transition: { duration: duration.fast } },
      }
    : {
        initial: { opacity: 0, y: 28, scale: 0.985 },
        enter: {
          opacity: 1,
          y: 0,
          scale: 1,
          transition: { duration: 0.38, ease: ease.out, delay: 0.06 },
        },
        exit: {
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
export const curtainVariants = (layer: 0 | 1): Variants => ({
  initial: { y: "0%" },
  enter: {
    y: ["0%", "-100%"],
    transition: {
      duration: duration.curtain,
      ease: ease.inOut,
      delay: (1 - layer) * LAYER_GAP,
    },
  },
  exit: {
    y: ["100%", "0%"],
    transition: {
      duration: duration.curtain,
      ease: ease.inOut,
      delay: layer * LAYER_GAP,
    },
  },
});
