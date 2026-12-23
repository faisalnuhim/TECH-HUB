import { motion } from "framer-motion";
import type { CSSProperties, ReactNode } from "react";
import { stagger as staggerTokens, viewport } from "../../motion/tokens";
import { fadeUp, staggerContainer } from "../../motion/variants";
import { useMotionPrefs } from "../../motion/useMotionPrefs";

// حاوية: أولادها (StaggerItem) يطلعون واحد ورا الثاني
interface GroupProps {
  children: ReactNode;
  gap?: number; // الوقت بين كل عنصر والثاني
  delay?: number;
  inView?: boolean; // true = يبدأ لما يوصل الشاشة، false = أول ما الصفحة تفتح
  style?: CSSProperties;
  className?: string;
}

export const StaggerGroup = ({
  children,
  gap = staggerTokens.base,
  delay = 0,
  inView = true,
  style,
  className,
}: GroupProps) => (
  <motion.div
    className={className}
    style={style}
    variants={staggerContainer(gap, delay)}
    initial="hidden"
    {...(inView
      ? { whileInView: "show", viewport }
      : { animate: "show" })}
  >
    {children}
  </motion.div>
);

// عنصر داخل StaggerGroup
interface ItemProps {
  children: ReactNode;
  y?: number;
  style?: CSSProperties;
  className?: string;
}

export const StaggerItem = ({ children, y = 20, style, className }: ItemProps) => {
  const { reduce } = useMotionPrefs();
  return (
    <motion.div className={className} style={style} variants={fadeUp(reduce, y)}>
      {children}
    </motion.div>
  );
};

export default StaggerGroup;
