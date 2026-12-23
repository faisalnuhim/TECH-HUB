// "الصورة تكبر من الكرت لصفحة المنتج"
// layoutId ما يشتغل هنا، لأن الصفحة القديمة تختفي كاملة قبل ما الجديدة تدخل.
// فنسويها يدوي (FLIP): نحفظ مكان صورة الكرت لما ينضغط،
// وفي صفحة المنتج نبدأ الصورة من نفس المكان والحجم ونخليها تكبر لمكانها الصحيح.
import { animate } from "framer-motion";
import { duration, ease } from "./tokens";

// نوع الانتقال اللي نرسله مع الرابط (location.state)
export const SHARED_TRANSITION = { transition: "shared" } as const;

let stored: { id: string; rect: DOMRect; at: number } | null = null;

// تنادى لما ينضغط الكرت: نحفظ مكان الصورة على الشاشة
export const rememberSharedImage = (id: string, el: Element | null) => {
  if (!el) return;
  stored = { id, rect: el.getBoundingClientRect(), at: performance.now() };
};

// تنادى في صفحة المنتج بعد ما تطلع الصورة
export const playSharedImageEntry = (
  id: string,
  el: HTMLElement,
  reduce: boolean,
) => {
  // ناخذ المكان المحفوظ مرة وحدة بس، ولو قديم (أكثر من 6 ثواني) نتجاهله
  const from =
    stored && stored.id === id && performance.now() - stored.at < 6000
      ? stored.rect
      : null;
  stored = null;
  if (reduce) return;

  // ما فيه مكان محفوظ (فتح الرابط مباشرة): الصورة تكبر بنعومة من مكانها
  if (!from) {
    animate(
      el,
      { opacity: [0, 1], scale: [0.94, 1] },
      { duration: duration.slow, ease: ease.out },
    );
    return;
  }

  // الفرق بين مكان الكرت ومكان الصورة الجديدة (من المنتصف للمنتصف)
  const to = el.getBoundingClientRect();
  if (!to.width) return;
  const scale = from.width / to.width;
  const dx = from.left + from.width / 2 - (to.left + to.width / 2);
  const dy = from.top + from.height / 2 - (to.top + to.height / 2);

  animate(
    el,
    { x: [dx, 0], y: [dy, 0], scale: [scale, 1] },
    { type: "spring", stiffness: 210, damping: 28, mass: 0.9 },
  );
};
