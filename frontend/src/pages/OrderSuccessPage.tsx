import { Box, Button, Container, Divider, Typography } from "@mui/material";
import { alpha, useTheme } from "@mui/material/styles";
import { motion } from "framer-motion";
import { useLocation, useNavigate } from "react-router-dom";
import AnimatedPage from "../components/AnimatedPage";
import ShimmerButton from "../components/ui/ShimmerButton";
import SpotlightCard from "../components/ui/SpotlightCard";
import { MagneticButton, StaggerGroup, StaggerItem } from "../components/motion";
import Confetti from "../components/motion/Confetti";
import { ease, stagger } from "../motion/tokens";
import { deliveryLine } from "../utils/orderContact";

// الطلب اللي يرسله الـ Checkout مع الرابط (لو فتح الصفحة مباشرة يكون فاضي)
interface OrderItem {
  productTitle: string;
  productImage: string;
  unitPrice: number;
  quantity: number;
}
interface Order {
  _id: string;
  orderItems: OrderItem[];
  total: number;
  address: string;
  phone?: string;
  city?: string;
}

// علامة صح ترسم نفسها: الدائرة أول، وبعدين الصح
const DrawnCheck = () => {
  const theme = useTheme();
  const green = theme.palette.success.main;
  return (
    <motion.div
      initial={{ scale: 0.6, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: "spring", stiffness: 220, damping: 14 }}
      style={{ position: "relative", zIndex: 1, display: "inline-flex" }}
    >
      <svg width="112" height="112" viewBox="0 0 112 112" role="img" aria-label="Order confirmed">
        <circle cx="56" cy="56" r="52" fill={alpha(green, 0.12)} />
        <motion.circle
          cx="56"
          cy="56"
          r="44"
          fill="none"
          stroke={green}
          strokeWidth="6"
          strokeLinecap="round"
          // نبدأ الرسم من فوق
          transform="rotate(-90 56 56)"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.6, ease: ease.out, delay: 0.15 }}
        />
        <motion.path
          d="M36 58 L50 72 L77 43"
          fill="none"
          stroke={green}
          strokeWidth="7"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.4, ease: ease.out, delay: 0.65 }}
        />
      </svg>
    </motion.div>
  );
};

const OrderSuccessPage = () => {
  const navigate = useNavigate();
  const { state } = useLocation();
  const order = (state as { order?: Order | null } | null)?.order ?? null;
  // نتأكد إن البيانات شكلها صحيح قبل ما نعرضها
  const hasOrder = !!order && Array.isArray(order.orderItems);

  const handleHome = () => {
    navigate("/");
  };

  return (
    <AnimatedPage>
      {/* clip: الورق الملون ما يطلع برا الشاشة (في الجوال كان يوسّع الصفحة) */}
      <Box sx={{ overflow: "clip" }}>
      <Container maxWidth="sm" sx={{ py: { xs: 8, md: 12 }, textAlign: "center" }}>
        {/* الصح وحوله الورق الملون */}
        <Box sx={{ position: "relative", display: "inline-flex" }}>
          <Confetti delay={0.7} />
          <DrawnCheck />
        </Box>

        {/* الباقي يطلع وحدة ورا الثانية بعد ما ينرسم الصح */}
        <StaggerGroup inView={false} gap={stagger.slow} delay={0.9}>
          <StaggerItem>
            <Typography variant="h4" component="h1" sx={{ mt: 2 }}>
              Thanks for your order!
            </Typography>
          </StaggerItem>
          <StaggerItem>
            <Typography color="text.secondary" sx={{ mt: 1, mb: 4 }}>
              We started processing it and will get back to you soon.
            </Typography>
          </StaggerItem>

          {/* ملخص الطلب (لو جاي من الـ Checkout) */}
          {hasOrder && (
            <StaggerItem>
              <SpotlightCard sx={{ p: 3, mb: 4, textAlign: "left" }}>
                <Box sx={{ display: "flex", justifyContent: "space-between", mb: 2 }}>
                  <Typography sx={{ fontWeight: 700 }}>
                    Order #{String(order._id).slice(-6).toUpperCase()}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {order.orderItems.reduce((n, i) => n + i.quantity, 0)} items
                  </Typography>
                </Box>
                <StaggerGroup inView={false} gap={stagger.fast} delay={1.2}>
                  {order.orderItems.map((item, i) => (
                    <StaggerItem key={i} y={10}>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, py: 0.75 }}>
                        <Box
                          component="img"
                          src={item.productImage}
                          alt=""
                          sx={{
                            width: 44,
                            height: 44,
                            borderRadius: 2,
                            objectFit: "cover",
                            bgcolor: "action.hover",
                            flexShrink: 0,
                          }}
                        />
                        <Typography sx={{ flexGrow: 1, minWidth: 0 }} noWrap>
                          {item.quantity} × {item.productTitle}
                        </Typography>
                        <Typography sx={{ fontWeight: 600, whiteSpace: "nowrap" }}>
                          {(item.quantity * item.unitPrice).toFixed(2)} SAR
                        </Typography>
                      </Box>
                    </StaggerItem>
                  ))}
                </StaggerGroup>
                <Divider sx={{ my: 1.5 }} />
                <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                  <Typography sx={{ fontWeight: 700 }}>Total</Typography>
                  <Typography sx={{ fontWeight: 700 }}>
                    {Number(order.total).toFixed(2)} SAR
                  </Typography>
                </Box>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5 }}>
                  Deliver to: {deliveryLine(order)}
                </Typography>
                {order.phone && (
                  <Typography variant="body2" color="text.secondary">
                    Phone: <bdi dir="ltr">{order.phone}</bdi>
                  </Typography>
                )}
              </SpotlightCard>
            </StaggerItem>
          )}

          {/* زرين: يشوف طلباته، أو يرجع يتسوق */}
          <StaggerItem>
            <Box sx={{ display: "flex", gap: 2, justifyContent: "center", flexWrap: "wrap" }}>
              <MagneticButton>
                <ShimmerButton size="large" onClick={() => navigate("/my-orders")} data-preload="/my-orders">
                  View my orders
                </ShimmerButton>
              </MagneticButton>
              <Button size="large" color="inherit" onClick={handleHome}>
                Continue shopping
              </Button>
            </Box>
          </StaggerItem>
        </StaggerGroup>
      </Container>
      </Box>
    </AnimatedPage>
  );
};

export default OrderSuccessPage;
