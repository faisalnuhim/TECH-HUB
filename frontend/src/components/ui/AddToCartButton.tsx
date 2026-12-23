import Button, { type ButtonProps } from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import AddShoppingCart from "@mui/icons-material/AddShoppingCart";
import Check from "@mui/icons-material/Check";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { duration } from "../../motion/tokens";
import ShimmerButton from "./ShimmerButton";

// زر "أضف للسلة" بثلاث حالات:
// idle    = عادي
// loading = ننتظر رد السيرفر (دائرة تدور والزر مقفول)
// added   = السيرفر أكد الإضافة (علامة صح خضراء لثانية)
// لو فشلت الإضافة نرجع عادي، والرسالة الحمراء تطلع من CartProvider
type Status = "idle" | "loading" | "added";

interface Props extends Omit<ButtonProps, "onClick" | "children"> {
  onAdd: () => Promise<boolean>;
  shimmer?: boolean; // نستخدم زر التدرج بدل الزر العادي
  label?: string;
  addedLabel?: string;
}

const AddToCartButton = ({
  onAdd,
  shimmer = false,
  label = "Add",
  addedLabel = "Added",
  disabled,
  sx,
  ...rest
}: Props) => {
  const [status, setStatus] = useState<Status>("idle");

  // علامة الصح تختفي بعد ثانية
  useEffect(() => {
    if (status !== "added") return;
    const t = setTimeout(() => setStatus("idle"), 1200);
    return () => clearTimeout(t);
  }, [status]);

  const handleClick = async () => {
    if (status === "loading") return;
    setStatus("loading");
    const ok = await onAdd();
    setStatus(ok ? "added" : "idle");
  };

  const icon =
    status === "loading" ? (
      <CircularProgress size={16} color="inherit" thickness={5} />
    ) : status === "added" ? (
      <Check fontSize="small" />
    ) : (
      <AddShoppingCart fontSize="small" />
    );

  const text =
    status === "loading" ? "Adding…" : status === "added" ? addedLabel : label;

  const Component = shimmer ? ShimmerButton : Button;

  return (
    <Component
      variant="contained"
      {...rest}
      onClick={handleClick}
      disabled={disabled || status === "loading"}
      aria-busy={status === "loading"}
      startIcon={
        // الأيقونة تتبدل بلفّة صغيرة
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={status}
            initial={{ scale: 0.3, rotate: -45, opacity: 0 }}
            animate={{ scale: 1, rotate: 0, opacity: 1 }}
            exit={{ scale: 0.3, rotate: 45, opacity: 0 }}
            transition={{ duration: duration.fast }}
            style={{ display: "flex" }}
          >
            {icon}
          </motion.span>
        </AnimatePresence>
      }
      sx={{
        transition: "transform 150ms ease, background 250ms ease, background-color 250ms ease",
        "&:active": { transform: "scale(0.95)" },
        // وقت الانتظار يبقى واضح (مو باهت مثل الزر المقفول العادي)
        "&.Mui-disabled[aria-busy='true']": { opacity: 0.85 },
        ...sx,
        ...(status === "added" && {
          background: "none",
          bgcolor: "success.main",
          // contrastText = أبيض في الفاتح، وغامق في الداكن (الأخضر هناك فاتح)
          color: "success.contrastText",
          "&:hover": { background: "none", bgcolor: "success.dark" },
        }),
      }}
    >
      {/* الكلام يتبدل بنعومة */}
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={text}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: duration.instant }}
          style={{ display: "inline-block" }}
        >
          {text}
        </motion.span>
      </AnimatePresence>
    </Component>
  );
};

export default AddToCartButton;
