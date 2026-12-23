import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Container from "@mui/material/Container";
import Typography from "@mui/material/Typography";
import { alpha } from "@mui/material/styles";
import ArrowDownward from "@mui/icons-material/ArrowDownward";
import AutoAwesome from "@mui/icons-material/AutoAwesome";
import LocalShipping from "@mui/icons-material/LocalShippingOutlined";
import Verified from "@mui/icons-material/VerifiedOutlined";
import Replay from "@mui/icons-material/Replay";
import {
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import type { PointerEvent } from "react";
import AuroraBackground from "../ui/AuroraBackground";
import ShimmerButton from "../ui/ShimmerButton";
import { MagneticButton, SrOnly } from "../motion";
import { brandGradient, ease, scrollSpring, spring } from "../../motion/tokens";
import { useMotionPrefs } from "../../motion/useMotionPrefs";
import FloatingShapes from "./FloatingShapes";

const perks = [
  { icon: <LocalShipping fontSize="small" />, label: "Fast delivery" },
  { icon: <Verified fontSize="small" />, label: "Original products" },
  { icon: <Replay fontSize="small" />, label: "Easy returns" },
];

// العنوان كلمات، وكل كلمة لها لون (أو تدرج) خاص فيها
const LINE_1 = ["The", "tech", "you", "want,"];
const LINE_2 = [
  { word: "delivered", gradient: "linear-gradient(90deg, #2563eb, #7c3aed)" },
  { word: "fast.", gradient: "linear-gradient(90deg, #7c3aed, #06b6d4)" },
];
const FULL_TITLE = "The tech you want, delivered fast.";

// كلمة تطلع من تحت "نافذة" مقصوصة (مثل الستارة)
const Word = ({
  children,
  delay,
  gradient,
}: {
  children: string;
  delay: number;
  gradient?: string;
}) => (
  <Box
    component="span"
    sx={{
      display: "inline-block",
      overflow: "clip",
      verticalAlign: "top",
      // مسافة صغيرة تحت عشان الحروف النازلة (g, y) ما تنقص
      pb: "0.1em",
      mb: "-0.1em",
    }}
  >
    <motion.span
      style={{
        display: "inline-block",
        ...(gradient && {
          background: gradient,
          WebkitBackgroundClip: "text",
          backgroundClip: "text",
          color: "transparent",
        }),
      }}
      initial={{ y: "110%", opacity: 0 }}
      animate={{ y: "0%", opacity: 1 }}
      transition={{ duration: 0.75, ease: ease.out, delay }}
    >
      {children}
    </motion.span>
  </Box>
);

interface Props {
  onShop: () => void;
}

const HeroSection = ({ onShop }: Props) => {
  const { reduce, pointer } = useMotionPrefs();

  // ===== السكرول: النص يصغر ويختفي والمنتجات تطلع فوقه =====
  // نحسب التقدم من ارتفاع الشاشة: 0 = فوق، 1 = نزلنا شاشة كاملة
  const { scrollY } = useScroll();
  const raw = useTransform(scrollY, (y) =>
    Math.min(1, Math.max(0, y / window.innerHeight)),
  );
  const progress = useSpring(raw, scrollSpring);
  const scale = useTransform(progress, [0, 1], [1, 0.82]);
  const contentY = useTransform(progress, [0, 1], [0, -80]);
  const opacity = useTransform(progress, [0, 0.75], [1, 0]);
  // لما يختفي كامل نوقف رسمه، عشان ما يتعب الجهاز وهو ورا المنتجات
  const visibility = useTransform(raw, (v) => (v >= 1 ? "hidden" : "visible"));

  // ===== الماوس: الأشكال تتحرك عكس الماوس (parallax) =====
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const smx = useSpring(mx, spring.magnetic);
  const smy = useSpring(my, spring.magnetic);
  const handlePointer = (e: PointerEvent<HTMLElement>) => {
    if (!pointer) return;
    mx.set(e.clientX / window.innerWidth - 0.5);
    my.set(e.clientY / window.innerHeight - 0.5);
  };

  return (
    <motion.section
      onPointerMove={handlePointer}
      style={{
        // sticky: يثبت مكانه والمنتجات اللي تحته تطلع وتغطيه
        position: reduce ? "relative" : "sticky",
        top: 0,
        visibility: reduce ? undefined : visibility,
        overflow: "clip",
      }}
    >
      <Box
        sx={{
          position: "relative",
          minHeight: { xs: "calc(100svh - 72px)", md: "calc(100vh - 72px)" },
          display: "flex",
          alignItems: "center",
          py: { xs: 8, md: 10 },
        }}
      >
        <AuroraBackground />
        <FloatingShapes mx={smx} my={smy} />

        <motion.div
          style={
            reduce
              ? { width: "100%", position: "relative" }
              : { width: "100%", position: "relative", scale, y: contentY, opacity }
          }
        >
          <Container maxWidth="md" sx={{ textAlign: "center" }}>
            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.5, ease: ease.out }}
            >
              <Chip
                icon={<AutoAwesome sx={{ fontSize: 16 }} />}
                label="New arrivals every week"
                variant="outlined"
                sx={(t) => ({
                  mb: 3,
                  bgcolor: alpha(t.palette.background.paper, 0.7),
                  backdropFilter: "blur(8px)",
                  fontWeight: 500,
                })}
              />
            </motion.div>

            <Typography
              variant="h1"
              sx={{
                fontSize: { xs: "2.6rem", sm: "3.8rem", md: "5rem" },
                lineHeight: 1.05,
              }}
            >
              {/* قارئ الشاشة يقرأ العنوان كامل، والكلمات المتحركة مخفية عنه */}
              <SrOnly>{FULL_TITLE}</SrOnly>
              <Box component="span" aria-hidden sx={{ display: "block" }}>
                {LINE_1.map((w, i) => (
                  <span key={w}>
                    <Word delay={0.1 + i * 0.07}>{w}</Word>{" "}
                  </span>
                ))}
              </Box>
              <Box component="span" aria-hidden sx={{ display: "block" }}>
                {LINE_2.map((w, i) => (
                  <span key={w.word}>
                    <Word delay={0.4 + i * 0.09} gradient={w.gradient}>
                      {w.word}
                    </Word>{" "}
                  </span>
                ))}
              </Box>
            </Typography>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: ease.out, delay: 0.6 }}
            >
              <Typography
                color="text.secondary"
                sx={{
                  mt: 3,
                  fontSize: { xs: "1rem", md: "1.15rem" },
                  maxWidth: 560,
                  mx: "auto",
                }}
              >
                Laptops, phones and accessories from brands you trust, at fair
                prices.
              </Typography>
              <Box
                sx={{
                  mt: 4,
                  display: "flex",
                  gap: 1.5,
                  justifyContent: "center",
                  flexWrap: "wrap",
                }}
              >
                {/* الزر المغناطيسي يوديك للمنتجات مباشرة */}
                <MagneticButton>
                  <ShimmerButton size="large" onClick={onShop}>
                    Shop now
                  </ShimmerButton>
                </MagneticButton>
                <MagneticButton strength={0.2}>
                  <Button
                    size="large"
                    variant="outlined"
                    color="inherit"
                    endIcon={<ArrowDownward />}
                    onClick={onShop}
                    sx={(t) => ({
                      borderColor: "divider",
                      bgcolor: alpha(t.palette.background.paper, 0.7),
                      backdropFilter: "blur(8px)",
                      transition: "transform 150ms ease, border-color 200ms ease",
                      "&:hover": { borderColor: "secondary.main" },
                      "&:active": { transform: "scale(0.97)" },
                      "& .MuiButton-endIcon": {
                        transition: "transform 250ms ease",
                      },
                      "&:hover .MuiButton-endIcon": { transform: "translateY(3px)" },
                    })}
                  >
                    Browse products
                  </Button>
                </MagneticButton>
              </Box>
            </motion.div>

            {/* المميزات: وحدة ورا الثانية */}
            <Box
              sx={{
                mt: 5,
                display: "flex",
                gap: 3,
                justifyContent: "center",
                flexWrap: "wrap",
                // أغمق شوي من text.secondary لأن الخلفية الملونة ورا تقلل الوضوح
                color: "text.primary",
                opacity: 0.85,
              }}
            >
              {perks.map((p, i) => (
                <motion.div
                  key={p.label}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, ease: ease.out, delay: 0.8 + i * 0.08 }}
                  style={{ display: "flex", alignItems: "center", gap: 6 }}
                >
                  {p.icon}
                  <Typography variant="body2">{p.label}</Typography>
                </motion.div>
              ))}
            </Box>
          </Container>
        </motion.div>

        {/* مؤشر "انزل" تحت: ماوس صغير والنقطة تنزل وتطلع */}
        <Box
          component="button"
          onClick={onShop}
          aria-label="Scroll to products"
          sx={{
            position: "absolute",
            bottom: { xs: 16, md: 28 },
            left: "50%",
            transform: "translateX(-50%)",
            width: 26,
            height: 40,
            borderRadius: 999,
            border: 2,
            borderColor: "text.secondary",
            bgcolor: "transparent",
            cursor: "pointer",
            display: { xs: "none", sm: "flex" },
            justifyContent: "center",
            pt: "6px",
            opacity: 0.7,
            transition: "opacity 200ms ease",
            "&:hover": { opacity: 1 },
          }}
        >
          <motion.span
            animate={reduce ? undefined : { y: [0, 12, 0], opacity: [1, 0.2, 1] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
            style={{
              width: 4,
              height: 8,
              borderRadius: 4,
              background: brandGradient,
              display: "block",
            }}
          />
        </Box>
      </Box>
    </motion.section>
  );
};

export default HeroSection;
