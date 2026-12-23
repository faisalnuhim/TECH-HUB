import Typography, { type TypographyProps } from "@mui/material/Typography";
import { motion, useScroll, useSpring, useTransform } from "framer-motion";
import { useRef, type ElementType } from "react";
import { scrollSpring } from "../../motion/tokens";
import { useMotionPrefs } from "../../motion/useMotionPrefs";

// عنوان يكبر لما يوصل نص الشاشة، ويصغر لما يطلع منها (رايح وراجع مع السكرول)
interface Props extends Omit<TypographyProps, "component"> {
  component?: ElementType;
  min?: number; // أصغر حجم (عند أطراف الشاشة)
  max?: number; // أكبر حجم (في النص)
}

const ScrollScaleText = ({
  min = 0.72,
  max = 1,
  component = "h2",
  variant = "h2",
  ...rest
}: Props) => {
  const ref = useRef<HTMLDivElement>(null);
  const { reduce } = useMotionPrefs();

  // 0 = العنصر داخل من تحت الشاشة، 0.5 = في النص، 1 = طالع من فوق
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  // useSpring ينعّم الحركة عشان ما تكون مقطّعة مع عجلة الماوس
  const progress = useSpring(scrollYProgress, scrollSpring);
  const scale = useTransform(progress, [0, 0.5, 1], [min, max, min]);
  const opacity = useTransform(progress, [0, 0.35, 0.65, 1], [0.2, 1, 1, 0.2]);

  return (
    <motion.div
      ref={ref}
      style={reduce ? undefined : { scale, opacity, willChange: "transform" }}
    >
      <Typography component={component} variant={variant} {...rest} />
    </motion.div>
  );
};

export default ScrollScaleText;
