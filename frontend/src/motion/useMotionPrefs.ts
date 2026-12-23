import { useReducedMotion } from "framer-motion";
import { useSyncExternalStore } from "react";

// نعرف إذا الجهاز فيه ماوس حقيقي (مو لمس)
const FINE_POINTER = "(hover: hover) and (pointer: fine)";

const subscribe = (callback: () => void) => {
  const mq = window.matchMedia(FINE_POINTER);
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
};
const getSnapshot = () => window.matchMedia(FINE_POINTER).matches;
const getServerSnapshot = () => false;

// هوك واحد يقول لكل مكوّن كم حركة يسوي:
// reduce = المستخدم طالب حركة أقل → بس fade بسيط
// pointer = فيه ماوس → نشغّل الميلان والمغناطيس والـ parallax
export const useMotionPrefs = () => {
  const reduce = useReducedMotion() ?? false;
  const finePointer = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );
  return { reduce, pointer: finePointer && !reduce };
};
