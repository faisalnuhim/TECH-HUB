import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import Link from "@mui/material/Link";
import Typography from "@mui/material/Typography";
import Bolt from "@mui/icons-material/Bolt";
import { motion, useScroll, useSpring, useTransform } from "framer-motion";
import { useRef } from "react";
import { Link as RouterLink } from "react-router-dom";
import { brandGradient, scrollSpring, stagger } from "../motion/tokens";
import { useMotionPrefs } from "../motion/useMotionPrefs";
import { StaggerGroup, StaggerItem } from "./motion";

// فوتر مستوحى من "Motion Footer" في 21st.dev:
// كلمة TECH FAISAL كبيرة تكبر وتطلع كل ما قربت من آخر الصفحة
// السنة نحسبها مرة وحدة
const YEAR = new Date().getFullYear();

const links = [
  { to: "/", label: "Shop" },
  { to: "/cart", label: "Cart" },
  { to: "/my-orders", label: "Orders" },
];

const Footer = () => {
  const ref = useRef<HTMLElement>(null);
  const { reduce } = useMotionPrefs();

  // 0 = الفوتر بدأ يطلع من تحت، 1 = وصلنا آخر الصفحة
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end end"],
  });
  const progress = useSpring(scrollYProgress, scrollSpring);
  const scale = useTransform(progress, [0, 1], [0.75, 1]);
  const y = useTransform(progress, [0, 1], ["35%", "0%"]);
  const opacity = useTransform(progress, [0, 0.7], [0.15, 1]);

  return (
    <Box
      ref={ref}
      component="footer"
      sx={{
        mt: 10,
        borderTop: 1,
        borderColor: "divider",
        pt: 5,
        overflow: "clip", // الكلمة الكبيرة ما تسوي سكرول أفقي
      }}
    >
      <Container maxWidth="lg">
        <StaggerGroup gap={stagger.fast}>
          <Box
            sx={{
              display: "flex",
              flexDirection: { xs: "column", sm: "row" },
              alignItems: { xs: "flex-start", sm: "center" },
              justifyContent: "space-between",
              gap: 3,
            }}
          >
            <StaggerItem>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <Bolt sx={{ color: "secondary.main" }} />
                <Typography sx={{ fontWeight: 700 }}>Tech Faisal</Typography>
              </Box>
            </StaggerItem>
            <StaggerItem>
              <Box component="nav" sx={{ display: "flex", gap: 3 }}>
                {links.map((l) => (
                  <Link
                    key={l.to}
                    component={RouterLink}
                    to={l.to}
                    underline="none"
                    color="text.secondary"
                    sx={{
                      position: "relative",
                      transition: "color 200ms ease",
                      // خط تحت الرابط يتمدد من النص عند المرور
                      "&::after": {
                        content: '""',
                        position: "absolute",
                        left: 0,
                        right: 0,
                        bottom: -3,
                        height: 2,
                        borderRadius: 1,
                        background: brandGradient,
                        transform: "scaleX(0)",
                        transition: "transform 250ms cubic-bezier(.22,1,.36,1)",
                      },
                      "&:hover, &:focus-visible": { color: "text.primary" },
                      "&:hover::after, &:focus-visible::after": {
                        transform: "scaleX(1)",
                      },
                    }}
                  >
                    {l.label}
                  </Link>
                ))}
              </Box>
            </StaggerItem>
            <StaggerItem>
              <Typography variant="body2" color="text.secondary">
                © {YEAR} Tech Faisal. All rights reserved.
              </Typography>
            </StaggerItem>
          </Box>
        </StaggerGroup>
      </Container>

      {/* الكلمة الكبيرة: زينة بس، فنخفيها عن قارئ الشاشة */}
      <motion.div
        aria-hidden
        style={
          reduce
            ? undefined
            : { scale, y, opacity, transformOrigin: "50% 100%", willChange: "transform" }
        }
      >
        <Box
          sx={{
            mt: 4,
            textAlign: "center",
            whiteSpace: "nowrap",
            fontWeight: 800,
            letterSpacing: "-0.05em",
            lineHeight: 0.8,
            // الحجم حسب عرض الشاشة عشان "TECH FAISAL" (11 حرف) تكفي حتى في 320px
            fontSize: "clamp(2.4rem, 13.5vw, 12rem)",
            background: brandGradient,
            WebkitBackgroundClip: "text",
            backgroundClip: "text",
            color: "transparent",
            userSelect: "none",
            // نقص أسفل الحروف شوي عشان تبان طالعة من تحت الصفحة
            mb: "-0.08em",
          }}
        >
          TECH FAISAL
        </Box>
      </motion.div>
    </Box>
  );
};

export default Footer;
