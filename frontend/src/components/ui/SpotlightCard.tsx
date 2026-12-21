import Box, { type BoxProps } from "@mui/material/Box";
import { alpha, useTheme } from "@mui/material/styles";
import { useRef, useState, type MouseEvent } from "react";

// مستوحى من "Spotlight Card" في 21st.dev:
// دائرة ضوء ناعمة تلحق الماوس داخل الكرت
interface Props extends BoxProps {
  spotlightColor?: string;
}

const SpotlightCard = ({ children, spotlightColor, sx, ...rest }: Props) => {
  const theme = useTheme();
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [hovered, setHovered] = useState(false);

  const color =
    spotlightColor ?? alpha(theme.palette.secondary.main, 0.18);

  const handleMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    setPos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
  };

  return (
    <Box
      ref={ref}
      onMouseMove={handleMove}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      sx={{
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
        ...sx,
      }}
      {...rest}
    >
      {/* طبقة الضوء */}
      <Box
        aria-hidden
        sx={{
          pointerEvents: "none",
          position: "absolute",
          inset: 0,
          opacity: hovered ? 1 : 0,
          transition: "opacity 300ms ease",
          background: `radial-gradient(500px circle at ${pos.x}px ${pos.y}px, ${color}, transparent 40%)`,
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
