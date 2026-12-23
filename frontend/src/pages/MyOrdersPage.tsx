import { Alert, Box, Button, Chip, Container, Skeleton, Typography } from "@mui/material";
import { useEffect, useState } from "react";
import { Link as RouterLink } from "react-router-dom";
import { useAuth } from "../context/Auth/AutchContext";
import AnimatedPage from "../components/AnimatedPage";
import SpotlightCard from "../components/ui/SpotlightCard";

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
        <Typography variant="h4" component="h1" sx={{ mb: 3 }}>
          My Orders
        </Typography>

        {/* إذا السيرفر طافي */}
        {error && (
          <Alert severity="error">Could not load your orders, please try again.</Alert>
        )}

        {/* شكل رمادي يظهر وقت التحميل */}
        {loading && <Skeleton variant="rounded" height={160} />}

        {/* إذا ما عنده طلبات */}
        {!loading && !error && myOrders.length === 0 && (
          <Box sx={{ py: 8, textAlign: "center" }}>
            <Typography variant="h6">You have no orders yet</Typography>
            <Button component={RouterLink} to="/" variant="contained" sx={{ mt: 2 }}>
              Start shopping
            </Button>
          </Box>
        )}

        {/* كرت لكل طلب */}
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          {!loading &&
            myOrders.map(({ _id, address, orderItems, total, createdAt, status }) => (
              <SpotlightCard key={_id} sx={{ p: 3 }}>
                <Box sx={{ display: "flex", justifyContent: "space-between", mb: 2 }}>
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

                {/* منتجات الطلب */}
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

                <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                  Deliver to: {address}
                </Typography>
              </SpotlightCard>
            ))}
        </Box>
      </Container>
    </AnimatedPage>
  );
};

export default MyOrdersPage;
