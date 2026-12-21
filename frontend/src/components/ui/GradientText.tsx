import Box, { type BoxProps } from "@mui/material/Box";

// نص بتدرج ألوان (مثل عناوين الـ Hero في 21st.dev)
const GradientText = ({ sx, ...rest }: BoxProps) => (
  <Box
    component="span"
    sx={{
      background: "linear-gradient(90deg, #2563eb, #7c3aed, #06b6d4)",
      WebkitBackgroundClip: "text",
      backgroundClip: "text",
      color: "transparent",
      ...sx,
    }}
    {...rest}
  />
);

export default GradientText;
