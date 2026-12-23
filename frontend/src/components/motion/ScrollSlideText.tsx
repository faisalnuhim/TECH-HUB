import Box from "@mui/material/Box";
import type { SxProps, Theme } from "@mui/material/styles";
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { useRef } from "react";
import { scrollSpring } from "../../motion/tokens";
import { useMotionPrefs } from "../../motion/useMotionPrefs";

// أسطر كبيرة، كل سطر يتحرك يمين أو يسار عكس اللي قبله مع السكرول
interface Props {
  lines: string[];
  distance?: number; // كم % يتحرك السطر
  sx?: SxProps<Theme>;
  lineSx?: SxProps<Theme>;
}

const Line = ({
  text,
  index,
  progress,
  distance,
  lineSx,
}: {
  text: string;
  index: number;
  progress: MotionValue<number>;
  distance: number;
  lineSx?: SxProps<Theme>;
}) => {
  // السطر الزوجي يروح يمين، والفردي يسار
  const dir = index % 2 === 0 ? 1 : -1;
  const x = useTransform(
    progress,
    [0, 1],
    [`${-distance * dir}%`, `${distance * dir}%`],
  );
  return (
    <motion.div style={{ x, willChange: "transform" }}>
      <Box sx={{ whiteSpace: "nowrap", textAlign: "center", ...lineSx }}>
        {text}
      </Box>
    </motion.div>
  );
};

const ScrollSlideText = ({ lines, distance = 12, sx, lineSx }: Props) => {
  const ref = useRef<HTMLDivElement>(null);
  const { reduce } = useMotionPrefs();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const progress = useSpring(scrollYProgress, scrollSpring);

  return (
    // overflow: clip يقص اللي يطلع برا بدون ما يسوي سكرول أفقي
    <Box ref={ref} sx={{ overflow: "clip", ...sx }}>
      {lines.map((text, i) => (
        <Line
          key={i}
          text={text}
          index={i}
          progress={progress}
          distance={reduce ? 0 : distance}
          lineSx={lineSx}
        />
      ))}
    </Box>
  );
};

export default ScrollSlideText;
