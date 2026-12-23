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
import { CountUp, MagneticButton, StaggerGroup, StaggerItem } from "../components/motion";
import RollingNumber from "../components/motion/RollingNumber";
import { brandGradient, duration, ease, stagger } from "../motion/tokens";
import { useMotionPrefs } from "../motion/useMotionPrefs";

// السلة الفاضية: الشنطة تطفو وحولها دائرة منقطة تدور
const EmptyCart = ({ onShop }: { onShop: () => void }) => {
  const { reduce } = useMotionPrefs();
  return (
    <Container maxWidth="sm" sx={{ py: 12, textAlign: "center" }}>
      <StaggerGroup inView={false} gap={stagger.slow}>
        <StaggerItem>
          <Box sx={{ position: "relative", mx: "auto", mb: 3, width: 120, height: 120 }}>
            {/* الدائرة المنقطة */}
            <motion.div
              aria-hidden
              animate={reduce ? undefined : { rotate: 360 }}
              transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
              style={{
                position: "absolute",
                inset: 0,
                borderRadius: "50%",
                border: "2px dashed rgba(124,58,237,0.35)",
              }}
            />
            {/* الشنطة: تطلع بنطّة وبعدين تطفو */}
            <motion.div
              initial={{ scale: 0, rotate: -20 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 260, damping: 14, delay: 0.1 }}
              style={{ position: "absolute", inset: 20 }}
            >
              <motion.div
                animate={reduce ? undefined : { y: [0, -8, 0] }}
                transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
                style={{
                  width: "100%",
                  height: "100%",
                  borderRadius: "50%",
                  display: "grid",
                  placeItems: "center",
                  color: "#fff",
                  background: brandGradient,
                  boxShadow: "0 16px 40px -12px rgba(124,58,237,0.6)",
                }}
              >
                <ShoppingBag sx={{ fontSize: 40 }} />
              </motion.div>
            </motion.div>
          </Box>
        </StaggerItem>
        <StaggerItem>
          <Typography variant="h4" component="h1">
            Your cart is empty
          </Typography>
        </StaggerItem>
        <StaggerItem>
          <Typography color="text.secondary" sx={{ mt: 1, mb: 4 }}>
            Start shopping and add items to your cart.
          </Typography>
        </StaggerItem>
        <StaggerItem>
          <MagneticButton>
            <ShimmerButton size="large" onClick={onShop}>
              Start shopping
            </ShimmerButton>
          </MagneticButton>
        </StaggerItem>
      </StaggerGroup>
    </Container>
  );
};

const CartPage = () => {
  const {
    cartItems,
    totalAmount,
    updateItemInCart,
    removeItemFromCart,
    clearCart,
  } = useCart();
  const { reduce } = useMotionPrefs();

  const navigate = useNavigate();

  const handleQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      return;
    }
    updateItemInCart(productId, quantity);
  };

  return (
    <AnimatedPage>
      {/* لما آخر منتج ينحذف، السلة تتبدل لحالة "فاضية" بنعومة */}
      <AnimatePresence mode="wait" initial={false}>
        {!cartItems.length ? (
          <motion.div
            key="empty"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: duration.base }}
          >
            {/* حالة السلة الفاضية (Empty State) */}
            <EmptyCart onShop={() => navigate("/")} />
          </motion.div>
        ) : (
          <motion.div
            key="list"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: duration.base }}
          >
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
                <Button
                  color="error"
                  onClick={() => clearCart()}
                  startIcon={<DeleteOutline />}
                  sx={{
                    transition: "transform 150ms ease",
                    "&:active": { transform: "scale(0.95)" },
                  }}
                >
                  Clear cart
                </Button>
              </Box>

              <Grid container spacing={3}>
                <Grid size={{ xs: 12, md: 8 }}>
                  <Box sx={{ display: "flex", flexDirection: "column" }}>
                    <AnimatePresence>
                      {cartItems.map((item, index) => (
                        <motion.div
                          key={item.productId}
                          // دخول: من اليسار، وكل منتج بعد اللي قبله بشوي
                          initial={reduce ? { opacity: 0 } : { opacity: 0, x: -40 }}
                          animate={{ opacity: 1, x: 0, height: "auto" }}
                          // حذف: ينزلق يمين ويختفي، وبعدين المكان ينطوي والباقي يطلع لفوق
                          exit={{
                            opacity: 0,
                            x: reduce ? 0 : 80,
                            height: 0,
                            paddingBottom: 0,
                            // وهو يختفي ما يمسك الضغطات عن المنتج اللي تحته
                            pointerEvents: "none",
                            transition: {
                              opacity: { duration: 0.2 },
                              x: { duration: 0.25, ease: ease.in },
                              height: { duration: 0.3, ease: ease.out, delay: 0.18 },
                              paddingBottom: { duration: 0.3, ease: ease.out, delay: 0.18 },
                            },
                          }}
                          transition={{
                            duration: duration.base,
                            ease: ease.out,
                            delay: Math.min(index, 6) * 0.06,
                          }}
                          // المسافة داخل العنصر عشان تنطوي معه
                          // (بدون overflow hidden عشان ظل الكرت ما ينقص، والمحتوى مختفي أصلاً قبل الطي)
                          style={{ paddingBottom: 16 }}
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
                                {/* عداد الكمية: الرقم يتدحرج */}
                                <Box
                                  sx={{
                                    mt: 1.5,
                                    display: "inline-flex",
                                    alignItems: "center",
                                    border: 1,
                                    borderColor: "divider",
                                    borderRadius: 999,
                                    "& .MuiIconButton-root": {
                                      transition: "transform 150ms ease",
                                      "&:active": { transform: "scale(0.85)" },
                                    },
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
                                  <RollingNumber
                                    value={item.quantity}
                                    sx={{ minWidth: 28, fontWeight: 600 }}
                                  />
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
                                  <CountUp
                                    value={item.quantity * item.unitPrice}
                                    decimals={2}
                                    fromZero={false}
                                    duration={0.4}
                                    suffix=" SAR"
                                  />
                                </Typography>
                                <Tooltip title="Remove item">
                                  <IconButton
                                    aria-label="Remove item"
                                    onClick={() => removeItemFromCart(item.productId)}
                                    sx={{
                                      transition: "color 200ms ease, transform 150ms ease",
                                      "&:hover": { color: "error.main" },
                                      "&:active": { transform: "scale(0.85)" },
                                    }}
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
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: duration.base, ease: ease.out, delay: 0.15 }}
                    // نخلي الغلاف ياخذ طول العمود عشان الملخص يبقى sticky
                    style={{ height: "100%" }}
                  >
                    <OrderSummary
                      itemsCount={cartItems.reduce((n, i) => n + i.quantity, 0)}
                      total={totalAmount}
                    >
                      <ShimmerButton fullWidth size="large" onClick={() => navigate("/checkout")} data-preload="/checkout">
                        Go to checkout
                      </ShimmerButton>
                    </OrderSummary>
                  </motion.div>
                </Grid>
              </Grid>
            </Container>
          </motion.div>
        )}
      </AnimatePresence>
    </AnimatedPage>
  );
};

export default CartPage;
