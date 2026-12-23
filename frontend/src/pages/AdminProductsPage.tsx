import {
  Alert,
  Avatar,
  Box,
  Button,
  IconButton,
  Container,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import { useEffect, useState } from "react";
import AnimatedPage from "../components/AnimatedPage";
import AdminTabs from "../components/AdminTabs";
import Edit from "@mui/icons-material/EditOutlined";
import DeleteOutline from "@mui/icons-material/DeleteOutlined";
import { useAuth } from "../context/Auth/AutchContext";
import ProductFormDialog from "../components/ProductFormDialog";
import { BASE_URL } from "../constants/baseUrl";
import type { Product } from "../types/Product";

const AdminProductsPage = () => {
  const { token } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [error, setError] = useState("");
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

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <Button
          variant="contained"
          onClick={() => setEditing("new")}
          sx={{ mb: 2 }}
        >
          Add product
        </Button>

        {/* النافذة تظهر بس إذا فيه شي نعدله أو نضيفه */}
        {editing && (
          <ProductFormDialog
            product={editing === "new" ? null : editing}
            categories={[
              ...new Set(products.map((p) => p.category).filter(Boolean)),
            ]}
            onClose={() => setEditing(null)}
            onSaved={handleSaved}
          />
        )}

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
              {/* سطر لكل منتج */}
              {products.map((p) => (
                <TableRow key={p._id}>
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
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Container>
    </AnimatedPage>
  );
};

export default AdminProductsPage;
