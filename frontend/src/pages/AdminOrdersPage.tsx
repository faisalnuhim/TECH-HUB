import {
  Alert,
  Box,
  Container,
  MenuItem,
  Paper,
  Skeleton,
  TextField,
  Typography,
} from "@mui/material";
import { useEffect, useState } from "react";
import AdminTabs from "../components/AdminTabs";
import AnimatedPage from "../components/AnimatedPage";
import { BASE_URL } from "../constants/baseUrl";
import { useAuth } from "../context/Auth/AutchContext";

interface AdminOrder {
  _id: string;
  total: number;
  address: string;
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

        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        {loading && <Skeleton variant="rounded" height={160} />}
        {!loading && !error && orders.length === 0 && (
          <Typography color="text.secondary">No orders yet</Typography>
        )}

        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          {orders.map((order) => (
            <Paper
              key={order._id}
              variant="outlined"
              sx={{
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
                <Typography variant="body2">Address: {order.address}</Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                  {order.orderItems
                    .map((item) => `${item.quantity} × ${item.productTitle}`)
                    .join(", ")}
                </Typography>
              </Box>

              <Box sx={{ minWidth: 180 }}>
                <Typography variant="h6" sx={{ mb: 1.5 }}>
                  {order.total} SAR
                </Typography>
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
          ))}
        </Box>
      </Container>
    </AnimatedPage>
  );
};

export default AdminOrdersPage;
