import Box from "@mui/material/Box";
import Divider from "@mui/material/Divider";
import Typography from "@mui/material/Typography";
import type { ReactNode } from "react";
import SpotlightCard from "./SpotlightCard";

// ملخص الطلب الجانبي (يستخدم في السلة والـ Checkout)
interface Props {
  itemsCount: number;
  total: number;
  children?: ReactNode;
}

const Row = ({ label, value, bold }: { label: string; value: string; bold?: boolean }) => (
  <Box sx={{ display: "flex", justifyContent: "space-between", py: 0.75 }}>
    <Typography color={bold ? "text.primary" : "text.secondary"} sx={{ fontWeight: bold ? 700 : 400 }}>
      {label}
    </Typography>
    <Typography sx={{ fontWeight: bold ? 700 : 500 }}>{value}</Typography>
  </Box>
);

const OrderSummary = ({ itemsCount, total, children }: Props) => (
  <SpotlightCard sx={{ p: 3, position: { md: "sticky" }, top: { md: 96 } }}>
    <Typography variant="h6" sx={{ mb: 2 }}>
      Order summary
    </Typography>
    <Row label={`Items (${itemsCount})`} value={`${total.toFixed(2)} SAR`} />
    <Row label="Shipping" value="Free" />
    <Divider sx={{ my: 1.5 }} />
    <Row label="Total" value={`${total.toFixed(2)} SAR`} bold />
    {children && <Box sx={{ mt: 3 }}>{children}</Box>}
  </SpotlightCard>
);

export default OrderSummary;
