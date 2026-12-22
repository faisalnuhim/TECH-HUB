import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Container from "@mui/material/Container";
import Grid from "@mui/material/Grid";
import Skeleton from "@mui/material/Skeleton";
import Typography from "@mui/material/Typography";
import MenuItem from "@mui/material/MenuItem";
import TextField from "@mui/material/TextField";
import ArrowDownward from "@mui/icons-material/ArrowDownward";
import AutoAwesome from "@mui/icons-material/AutoAwesome";
import LocalShipping from "@mui/icons-material/LocalShippingOutlined";
import Verified from "@mui/icons-material/VerifiedOutlined";
import Replay from "@mui/icons-material/Replay";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import ProductCard from "../components/ProductCard";
import AnimatedPage from "../components/AnimatedPage";
import AuroraBackground from "../components/ui/AuroraBackground";
import GradientText from "../components/ui/GradientText";
import ShimmerButton from "../components/ui/ShimmerButton";
import type { Product } from "../types/Product";
import { BASE_URL } from "../constants/baseUrl";

const perks = [
  { icon: <LocalShipping fontSize="small" />, label: "Fast delivery" },
  { icon: <Verified fontSize="small" />, label: "Original products" },
  { icon: <Replay fontSize="small" />, label: "Easy returns" },
];

const HomePage = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [search, setSearch] = useState(""); // نص البحث
  const [category, setCategory] = useState("All"); // التصنيف المختار
  const [sort, setSort] = useState("default"); // نوع الترتيب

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

  // نجمع التصنيفات من المنتجات نفسها، و Set تشيل المكرر
  const categories = [
    "All",
    ...new Set(products.map((p) => p.category).filter(Boolean)),
  ];

  const visibleProducts = products
    // 1) نفلتر بالتصنيف
    .filter((p) => category === "All" || p.category === category)
    // 2) نفلتر بالاسم (toLowerCase عشان ما يفرق كبير وصغير)
    .filter((p) => p.title.toLowerCase().includes(search.trim().toLowerCase()))
    // 3) نرتب بالسعر
    .sort((a, b) => {
      if (sort === "low") return a.price - b.price;
      if (sort === "high") return b.price - a.price;
      return 0; // بدون ترتيب
    });

  const scrollToProducts = () =>
    document
      .getElementById("products")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });

  return (
    <AnimatedPage>
      {/* ===== Hero (مستوحى من Heroes في 21st.dev) ===== */}
      <Box
        component="section"
        sx={{
          position: "relative",
          overflow: "hidden",
          pt: { xs: 10, md: 14 },
          pb: { xs: 8, md: 12 },
        }}
      >
        <AuroraBackground />
        <Container
          maxWidth="md"
          sx={{ position: "relative", textAlign: "center" }}
        >
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Chip
              icon={<AutoAwesome sx={{ fontSize: 16 }} />}
              label="New arrivals every week"
              variant="outlined"
              sx={{ mb: 3, bgcolor: "background.paper", fontWeight: 500 }}
            />
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            <Typography
              variant="h1"
              sx={{
                fontSize: { xs: "2.6rem", sm: "3.6rem", md: "4.4rem" },
                lineHeight: 1.05,
              }}
            >
              The tech you want,
              <br />
              <GradientText>delivered fast.</GradientText>
            </Typography>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <Typography
              color="text.secondary"
              sx={{
                mt: 3,
                fontSize: { xs: "1rem", md: "1.15rem" },
                maxWidth: 560,
                mx: "auto",
              }}
            >
              Laptops, phones and accessories from brands you trust, at fair
              prices.
            </Typography>
            <Box
              sx={{
                mt: 4,
                display: "flex",
                gap: 1.5,
                justifyContent: "center",
                flexWrap: "wrap",
              }}
            >
              <ShimmerButton size="large" onClick={scrollToProducts}>
                Shop now
              </ShimmerButton>
              <Button
                size="large"
                variant="outlined"
                color="inherit"
                endIcon={<ArrowDownward />}
                onClick={scrollToProducts}
                sx={{ borderColor: "divider", bgcolor: "background.paper" }}
              >
                Browse products
              </Button>
            </Box>
            <Box
              sx={{
                mt: 5,
                display: "flex",
                gap: 3,
                justifyContent: "center",
                flexWrap: "wrap",
                color: "text.secondary",
              }}
            >
              {perks.map((p) => (
                <Box
                  key={p.label}
                  sx={{ display: "flex", alignItems: "center", gap: 0.75 }}
                >
                  {p.icon}
                  <Typography variant="body2">{p.label}</Typography>
                </Box>
              ))}
            </Box>
          </motion.div>
        </Container>
      </Box>

      {/* ===== المنتجات ===== */}
      <Container
        id="products"
        maxWidth="lg"
        component="section"
        sx={{ scrollMarginTop: 90 }}
      >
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
              {visibleProducts.length} items
            </Typography>
          )}
        </Box>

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

            {/* زر لكل تصنيف، والمختار يصير أزرق */}
            <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
              {categories.map((c) => (
                <Chip
                  key={c}
                  label={c}
                  color={c === category ? "secondary" : "default"}
                  onClick={() => setCategory(c)}
                />
              ))}
            </Box>

            {/* إذا ما فيه نتائج */}
            {visibleProducts.length === 0 && (
              <Typography
                color="text.secondary"
                sx={{ py: 6, textAlign: "center" }}
              >
                No products match your search
              </Typography>
            )}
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
        ) : (
          <Grid container spacing={3}>
            {loading
              ? Array.from({ length: 8 }).map((_, i) => (
                  <Grid key={i} size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
                    <Skeleton
                      variant="rounded"
                      sx={{
                        aspectRatio: "4 / 3",
                        height: "auto",
                        borderRadius: 3,
                      }}
                    />
                    <Skeleton sx={{ mt: 1.5 }} width="80%" />
                    <Skeleton width="40%" />
                  </Grid>
                ))
              : visibleProducts.map((p, index) => (
                  <Grid key={p._id} size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
                    {/* كل كرت يظهر بعد اللي قبله بشوي (stagger) */}
                    <motion.div
                      initial={{ opacity: 0, y: 24 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, margin: "-40px" }}
                      transition={{ duration: 0.4, delay: (index % 4) * 0.08 }}
                      whileHover={{ y: -6 }}
                      style={{ height: "100%" }}
                    >
                      <ProductCard {...p} />
                    </motion.div>
                  </Grid>
                ))}
          </Grid>
        )}
      </Container>
    </AnimatedPage>
  );
};

export default HomePage;
