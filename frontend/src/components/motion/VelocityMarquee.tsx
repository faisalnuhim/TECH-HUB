import Box from "@mui/material/Box";
import type { SxProps, Theme } from "@mui/material/styles";
import {
  motion,
  useAnimationFrame,
  useInView,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
  wrap,
} from "framer-motion";
import { Fragment, useRef } from "react";
import { brandGradient } from "../../motion/tokens";
import { useMotionPrefs } from "../../motion/useMotionPrefs";
import SrOnly from "./SrOnly";

// شريط نص كبير يمشي لحاله، ويسرع كل ما سكرلت أسرع
// ولو سكرلت لفوق يعكس اتجاهه
interface Props {
  items: string[];
  speed?: number; // السرعة العادية (% في الثانية)
  direction?: 1 | -1;
  sx?: SxProps<Theme>;
}

const VelocityMarquee = ({ items, speed = 3, direction = -1, sx }: Props) => {
  const ref = useRef<HTMLDivElement>(null);
  const { reduce } = useMotionPrefs();
  // نوقف الحساب لما الشريط مو ظاهر، عشان ما نتعب الجهاز
  const inView = useInView(ref);

  const baseX = useMotionValue(0);
  const { scrollY } = useScroll();
  const velocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(velocity, { damping: 50, stiffness: 400 });
  // كل 1000px/ثانية سكرول = 4 أضعاف السرعة
  const factor = useTransform(smoothVelocity, [0, 1000], [0, 4], {
    clamp: false,
  });

  // عندنا نسختين من النص، فنلف بين 0 و -50% وتبان الحركة ما تنتهي
  const x = useTransform(baseX, (v) => `${wrap(-50, 0, v)}%`);
  const dir = useRef<number>(direction);

  useAnimationFrame((_, delta) => {
    if (reduce || !inView) return;
    const f = factor.get();
    // اتجاه السكرول يحدد اتجاه الشريط
    if (f < 0) dir.current = -direction;
    else if (f > 0) dir.current = direction;
    const move = dir.current * speed * (delta / 1000) * (1 + Math.abs(f));
    baseX.set(baseX.get() + move);
  });

  const chunk = (copy: number) => (
    <Box sx={{ display: "flex", flexShrink: 0, alignItems: "center" }}>
      {[...items, ...items].map((item, i) => (
        <Fragment key={`${copy}-${i}`}>
          <Box
            component="span"
            sx={{
              px: { xs: 2, md: 3 },
              // كلمة مليانة وكلمة مفرّغة بالتناوب
              ...(i % 2 === 1 && {
                color: "transparent",
                WebkitTextStroke: (t: Theme) => `1.5px ${t.palette.text.primary}`,
              }),
            }}
          >
            {item}
          </Box>
          <Box
            component="span"
            sx={{
              width: { xs: 10, md: 16 },
              height: { xs: 10, md: 16 },
              borderRadius: "50%",
              background: brandGradient,
              flexShrink: 0,
            }}
          />
        </Fragment>
      ))}
    </Box>
  );

  return (
    <Box
      ref={ref}
      sx={{
        overflow: "clip",
        py: { xs: 2, md: 3 },
        fontWeight: 800,
        fontSize: { xs: "2.4rem", sm: "3.5rem", md: "5rem" },
        lineHeight: 1,
        letterSpacing: "-0.03em",
        textTransform: "uppercase",
        ...sx,
      }}
    >
      <SrOnly>{items.join(" · ")}</SrOnly>
      <motion.div
        aria-hidden
        style={{ x, display: "flex", width: "max-content", willChange: "transform" }}
      >
        {chunk(0)}
        {chunk(1)}
      </motion.div>
    </Box>
  );
};

export default VelocityMarquee;
