import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";
import { useRef, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import { spring } from "../../motion/tokens";
import { useMotionPrefs } from "../../motion/useMotionPrefs";

// كرت يميل ثلاثي الأبعاد مع حركة الماوس، وفوقه لمعة خفيفة
// في الجوال واللمس: ما فيه ميلان أبداً
interface Props {
  children: ReactNode;
  max?: number; // أكبر زاوية ميلان بالدرجات
  glare?: boolean;
  style?: CSSProperties;
  className?: string;
}

const TiltCard = ({ children, max = 8, glare = true, style, className }: Props) => {
  const ref = useRef<HTMLDivElement>(null);
  const { pointer } = useMotionPrefs();

  // مكان الماوس داخل الكرت من 0 إلى 1 (0.5 = النص)
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const rotateX = useSpring(useTransform(py, [0, 1], [max, -max]), spring.soft);
  const rotateY = useSpring(useTransform(px, [0, 1], [-max, max]), spring.soft);
  const glareX = useTransform(px, (v) => `${v * 100}%`);
  const glareY = useTransform(py, (v) => `${v * 100}%`);
  const glareBg = useMotionTemplate`radial-gradient(circle at ${glareX} ${glareY}, rgba(255,255,255,0.22), transparent 55%)`;
  const glareOpacity = useSpring(0, spring.soft);

  const handleMove = (e: PointerEvent<HTMLDivElement>) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    px.set((e.clientX - rect.left) / rect.width);
    py.set((e.clientY - rect.top) / rect.height);
  };
  const handleLeave = () => {
    px.set(0.5);
    py.set(0.5);
    glareOpacity.set(0);
  };

  if (!pointer) {
    return (
      <div className={className} style={style}>
        {children}
      </div>
    );
  }

  return (
    <motion.div
      ref={ref}
      className={className}
      onPointerMove={handleMove}
      onPointerEnter={() => glareOpacity.set(1)}
      onPointerLeave={handleLeave}
      style={{
        ...style,
        position: "relative",
        rotateX,
        rotateY,
        transformPerspective: 900,
        willChange: "transform",
      }}
    >
      {children}
      {glare && (
        <motion.div
          aria-hidden
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: "inherit",
            pointerEvents: "none",
            background: glareBg,
            opacity: glareOpacity,
            mixBlendMode: "overlay",
          }}
        />
      )}
    </motion.div>
  );
};

export default TiltCard;
