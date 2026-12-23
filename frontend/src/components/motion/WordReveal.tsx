import Typography, { type TypographyProps } from "@mui/material/Typography";
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { useRef, type ElementType } from "react";
import { scrollSpring } from "../../motion/tokens";
import { useMotionPrefs } from "../../motion/useMotionPrefs";
import SrOnly from "./SrOnly";

// الكلمات تنوّر وحدة وحدة كل ما نزلت بالسكرول، وتطفي لو رجعت فوق
// نقسم بالكلمة مو بالحرف، عشان الحروف العربية تبقى متصلة
interface Props extends Omit<TypographyProps, "children" | "component"> {
  text: string;
  component?: ElementType;
  dim?: number; // شفافية الكلمة قبل ما تنوّر
}

const Word = ({
  word,
  range,
  progress,
  dim,
}: {
  word: string;
  range: [number, number];
  progress: MotionValue<number>;
  dim: number;
}) => {
  const opacity = useTransform(progress, range, [dim, 1]);
  return <motion.span style={{ opacity }}>{word}</motion.span>;
};

const WordReveal = ({ text, component = "p", dim = 0.15, ...rest }: Props) => {
  const ref = useRef<HTMLElement>(null);
  const { reduce } = useMotionPrefs();
  // يبدأ لما النص يدخل أسفل الشاشة، ويخلص لما يوصل فوق النص بشوي
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 0.9", "end 0.5"],
  });
  const progress = useSpring(scrollYProgress, scrollSpring);
  const words = text.split(/\s+/).filter(Boolean);

  return (
    <Typography ref={ref} component={component} dir="auto" {...rest}>
      {/* الجملة كاملة لقارئ الشاشة */}
      <SrOnly>{text}</SrOnly>
      <span aria-hidden>
        {reduce
          ? text
          : words.map((w, i) => (
              <span key={i}>
                <Word
                  word={w}
                  range={[i / words.length, (i + 1) / words.length]}
                  progress={progress}
                  dim={dim}
                />{" "}
              </span>
            ))}
      </span>
    </Typography>
  );
};

export default WordReveal;
