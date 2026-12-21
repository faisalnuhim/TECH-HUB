import { motion } from "framer-motion";
import type { PropsWithChildren } from "react";

// غلاف لأي صفحة: تظهر بشفافية وتطلع شوي من تحت لفوق
const AnimatedPage = ({ children }: PropsWithChildren) => (
  <motion.div
    initial={{ opacity: 0, y: 16 }}   // البداية: مخفية ونازلة 16px
    animate={{ opacity: 1, y: 0 }}    // النهاية: ظاهرة وبمكانها
    transition={{ duration: 0.35, ease: "easeOut" }}
  >
    {children}
  </motion.div>
);

export default AnimatedPage;