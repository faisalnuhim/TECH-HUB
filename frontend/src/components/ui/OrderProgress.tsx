import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import { alpha, useTheme } from "@mui/material/styles";
import Check from "@mui/icons-material/Check";
import Inventory from "@mui/icons-material/Inventory2Outlined";
import LocalShipping from "@mui/icons-material/LocalShippingOutlined";
import Home from "@mui/icons-material/HomeOutlined";
import { motion } from "framer-motion";
import { brandGradient, ease, viewport } from "../../motion/tokens";
import { useMotionPrefs } from "../../motion/useMotionPrefs";

// شريط حالة الطلب: قيد التجهيز ← انشحن ← وصل
// الخط يتعبى لين الحالة الحالية، والخطوات تنوّر وحدة ورا الثانية،
// والخطوة الحالية حولها نبضة
const STEPS = [
  { key: "pending", label: "Preparing", icon: <Inventory sx={{ fontSize: 18 }} /> },
  { key: "shipped", label: "Shipped", icon: <LocalShipping sx={{ fontSize: 18 }} /> },
  { key: "delivered", label: "Delivered", icon: <Home sx={{ fontSize: 18 }} /> },
];

const OrderProgress = ({ status }: { status: string }) => {
  const theme = useTheme();
  const { reduce } = useMotionPrefs();
  // إذا الحالة مو معروفة نعتبرها قيد التجهيز
  const current = Math.max(0, STEPS.findIndex((s) => s.key === status));
  const done = current === STEPS.length - 1;
  const fill = current / (STEPS.length - 1); // 0 أو 0.5 أو 1
  const FILL_TIME = 0.8;

  return (
    <Box
      role="img"
      aria-label={`Order status: ${STEPS[current].label}`}
      sx={{ position: "relative", mt: 3, mb: 1, px: { xs: 1, sm: 3 } }}
    >
      {/* الخط الرمادي، وفوقه الخط الملون اللي يتعبى */}
      <Box
        sx={{
          position: "absolute",
          top: 17,
          left: { xs: "calc(8px + 18px)", sm: "calc(24px + 18px)" },
          right: { xs: "calc(8px + 18px)", sm: "calc(24px + 18px)" },
          height: 4,
          borderRadius: 4,
          bgcolor: "divider",
          overflow: "hidden",
        }}
      >
        <motion.div
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: fill }}
          viewport={viewport}
          transition={{ duration: reduce ? 0 : FILL_TIME, ease: ease.out, delay: 0.2 }}
          style={{
            height: "100%",
            transformOrigin: "0% 50%",
            background: done ? theme.palette.success.main : brandGradient,
          }}
        />
      </Box>

      <Box sx={{ position: "relative", display: "flex", justifyContent: "space-between" }}>
        {STEPS.map((step, i) => {
          const reached = i <= current;
          const isCurrent = i === current;
          // كل خطوة تنوّر لما يوصلها الخط
          const delay = 0.2 + (current === 0 ? 0 : (i / current) * FILL_TIME);
          const activeColor = done ? theme.palette.success.main : theme.palette.secondary.main;
          return (
            <Box
              key={step.key}
              sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 0.75, width: 36 }}
            >
              <Box sx={{ position: "relative", width: 36, height: 36 }}>
                {/* نبضة حول الخطوة الحالية (لو الطلب ما وصل لسه) */}
                {isCurrent && !done && !reduce && (
                  <motion.span
                    aria-hidden
                    animate={{ scale: [1, 1.7], opacity: [0.45, 0] }}
                    transition={{ duration: 1.6, repeat: Infinity, ease: "easeOut", delay: delay + 0.3 }}
                    style={{
                      position: "absolute",
                      inset: 0,
                      borderRadius: "50%",
                      background: activeColor,
                    }}
                  />
                )}
                <motion.div
                  initial={{ scale: 0.6, opacity: 0.4 }}
                  whileInView={{ scale: 1, opacity: 1 }}
                  viewport={viewport}
                  transition={{ type: "spring", stiffness: 400, damping: 18, delay: reached ? delay : 0.1 }}
                  style={{
                    position: "relative",
                    width: 36,
                    height: 36,
                    borderRadius: "50%",
                    display: "grid",
                    placeItems: "center",
                    // الأخضر في الداكن فاتح، فالأيقونة عليه غامقة
                    color: reached
                      ? done
                        ? theme.palette.success.contrastText
                        : "#fff"
                      : theme.palette.text.secondary,
                    background: reached
                      ? done
                        ? theme.palette.success.main
                        : brandGradient
                      : theme.palette.background.paper,
                    border: reached ? "none" : `2px solid ${theme.palette.divider}`,
                    boxShadow: reached ? `0 6px 16px -6px ${alpha(activeColor, 0.7)}` : "none",
                  }}
                >
                  {/* الخطوات اللي خلصت عليها صح */}
                  {reached && !isCurrent ? <Check sx={{ fontSize: 18 }} /> : step.icon}
                </motion.div>
              </Box>
              <Typography
                variant="caption"
                sx={{
                  whiteSpace: "nowrap",
                  fontWeight: isCurrent ? 700 : 500,
                  color: reached ? "text.primary" : "text.secondary",
                }}
              >
                {step.label}
              </Typography>
            </Box>
          );
        })}
      </Box>
    </Box>
  );
};

export default OrderProgress;
