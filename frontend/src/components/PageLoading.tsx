import Box from "@mui/material/Box";
import { keyframes } from "@mui/material/styles";
import { useEffect, useState, useSyncExternalStore } from "react";
import { brandGradient } from "../motion/tokens";
import { pageWait } from "../routes/pages";
import SrOnly from "./motion/SrOnly";

const slide = keyframes`
  from { transform: translateX(-100%); }
  to { transform: translateX(250%); }
`;

// يرجع true بس إذا الانتظار طوّل (عشان التنزيل السريع ما يسوي وميض)
const useDelayed = (active: boolean, ms = 150) => {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    if (!active) return;
    const id = setTimeout(() => setShown(true), ms);
    return () => {
      clearTimeout(id);
      setShown(false); // خلص الانتظار: المرة الجاية يبدأ العد من جديد
    };
  }, [active, ms]);
  return active && shown;
};

// شريط رفيع فوق الشاشة بلون البراند، ما ياخذ مكان ولا يحرك شي
const TopBar = ({ active }: { active: boolean }) => {
  const shown = useDelayed(active);
  if (!shown) return null;
  return (
    <Box
      role="progressbar"
      aria-label="Loading page"
      sx={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        height: 3,
        zIndex: 1300, // فوق الـ Navbar
        overflow: "hidden",
        pointerEvents: "none",
        bgcolor: "action.hover",
      }}
    >
      <Box
        sx={{
          width: "40%",
          height: "100%",
          background: brandGradient,
          animation: `${slide} 1s ease-in-out infinite`,
          // حركة أقل: شريط ثابت بدل المتحرك
          "@media (prefers-reduced-motion: reduce)": { animation: "none", width: "100%", opacity: 0.6 },
        }}
      />
    </Box>
  );
};

// وقت التنقل: الصفحة الحالية تبقى، وهذا الشريط يطلع لو ملف الصفحة الجديدة تأخر
export const RouteProgress = () => {
  const waiting = useSyncExternalStore(pageWait.subscribe, pageWait.isWaiting, () => false);
  return <TopBar active={waiting} />;
};

// أول فتح لصفحة ملفها لسه ما نزل: مساحة فاضية بلون خلفية الثيم (بدون وميض أبيض)
// وارتفاعها طول الشاشة عشان الـ Footer ما يطلع فوق ثم ينزل
export const PageFallback = () => (
  <Box aria-busy="true" data-page-fallback sx={{ minHeight: "100vh", bgcolor: "background.default" }}>
    <TopBar active />
    <SrOnly>Loading…</SrOnly>
  </Box>
);
