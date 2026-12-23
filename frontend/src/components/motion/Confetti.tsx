import { motion } from "framer-motion";
import { useState } from "react";
import { useMotionPrefs } from "../../motion/useMotionPrefs";

// انفجار ورق ملون (confetti) مرة وحدة، مسوّى بـ framer-motion بس
// كل قطعة: تنطلق لاتجاه عشوائي، وبعدين تطيح بالجاذبية وتختفي
const COLORS = ["#2563eb", "#7c3aed", "#06b6d4", "#f59e0b", "#ec4899", "#22c55e"];

interface Piece {
  x: number;
  y: number;
  rotate: number;
  color: string;
  w: number;
  h: number;
  round: boolean;
  duration: number;
  delay: number;
}

// نجهز القطع مرة وحدة بس (أرقام عشوائية)
const makePieces = (): Piece[] => {
  // في الجوال قطع أقل عشان الأداء
  const count = window.innerWidth < 600 ? 22 : 44;
  return Array.from({ length: count }, (_, i) => {
    const angle = Math.random() * Math.PI * 2;
    const distance = 110 + Math.random() * 220;
    const round = i % 3 === 0;
    return {
      x: Math.cos(angle) * distance,
      // نميل لفوق شوي عشان يبان "انفجار"
      y: Math.sin(angle) * distance - 90,
      rotate: (Math.random() - 0.5) * 720,
      color: COLORS[i % COLORS.length],
      w: round ? 8 : 6 + Math.random() * 4,
      h: round ? 8 : 10 + Math.random() * 6,
      round,
      duration: 1.6 + Math.random() * 0.9,
      delay: Math.random() * 0.12,
    };
  });
};

const Confetti = ({ delay = 0 }: { delay?: number }) => {
  const { reduce } = useMotionPrefs();
  const [pieces] = useState(makePieces);
  if (reduce) return null;

  return (
    <div
      aria-hidden
      style={{
        position: "absolute",
        left: "50%",
        top: "50%",
        width: 0,
        height: 0,
        pointerEvents: "none",
        zIndex: 0,
      }}
    >
      {pieces.map((p, i) => (
        <motion.span
          key={i}
          initial={{ x: 0, y: 0, opacity: 0, rotate: 0, scale: 0.4 }}
          animate={{
            x: [0, p.x, p.x * 1.15],
            // يطلع للنقطة، وبعدين ينزل 260px (جاذبية)
            y: [0, p.y, p.y + 260],
            rotate: [0, p.rotate * 0.4, p.rotate],
            opacity: [1, 1, 0],
            scale: [0.4, 1, 0.9],
          }}
          transition={{
            duration: p.duration,
            delay: delay + p.delay,
            times: [0, 0.3, 1],
            ease: ["easeOut", "easeIn"],
          }}
          style={{
            position: "absolute",
            width: p.w,
            height: p.h,
            marginLeft: -p.w / 2,
            marginTop: -p.h / 2,
            borderRadius: p.round ? "50%" : 2,
            background: p.color,
          }}
        />
      ))}
    </div>
  );
};

export default Confetti;
