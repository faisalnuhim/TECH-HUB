import type { PropsWithChildren } from "react";

// كان هذا الغلاف يحرّك الصفحة لما تفتح.
// الحين الحركة صارت في PageTransition (دخول وخروج لكل الصفحات)،
// فهذا صار غلاف فاضي عشان ما تصير الحركة مرتين. خليناه عشان الصفحات تستخدمه
const AnimatedPage = ({ children }: PropsWithChildren) => <>{children}</>;

export default AnimatedPage;
