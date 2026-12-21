import { Box, Button, Grid, IconButton, Tooltip, Typography } from "@mui/material";
import Container from "@mui/material/Container";
import Add from "@mui/icons-material/Add";
import Remove from "@mui/icons-material/Remove";
import DeleteOutline from "@mui/icons-material/DeleteOutlined";
import ShoppingBag from "@mui/icons-material/ShoppingBagOutlined";
import { AnimatePresence, motion } from "framer-motion";
import { useCart } from "../context/Cart/CartContext";
import { useNavigate } from "react-router-dom";
import AnimatedPage from "../components/AnimatedPage";
import OrderSummary from "../components/ui/OrderSummary";
import ShimmerButton from "../components/ui/ShimmerButton";
import SpotlightCard from "../components/ui/SpotlightCard";

const CartPage = () => {
  const {
    cartItems,
    totalAmount,
    updateItemInCart,
    removeItemFromCart,
    clearCart,
  } = useCart();

  const navigate = useNavigate();

  const handleQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      return;
    }
    updateItemInCart(productId, quantity);
  };

  // حالة السلة الفاضية (Empty State)
  if (!cartItems.length) {
    return (
      <AnimatedPage>
        <Container maxWidth="sm" sx={{ py: 12, textAlign: "center" }}>
          <Box
            sx={{
              mx: "auto",
              mb: 3,
              width: 80,
              height: 80,
              borderRadius: "50%",
              display: "grid",
              placeItems: "center",
              bgcolor: "action.hover",
              color: "text.secondary",
            }}
          >
            <ShoppingBag sx={{ fontSize: 40 }} />
          </Box>
          <Typography variant="h4" component="h1">
            Your cart is empty
          </Typography>
          <Typography color="text.secondary" sx={{ mt: 1, mb: 4 }}>
            Start shopping and add items to your cart.
          </Typography>
          <ShimmerButton size="large" onClick={() => navigate("/")}>
            Start shopping
          </ShimmerButton>
        </Container>
      </AnimatedPage>
    );
  }

  return (
    <AnimatedPage>
      <Container maxWidth="lg" sx={{ py: 5 }}>
        <Box
          sx={{
            display: "flex",
            alignItems: "baseline",
            justifyContent: "space-between",
            mb: 3,
          }}
        >
          <Typography variant="h4" component="h1">
            My Cart
          </Typography>
          <Button color="error" onClick={() => clearCart()}>
            Clear cart
          </Button>
        </Box>

        <Grid container spacing={3}>
          <Grid size={{ xs: 12, md: 8 }}>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
              <AnimatePresence initial={false}>
                {cartItems.map((item) => (
                  <motion.div
                    key={item.productId}
                    layout
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -40 }}
                    transition={{ duration: 0.25 }}
                  >
                    <SpotlightCard
                      sx={{
                        p: 1.5,
                        display: "flex",
                        alignItems: "center",
                        gap: 2,
                      }}
                    >
                      <Box sx={{ display: "flex", alignItems: "center", gap: 2, width: "100%" }}>
                        <Box
                          component="img"
                          src={item.image}
                          alt={item.title}
                          sx={{
                            width: { xs: 80, sm: 110 },
                            height: { xs: 80, sm: 110 },
                            objectFit: "cover",
                            borderRadius: 3,
                            bgcolor: "action.hover",
                            flexShrink: 0,
                          }}
                        />
                        <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                          <Typography sx={{ fontWeight: 600 }} noWrap>
                            {item.title}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {item.unitPrice} SAR each
                          </Typography>
                          {/* عداد الكمية */}
                          <Box
                            sx={{
                              mt: 1.5,
                              display: "inline-flex",
                              alignItems: "center",
                              border: 1,
                              borderColor: "divider",
                              borderRadius: 999,
                            }}
                          >
                            <IconButton
                              size="small"
                              aria-label="Decrease quantity"
                              disabled={item.quantity <= 1}
                              onClick={() => handleQuantity(item.productId, item.quantity - 1)}
                            >
                              <Remove fontSize="small" />
                            </IconButton>
                            <Typography sx={{ minWidth: 28, textAlign: "center", fontWeight: 600 }}>
                              {item.quantity}
                            </Typography>
                            <IconButton
                              size="small"
                              aria-label="Increase quantity"
                              onClick={() => handleQuantity(item.productId, item.quantity + 1)}
                            >
                              <Add fontSize="small" />
                            </IconButton>
                          </Box>
                        </Box>
                        <Box
                          sx={{
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "flex-end",
                            gap: 1,
                          }}
                        >
                          <Typography sx={{ fontWeight: 700, whiteSpace: "nowrap" }}>
                            {(item.quantity * item.unitPrice).toFixed(2)} SAR
                          </Typography>
                          <Tooltip title="Remove item">
                            <IconButton
                              aria-label="Remove item"
                              onClick={() => removeItemFromCart(item.productId)}
                              sx={{ "&:hover": { color: "error.main" } }}
                            >
                              <DeleteOutline />
                            </IconButton>
                          </Tooltip>
                        </Box>
                      </Box>
                    </SpotlightCard>
                  </motion.div>
                ))}
              </AnimatePresence>
            </Box>
          </Grid>

          <Grid size={{ xs: 12, md: 4 }}>
            <OrderSummary
              itemsCount={cartItems.reduce((n, i) => n + i.quantity, 0)}
              total={totalAmount}
            >
              <ShimmerButton fullWidth size="large" onClick={() => navigate("/checkout")}>
                Go to checkout
              </ShimmerButton>
            </OrderSummary>
          </Grid>
        </Grid>
      </Container>
    </AnimatedPage>
  );
};

export default CartPage;
