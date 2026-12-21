import Button, { type ButtonProps } from "@mui/material/Button";
import { keyframes } from "@mui/material/styles";

// مستوحى من "Shimmer Button" في 21st.dev:
// لمعة تمر على الزر بشكل متكرر
const shimmer = keyframes`
  0%   { transform: translateX(-120%) skewX(-20deg); }
  60%  { transform: translateX(220%) skewX(-20deg); }
  100% { transform: translateX(220%) skewX(-20deg); }
`;

const ShimmerButton = ({ sx, children, ...rest }: ButtonProps) => (
  <Button
    variant="contained"
    sx={{
      position: "relative",
      overflow: "hidden",
      background: "linear-gradient(135deg, #2563eb 0%, #7c3aed 100%)",
      color: "#fff",
      boxShadow: "0 8px 24px -8px rgba(99, 102, 241, 0.6)",
      transition: "transform 150ms ease, box-shadow 250ms ease",
      "&:hover": {
        background: "linear-gradient(135deg, #1d4ed8 0%, #6d28d9 100%)",
        boxShadow: "0 10px 30px -8px rgba(99, 102, 241, 0.8)",
      },
      "&:active": { transform: "scale(0.97)" },
      "&::after": {
        content: '""',
        position: "absolute",
        top: 0,
        left: 0,
        width: "40%",
        height: "100%",
        background:
          "linear-gradient(90deg, transparent, rgba(255,255,255,0.45), transparent)",
        animation: `${shimmer} 2.8s ease-in-out infinite`,
      },
      "&.Mui-disabled": { opacity: 0.6, color: "#fff" },
      "@media (prefers-reduced-motion: reduce)": {
        "&::after": { animation: "none", display: "none" },
      },
      ...sx,
    }}
    {...rest}
  >
    {children}
  </Button>
);

export default ShimmerButton;
