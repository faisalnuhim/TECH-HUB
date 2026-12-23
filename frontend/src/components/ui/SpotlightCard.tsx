import Box, { type BoxProps } from "@mui/material/Box";
import { alpha, useTheme } from "@mui/material/styles";
import { motion, useMotionTemplate, useMotionValue } from "framer-motion";
import { useRef, type MouseEvent } from "react";

// مستوحى من "Spotlight Card" في 21st.dev:
// دائرة ضوء ناعمة تلحق الماوس داخل الكرت
// مكان الماوس محفوظ في motion values، فما يعيد رسم React مع كل حركة
interface Props extends BoxProps {
  spotlightColor?: string;
}

const SpotlightCard = ({ children, spotlightColor, sx, ...rest }: Props) => {
  const theme = useTheme();
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const color = spotlightColor ?? alpha(theme.palette.secondary.main, 0.18);
  const background = useMotionTemplate`radial-gradient(500px circle at ${x}px ${y}px, ${color}, transparent 40%)`;

  const handleMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    x.set(e.clientX - rect.left);
    y.set(e.clientY - rect.top);
  };

  return (
    <Box
      ref={ref}
      onMouseMove={handleMove}
      // sx ممكن يكون object أو دالة (theme) أو array، فندمجه بطريقة MUI (array)
      // بدل ...sx اللي كان يضيّع sx لو كان دالة
      sx={[
        {
          position: "relative",
          overflow: "hidden",
          borderRadius: 4,
          border: 1,
          borderColor: "divider",
          bgcolor: "background.paper",
          transition: "border-color 250ms ease, box-shadow 250ms ease",
          "&:hover": {
            borderColor: alpha(theme.palette.secondary.main, 0.4),
            boxShadow: `0 12px 40px -12px ${alpha(theme.palette.secondary.main, 0.25)}`,
          },
          // الضوء يظهر بس مع المرور
          "& > .spotlight": { opacity: 0, transition: "opacity 300ms ease" },
          "&:hover > .spotlight": { opacity: 1 },
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
      {...rest}
    >
      {/* طبقة الضوء */}
      <motion.div
        aria-hidden
        className="spotlight"
        style={{
          pointerEvents: "none",
          position: "absolute",
          inset: 0,
          background,
          zIndex: 0,
        }}
      />
      <Box sx={{ position: "relative", zIndex: 1, height: "100%" }}>
        {children}
      </Box>
    </Box>
  );
};

export default SpotlightCard;
