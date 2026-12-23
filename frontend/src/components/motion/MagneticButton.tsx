import { motion, useMotionValue, useSpring } from "framer-motion";
import { useRef, type PointerEvent, type ReactNode } from "react";
import { spring } from "../../motion/tokens";
import { useMotionPrefs } from "../../motion/useMotionPrefs";

// غلاف يخلي الزر "ينسحب" باتجاه الماوس كأنه مغناطيس
// في الجوال أو مع تقليل الحركة: يرجع زر عادي
interface Props {
  children: ReactNode;
  strength?: number; // 0.3 = يتحرك 30% من مسافة الماوس عن المنتصف
}

const MagneticButton = ({ children, strength = 0.3 }: Props) => {
  const ref = useRef<HTMLDivElement>(null);
  const { pointer } = useMotionPrefs();
  const x = useSpring(useMotionValue(0), spring.magnetic);
  const y = useSpring(useMotionValue(0), spring.magnetic);

  const handleMove = (e: PointerEvent<HTMLDivElement>) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    x.set((e.clientX - (rect.left + rect.width / 2)) * strength);
    y.set((e.clientY - (rect.top + rect.height / 2)) * strength);
  };
  const reset = () => {
    x.set(0);
    y.set(0);
  };

  if (!pointer) return <>{children}</>;

  return (
    <motion.div
      ref={ref}
      onPointerMove={handleMove}
      onPointerLeave={reset}
      style={{ x, y, display: "inline-block" }}
    >
      {children}
    </motion.div>
  );
};

export default MagneticButton;
