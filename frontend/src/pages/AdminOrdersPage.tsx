import {
  Box,
  Container,
  Link,
  MenuItem,
  Paper,
  Skeleton,
  TextField,
  Typography,
} from "@mui/material";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Check from "@mui/icons-material/Check";
import AnimatedAlert from "../components/ui/AnimatedAlert";
import { duration, ease } from "../motion/tokens";
import { useMotionPrefs } from "../motion/useMotionPrefs";
import AdminTabs from "../components/AdminTabs";
import AnimatedPage from "../components/AnimatedPage";
import { BASE_URL } from "../constants/baseUrl";
import { useAuth } from "../context/Auth/AutchContext";
import { deliveryLine } from "../utils/orderContact";

interface AdminOrder {
  _id: string;
  total: number;
  address: string;
  phone?: string; // الطلبات القديمة ما عندها جوال ولا مدينة
  city?: string;
  status: string;
  createdAt?: string; // الطلبات القديمة ما عندها تاريخ
  userId: { firstName: string; lastName: string; email: string } | null;
  orderItems: { productTitle: string; quantity: number }[];
}

// القيمة اللي يعرفها السيرفر، والنص اللي نعرضه
const STATUSES = [
  { value: "pending", label: "Pending" },
  { value: "shipped", label: "Shipped" },
  { value: "delivered", label: "Delivered" },
];

const AdminOrdersPage = () => {
  const { token } = useAuth();
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  // آخر طلب انحفظت حالته: الكرت ينوّر أخضر ثانية ويطلع "Saved"
  const [savedId, setSavedId] = useState<string | null>(null);
  const { reduce } = useMotionPrefs();

  useEffect(() => {
    if (!savedId) return;
    const t = setTimeout(() => setSavedId(null), 1400);
    return () => clearTimeout(t);
  }, [savedId]);

  // نجيب كل الطلبات أول ما تفتح الصفحة
  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await fetch(`${BASE_URL}/order`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!response.ok) throw new Error();
        setOrders(await response.json());
      } catch {
        setError("Could not load orders. Try logging in again.");
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, [token]);

  const handleStatusChange = async (id: string, status: string) => {
    setError("");
    try {
      const response = await fetch(`${BASE_URL}/order/${id}/status`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });
      if (!response.ok) throw new Error();
      // نغيّر حالة هذا الطلب بس، والباقي مثل ما هو
      setOrders((old) => old.map((o) => (o._id === id ? { ...o, status } : o)));
      setSavedId(id);
    } catch {
      setError("Could not update the order, please try again.");
    }
  };

  return (
    <AnimatedPage>
      <Container maxWidth="lg" sx={{ py: 5 }}>
        <AdminTabs />
        <Typography variant="h4" component="h1" sx={{ mb: 3 }}>
          Manage orders
        </Typography>

        <AnimatedAlert severity="error" message={error} spaceBelow={16} />
        {/* وقت التحميل: 3 كروت رمادية فيها لمعة */}
        {loading && (
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} animation="wave" variant="rounded" height={140} sx={{ borderRadius: 3 }} />
            ))}
          </Box>
        )}
        {!loading && !error && orders.length === 0 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <Typography color="text.secondary">No orders yet</Typography>
          </motion.div>
        )}

        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          {orders.map((order, index) => (
            // كل كرت يدخل بسرعة بعد اللي قبله (أهدى من صفحات الزبون)
            <motion.div
              key={order._id}
              initial={reduce ? { opacity: 0 } : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: duration.fast,
                ease: ease.out,
                delay: Math.min(index, 10) * 0.035,
              }}
            >
            <Paper
              variant="outlined"
              sx={{
                transition: "border-color 300ms ease, box-shadow 300ms ease",
                "&:hover": { borderColor: "text.secondary" },
                ...(savedId === order._id && {
                  borderColor: "success.main",
                  boxShadow: "0 0 0 3px rgba(46, 125, 50, 0.18)",
                  "&:hover": { borderColor: "success.main" },
                }),
                p: 3,
                display: "flex",
                justifyContent: "space-between",
                gap: 3,
                // في الجوال فوق بعض، وفي الكمبيوتر جنب بعض
                flexDirection: { xs: "column", sm: "row" },
              }}
            >
              <Box>
                {/* آخر 6 خانات من الـ id تكفي كرقم للطلب */}
                <Typography sx={{ fontWeight: 700 }}>
                  Order #{order._id.slice(-6).toUpperCase()}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {order.createdAt
                    ? new Date(order.createdAt).toLocaleString("en-GB")
                    : "No date"}
                </Typography>
                <Typography variant="body2" sx={{ mt: 1 }}>
                  {order.userId
                    ? `${order.userId.firstName} ${order.userId.lastName} (${order.userId.email})`
                    : "Deleted user"}
                </Typography>
                <Typography variant="body2" sx={{ overflowWrap: "anywhere" }}>
                  Address: {deliveryLine(order)}
                </Typography>
                {/* الجوال رابط: في الجوال تضغط عليه ويتصل */}
                {order.phone && (
                  <Typography variant="body2">
                    Phone:{" "}
                    <Link href={`tel:${order.phone}`} dir="ltr" sx={{ fontWeight: 600, whiteSpace: "nowrap" }}>
                      {order.phone}
                    </Link>
                  </Typography>
                )}
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                  {order.orderItems
                    .map((item) => `${item.quantity} × ${item.productTitle}`)
                    .join(", ")}
                </Typography>
              </Box>

              <Box sx={{ minWidth: 180 }}>
                <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 1.5 }}>
                  <Typography variant="h6">{order.total} SAR</Typography>
                  {/* "Saved" تطلع لما تنحفظ الحالة */}
                  <AnimatePresence>
                    {savedId === order._id && (
                      <motion.span
                        role="status"
                        initial={{ opacity: 0, scale: 0.6 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: duration.fast }}
                        style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 13, fontWeight: 600 }}
                      >
                        <Box component="span" sx={{ display: "inline-flex", alignItems: "center", gap: 0.5, color: "success.main" }}>
                          <Check sx={{ fontSize: 16 }} /> Saved
                        </Box>
                      </motion.span>
                    )}
                  </AnimatePresence>
                </Box>
                {/* أول ما تختار حالة جديدة تنحفظ لحالها */}
                <TextField
                  select
                  fullWidth
                  size="small"
                  label="Status"
                  value={order.status}
                  onChange={(e) => handleStatusChange(order._id, e.target.value)}
                >
                  {STATUSES.map((s) => (
                    <MenuItem key={s.value} value={s.value}>
                      {s.label}
                    </MenuItem>
                  ))}
                </TextField>
              </Box>
            </Paper>
            </motion.div>
          ))}
        </Box>
      </Container>
    </AnimatedPage>
  );
};

export default AdminOrdersPage;
