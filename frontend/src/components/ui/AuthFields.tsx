import type { AlertColor } from "@mui/material/Alert";
import { Children, isValidElement, type ReactNode } from "react";
import { StaggerGroup, StaggerItem } from "../motion";
import { stagger } from "../../motion/tokens";
import AnimatedAlert from "./AnimatedAlert";

const GAP = 16; // المسافة بين الحقول

// رسالة داخل الفورم: تفتح وتنطوي بدون ما تحرك الحقول فجأة
export const AuthAlert = ({
  message,
  severity,
}: {
  message: string;
  severity: AlertColor;
}) => <AnimatedAlert message={message} severity={severity} gap={GAP} />;

// يلف حقول الفورم: كل حقل يطلع بعد اللي قبله
// (نحط كل ابن داخل StaggerItem تلقائياً، إلا الرسائل لأن لها حركتها)
// gap و delay نصغرها في الأدمن عشان تكون أسرع وأهدى
export const AuthFields = ({
  children,
  gap = stagger.base,
  delay = 0.3,
}: {
  children: ReactNode;
  gap?: number;
  delay?: number;
}) => (
  <StaggerGroup
    inView={false}
    gap={gap}
    delay={delay}
    style={{ display: "flex", flexDirection: "column", gap: GAP }}
  >
    {Children.map(children, (child) => {
      if (!child) return null;
      if (isValidElement(child) && child.type === AuthAlert) return child;
      return <StaggerItem y={14}>{child}</StaggerItem>;
    })}
  </StaggerGroup>
);
