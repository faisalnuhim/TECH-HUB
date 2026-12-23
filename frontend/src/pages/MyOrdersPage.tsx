import { Alert, Box, Chip, Container, Skeleton, Typography } from "@mui/material";
import ReceiptLong from "@mui/icons-material/ReceiptLongOutlined";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/Auth/AutchContext";
import AnimatedPage from "../components/AnimatedPage";
import SpotlightCard from "../components/ui/SpotlightCard";
import ShimmerButton from "../components/ui/ShimmerButton";
import OrderProgress from "../components/ui/OrderProgress";
import { MagneticButton, StaggerGroup, StaggerItem } from "../components/motion";
import { brandGradient, duration, ease, stagger, viewport } from "../motion/tokens";
import { useMotionPrefs } from "../motion/useMotionPrefs";
import { deliveryLine } from "../utils/orderContact";

// النص واللون لكل حالة
const STATUS_INFO: Record<
  string,
  { label: string; color: "warning" | "info" | "success" }
> = {
  pending: { label: "Preparing", color: "warning" }, // برتقالي
  shipped: { label: "Shipped", color: "info" }, // أزرق
  delivered: { label: "Delivered", color: "success" }, // أخضر
};

const MyOrdersPage = () => {
  const { getMyOrders, myOrders } = useAuth();
  const navigate = useNavigate();
  const { reduce } = useMotionPrefs();

  const [loading, setLoading] = useState(true); // هل لسه يحمّل؟
  const [error, setError] = useState(false); // هل صار خطأ؟

  useEffect(() => {
    const loadOrders = async () => {
      try {
        await getMyOrders();
      } catch {
        setError(true);
      } finally {
        setLoading(false); // خلص التحميل، نجح أو فشل
      }
    };
    loadOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <AnimatedPage>
      <Container maxWidth="md" sx={{ py: 5 }}>
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: duration.base, ease: ease.out }}
        >
          <Typography variant="h4" component="h1" sx={{ mb: 3 }}>
            My Orders
          </Typography>
        </motion.div>

        {/* إذا السيرفر طافي */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: duration.base }}
          >
            <Alert severity="error">Could not load your orders, please try again.</Alert>
          </motion.div>
        )}

        {/* وقت التحميل: كروت رمادية فيها لمعة */}
        {loading && (
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
            {[0, 1, 2].map((i) => (
              <Box key={i} sx={{ p: 3, border: 1, borderColor: "divider", borderRadius: 4 }}>
                <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                  <Skeleton animation="wave" width={140} height={28} />
                  <Skeleton animation="wave" width={90} height={28} />
                </Box>
                <Skeleton animation="wave" height={48} sx={{ my: 2 }} />
                <Skeleton animation="wave" width="60%" />
              </Box>
            ))}
          </Box>
        )}

        {/* إذا ما عنده طلبات: الإيصال يطفو والكلام يطلع وحدة ورا الثانية */}
        {!loading && !error && myOrders.length === 0 && (
          <Box sx={{ py: 8, textAlign: "center" }}>
            <StaggerGroup inView={false} gap={stagger.slow}>
              <StaggerItem>
                <motion.div
                  animate={reduce ? undefined : { y: [0, -8, 0], rotate: [-4, 4, -4] }}
                  transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                  style={{
                    width: 88,
                    height: 88,
                    margin: "0 auto 16px",
                    borderRadius: 24,
                    display: "grid",
                    placeItems: "center",
                    color: "#fff",
                    background: brandGradient,
                    boxShadow: "0 16px 40px -12px rgba(124,58,237,0.6)",
                  }}
                >
                  <ReceiptLong sx={{ fontSize: 40 }} />
                </motion.div>
              </StaggerItem>
              <StaggerItem>
                <Typography variant="h6">You have no orders yet</Typography>
              </StaggerItem>
              <StaggerItem>
                <Box sx={{ mt: 2 }}>
                  <MagneticButton>
                    <ShimmerButton onClick={() => navigate("/")}>Start shopping</ShimmerButton>
                  </MagneticButton>
                </Box>
              </StaggerItem>
            </StaggerGroup>
          </Box>
        )}

        {/* كرت لكل طلب: يطلع لما يوصل الشاشة، وأول كم كرت ورا بعض */}
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          {!loading &&
            myOrders.map(({ _id, address, city, phone, orderItems, total, createdAt, status }, index) => (
              <motion.div
                key={_id}
                initial={reduce ? { opacity: 0 } : { opacity: 0, y: 30, scale: 0.98 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={viewport}
                transition={{
                  duration: duration.base,
                  ease: ease.out,
                  delay: index < 4 ? index * 0.08 : 0,
                }}
              >
                <SpotlightCard
                  sx={{
                    p: 3,
                    transition: "transform 250ms ease, border-color 250ms ease, box-shadow 250ms ease",
                    "&:hover": { transform: "translateY(-2px)" },
                  }}
                >
                  <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1, gap: 2 }}>
                    <Box>
                      {/* رقم الطلب: آخر 6 خانات من الـ id */}
                      <Typography sx={{ fontWeight: 700 }}>
                        Order #{_id.slice(-6).toUpperCase()}
                      </Typography>
                      {/* الطلبات القديمة ما لها تاريخ محفوظ، فما نعرضه */}
                      {createdAt && (
                        <Typography variant="body2" color="text.secondary">
                          {new Date(createdAt).toLocaleDateString("en-GB", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
                        </Typography>
                      )}
                    </Box>
                    <Box sx={{ textAlign: "right" }}>
                      <Typography sx={{ fontWeight: 700 }}>
                        {total.toFixed(2)} SAR
                      </Typography>
                      {/* إذا الحالة مو معروفة نعتبرها قيد التجهيز */}
                      <Chip
                        size="small"
                        sx={{ mt: 0.5 }}
                        label={(STATUS_INFO[status] ?? STATUS_INFO.pending).label}
                        color={(STATUS_INFO[status] ?? STATUS_INFO.pending).color}
                      />
                    </Box>
                  </Box>

                  {/* شريط الحالة المتحرك */}
                  <OrderProgress status={status} />

                  {/* منتجات الطلب */}
                  <Box sx={{ mt: 2 }}>
                    {orderItems.map((item: any) => (
                      <Box
                        key={item._id}
                        sx={{ display: "flex", alignItems: "center", gap: 2, py: 1 }}
                      >
                        <Box
                          component="img"
                          src={item.productImage}
                          alt={item.productTitle}
                          sx={{ width: 56, height: 56, objectFit: "cover", borderRadius: 2 }}
                        />
                        <Typography sx={{ flexGrow: 1 }}>{item.productTitle}</Typography>
                        <Typography variant="body2" color="text.secondary">
                          {item.quantity} × {item.unitPrice} SAR
                        </Typography>
                      </Box>
                    ))}
                  </Box>

                  <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                    Deliver to: {deliveryLine({ address, city })}
                  </Typography>
                  {/* الطلبات القديمة ما عندها جوال: ما نعرض السطر */}
                  {phone && (
                    <Typography variant="body2" color="text.secondary">
                      Phone: <bdi dir="ltr">{phone}</bdi>
                    </Typography>
                  )}
                </SpotlightCard>
              </motion.div>
            ))}
        </Box>
      </Container>
    </AnimatedPage>
  );
};

export default MyOrdersPage;
