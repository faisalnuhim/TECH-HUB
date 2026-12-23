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
import { alpha, type Theme } from "@mui/material/styles";
import Add from "@mui/icons-material/Add";
import Remove from "@mui/icons-material/Remove";
import DeleteOutline from "@mui/icons-material/DeleteOutlined";
import ArrowBack from "@mui/icons-material/ArrowBack";
import ChevronLeft from "@mui/icons-material/ChevronLeft";
import ChevronRight from "@mui/icons-material/ChevronRight";
import {
  AnimatePresence,
  LayoutGroup,
  motion,
  type PanInfo,
  type Variants,
} from "framer-motion";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import AnimatedPage from "../components/AnimatedPage";
import ShimmerButton from "../components/ui/ShimmerButton";
import AddToCartButton from "../components/ui/AddToCartButton";
import { StaggerGroup, StaggerItem } from "../components/motion";
import RollingNumber from "../components/motion/RollingNumber";
import SrOnly from "../components/motion/SrOnly";
import VariantPicker from "../components/VariantPicker";
import { BASE_URL } from "../constants/baseUrl";
import { useAuth } from "../context/Auth/AutchContext";
import { useCart } from "../context/Cart/CartContext";
import { playSharedImageEntry } from "../motion/sharedImage";
import { duration, ease, spring, stagger } from "../motion/tokens";
import { useMotionPrefs } from "../motion/useMotionPrefs";
import { variantState } from "../motion/variants";
import type { Product, ProductVariant } from "../types/Product";

// تبديل الصور حسب الاتجاه: التالية تدخل من اليمين، والسابقة من اليسار
// dir = 0 يعني تبدلت نسخة المنتج (لون أو سعة): تلاشي بس، بدون انزلاق
const slideVariants: Variants = {
  enter: (dir: number) =>
    dir === 0 ? { opacity: 0 } : { x: dir > 0 ? "40%" : "-40%", opacity: 0, scale: 1.04 },
  center: { x: "0%", opacity: 1, scale: 1 },
  exit: (dir: number) =>
    dir === 0 ? { opacity: 0 } : { x: dir > 0 ? "-40%" : "40%", opacity: 0, scale: 0.98 },
};

// نخلي المنتج اللي جبناه بدري (لما الماوس يمر على الخيار) صالح 30 ثانية
const PREFETCH_MS = 30_000;

// زر سهم فوق الصورة
const arrowSx = (side: "left" | "right") => (t: Theme) => ({
  position: "absolute",
  top: "50%",
  [side]: 12,
  transform: "translateY(-50%)",
  zIndex: 3,
  bgcolor: alpha(t.palette.background.paper, 0.75),
  backdropFilter: "blur(8px)",
  transition: "background-color 200ms ease, transform 150ms ease",
  "&:hover": { bgcolor: t.palette.background.paper },
  "&:active": { transform: "translateY(-50%) scale(0.9)" },
});

const ProductPage = () => {
  // نقرأ id المنتج من الرابط: /product/الـ_id
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated } = useAuth();
  const { cartItems, addItemToCart, updateItemInCart, removeItemFromCart } =
    useCart();
  const { reduce } = useMotionPrefs();

  const [product, setProduct] = useState<Product | null>(null);
  // نسخ المنتج (نفس المجموعة)، و [] إذا ما له نسخ
  const [variants, setVariants] = useState<ProductVariant[]>([]);
  const [loading, setLoading] = useState(true);
  // [رقم الصورة المختارة، اتجاه الحركة]: 0 = الأولى، 1 = رحنا للأمام، -1 = للخلف
  const [[selected, direction], setSlide] = useState<[number, number]>([0, 0]);
  // جملة يقراها قارئ الشاشة لما تتبدل النسخة
  const [announcement, setAnnouncement] = useState("");
  const shownOnce = useRef(false);

  // نجيب المنتج مرة وحدة حتى لو طلبناه بدري وبعدين ضغطنا عليه
  const prefetched = useRef(new Map<string, { at: number; request: Promise<Product | null> }>());
  const loadProduct = useCallback((productId: string) => {
    const cached = prefetched.current.get(productId);
    if (cached && performance.now() - cached.at < PREFETCH_MS) return cached.request;
    const request = fetch(`${BASE_URL}/product/${productId}`)
      .then((response) => (response.ok ? (response.json() as Promise<Product>) : null))
      .catch((err) => {
        console.error(err);
        return null;
      });
    prefetched.current.set(productId, { at: performance.now(), request });
    return request;
  }, []);

  // نجيب المنتج ونسخه أول ما تفتح الصفحة، ولما يتغير الـ id (تبديل النسخة).
  // وقت التبديل يبقى المنتج القديم معروض لين يوصل الجديد، فالصفحة ما ترمش
  useEffect(() => {
    if (!id) return;
    let cancelled = false; // لو ضغط خيار ثاني قبل ما يوصل هذا، نتجاهل الرد القديم

    const productRequest = loadProduct(id).then((next) => {
      prefetched.current.delete(id); // المرة الجاية نجيبه جديد
      if (cancelled) return;
      setProduct(next); // null = مو موجود
      if (!next) return;
      setSlide([0, 0]); // منتج جديد: نرجع للصورة الأولى
      if (shownOnce.current) setAnnouncement(`${next.title}, ${next.price} SAR`);
      shownOnce.current = true;
    });

    const variantsRequest = fetch(`${BASE_URL}/product/${id}/variants`)
      .then((response) => (response.ok ? response.json() : []))
      .then((list: unknown) => {
        if (!cancelled) setVariants(Array.isArray(list) ? list : []);
      })
      // لو فشل نخلي القائمة اللي عندنا (نفس المجموعة غالباً)
      .catch((err) => console.error(err));

    // أول تحميل: الهيكل يبقى لين يوصل الاثنين، عشان الخيارات ما تطلع فجأة
    Promise.allSettled([productRequest, variantsRequest]).then(() => {
      if (!cancelled) setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [id, loadProduct]);

  // أول ما تطلع صورة المنتج: تكبر من مكان صورة الكرت اللي انضغط
  // (مرة وحدة بس: تبديل اللون أو السعة ما يعيدها)
  const mainImageRef = useRef<HTMLDivElement>(null);
  const entered = useRef(false);
  const productId = product?._id;
  useLayoutEffect(() => {
    if (productId && mainImageRef.current && !entered.current) {
      entered.current = true;
      playSharedImageEntry(productId, mainImageRef.current, reduce);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productId]);

  // إذا مو مسجل دخول نوديه لصفحة الدخول، وإذا مسجل نضيف للسلة
  // ترجع true بس لما السيرفر يأكد الإضافة
  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      navigate("/login");
      return false;
    }
    if (!product) return false;
    return addItemToCart(product._id);
  };

  // 1) وقت التحميل: هيكل الصفحة مع لمعة
  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ py: 5 }}>
        <Grid container spacing={5}>
          <Grid size={{ xs: 12, md: 6 }}>
            <Skeleton
              variant="rounded"
              animation="wave"
              sx={{ aspectRatio: "4 / 3", height: "auto", borderRadius: 4 }}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <Skeleton animation="wave" width={90} height={36} />
            <Skeleton animation="wave" width="80%" height={56} />
            <Skeleton animation="wave" width="30%" height={40} />
            <Skeleton animation="wave" height={120} />
            <Skeleton animation="wave" variant="rounded" width={180} height={48} sx={{ borderRadius: 999 }} />
          </Grid>
        </Grid>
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
  // وقت تبديل النسخة: الرابط فيه المنتج الجديد، والمعروض لسا القديم
  const switching = product._id !== id;
  // العنوان والسعر والمخزون نعرفهم من قائمة النسخ، فنعرضهم فوراً
  const target = switching ? variants.find((v) => v._id === id) : undefined;
  const shown = target ?? product;
  const inStock = shown.stock > 0;

  // اللون والسعة: يتبدلون فوراً لما يضغط، حتى قبل ما يوصل المنتج
  const selection = { storage: shown.storage ?? "", color: shown.color ?? "" };

  // replace: الرجوع (Back) يودّي للمتجر مو للون اللي قبل
  // variantState: نفس الصفحة تبقى، بدون ستارة وبدون ما نطلع لفوق
  const handleSelectVariant = (variant: ProductVariant) => {
    if (variant._id === id) return;
    navigate(`/product/${variant._id}`, { replace: true, state: variantState(location) });
  };

  // الأشياء اللي تخص المنتج القديم تبهت شوي وقت التبديل
  // (التأخير يمنع الرمشة لما المنتج يوصل بسرعة)
  const dimSx = {
    opacity: switching ? 0.55 : 1,
    transition: switching ? "opacity 200ms ease 150ms" : "opacity 150ms ease",
  };

  // قائمة وحدة، والرئيسية أول وحدة فيها
  const gallery = [product.image, ...(product.images ?? [])];
  const many = gallery.length > 1;

  // نروح لصورة معينة، والاتجاه حسب هي قبل أو بعد الحالية
  const goTo = (index: number) => {
    if (index === selected) return;
    setSlide([index, index > selected ? 1 : -1]);
  };
  // التالي/السابق مع اللف (بعد الأخيرة ترجع الأولى)
  const step = (dir: 1 | -1) =>
    setSlide([(selected + dir + gallery.length) % gallery.length, dir]);

  // السحب بالإصبع أو الماوس: لو سحبت كفاية يمين أو يسار نبدل الصورة
  const handleDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x < -60 || info.velocity.x < -400) step(1);
    else if (info.offset.x > 60 || info.velocity.x > 400) step(-1);
  };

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
          sx={{
            mb: 2,
            "& .MuiButton-startIcon": { transition: "transform 250ms ease" },
            "&:hover .MuiButton-startIcon": { transform: "translateX(-4px)" },
          }}
        >
          Back to shop
        </Button>

        {/* عمودين في الكمبيوتر، وفوق بعض في الجوال */}
        <Grid container spacing={5}>
          {/* ===== معرض الصور ===== */}
          <Grid size={{ xs: 12, md: 6 }}>
            <Box
              ref={mainImageRef}
              sx={{
                position: "relative",
                zIndex: 2, // فوق باقي المحتوى وهي تكبر من الكرت
                aspectRatio: "4 / 3",
                borderRadius: 4,
                overflow: "hidden",
                bgcolor: "action.hover",
              }}
            >
              <AnimatePresence initial={false} custom={direction}>
                <motion.img
                  key={`${product._id}-${selected}`}
                  src={gallery[selected]}
                  alt={`${product.title}${many ? ` (image ${selected + 1} of ${gallery.length})` : ""}`}
                  custom={direction}
                  variants={slideVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: duration.slow, ease: ease.out }}
                  // السحب بس إذا فيه أكثر من صورة
                  drag={many && !reduce ? "x" : false}
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.6}
                  onDragEnd={handleDragEnd}
                  draggable={false}
                  style={{
                    position: "absolute",
                    inset: 0,
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    cursor: many ? "grab" : "default",
                    touchAction: "pan-y", // السكرول العمودي يبقى شغال في الجوال
                  }}
                />
              </AnimatePresence>

              {many && (
                <>
                  <IconButton aria-label="Previous image" onClick={() => step(-1)} sx={arrowSx("left")}>
                    <ChevronLeft />
                  </IconButton>
                  <IconButton aria-label="Next image" onClick={() => step(1)} sx={arrowSx("right")}>
                    <ChevronRight />
                  </IconButton>
                </>
              )}
            </Box>

            {/* الصور المصغّرة: الإطار الأزرق ينزلق للمختارة */}
            {many && (
              <LayoutGroup id="thumbs">
                <Box sx={{ display: "flex", gap: 1.5, mt: 2, flexWrap: "wrap" }}>
                  {gallery.map((src, index) => (
                    <Box
                      key={index}
                      component="button"
                      aria-label={`Show image ${index + 1}`}
                      aria-current={index === selected ? "true" : undefined}
                      onClick={() => goTo(index)}
                      sx={{
                        position: "relative",
                        width: 76,
                        height: 76,
                        p: 0,
                        cursor: "pointer",
                        borderRadius: 2,
                        bgcolor: "action.hover",
                        border: 2,
                        borderColor: "divider",
                        transition: "transform 200ms ease, opacity 200ms ease",
                        opacity: index === selected ? 1 : 0.65,
                        "&:hover": { opacity: 1, transform: "translateY(-2px)" },
                        "&:active": { transform: "scale(0.95)" },
                        "&:focus-visible": {
                          outline: "2px solid",
                          outlineColor: "secondary.main",
                          outlineOffset: 2,
                        },
                      }}
                    >
                      <Box
                        component="img"
                        src={src}
                        alt=""
                        sx={{
                          width: "100%",
                          height: "100%",
                          objectFit: "cover",
                          display: "block",
                          borderRadius: 1.5,
                        }}
                      />
                      {index === selected && (
                        <Box
                          component={motion.span}
                          layoutId="thumb-highlight"
                          transition={spring.soft}
                          sx={{
                            position: "absolute",
                            inset: -2,
                            borderRadius: 2,
                            border: 2,
                            borderColor: "secondary.main",
                            pointerEvents: "none",
                          }}
                        />
                      )}
                    </Box>
                  ))}
                </Box>
              </LayoutGroup>
            )}
          </Grid>

          {/* ===== المعلومات: تطلع وحدة ورا الثانية ===== */}
          <Grid size={{ xs: 12, md: 6 }} aria-busy={switching}>
            {/* قارئ الشاشة يقول اسم وسعر النسخة الجديدة لما توصل */}
            <SrOnly>
              <span role="status">{announcement}</span>
            </SrOnly>
            <StaggerGroup inView={false} gap={stagger.base} delay={0.1}>
              {product.category && (
                <StaggerItem>
                  <Chip label={product.category} sx={{ mb: 2 }} />
                </StaggerItem>
              )}
              <StaggerItem>
                <Typography variant="h4" component="h1">
                  {shown.title}
                </Typography>
              </StaggerItem>
              <StaggerItem>
                <Typography variant="h5" sx={{ mt: 1 }}>
                  {shown.price} SAR
                </Typography>
              </StaggerItem>
              {/* اللون والسعة: يختفي القسم إذا المجموعة ما فيها قيم له */}
              {variants.length > 0 && (
                <StaggerItem>
                  <VariantPicker
                    variants={variants}
                    selected={selection}
                    onSelect={handleSelectVariant}
                    onPreview={(variant) => {
                      if (variant._id !== id) loadProduct(variant._id);
                    }}
                  />
                </StaggerItem>
              )}
              <StaggerItem>
                <Typography color="text.secondary" sx={{ my: 3, ...dimSx }}>
                  {product.description}
                </Typography>
              </StaggerItem>

              {/* المخزون: أخضر إذا متوفر، أحمر إذا خلص. والنقطة تنبض */}
              <StaggerItem>
                <Box sx={{ mb: 2, display: "flex", alignItems: "center", gap: 1, ...dimSx }}>
                  <Box
                    sx={{
                      position: "relative",
                      width: 10,
                      height: 10,
                      color: inStock ? "success.main" : "error.main",
                    }}
                  >
                    <Box
                      sx={{
                        position: "absolute",
                        inset: 0,
                        borderRadius: "50%",
                        bgcolor: "currentColor",
                      }}
                    />
                    {inStock && !reduce && (
                      <motion.span
                        aria-hidden
                        animate={{ scale: [1, 2.4], opacity: [0.5, 0] }}
                        transition={{ duration: 1.6, repeat: Infinity, ease: "easeOut" }}
                        style={{
                          position: "absolute",
                          inset: 0,
                          borderRadius: "50%",
                          background: "currentColor",
                        }}
                      />
                    )}
                  </Box>
                  <Typography
                    variant="body2"
                    sx={{
                      fontWeight: 600,
                      color: inStock ? "success.main" : "error.main",
                    }}
                  >
                    {inStock ? `In stock (${shown.stock} left)` : "Out of stock"}
                  </Typography>
                </Box>
              </StaggerItem>

              {/* الزر يقفل إذا المخزون خلص. والتبديل بين الزر والعداد متحرك */}
              {/* inert = ما ينضغط وقت التبديل، عشان ما نضيف المنتج الغلط للسلة */}
              <StaggerItem>
                <Box inert={switching} sx={dimSx}>
                <AnimatePresence mode="wait" initial={false}>
                  {cartItem ? (
                    // المنتج في السلة: نعرض - العدد +
                    <motion.div
                      key="in-cart"
                      initial={{ opacity: 0, scale: 0.95, y: 8 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95, y: -8 }}
                      transition={{ duration: duration.base, ease: ease.out }}
                    >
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
                            "& .MuiIconButton-root": {
                              transition: "transform 150ms ease",
                              "&:active": { transform: "scale(0.85)" },
                            },
                          }}
                        >
                          {/* إذا الكمية 1 تطلع سلة مهملات، وإذا أكثر تطلع علامة - */}
                          <IconButton
                            aria-label="Decrease quantity"
                            onClick={handleDecrease}
                          >
                            {cartItem.quantity === 1 ? <DeleteOutline /> : <Remove />}
                          </IconButton>
                          {/* الرقم يتدحرج لفوق أو لتحت */}
                          {/* key: منتج ثاني = رقم جديد بدون ما يتدحرج من رقم القديم */}
                          <RollingNumber
                            key={product._id}
                            value={cartItem.quantity}
                            sx={{ minWidth: 36, fontWeight: 600, fontSize: "1rem" }}
                          />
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
                        <ShimmerButton size="large" onClick={() => navigate("/cart")} data-preload="/cart">
                          Go to cart
                        </ShimmerButton>
                      </Box>
                    </motion.div>
                  ) : (
                    // المنتج مو في السلة: زر الإضافة (ينتظر تأكيد السيرفر)
                    <motion.div
                      key="add"
                      initial={{ opacity: 0, scale: 0.95, y: 8 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95, y: -8 }}
                      transition={{ duration: duration.base, ease: ease.out }}
                    >
                      <AddToCartButton
                        key={product._id}
                        shimmer
                        size="large"
                        label="Add to cart"
                        disabled={!inStock}
                        onAdd={handleAddToCart}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
                </Box>
              </StaggerItem>
            </StaggerGroup>
          </Grid>
        </Grid>
      </Container>
    </AnimatedPage>
  );
};

export default ProductPage;
