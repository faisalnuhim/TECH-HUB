import {
  Box,
  Button,
  Chip,
  Container,
  Grid,
  IconButton,
  Skeleton,
  Typography,
} from "@mui/material";
import Add from "@mui/icons-material/Add";
import Remove from "@mui/icons-material/Remove";
import DeleteOutline from "@mui/icons-material/DeleteOutlined";
import AddShoppingCart from "@mui/icons-material/AddShoppingCart";
import ArrowBack from "@mui/icons-material/ArrowBack";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { playSharedImageEntry } from "../motion/sharedImage";
import { useMotionPrefs } from "../motion/useMotionPrefs";
import { useNavigate, useParams } from "react-router-dom";
import AnimatedPage from "../components/AnimatedPage";
import ShimmerButton from "../components/ui/ShimmerButton";
import { BASE_URL } from "../constants/baseUrl";
import { useAuth } from "../context/Auth/AutchContext";
import { useCart } from "../context/Cart/CartContext";
import type { Product } from "../types/Product";

const ProductPage = () => {
  // نقرأ id المنتج من الرابط: /product/الـ_id
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { cartItems, addItemToCart, updateItemInCart, removeItemFromCart } =
    useCart();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  // رقم الصورة المختارة، و0 = الأولى
  const [selected, setSelected] = useState(0);

  // نجيب المنتج من السيرفر أول ما تفتح الصفحة
  useEffect(() => {
    // منتج جديد: نرجع للصورة الأولى
    setSelected(0);
    const fetchProduct = async () => {
      try {
        const response = await fetch(`${BASE_URL}/product/${id}`);
        if (!response.ok) return; // مو موجود، فيبقى product = null
        setProduct(await response.json());
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  // أول ما تطلع صورة المنتج: تكبر من مكان صورة الكرت اللي انضغط
  const mainImageRef = useRef<HTMLImageElement>(null);
  const { reduce } = useMotionPrefs();
  const productId = product?._id;
  useLayoutEffect(() => {
    if (productId && mainImageRef.current) {
      playSharedImageEntry(productId, mainImageRef.current, reduce);
    }
    // نشغلها مرة وحدة لكل منتج
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productId]);

  // إذا مو مسجل دخول نوديه لصفحة الدخول، وإذا مسجل نضيف للسلة
  const handleAddToCart = () => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }
    if (product) addItemToCart(product._id);
  };

  // 1) وقت التحميل: مستطيل رمادي
  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ py: 5 }}>
        <Skeleton variant="rounded" height={400} />
      </Container>
    );
  }

  // 2) المنتج مو موجود أو السيرفر طافي
  if (!product) {
    return (
      <Container maxWidth="sm" sx={{ py: 12, textAlign: "center" }}>
        <Typography variant="h5" sx={{ mb: 3 }}>
          We could not load this product
        </Typography>
        <Button variant="contained" onClick={() => navigate("/")}>
          Back to shop
        </Button>
      </Container>
    );
  }

  // 3) المنتج موجود: نعرض تفاصيله
  const inStock = product.stock > 0;

  // قائمة وحدة، والرئيسية أول وحدة فيها
  const gallery = [product.image, ...(product.images ?? [])];

  // ندور المنتج في السلة (إذا مو موجود تكون undefined)
  const cartItem = cartItems.find((item) => item.productId === product._id);

  // زر الناقص: ينقص 1، وإذا الكمية 1 يحذف المنتج من السلة
  const handleDecrease = () => {
    if (!cartItem) return;
    if (cartItem.quantity === 1) {
      removeItemFromCart(product._id);
    } else {
      updateItemInCart(product._id, cartItem.quantity - 1);
    }
  };

  return (
    <AnimatedPage>
      <Container maxWidth="lg" sx={{ py: 5 }}>
        <Button
          color="inherit"
          startIcon={<ArrowBack />}
          onClick={() => navigate("/")}
          sx={{ mb: 2 }}
        >
          Back to shop
        </Button>

        {/* عمودين في الكمبيوتر، وفوق بعض في الجوال */}
        <Grid container spacing={5}>
          {/* الصورة */}
          <Grid size={{ xs: 12, md: 6 }}>
            <Box
              ref={mainImageRef}
              component="img"
              src={gallery[selected]}
              alt={product.title}
              sx={{
                position: "relative",
                zIndex: 2, // فوق باقي المحتوى وهي تكبر
                display: "block",
                width: "100%",
                aspectRatio: "4 / 3",
                objectFit: "cover",
                borderRadius: 4,
                bgcolor: "action.hover",
              }}
            />

            {/* الصور المصغّرة: تظهر بس إذا فيه أكثر من صورة */}
            {gallery.length > 1 && (
              <Box sx={{ display: "flex", gap: 1.5, mt: 2, flexWrap: "wrap" }}>
                {gallery.map((src, index) => (
                  <Box
                    key={index}
                    component="button"
                    aria-label={`Show image ${index + 1}`}
                    onClick={() => setSelected(index)}
                    sx={{
                      width: 76,
                      height: 76,
                      p: 0,
                      cursor: "pointer",
                      overflow: "hidden",
                      borderRadius: 2,
                      bgcolor: "action.hover",
                      // المختارة عليها إطار أزرق، والباقي إطار خفيف
                      border: 2,
                      borderColor: index === selected ? "secondary.main" : "divider",
                    }}
                  >
                    <Box
                      component="img"
                      src={src}
                      alt=""
                      sx={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                    />
                  </Box>
                ))}
              </Box>
            )}
          </Grid>

          {/* المعلومات */}
          <Grid size={{ xs: 12, md: 6 }}>
            {product.category && (
              <Chip label={product.category} sx={{ mb: 2 }} />
            )}
            <Typography variant="h4" component="h1">
              {product.title}
            </Typography>
            <Typography variant="h5" sx={{ mt: 1 }}>
              {product.price} SAR
            </Typography>
            <Typography color="text.secondary" sx={{ my: 3 }}>
              {product.description}
            </Typography>

            {/* المخزون: أخضر إذا متوفر، أحمر إذا خلص */}
            <Typography
              variant="body2"
              sx={{
                mb: 2,
                fontWeight: 600,
                color: inStock ? "success.main" : "error.main",
              }}
            >
              {inStock ? `In stock (${product.stock} left)` : "Out of stock"}
            </Typography>

            {/* الزر يقفل إذا المخزون خلص */}
            {cartItem ? (
              // المنتج في السلة: نعرض - العدد +
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 2,
                  flexWrap: "wrap",
                }}
              >
                <Box
                  sx={{
                    display: "inline-flex",
                    alignItems: "center",
                    border: 1,
                    borderColor: "divider",
                    borderRadius: 999,
                  }}
                >
                  {/* إذا الكمية 1 تطلع سلة مهملات، وإذا أكثر تطلع علامة - */}
                  <IconButton
                    aria-label="Decrease quantity"
                    onClick={handleDecrease}
                  >
                    {cartItem.quantity === 1 ? <DeleteOutline /> : <Remove />}
                  </IconButton>
                  <Typography
                    sx={{ minWidth: 36, textAlign: "center", fontWeight: 600 }}
                  >
                    {cartItem.quantity}
                  </Typography>
                  {/* يقفل إذا وصلنا لآخر المخزون */}
                  <IconButton
                    aria-label="Increase quantity"
                    disabled={cartItem.quantity >= product.stock}
                    onClick={() =>
                      updateItemInCart(product._id, cartItem.quantity + 1)
                    }
                  >
                    <Add />
                  </IconButton>
                </Box>
                <ShimmerButton size="large" onClick={() => navigate("/cart")}>
                  Go to cart
                </ShimmerButton>
              </Box>
            ) : (
              // المنتج مو في السلة: الزر العادي
              <ShimmerButton
                size="large"
                startIcon={<AddShoppingCart />}
                disabled={!inStock}
                onClick={handleAddToCart}
              >
                Add to cart
              </ShimmerButton>
            )}
          </Grid>
        </Grid>
      </Container>
    </AnimatedPage>
  );
};

export default ProductPage;
