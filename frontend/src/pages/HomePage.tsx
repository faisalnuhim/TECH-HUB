import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Container from "@mui/material/Container";
import Skeleton from "@mui/material/Skeleton";
import Typography from "@mui/material/Typography";
import MenuItem from "@mui/material/MenuItem";
import TextField from "@mui/material/TextField";
import SearchOff from "@mui/icons-material/SearchOff";
import ArrowUpward from "@mui/icons-material/ArrowUpward";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import ProductCard from "../components/ProductCard";
import AnimatedPage from "../components/AnimatedPage";
import ShimmerButton from "../components/ui/ShimmerButton";
import HeroSection from "../components/home/HeroSection";
import CategoryTabs from "../components/home/CategoryTabs";
import ScrollStory from "../components/home/ScrollStory";
import FeatureCards from "../components/home/FeatureCards";
import {
  CountUp,
  MagneticButton,
  Reveal,
  ScrollSlideText,
  TiltCard,
  VelocityMarquee,
} from "../components/motion";
import { duration, ease, spring } from "../motion/tokens";
import { useMotionPrefs } from "../motion/useMotionPrefs";
import type { Product } from "../types/Product";
import { groupProducts, matchesSearch } from "../utils/groupProducts";
import { BASE_URL } from "../constants/baseUrl";
import { pages } from "../routes/pages";
import { preloadWhenIdle } from "../routes/preload";

// كلمات الشريط المتحرك لو المنتجات ما فيها تصنيفات كفاية
const DEFAULT_MARQUEE = ["Laptops", "Phones", "Audio", "Gaming", "Accessories"];

// أعمدة شبكة المنتجات حسب حجم الشاشة
const gridSx = {
  display: "grid",
  gap: 3,
  gridTemplateColumns: {
    xs: "1fr",
    sm: "repeat(2, minmax(0, 1fr))",
    md: "repeat(3, minmax(0, 1fr))",
    lg: "repeat(4, minmax(0, 1fr))",
  },
} as const;

const HomePage = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [search, setSearch] = useState(""); // نص البحث
  const [category, setCategory] = useState("All"); // التصنيف المختار
  const [sort, setSort] = useState("default"); // نوع الترتيب
  const { reduce } = useMotionPrefs();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch(`${BASE_URL}/product`);
        // إذا السيرفر رجّع خطأ نروح لـ catch ونعرض رسالة الخطأ
        if (!response.ok) throw new Error("Failed to fetch products");
        const data = await response.json();
        setProducts(data);
      } catch (err) {
        console.error(err);
        setError(true);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // وقت فراغ المتصفح: ننزّل صفحة المنتج والسلة، فأول ضغطة تفتحهم على طول
  useEffect(() => preloadWhenIdle([pages.product, pages.cart]), []);

  // نجمع التصنيفات من المنتجات نفسها، و Set تشيل المكرر
  const categories = [
    "All",
    ...new Set(products.map((p) => p.category).filter(Boolean)),
  ];

  // نسخ المنتج الواحد (السعة واللون) تطلع كرت واحد. الفلترة على كل نسخة لحالها:
  // المجموعة تطلع إذا ولو نسخة وحدة طابقت التصنيف والبحث
  const visibleProducts = groupProducts(
    products,
    (p) =>
      // 1) نفلتر بالتصنيف
      (category === "All" || p.category === category) &&
      // 2) نفلتر بالاسم والسعة واللون (ما يفرق كبير وصغير)
      matchesSearch(p, search),
  )
    // 3) نرتب بالسعر (المجموعة بأقل سعر فيها)
    .sort((a, b) => {
      if (sort === "low") return a.minPrice - b.minPrice;
      if (sort === "high") return b.minPrice - a.minPrice;
      return 0; // بدون ترتيب
    });

  // العدد الكلي: المجموعة تنحسب منتج واحد
  const productsCount = groupProducts(products).length;

  const scrollToProducts = () =>
    document
      .getElementById("products")
      ?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });

  const clearFilters = () => {
    setSearch("");
    setCategory("All");
    setSort("default");
  };

  // كلمات الشريط: من التصنيفات الحقيقية لو فيه 3 أو أكثر
  const marqueeItems =
    categories.length > 3 ? categories.slice(1) : DEFAULT_MARQUEE;

  return (
    <AnimatedPage>
      {/* ===== Hero: يثبت مكانه والمنتجات تطلع فوقه ===== */}
      <HeroSection onShop={scrollToProducts} />

      {/* ===== "الورقة" اللي تطلع فوق الـ Hero ===== */}
      <Box
        sx={(t) => ({
          position: "relative",
          zIndex: 1,
          bgcolor: "background.default",
          borderTopLeftRadius: { xs: 24, md: 40 },
          borderTopRightRadius: { xs: 24, md: 40 },
          boxShadow:
            t.palette.mode === "dark"
              ? "0 -30px 60px -20px rgba(0,0,0,0.8)"
              : "0 -30px 60px -30px rgba(15,23,42,0.25)",
          pt: { xs: 5, md: 7 },
        })}
      >
        {/* ===== المنتجات ===== */}
        <Container
          id="products"
          maxWidth="lg"
          component="section"
          sx={{ scrollMarginTop: 16 }}
        >
          <Reveal y={20}>
            <Box
              sx={{
                display: "flex",
                alignItems: "baseline",
                justifyContent: "space-between",
                mb: 3,
              }}
            >
              <Typography variant="h4" component="h2">
                Featured products
              </Typography>
              {!loading && !error && (
                <Typography variant="body2" color="text.secondary">
                  {/* الرقم يتدحرج لما تبحث أو تفلتر */}
                  <CountUp value={visibleProducts.length} fromZero={false} duration={0.4} />{" "}
                  items
                </Typography>
              )}
            </Box>
          </Reveal>

          {!loading && !error && (
            <Box sx={{ mb: 3, display: "flex", flexDirection: "column", gap: 2 }}>
              {/* البحث والترتيب: جنب بعض، وفي الجوال فوق بعض */}
              <Box
                sx={{
                  display: "flex",
                  gap: 2,
                  flexDirection: { xs: "column", sm: "row" },
                }}
              >
                <TextField
                  label="Search products"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
                <TextField
                  select
                  label="Sort by"
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  sx={{ maxWidth: { sm: 220 } }}
                >
                  <MenuItem value="default">Default</MenuItem>
                  <MenuItem value="low">Price: low to high</MenuItem>
                  <MenuItem value="high">Price: high to low</MenuItem>
                </TextField>
              </Box>

              {/* زر لكل تصنيف، والخلفية الملونة تنزلق للمختار */}
              <CategoryTabs
                categories={categories}
                value={category}
                onChange={setCategory}
              />
            </Box>
          )}

          {error ? (
            <Box
              sx={{
                py: 8,
                textAlign: "center",
                border: 1,
                borderColor: "divider",
                borderRadius: 4,
                borderStyle: "dashed",
              }}
            >
              <Typography variant="h6">Something went wrong</Typography>
              <Typography color="text.secondary" sx={{ mt: 1, mb: 3 }}>
                We couldn't load the products. Please try again.
              </Typography>
              <Button
                variant="contained"
                onClick={() => window.location.reload()}
              >
                Try again
              </Button>
            </Box>
          ) : loading ? (
            // وقت التحميل: هياكل فيها لمعة تمشي (wave)
            <Box sx={gridSx}>
              {Array.from({ length: 8 }).map((_, i) => (
                <Box key={i}>
                  <Skeleton
                    variant="rounded"
                    animation="wave"
                    sx={{ aspectRatio: "4 / 3", height: "auto", borderRadius: 3 }}
                  />
                  <Skeleton animation="wave" sx={{ mt: 1.5 }} width="80%" />
                  <Skeleton animation="wave" width="40%" />
                </Box>
              ))}
            </Box>
          ) : (
            <>
              {/* إذا ما فيه نتائج */}
              <AnimatePresence>
                {visibleProducts.length === 0 && (
                  <motion.div
                    key="empty"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: duration.base, ease: ease.out }}
                  >
                    <Box sx={{ py: 8, textAlign: "center" }}>
                      <motion.div
                        animate={reduce ? undefined : { y: [0, -8, 0], rotate: [0, -6, 6, 0] }}
                        transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
                        style={{ display: "inline-flex" }}
                      >
                        <SearchOff sx={{ fontSize: 56, color: "text.secondary" }} />
                      </motion.div>
                      <Typography color="text.secondary" sx={{ mt: 2, mb: 2 }}>
                        No products match your search
                      </Typography>
                      <Button variant="outlined" color="inherit" onClick={clearFilters}>
                        Clear filters
                      </Button>
                    </Box>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* الشبكة: لما تبحث أو تفلتر أو ترتب، الكروت تنزلق لأماكنها الجديدة (layout) */}
              <Box sx={{ ...gridSx, position: "relative" }}>
                <AnimatePresence mode="popLayout">
                  {visibleProducts.map((p, index) => (
                    <motion.div
                      key={p.key}
                      layout={reduce ? false : "position"}
                      initial={{ opacity: 0, y: 30, scale: 0.96 }}
                      whileInView={{ opacity: 1, y: 0, scale: 1 }}
                      viewport={{ once: true, amount: 0.15 }}
                      exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
                      transition={{
                        duration: duration.base,
                        ease: ease.out,
                        // كل كرت يظهر بعد اللي قبله بشوي (stagger)
                        delay: (index % 4) * 0.06,
                        layout: spring.soft,
                      }}
                      style={{ height: "100%" }}
                    >
                      <TiltCard max={5} style={{ height: "100%", borderRadius: 16 }}>
                        <ProductCard listing={p} />
                      </TiltCard>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </Box>
            </>
          )}
        </Container>

        {/* ===== شريط الكلمات: يسرع مع سرعة السكرول ===== */}
        <Box sx={{ mt: { xs: 10, md: 14 }, borderBlock: 1, borderColor: "divider" }}>
          <VelocityMarquee items={marqueeItems} direction={-1} />
          <VelocityMarquee
            items={["Free shipping", "Original products", "Easy returns", "Secure checkout"]}
            direction={1}
            sx={{ pt: 0, color: "text.secondary" }}
          />
        </Box>

        {/* ===== قصة مع السكرول ===== */}
        <ScrollStory />

        {/* ===== المميزات ===== */}
        <FeatureCards
          productsCount={productsCount}
          categoriesCount={categories.length - 1}
        />

        {/* ===== دعوة أخيرة: أسطر تنزلق عكس بعض وزر يرجعك للمنتجات ===== */}
        <Box sx={{ py: { xs: 6, md: 10 }, textAlign: "center" }}>
          <ScrollSlideText
            lines={["Upgrade your setup", "Shop the latest tech"]}
            lineSx={{
              fontWeight: 800,
              letterSpacing: "-0.04em",
              lineHeight: 1.05,
              fontSize: { xs: "2.6rem", sm: "4rem", md: "6rem" },
            }}
          />
          <Box sx={{ mt: 5 }}>
            <MagneticButton>
              <ShimmerButton
                size="large"
                startIcon={<ArrowUpward />}
                onClick={scrollToProducts}
              >
                Back to products
              </ShimmerButton>
            </MagneticButton>
          </Box>
        </Box>
      </Box>
    </AnimatedPage>
  );
};

export default HomePage;
