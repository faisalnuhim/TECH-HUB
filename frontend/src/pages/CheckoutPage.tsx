import { Alert, Box, Grid, TextField, Typography } from "@mui/material";
import Container from "@mui/material/Container";
import LockOutlined from "@mui/icons-material/LockOutlined";
import { useCart } from "../context/Cart/CartContext";
import { useRef, useState, type FormEvent } from "react";
import { BASE_URL } from "../constants/baseUrl";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/Auth/AutchContext";
import AnimatedPage from "../components/AnimatedPage";
import OrderSummary from "../components/ui/OrderSummary";
import ShimmerButton from "../components/ui/ShimmerButton";
import SpotlightCard from "../components/ui/SpotlightCard";

const CheckoutPage = () => {
  const { cartItems, totalAmount, resetCart } = useCart();
  const { token } = useAuth();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const addressRef = useRef<HTMLInputElement>(null);

  const navigate = useNavigate();

  const handleConfirmOrder = async (e: FormEvent) => {
    e.preventDefault();
    const address = addressRef.current?.value;

    if (!address) {
      setError("Please enter your delivery address.");
      return;
    }

    setError("");
    setLoading(true);
    try {
      const response = await fetch(`${BASE_URL}/cart/checkout`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          address,
        }),
      });

      if (!response.ok) {
        // نعرض السبب اللي رجعه السيرفر
        const data = await response.json();
        setError(typeof data === "string" ? data : data.message);
        return;
      }
      // الطلب نجح، نفضي السلة من الواجهة قبل ما نروح لصفحة النجاح
      resetCart();

      navigate("/order-success");
    } catch {
      setError("Network error, please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatedPage>
      <Container maxWidth="lg" sx={{ py: 5 }}>
        <Typography variant="h4" component="h1" sx={{ mb: 3 }}>
          Checkout
        </Typography>

        <Grid
          container
          spacing={3}
          component="form"
          onSubmit={handleConfirmOrder}
          noValidate
        >
          <Grid size={{ xs: 12, md: 8 }}>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
              <SpotlightCard sx={{ p: 3 }}>
                <Typography variant="h6" sx={{ mb: 2 }}>
                  Delivery address
                </Typography>
                <TextField
                  inputRef={addressRef}
                  label="Street, city, postal code"
                  name="address"
                  autoComplete="street-address"
                  multiline
                  minRows={2}
                />
              </SpotlightCard>

              <SpotlightCard sx={{ p: 3 }}>
                <Typography variant="h6" sx={{ mb: 2 }}>
                  Items ({cartItems.length})
                </Typography>
                <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                  {cartItems.map((item) => (
                    <Box
                      key={item.productId}
                      sx={{ display: "flex", alignItems: "center", gap: 2 }}
                    >
                      <Box
                        component="img"
                        src={item.image}
                        alt={item.title}
                        sx={{
                          width: 64,
                          height: 64,
                          objectFit: "cover",
                          borderRadius: 2.5,
                          bgcolor: "action.hover",
                          flexShrink: 0,
                        }}
                      />
                      <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                        <Typography sx={{ fontWeight: 600 }} noWrap>
                          {item.title}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {item.quantity} × {item.unitPrice} SAR
                        </Typography>
                      </Box>
                      <Typography
                        sx={{ fontWeight: 600, whiteSpace: "nowrap" }}
                      >
                        {(item.quantity * item.unitPrice).toFixed(2)} SAR
                      </Typography>
                    </Box>
                  ))}
                </Box>
              </SpotlightCard>
            </Box>
          </Grid>

          <Grid size={{ xs: 12, md: 4 }}>
            <OrderSummary
              itemsCount={cartItems.reduce((n, i) => n + i.quantity, 0)}
              total={totalAmount}
            >
              {error && (
                <Alert severity="error" sx={{ mb: 2 }}>
                  {error}
                </Alert>
              )}
              <ShimmerButton
                type="submit"
                fullWidth
                size="large"
                disabled={loading || !cartItems.length}
                startIcon={<LockOutlined />}
              >
                {loading ? "Processing…" : "Pay now"}
              </ShimmerButton>
            </OrderSummary>
          </Grid>
        </Grid>
      </Container>
    </AnimatedPage>
  );
};

export default CheckoutPage;
