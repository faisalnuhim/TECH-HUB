import { animate, motion, useInView, useMotionValue, useTransform } from "framer-motion";
import { useEffect, useRef } from "react";
import { ease } from "../../motion/tokens";
import { useMotionPrefs } from "../../motion/useMotionPrefs";
import SrOnly from "./SrOnly";

// رقم "يعدّ" لين يوصل للقيمة. لو القيمة تغيرت (مثل مجموع السلة) يتدحرج للرقم الجديد
interface Props {
  value: number;
  decimals?: number;
  duration?: number;
  fromZero?: boolean; // أول مرة يبدأ من صفر (للإحصائيات)، أو يبدأ من القيمة نفسها (للمجاميع)
  prefix?: string;
  suffix?: string;
}

const CountUp = ({
  value,
  decimals = 0,
  duration = 0.8,
  fromZero = true,
  prefix = "",
  suffix = "",
}: Props) => {
  const ref = useRef<HTMLSpanElement>(null);
  const { reduce } = useMotionPrefs();
  const inView = useInView(ref, { once: true });
  const mv = useMotionValue(fromZero ? 0 : value);

  const format = (n: number) =>
    n.toLocaleString("en-US", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
  const text = useTransform(mv, (n) => `${prefix}${format(n)}${suffix}`);

  useEffect(() => {
    // ما نبدأ العد إلا لما يظهر الرقم بالشاشة
    if (!inView) return;
    if (reduce) {
      mv.set(value);
      return;
    }
    const controls = animate(mv, value, { duration, ease: ease.out });
    return () => controls.stop();
  }, [value, inView, reduce, duration, mv]);

  return (
    <span ref={ref}>
      {/* قارئ الشاشة يقرأ الرقم النهائي بس، مو كل رقم أثناء العد */}
      <SrOnly>{`${prefix}${format(value)}${suffix}`}</SrOnly>
      <motion.span aria-hidden>{text}</motion.span>
    </span>
  );
};

export default CountUp;
