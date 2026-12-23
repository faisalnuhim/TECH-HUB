import Box from "@mui/material/Box";
import Bolt from "@mui/icons-material/Bolt";
import { AnimatePresence, motion } from "framer-motion";
import { Suspense, use, useEffect, type ReactNode } from "react";
import { Routes, useLocation } from "react-router-dom";
import { useAuth } from "../../context/Auth/AutchContext";
import { pageFor, trackPageWait } from "../../routes/pages";
import { PageFallback } from "../PageLoading";
import { brandGradient } from "../../motion/tokens";
import {
  curtainVariants,
  pageVariants,
  routeKeyOf,
  type TransitionKind,
} from "../../motion/variants";
import { useMotionPrefs } from "../../motion/useMotionPrefs";

// يلف كل الصفحات: لما يتغير الرابط، الصفحة القديمة تطلع (مع ستارة ملونة)
// وبعدها الجديدة تدخل. الـ Navbar والـ Footer برا هذا المكوّن فما يتحركون
const PageTransition = ({ children }: { children: ReactNode }) => {
  const location = useLocation();
  const { reduce } = useMotionPrefs();
  const { isAuthenticated, isAdmin } = useAuth();

  // ملف الصفحة الجديدة لسه ما نزل؟ ننتظره هنا، قبل الانتقال.
  // التنقل يصير داخل startTransition، فـ React يخلي الصفحة الحالية على الشاشة
  // لين يوصل الملف، وبعدها الخروج والستارة يشتغلون عادي (ونفس الشي مع Back و Forward).
  // pageFor ترجع null للصفحات اللي ما يقدر يفتحها، فملفات الأدمن ما تنزل لغير الأدمن
  const page = pageFor(location.pathname, { isAuthenticated, isAdmin });
  if (page && !page.isLoaded()) {
    const loading = page.load();
    trackPageWait(loading);
    use(loading); // لو فشل التنزيل، الخطأ يروح لـ PageErrorBoundary
  }
  // نوع الانتقال يجي مع الرابط: "shared" من كرت المنتج، "calm" بين صفحات الأدمن
  const requested = (location.state as { transition?: string } | null)?.transition;
  // "variant" (تبديل نسخة المنتج) نعامله مثل "calm"، عشان الستارة ما تتحرك أبداً
  const kind: TransitionKind =
    requested === "shared" || requested === "calm"
      ? requested
      : requested === "variant"
        ? "calm"
        : "curtain";

  // نوقف رجوع المتصفح التلقائي للسكرول، لأنه يصير أثناء خروج الصفحة ويخربها
  useEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  }, []);

  return (
    <AnimatePresence
      mode="wait"
      // أول فتح للموقع ما نشغل الانتقال، عشان الصفحة تطلع فوراً
      initial={false}
      // custom يوصل نوع الانتقال الجديد حتى للصفحة الطالعة
      custom={kind}
      // نطلع لفوق بعد ما الصفحة القديمة تختفي وقبل ما الجديدة تدخل
      onExitComplete={() => window.scrollTo({ top: 0, behavior: "instant" })}
    >
      {/* هذا الغلاف بدون transform، عشان الستارة (fixed) تكون على الشاشة كلها */}
      {/* المفتاح = الرابط، إلا لما نبدل نسخة المنتج: يبقى نفسه فما فيه انتقال */}
      <motion.div
        key={routeKeyOf(location)}
        initial="initial"
        animate="enter"
        exit="exit"
        variants={{ initial: {}, enter: {}, exit: {} }}
      >
        {!reduce && (
          <>
            <Curtain layer={0} kind={kind} />
            <Curtain layer={1} kind={kind} />
          </>
        )}
        {/* الصفحة نفسها: تتلاشى وتنزلق وتصغر شوي */}
        <motion.main variants={pageVariants(reduce)} custom={kind}>
          {/* نعطي Routes الرابط "المجمّد"، عشان الصفحة الطالعة تبقى نفسها لين تختفي */}
          {/* احتياط بس: الملف نازل قبل ما نوصل هنا، فهذا ما يطلع عادةً */}
          <Suspense fallback={<PageFallback />}>
            <Routes location={location}>{children}</Routes>
          </Suspense>
        </motion.main>
      </motion.div>
    </AnimatePresence>
  );
};

// طبقة الستارة: ما تمسك الضغطات أبداً (pointerEvents: none)
const Curtain = ({ layer, kind }: { layer: 0 | 1; kind: TransitionKind }) => (
  <motion.div
    aria-hidden
    custom={kind}
    variants={curtainVariants(layer)}
    style={{
      position: "fixed",
      inset: 0,
      zIndex: 1250, // فوق الـ Navbar، تحت النوافذ والقوائم
      pointerEvents: "none",
      display: "grid",
      placeItems: "center",
      willChange: "transform",
    }}
  >
    <Box
      sx={{
        position: "absolute",
        inset: 0,
        background: layer === 1 ? brandGradient : "#1e1b4b",
      }}
    />
    {layer === 1 && (
      // اللوقو واسم الموقع في نص الستارة
      <Box sx={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", gap: 1.5 }}>
      <Box
        sx={{
          position: "relative",
          width: 64,
          height: 64,
          borderRadius: 4,
          display: "grid",
          placeItems: "center",
          color: "#fff",
          bgcolor: "rgba(255,255,255,0.15)",
          border: "1px solid rgba(255,255,255,0.3)",
        }}
      >
        <Bolt sx={{ fontSize: 36 }} />
      </Box>
      <Box
        component="span"
        sx={{
          color: "#fff",
          fontWeight: 800,
          letterSpacing: "-0.02em",
          fontSize: { xs: "1.5rem", sm: "1.9rem" },
          whiteSpace: "nowrap",
        }}
      >
        Tech Faisal
      </Box>
      </Box>
    )}
  </motion.div>
);

export default PageTransition;
