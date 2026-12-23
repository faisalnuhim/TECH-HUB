import type { ReactNode } from "react";

// نص مخفي عن العين بس قارئ الشاشة يقرأه
// نستخدمه لما نقسّم الجملة كلمات متحركة: القارئ يقرأ الجملة كاملة مرة وحدة
const srOnlyStyle = {
  position: "absolute",
  width: 1,
  height: 1,
  padding: 0,
  margin: -1,
  overflow: "hidden",
  clip: "rect(0 0 0 0)",
  whiteSpace: "nowrap",
  border: 0,
} as const;

const SrOnly = ({ children }: { children: ReactNode }) => (
  <span style={srOnlyStyle}>{children}</span>
);

export default SrOnly;
