import {
  Avatar,
  Box,
  Button,
  IconButton,
  Container,
  Paper,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import AddIcon from "@mui/icons-material/Add";
import AnimatedAlert from "../components/ui/AnimatedAlert";
import { duration, ease } from "../motion/tokens";
import { useMotionPrefs } from "../motion/useMotionPrefs";
import AnimatedPage from "../components/AnimatedPage";
import AdminTabs from "../components/AdminTabs";
import Edit from "@mui/icons-material/EditOutlined";
import DeleteOutline from "@mui/icons-material/DeleteOutlined";
import { useAuth } from "../context/Auth/AutchContext";
import ProductFormDialog from "../components/ProductFormDialog";
import { BASE_URL } from "../constants/baseUrl";
import { SUGGESTED_CATEGORIES } from "../constants/categories";
import type { Product } from "../types/Product";

// سطر الجدول بنسخة framer، عشان يدخل ويطلع ويتحرك لمكانه
const MotionRow = motion.create(TableRow);

const AdminProductsPage = () => {
  const { token } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [error, setError] = useState("");
  // وقت التحميل نعرض أسطر رمادية فيها لمعة
  const [loading, setLoading] = useState(true);
  const { reduce } = useMotionPrefs();
  // null = النافذة مقفلة، "new" = إضافة، منتج = تعديل
  const [editing, setEditing] = useState<Product | "new" | null>(null);

  // نجيب المنتجات أول ما تفتح الصفحة
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await fetch(`${BASE_URL}/product`);
        if (!response.ok) throw new Error();
        setProducts(await response.json());
      } catch {
        setError("Could not load products");
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const handleSaved = (saved: Product) => {
    // إذا المنتج موجود نبدله، وإذا جديد نضيفه في الأخير
    const exists = products.some((p) => p._id === saved._id);
    setProducts(
      exists
        ? products.map((p) => (p._id === saved._id ? saved : p))
        : [...products, saved],
    );
    setEditing(null); // نقفل النافذة
  };

  const handleDelete = async (product: Product) => {
    // نسأل قبل الحذف، لأنه نهائي
    if (!window.confirm(`Delete "${product.title}"?`)) return;

    setError("");
    try {
      const response = await fetch(`${BASE_URL}/product/${product._id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }, // إثبات إنك الأدمن
      });
      if (!response.ok) {
        const data = await response.json();
        setError(typeof data === "string" ? data : data.message);
        return;
      }
      // نشيله من الجدول
      setProducts(products.filter((p) => p._id !== product._id));
    } catch {
      setError("Network error, please try again.");
    }
  };

  return (
    <AnimatedPage>
      <Container maxWidth="lg" sx={{ py: 5 }}>
        <AdminTabs />
        <Typography variant="h4" component="h1" sx={{ mb: 3 }}>
          Manage products
        </Typography>

        {/* الخطأ يفتح وينطوي بنعومة */}
        <AnimatedAlert severity="error" message={error} spaceBelow={16} />

        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => setEditing("new")}
          sx={{
            mb: 2,
            transition: "transform 150ms ease",
            "&:active": { transform: "scale(0.96)" },
            "& .MuiButton-startIcon": { transition: "transform 250ms ease" },
            "&:hover .MuiButton-startIcon": { transform: "rotate(90deg)" },
          }}
        >
          Add product
        </Button>

        {/* النافذة تظهر بس إذا فيه شي نعدله أو نضيفه، و AnimatePresence يخليها تنقفل بحركة */}
        <AnimatePresence>
        {editing && (
          <ProductFormDialog
            key={editing === "new" ? "new" : editing._id}
            product={editing === "new" ? null : editing}
            categories={[
              ...new Set([
                ...products.map((p) => p.category).filter(Boolean),
                ...SUGGESTED_CATEGORIES,
              ]),
            ]}
            onClose={() => setEditing(null)}
            onSaved={handleSaved}
          />
        )}
        </AnimatePresence>

        <TableContainer component={Paper} variant="outlined">
          <Table>
            {/* عناوين الأعمدة */}
            <TableHead>
              <TableRow>
                <TableCell>Product</TableCell>
                <TableCell>Category</TableCell>
                <TableCell>Price</TableCell>
                <TableCell>Stock</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {/* وقت التحميل: 5 أسطر رمادية */}
              {loading &&
                Array.from({ length: 5 }).map((_, i) => (
                  <TableRow key={`skeleton-${i}`}>
                    <TableCell>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                        <Skeleton animation="wave" variant="rounded" width={40} height={40} />
                        <Skeleton animation="wave" width={160} />
                      </Box>
                    </TableCell>
                    {[80, 60, 40].map((w, j) => (
                      <TableCell key={j}>
                        <Skeleton animation="wave" width={w} />
                      </TableCell>
                    ))}
                    <TableCell align="right">
                      <Skeleton animation="wave" width={70} sx={{ ml: "auto" }} />
                    </TableCell>
                  </TableRow>
                ))}
              {/* سطر لكل منتج: يدخل بسرعة ورا بعض، والمحذوف ينزلق ويختفي */}
              <AnimatePresence initial={!reduce}>
              {products.map((p, index) => (
                <MotionRow
                  key={p._id}
                  hover
                  layout={reduce ? false : "position"}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: 24, transition: { duration: duration.fast } }}
                  transition={{
                    duration: duration.fast,
                    ease: ease.out,
                    delay: Math.min(index, 12) * 0.025,
                    layout: { duration: duration.base, ease: ease.out },
                  }}
                  sx={{
                    "& .MuiIconButton-root": {
                      transition: "transform 150ms ease, background-color 200ms ease",
                      "&:active": { transform: "scale(0.85)" },
                    },
                  }}
                >
                  <TableCell>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                      <Avatar variant="rounded" src={p.image} alt={p.title} />
                      {p.title}
                    </Box>
                  </TableCell>
                  <TableCell>{p.category}</TableCell>
                  <TableCell>{p.price} SAR</TableCell>
                  <TableCell>{p.stock}</TableCell>
                  <TableCell align="right">
                    <IconButton aria-label="Edit" onClick={() => setEditing(p)}>
                      <Edit fontSize="small" />
                    </IconButton>
                    <IconButton
                      aria-label="Delete"
                      color="error"
                      onClick={() => handleDelete(p)}
                    >
                      <DeleteOutline fontSize="small" />
                    </IconButton>
                  </TableCell>
                </MotionRow>
              ))}
              </AnimatePresence>
            </TableBody>
          </Table>
        </TableContainer>
      </Container>
    </AnimatedPage>
  );
};

export default AdminProductsPage;
