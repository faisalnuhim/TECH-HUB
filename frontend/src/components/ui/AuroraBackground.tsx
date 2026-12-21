import Box from "@mui/material/Box";
import { useTheme } from "@mui/material/styles";
import { motion, useReducedMotion } from "framer-motion";

// مستوحى من خلفيات "Aurora / Gradient" في 21st.dev:
// كرات ألوان مضبّبة تتحرك ببطء خلف المحتوى
const blobs = [
  { color: "#2563eb", size: 420, top: "-10%", left: "-5%", dx: 60, dy: 40 },
  { color: "#7c3aed", size: 380, top: "10%", left: "55%", dx: -50, dy: 60 },
  { color: "#06b6d4", size: 300, top: "45%", left: "25%", dx: 40, dy: -50 },
];

const AuroraBackground = () => {
  const theme = useTheme();
  const reduce = useReducedMotion();
  const isDark = theme.palette.mode === "dark";

  return (
    <Box
      aria-hidden
      sx={{
        position: "absolute",
        inset: 0,
        overflow: "hidden",
        pointerEvents: "none",
        zIndex: 0,
      }}
    >
      {blobs.map((b, i) => (
        <motion.div
          key={i}
          style={{
            position: "absolute",
            top: b.top,
            left: b.left,
            width: b.size,
            height: b.size,
            borderRadius: "50%",
            background: b.color,
            filter: "blur(90px)",
            opacity: isDark ? 0.35 : 0.22,
          }}
          animate={reduce ? undefined : { x: [0, b.dx, 0], y: [0, b.dy, 0] }}
          transition={{
            duration: 14 + i * 3,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      ))}
      {/* شبكة خفيفة فوق الألوان */}
      <Box
        sx={{
          position: "absolute",
          inset: 0,
          backgroundImage: `linear-gradient(${theme.palette.divider} 1px, transparent 1px), linear-gradient(90deg, ${theme.palette.divider} 1px, transparent 1px)`,
          backgroundSize: "48px 48px",
          opacity: 0.4,
          maskImage:
            "radial-gradient(ellipse at center, black 30%, transparent 75%)",
          WebkitMaskImage:
            "radial-gradient(ellipse at center, black 30%, transparent 75%)",
        }}
      />
    </Box>
  );
};

export default AuroraBackground;
