import { Box, Container, Typography } from "@mui/material";
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import type { PointerEvent } from "react";
import { useNavigate } from "react-router-dom";
import AnimatedPage from "../components/AnimatedPage";
import AuroraBackground from "../components/ui/AuroraBackground";
import ShimmerButton from "../components/ui/ShimmerButton";
import { MagneticButton, SrOnly, StaggerGroup, StaggerItem } from "../components/motion";
import { spring, stagger } from "../motion/tokens";
import { useMotionPrefs } from "../motion/useMotionPrefs";

// كل رقم: لونه، كم يتحرك مع الماوس (depth)، وسرعة طفوه
const DIGITS = [
  { char: "4", gradient: "linear-gradient(135deg, #2563eb, #7c3aed)", depth: 40, time: 3.2 },
  { char: "0", gradient: "linear-gradient(135deg, #7c3aed, #06b6d4)", depth: 70, time: 2.6 },
  { char: "4", gradient: "linear-gradient(135deg, #06b6d4, #2563eb)", depth: 50, time: 3.6 },
];

// رقم واحد: يطفو، يميل باتجاه الماوس، ينط لما تمر عليه، وتقدر تسحبه ويرجع مكانه
const Digit = ({
  d,
  index,
  mx,
  my,
}: {
  d: (typeof DIGITS)[number];
  index: number;
  mx: MotionValue<number>;
  my: MotionValue<number>;
}) => {
  const { reduce, pointer } = useMotionPrefs();
  const x = useTransform(mx, (v) => v * d.depth);
  const y = useTransform(my, (v) => v * d.depth);
  const rotateY = useTransform(mx, (v) => v * 30);
  const rotateX = useTransform(my, (v) => v * -30);

  return (
    // 1) الدخول: كل رقم ينط من تحت بعد اللي قبله
    <motion.div
      initial={{ y: 120, opacity: 0, rotate: index % 2 ? 20 : -20 }}
      animate={{ y: 0, opacity: 1, rotate: 0 }}
      transition={{ type: "spring", stiffness: 200, damping: 14, delay: 0.1 + index * 0.12 }}
    >
      {/* 2) الماوس: يتحرك ويميل باتجاهه */}
      <motion.div style={pointer ? { x, y, rotateX, rotateY, transformPerspective: 600 } : undefined}>
        {/* 3) الطفو بلا توقف */}
        <motion.div
          animate={reduce ? undefined : { y: [0, -18, 0], rotate: [0, index % 2 ? 4 : -4, 0] }}
          transition={{ duration: d.time, repeat: Infinity, ease: "easeInOut", delay: index * 0.3 }}
        >
          {/* 4) التفاعل: مرور = نطة، ضغطة = لفة، سحب = يرجع مكانه */}
          <motion.span
            aria-hidden
            drag={!reduce}
            dragSnapToOrigin
            dragElastic={0.5}
            whileHover={reduce ? undefined : { scale: 1.12, y: -12 }}
            whileTap={reduce ? undefined : { scale: 0.9, rotate: index % 2 ? -12 : 12 }}
            whileDrag={{ scale: 1.15, cursor: "grabbing" }}
            transition={spring.snappy}
            style={{
              display: "inline-block",
              cursor: "grab",
              background: d.gradient,
              WebkitBackgroundClip: "text",
              backgroundClip: "text",
              color: "transparent",
              touchAction: "none",
              userSelect: "none",
            }}
          >
            {d.char}
          </motion.span>
        </motion.div>
      </motion.div>
    </motion.div>
  );
};

const NotFoundPage = () => {
  const navigate = useNavigate();
  const { pointer } = useMotionPrefs();

  // مكان الماوس من -0.5 إلى 0.5، مع تنعيم
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const mx = useSpring(rawX, spring.magnetic);
  const my = useSpring(rawY, spring.magnetic);
  const handlePointer = (e: PointerEvent<HTMLDivElement>) => {
    if (!pointer) return;
    rawX.set(e.clientX / window.innerWidth - 0.5);
    rawY.set(e.clientY / window.innerHeight - 0.5);
  };
  const resetPointer = () => {
    rawX.set(0);
    rawY.set(0);
  };

  return (
    <AnimatedPage>
      <Box
        onPointerMove={handlePointer}
        onPointerLeave={resetPointer}
        sx={{ position: "relative", overflow: "clip", minHeight: "calc(100vh - 72px)", display: "flex", alignItems: "center" }}
      >
        <AuroraBackground />
        <Container maxWidth="sm" sx={{ position: "relative", py: 12, textAlign: "center" }}>
          {/* رقم 404 كبير بألوان متدرجة، وأصغر شوي في الجوال (xs) */}
          <Typography
            variant="h1"
            sx={{
              fontSize: { xs: "6.5rem", sm: "10rem" },
              fontWeight: 800,
              lineHeight: 1,
              display: "flex",
              justifyContent: "center",
              gap: { xs: 1, sm: 2 },
              mb: 2,
            }}
          >
            <SrOnly>404</SrOnly>
            {DIGITS.map((d, i) => (
              <Digit key={i} d={d} index={i} mx={mx} my={my} />
            ))}
          </Typography>

          <StaggerGroup inView={false} gap={stagger.slow} delay={0.5}>
            <StaggerItem>
              <Typography variant="h5" component="h2">
                Page not found
              </Typography>
            </StaggerItem>
            <StaggerItem>
              <Typography color="text.secondary" sx={{ mt: 1, mb: 1 }}>
                The page you are looking for does not exist.
              </Typography>
            </StaggerItem>
            <StaggerItem>
              <Typography variant="caption" color="text.secondary" sx={{ display: "block", mb: 4, opacity: 0.8 }}>
                Psst… try dragging the numbers.
              </Typography>
            </StaggerItem>
            <StaggerItem>
              {/* يرجعه للصفحة الرئيسية */}
              <MagneticButton>
                <ShimmerButton size="large" onClick={() => navigate("/")}>
                  Back to shop
                </ShimmerButton>
              </MagneticButton>
            </StaggerItem>
          </StaggerGroup>
        </Container>
      </Box>
    </AnimatedPage>
  );
};

export default NotFoundPage;
