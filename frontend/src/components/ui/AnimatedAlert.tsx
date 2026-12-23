import Alert, { type AlertColor } from "@mui/material/Alert";
import { AnimatePresence, motion } from "framer-motion";
import { duration, ease } from "../../motion/tokens";

// رسالة (خطأ أو نجاح) تنزل وتفتح بنعومة، وتنطوي لما تختفي
// gap = المسافة اللي حولها في الصفحة: نلغيها وهي مقفلة عشان ما يصير نط
// spaceBelow = مسافة تحت الرسالة وهي مفتوحة (تفتح وتنطوي معها)
interface Props {
  message: string;
  severity: AlertColor;
  gap?: number;
  spaceBelow?: number;
}

const AnimatedAlert = ({ message, severity, gap = 0, spaceBelow = 0 }: Props) => (
  <AnimatePresence initial={false}>
    {message && (
      <motion.div
        key={message}
        initial={{ opacity: 0, height: 0, marginBottom: -gap }}
        animate={{ opacity: 1, height: "auto", marginBottom: spaceBelow }}
        exit={{ opacity: 0, height: 0, marginBottom: -gap }}
        transition={{ duration: duration.base, ease: ease.out }}
        style={{ overflow: "hidden" }}
      >
        <Alert severity={severity} role={severity === "error" ? "alert" : "status"}>
          {message}
        </Alert>
      </motion.div>
    )}
  </AnimatePresence>
);

export default AnimatedAlert;
