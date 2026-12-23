import Box from "@mui/material/Box";
import Divider from "@mui/material/Divider";
import Typography from "@mui/material/Typography";
import type { ReactNode } from "react";
import { CountUp } from "../motion";
import SpotlightCard from "./SpotlightCard";

// ملخص الطلب الجانبي (يستخدم في السلة والـ Checkout)
// المبالغ "تتدحرج" للرقم الجديد لما تتغير الكمية أو ينحذف منتج
interface Props {
  itemsCount: number;
  total: number;
  children?: ReactNode;
}

const Row = ({ label, value, bold }: { label: ReactNode; value: ReactNode; bold?: boolean }) => (
  <Box sx={{ display: "flex", justifyContent: "space-between", py: 0.75 }}>
    <Typography color={bold ? "text.primary" : "text.secondary"} sx={{ fontWeight: bold ? 700 : 400 }}>
      {label}
    </Typography>
    <Typography sx={{ fontWeight: bold ? 700 : 500, fontVariantNumeric: "tabular-nums" }}>
      {value}
    </Typography>
  </Box>
);

const Money = ({ value }: { value: number }) => (
  <CountUp value={value} decimals={2} fromZero={false} duration={0.5} suffix=" SAR" />
);

const OrderSummary = ({ itemsCount, total, children }: Props) => (
  <SpotlightCard sx={{ p: 3, position: { md: "sticky" }, top: { md: 96 } }}>
    <Typography variant="h6" sx={{ mb: 2 }}>
      Order summary
    </Typography>
    <Row
      label={
        <>
          Items (<CountUp value={itemsCount} fromZero={false} duration={0.3} />)
        </>
      }
      value={<Money value={total} />}
    />
    <Row label="Shipping" value="Free" />
    <Divider sx={{ my: 1.5 }} />
    <Row label="Total" value={<Money value={total} />} bold />
    {children && <Box sx={{ mt: 3 }}>{children}</Box>}
  </SpotlightCard>
);

export default OrderSummary;
