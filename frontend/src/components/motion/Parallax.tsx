import { motion, useScroll, useSpring, useTransform } from "framer-motion";
import { useRef, type CSSProperties, type ReactNode } from "react";
import { scrollSpring } from "../../motion/tokens";
import { useMotionPrefs } from "../../motion/useMotionPrefs";

// العنصر يتحرك أبطأ أو أسرع من السكرول، فيعطي إحساس بالعمق
interface Props {
  children: ReactNode;
  offset?: number; // كم بكسل يتحرك (موجب = أبطأ من الصفحة)
  style?: CSSProperties;
  className?: string;
}

const Parallax = ({ children, offset = 60, style, className }: Props) => {
  const ref = useRef<HTMLDivElement>(null);
  const { reduce } = useMotionPrefs();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const progress = useSpring(scrollYProgress, scrollSpring);
  const y = useTransform(progress, [0, 1], [offset, -offset]);

  return (
    <motion.div
      ref={ref}
      className={className}
      style={reduce ? style : { ...style, y, willChange: "transform" }}
    >
      {children}
    </motion.div>
  );
};

export default Parallax;
