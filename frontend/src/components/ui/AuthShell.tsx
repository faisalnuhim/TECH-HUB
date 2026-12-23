import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import { alpha } from "@mui/material/styles";
import Check from "@mui/icons-material/Check";
import {
  AnimatePresence,
  motion,
  useAnimate,
  useMotionTemplate,
  useMotionValue,
  useSpring,
} from "framer-motion";
import { useEffect, useState, type PointerEvent, type ReactNode } from "react";
import AnimatedPage from "../AnimatedPage";
import AuroraBackground from "./AuroraBackground";
import SpotlightCard from "./SpotlightCard";
import { brandGradient, duration, ease, spring } from "../../motion/tokens";
import { useMotionPrefs } from "../../motion/useMotionPrefs";

// الإطار المشترك لصفحات الدخول والتسجيل (مستوحى من Sign In blocks في 21st.dev)
// - خلفية حيّة: ألوان تتحرك + حلقة ألوان تدور + ضوء يلحق الماوس
// - الكرت يهتز لما يطلع خطأ
// - لما تنجح العملية: الأيقونة تصير علامة صح خضراء
interface Props {
  icon: ReactNode;
  title: string;
  subtitle: string;
  children: ReactNode;
  error?: string; // أي خطأ جديد يهز الكرت
  success?: boolean; // تمت العملية بنجاح
}

const AuthShell = ({ icon, title, subtitle, children, error, success }: Props) => {
  const { reduce, pointer } = useMotionPrefs();
  const [cardScope, animateCard] = useAnimate<HTMLDivElement>();
  // نعد محاولات الإرسال، عشان نفس الخطأ مرتين يهز الكرت مرتين
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!error || reduce || !cardScope.current) return;
    animateCard(
      cardScope.current,
      { x: [0, -12, 12, -8, 8, -4, 0] },
      { duration: 0.45, ease: "easeInOut" },
    );
  }, [error, attempt, reduce, animateCard, cardScope]);

  // ضوء كبير يلحق الماوس ببطء (بس مع الماوس، مو اللمس)
  const mx = useMotionValue(50);
  const my = useMotionValue(40);
  const sx = useSpring(mx, { stiffness: 60, damping: 20 });
  const sy = useSpring(my, { stiffness: 60, damping: 20 });
  const glow = useMotionTemplate`radial-gradient(600px circle at ${sx}% ${sy}%, rgba(124,58,237,0.16), transparent 60%)`;
  const handlePointer = (e: PointerEvent<HTMLDivElement>) => {
    if (!pointer) return;
    const rect = e.currentTarget.getBoundingClientRect();
    mx.set(((e.clientX - rect.left) / rect.width) * 100);
    my.set(((e.clientY - rect.top) / rect.height) * 100);
  };

  return (
    <Box
      onPointerMove={handlePointer}
      // كل ما انرسل الفورم نزيد العداد
      onSubmitCapture={() => setAttempt((n) => n + 1)}
      sx={{
        position: "relative",
        overflow: "clip",
        minHeight: "calc(100vh - 72px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        px: 2,
        py: 6,
      }}
    >
      <AuroraBackground />
      {/* حلقة ألوان كبيرة تدور ببطء ورا الكرت */}
      {!reduce && (
        <motion.div
          aria-hidden
          animate={{ rotate: 360 }}
          transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
          style={{
            position: "absolute",
            width: 640,
            height: 640,
            borderRadius: "50%",
            background:
              "conic-gradient(from 0deg, rgba(37,99,235,0.25), rgba(124,58,237,0.05), rgba(6,182,212,0.25), rgba(124,58,237,0.05), rgba(37,99,235,0.25))",
            filter: "blur(60px)",
            pointerEvents: "none",
          }}
        />
      )}
      {pointer && (
        <motion.div
          aria-hidden
          style={{ position: "absolute", inset: 0, background: glow, pointerEvents: "none" }}
        />
      )}

      <AnimatedPage>
        {/* الكرت: يطلع من تحت ويكبر شوي */}
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: duration.slow, ease: ease.out }}
          // الكرت ضيق وفي النص: عرضه 100% بس ما يزيد عن 440
          // (الخلفية برا هذا الغلاف فتبقى على عرض الشاشة كله)
          style={{ position: "relative", width: "100%", maxWidth: 440, minWidth: 0 }}
        >
          <div ref={cardScope}>
            <SpotlightCard
              sx={(t) => ({
                position: "relative",
                width: "100%",
                p: { xs: 3, sm: 4 },
                backdropFilter: "blur(12px)",
                bgcolor: alpha(t.palette.background.paper, 0.85),
                transition: "border-color 300ms ease, box-shadow 300ms ease",
                ...(success && {
                  borderColor: t.palette.success.main,
                  boxShadow: `0 0 0 4px ${alpha(t.palette.success.main, 0.2)}`,
                }),
              })}
            >
              <Box sx={{ textAlign: "center", mb: 3 }}>
                {/* الأيقونة: تنط أول ما تطلع، وتطفو بهدوء */}
                <motion.div
                  initial={{ scale: 0, rotate: -30 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ ...spring.snappy, delay: 0.15 }}
                  style={{ display: "inline-block" }}
                >
                  <motion.div
                    animate={reduce ? undefined : { y: [0, -4, 0] }}
                    transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                  >
                    <Box
                      sx={(t) => ({
                        mx: "auto",
                        mb: 2,
                        width: 52,
                        height: 52,
                        borderRadius: 3,
                        display: "grid",
                        placeItems: "center",
                        // في الداكن الأخضر فاتح، فالأيقونة تكون غامقة عليه
                        color: success ? t.palette.success.contrastText : "#fff",
                        background: success ? t.palette.success.main : brandGradient,
                        boxShadow: success
                          ? `0 8px 24px -8px ${alpha(t.palette.success.main, 0.7)}`
                          : "0 8px 24px -8px rgba(99,102,241,0.7)",
                        transition: "background 300ms ease, box-shadow 300ms ease",
                      })}
                    >
                      <AnimatePresence mode="wait" initial={false}>
                        <motion.span
                          key={success ? "ok" : "icon"}
                          initial={{ scale: 0, rotate: -90 }}
                          animate={{ scale: 1, rotate: 0 }}
                          exit={{ scale: 0, rotate: 90 }}
                          transition={{ duration: duration.fast }}
                          style={{ display: "flex" }}
                        >
                          {success ? <Check /> : icon}
                        </motion.span>
                      </AnimatePresence>
                    </Box>
                  </motion.div>
                </motion.div>
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: duration.base, ease: ease.out, delay: 0.2 }}
                >
                  <Typography variant="h5" component="h1">
                    {title}
                  </Typography>
                </motion.div>
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: duration.base, ease: ease.out, delay: 0.28 }}
                >
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                    {subtitle}
                  </Typography>
                </motion.div>
              </Box>
              {children}
            </SpotlightCard>
          </div>
        </motion.div>
      </AnimatedPage>
    </Box>
  );
};

export default AuthShell;
