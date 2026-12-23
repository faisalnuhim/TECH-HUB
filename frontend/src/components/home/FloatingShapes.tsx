import Box from "@mui/material/Box";
import { alpha, useTheme } from "@mui/material/styles";
import Headphones from "@mui/icons-material/HeadphonesOutlined";
import Laptop from "@mui/icons-material/LaptopMacOutlined";
import Smartphone from "@mui/icons-material/SmartphoneOutlined";
import Gamepad from "@mui/icons-material/SportsEsportsOutlined";
import { motion, useTransform, type MotionValue } from "framer-motion";
import type { ReactNode } from "react";
import { brandGradient } from "../../motion/tokens";
import { useMotionPrefs } from "../../motion/useMotionPrefs";

// أشكال تطفو حول عنوان الـ Hero.
// depth = كم تتحرك مع الماوس (الأكبر = أقرب لك، فيتحرك أكثر)
// mobile = هل يظهر في الجوال (نخلي القليل بس عشان الأداء)
type ShapeKind = "cube" | "ring" | "dot" | "glass";
interface ShapeDef {
  kind: ShapeKind;
  top: string;
  left: string;
  size: number;
  depth: number;
  float: number; // كم يطفو لفوق وتحت
  rotate: number;
  time: number; // مدة الدورة
  mobile?: boolean;
  icon?: ReactNode;
}

const SHAPES: ShapeDef[] = [
  { kind: "cube", top: "16%", left: "8%", size: 64, depth: 50, float: 18, rotate: 20, time: 7, mobile: true },
  { kind: "ring", top: "70%", left: "12%", size: 90, depth: 30, float: 14, rotate: -30, time: 9 },
  { kind: "dot", top: "24%", left: "86%", size: 22, depth: 70, float: 22, rotate: 0, time: 6, mobile: true },
  { kind: "cube", top: "74%", left: "84%", size: 44, depth: 60, float: 16, rotate: -25, time: 8 },
  { kind: "glass", top: "30%", left: "4%", size: 58, depth: 80, float: 12, rotate: -8, time: 10, icon: <Laptop /> },
  { kind: "glass", top: "14%", left: "78%", size: 54, depth: 90, float: 14, rotate: 10, time: 9, icon: <Headphones /> },
  { kind: "glass", top: "58%", left: "90%", size: 50, depth: 70, float: 16, rotate: -6, time: 11, icon: <Smartphone /> },
  { kind: "glass", top: "82%", left: "30%", size: 46, depth: 40, float: 10, rotate: 8, time: 12, icon: <Gamepad /> },
];

const Shape = ({
  s,
  mx,
  my,
  animated,
}: {
  s: ShapeDef;
  mx: MotionValue<number>;
  my: MotionValue<number>;
  animated: boolean;
}) => {
  const theme = useTheme();
  // الماوس يمين → الشكل يروح يسار شوي (عكس الماوس = عمق)
  const x = useTransform(mx, (v) => v * -s.depth);
  const y = useTransform(my, (v) => v * -s.depth);

  const look = {
    cube: {
      borderRadius: 3,
      background: brandGradient,
      boxShadow: "0 20px 40px -12px rgba(124,58,237,0.5)",
    },
    ring: {
      borderRadius: "50%",
      border: `2px solid ${alpha(theme.palette.secondary.main, 0.35)}`,
    },
    dot: { borderRadius: "50%", background: "#06b6d4" },
    glass: {
      borderRadius: 3,
      display: "grid",
      placeItems: "center",
      color: "secondary.main",
      bgcolor: alpha(theme.palette.background.paper, 0.6),
      border: 1,
      borderColor: alpha(theme.palette.secondary.main, 0.2),
      backdropFilter: "blur(10px)",
      boxShadow: "0 12px 30px -12px rgba(37,99,235,0.35)",
    },
  }[s.kind];

  return (
    <Box
      sx={{
        position: "absolute",
        top: s.top,
        left: s.left,
        display: { xs: s.mobile ? "block" : "none", md: "block" },
      }}
    >
      <motion.div style={{ x, y }}>
        {/* دخول: الشكل يطلع من صغير */}
        <motion.div
          initial={{ opacity: 0, scale: 0.4 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.3 + s.depth / 400 }}
        >
          {/* الطفو: يطلع وينزل ويلف شوي بلا توقف */}
          <motion.div
            animate={
              animated
                ? { y: [0, -s.float, 0], rotate: [s.rotate, s.rotate + 8, s.rotate] }
                : { rotate: s.rotate }
            }
            transition={{ duration: s.time, repeat: Infinity, ease: "easeInOut" }}
          >
            <Box sx={{ width: s.size, height: s.size, ...look }}>{s.icon}</Box>
          </motion.div>
        </motion.div>
      </motion.div>
    </Box>
  );
};

const FloatingShapes = ({
  mx,
  my,
}: {
  mx: MotionValue<number>;
  my: MotionValue<number>;
}) => {
  const { reduce } = useMotionPrefs();
  return (
    <Box
      aria-hidden
      sx={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 0 }}
    >
      {SHAPES.map((s, i) => (
        <Shape key={i} s={s} mx={mx} my={my} animated={!reduce} />
      ))}
    </Box>
  );
};

export default FloatingShapes;
