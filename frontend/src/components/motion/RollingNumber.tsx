import Box from "@mui/material/Box";
import type { SxProps, Theme } from "@mui/material/styles";
import { AnimatePresence, motion, type Variants } from "framer-motion";
import { useState } from "react";
import { duration, ease } from "../../motion/tokens";
import SrOnly from "./SrOnly";

// رقم يتدحرج: لو زاد يطلع الجديد من تحت، ولو نقص ينزل من فوق
// (مثل عداد الكمية + و -)
const variants: Variants = {
  enter: (dir: number) => ({ y: dir > 0 ? "100%" : "-100%", opacity: 0 }),
  center: { y: "0%", opacity: 1 },
  exit: (dir: number) => ({ y: dir > 0 ? "-100%" : "100%", opacity: 0 }),
};

interface Props {
  value: number;
  sx?: SxProps<Theme>;
}

const RollingNumber = ({ value, sx }: Props) => {
  // نحفظ القيمة السابقة عشان نعرف الاتجاه (طلع أو نزل)
  const [last, setLast] = useState({ value, dir: 1 });
  if (last.value !== value) {
    setLast({ value, dir: value > last.value ? 1 : -1 });
  }

  return (
    <Box
      component="span"
      sx={{
        display: "inline-grid",
        overflow: "clip",
        verticalAlign: "bottom",
        fontVariantNumeric: "tabular-nums",
        ...sx,
      }}
    >
      {/* قارئ الشاشة يقرأ الرقم الحالي بس */}
      <SrOnly>{value}</SrOnly>
      <AnimatePresence initial={false} custom={last.dir}>
        <motion.span
          key={value}
          aria-hidden
          custom={last.dir}
          variants={variants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: duration.fast, ease: ease.out }}
          // القديم والجديد بنفس الخانة، فيتدحرجون فوق بعض
          style={{ gridArea: "1 / 1", textAlign: "center" }}
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </Box>
  );
};

export default RollingNumber;
