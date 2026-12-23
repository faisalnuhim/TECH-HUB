import { motion } from "framer-motion";
import type { CSSProperties, ReactNode } from "react";
import { duration, ease, viewport } from "../../motion/tokens";
import { useMotionPrefs } from "../../motion/useMotionPrefs";

// يظهر العنصر بنعومة أول ما يدخل الشاشة (مرة وحدة بس)
interface Props {
  children: ReactNode;
  y?: number; // من وين يطلع (بكسل)
  x?: number;
  delay?: number;
  style?: CSSProperties;
  className?: string;
}

const Reveal = ({ children, y = 28, x = 0, delay = 0, style, className }: Props) => {
  const { reduce } = useMotionPrefs();
  return (
    <motion.div
      className={className}
      style={style}
      initial={reduce ? { opacity: 0 } : { opacity: 0, y, x }}
      whileInView={{ opacity: 1, y: 0, x: 0 }}
      // margin سالب = يبدأ قبل ما يوصل الشاشة بشوي، فما يتأخر المحتوى
      viewport={{ ...viewport, margin: "0px 0px -10% 0px" }}
      transition={{ duration: duration.slow, ease: ease.out, delay }}
    >
      {children}
    </motion.div>
  );
};

export default Reveal;
