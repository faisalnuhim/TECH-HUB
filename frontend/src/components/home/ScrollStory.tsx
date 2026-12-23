import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import Typography from "@mui/material/Typography";
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { useRef } from "react";
import { brandGradient, scrollSpring } from "../../motion/tokens";
import { useMotionPrefs } from "../../motion/useMotionPrefs";
import { Reveal } from "../motion";

// قسم "قصة": الشاشة تثبت (sticky) والجمل الكبيرة تتبدل وحدة ورا الثانية مع السكرول
// كل جملة: تكبر وتظهر، وبعدين تكبر أكثر وتختفي، وتطلع اللي بعدها
const STATEMENTS = [
  { kicker: "01", text: "Built for speed." },
  { kicker: "02", text: "Picked with care." },
  { kicker: "03", text: "At your door, fast." },
];

const Statement = ({
  index,
  total,
  progress,
  kicker,
  text,
}: {
  index: number;
  total: number;
  progress: MotionValue<number>;
  kicker: string;
  text: string;
}) => {
  const start = index / total;
  const end = (index + 1) / total;
  const fade = 0.25 / total; // جزء الظهور والاختفاء من كل مقطع
  const first = index === 0;
  const last = index === total - 1;

  // الأولى ظاهرة من البداية، والأخيرة تبقى ظاهرة للنهاية
  const opacity = useTransform(
    progress,
    [start, start + fade, end - fade, end],
    [first ? 1 : 0, 1, 1, last ? 1 : 0],
  );
  const scale = useTransform(progress, [start, end], [first ? 1 : 0.7, last ? 1 : 1.25]);
  const y = useTransform(progress, [start, end], [first ? 0 : 60, last ? 0 : -60]);

  return (
    <motion.div
      style={{
        position: "absolute",
        inset: 0,
        display: "grid",
        placeItems: "center",
        opacity,
        scale,
        y,
        willChange: "transform, opacity",
      }}
    >
      <Box sx={{ textAlign: "center", px: 2 }}>
        <Typography
          sx={{
            fontWeight: 700,
            letterSpacing: "0.3em",
            color: "secondary.main",
            mb: 2,
          }}
        >
          {kicker}
        </Typography>
        <Typography
          component="p"
          sx={{
            fontWeight: 800,
            letterSpacing: "-0.04em",
            lineHeight: 1,
            fontSize: { xs: "2.8rem", sm: "4.5rem", md: "6.5rem" },
          }}
        >
          {text}
        </Typography>
      </Box>
    </motion.div>
  );
};

const ScrollStory = () => {
  const ref = useRef<HTMLDivElement>(null);
  const { reduce } = useMotionPrefs();
  // 0 = بداية القسم وصلت فوق الشاشة، 1 = آخر القسم وصل تحت الشاشة
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });
  const progress = useSpring(scrollYProgress, scrollSpring);

  // مع تقليل الحركة: الجمل تحت بعض بدون تثبيت
  if (reduce) {
    return (
      <Container maxWidth="md" sx={{ py: 10, textAlign: "center" }}>
        {STATEMENTS.map((s) => (
          <Reveal key={s.kicker}>
            <Typography
              sx={{ fontWeight: 800, fontSize: { xs: "2.4rem", md: "4rem" }, my: 4 }}
            >
              {s.text}
            </Typography>
          </Reveal>
        ))}
      </Container>
    );
  }

  return (
    // القسم طويل، والجزء اللي داخله ثابت بالشاشة طول ما نسكرل فيه
    <Box
      ref={ref}
      component="section"
      aria-label="Why Tech Faisal"
      sx={{ position: "relative", height: { xs: "240vh", md: "300vh" } }}
    >
      <Box
        sx={{
          position: "sticky",
          top: 0,
          height: "100svh",
          overflow: "clip",
        }}
      >
        {STATEMENTS.map((s, i) => (
          <Statement
            key={s.kicker}
            index={i}
            total={STATEMENTS.length}
            progress={progress}
            kicker={s.kicker}
            text={s.text}
          />
        ))}

        {/* خط تقدم على الجنب */}
        <Box
          aria-hidden
          sx={{
            position: "absolute",
            right: { xs: 12, md: 32 },
            top: "30%",
            bottom: "30%",
            width: 3,
            borderRadius: 3,
            bgcolor: "divider",
            overflow: "hidden",
          }}
        >
          <motion.div
            style={{
              scaleY: progress,
              transformOrigin: "50% 0%",
              height: "100%",
              background: brandGradient,
            }}
          />
        </Box>
      </Box>
    </Box>
  );
};

export default ScrollStory;
