import Box from "@mui/material/Box";
import { alpha } from "@mui/material/styles";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Link as RouterLink, useLocation } from "react-router-dom";
import { spring } from "../motion/tokens";
import { CALM_TRANSITION } from "../motion/variants";
import { useMotionPrefs } from "../motion/useMotionPrefs";

const TABS = [
  { to: "/admin/products", label: "Products" },
  { to: "/admin/orders", label: "Orders" },
];
const TAB_WIDTH = 120;

// التبويبات داخل كل صفحة أدمن، فتنشال وترجع مع كل تنقل.
// عشان الخلفية "تنزلق" من التبويب القديم للجديد، نتذكر آخر تبويب كان مختار
let lastIndex: number | null = null;

const AdminTabs = () => {
  // الرابط الحالي يحدد أي تبويب مختار
  const { pathname } = useLocation();
  const { reduce } = useMotionPrefs();
  const current = Math.max(0, TABS.findIndex((t) => t.to === pathname));
  // من وين تبدأ الخلفية (التبويب اللي قبل)
  const [from] = useState(() => lastIndex ?? current);
  useEffect(() => {
    lastIndex = current;
  }, [current]);

  return (
    <Box
      component="nav"
      aria-label="Admin sections"
      sx={{
        position: "relative",
        display: "inline-flex",
        p: 0.5,
        mb: 3,
        borderRadius: 999,
        bgcolor: "background.paper",
        border: 1,
        borderColor: "divider",
      }}
    >
      {/* الخلفية الملونة اللي تنزلق تحت التبويب المختار */}
      <motion.div
        aria-hidden
        initial={{ x: from * TAB_WIDTH }}
        animate={{ x: current * TAB_WIDTH }}
        transition={reduce ? { duration: 0 } : spring.soft}
        style={{ position: "absolute", top: 4, bottom: 4, left: 4, width: TAB_WIDTH }}
      >
        <Box
          sx={(t) => ({
            width: "100%",
            height: "100%",
            borderRadius: 999,
            bgcolor: alpha(t.palette.secondary.main, 0.12),
            border: 1,
            borderColor: alpha(t.palette.secondary.main, 0.3),
          })}
        />
      </motion.div>
      {TABS.map((t, i) => (
        <Box
          key={t.to}
          component={RouterLink}
          to={t.to}
          // بين صفحات الأدمن: انتقال هادي بدون ستارة
          state={CALM_TRANSITION}
          aria-current={i === current ? "page" : undefined}
          sx={{
            position: "relative",
            width: TAB_WIDTH,
            py: 1,
            textAlign: "center",
            borderRadius: 999,
            fontWeight: 600,
            fontSize: 14,
            textDecoration: "none",
            color: i === current ? "text.primary" : "text.secondary",
            transition: "color 200ms ease, transform 150ms ease",
            "&:hover": { color: "text.primary" },
            "&:active": { transform: "scale(0.96)" },
            "&:focus-visible": {
              outline: "2px solid",
              outlineColor: "secondary.main",
              outlineOffset: 2,
            },
          }}
        >
          {t.label}
        </Box>
      ))}
    </Box>
  );
};

export default AdminTabs;
