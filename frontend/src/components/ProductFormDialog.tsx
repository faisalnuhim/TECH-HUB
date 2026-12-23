import {
  Autocomplete,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  InputAdornment,
  TextField,
  Typography,
} from "@mui/material";
import { useState, type ChangeEvent, type FormEvent } from "react";
import { motion, usePresence } from "framer-motion";
import { AuthAlert, AuthFields } from "./ui/AuthFields";
import { brandGradient, spring, stagger } from "../motion/tokens";
import { BASE_URL } from "../constants/baseUrl";
import { useAuth } from "../context/Auth/AutchContext";
import Add from "@mui/icons-material/Add";
import Edit from "@mui/icons-material/EditOutlined";
import ShimmerButton from "./ui/ShimmerButton";
import type { Product } from "../types/Product";

interface Props {
  product: Product | null; // null = إضافة منتج جديد
  categories: string[]; // التصنيفات الموجودة في المتجر
  onClose: () => void;
  onSaved: (product: Product) => void;
}

const ProductFormDialog = ({
  product,
  categories,
  onClose,
  onSaved,
}: Props) => {
  const { token } = useAuth();
  // الصفحة تلف النافذة بـ AnimatePresence: لما تنقفل نخلي MUI يشغل حركة الإغلاق،
  // وبعد ما تخلص (onExited) نقول لـ framer يشيلها
  const [isPresent, safeToRemove] = usePresence();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // نعبّي الخانات ببيانات المنتج، وإذا إضافة تكون فاضية
  const [form, setForm] = useState({
    title: product?.title ?? "",
    image: product?.image ?? "",
    images: (product?.images ?? []).join("\n"), // كل رابط في سطر
    price: String(product?.price ?? ""),
    stock: String(product?.stock ?? ""),
    category: product?.category ?? "",
    description: product?.description ?? "",
    // النسخ: اختيارية
    variantGroup: product?.variantGroup ?? "",
    storage: product?.storage ?? "",
    color: product?.color ?? "",
    colorHex: product?.colorHex ?? "",
  });

  // لون الدائرة: فاضي أو مثل #1f1f21 (السيرفر يتأكد بعد)
  const hex = form.colorHex.trim();
  const hexInvalid = hex !== "" && !/^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(hex);

  // دالة وحدة لكل الخانات: name يقول لنا أي خانة تغيرت
  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const extraImages = form.images
    .split("\n") // نقسم النص: كل سطر لحاله
    .map((link) => link.trim()) // نشيل المسافات
    .filter(Boolean); // نشيل الأسطر الفاضية

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    if (hexInvalid) {
      setError("Color hex must be empty or like #1f1f21");
      return;
    }
    setLoading(true);
    try {
      // تعديل = PUT مع الـ id، إضافة = POST
      const response = await fetch(
        product ? `${BASE_URL}/product/${product._id}` : `${BASE_URL}/product`,
        {
          method: product ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          // الخانات ترجع نصوص، والسيرفر يبي أرقام
          body: JSON.stringify({
            ...form,
            price: Number(form.price),
            stock: Number(form.stock),
            images: extraImages,
          }),
        },
      );
      const data = await response.json();

      if (!response.ok) {
        // نعرض السبب اللي رجعه السيرفر
        setError(typeof data === "string" ? data : data.message);
        return;
      }

      onSaved(data); // نرجع المنتج للجدول
    } catch {
      setError("Network error, please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog
      open={isPresent}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      slotProps={{
        transition: { onExited: () => safeToRemove?.() },
        // الخلفية ورا النافذة: مضببة
        backdrop: { sx: { backdropFilter: "blur(8px)" } },
        // جسم النافذة: نفس لون الكروت، وحد خفيف، وزوايا دائرية
        paper: {
          sx: {
            bgcolor: "background.paper",
            backgroundImage: "none", // يشيل اللون الرمادي
            border: 1,
            borderColor: "divider",
            borderRadius: 4,
          },
        },
      }}
    >
      {/* المحتوى: يكبر شوي من تحت لما تفتح */}
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={spring.soft}
      >
      <Box component="form" onSubmit={onSubmit} noValidate>
        <DialogTitle
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1.5,
            pt: 3,
            fontWeight: 700,
          }}
        >
          {/* مربع بتدرّج ألوان اللوقو، وفيه قلم للتعديل أو + للإضافة */}
          <Box
            component={motion.div}
            initial={{ rotate: -45, scale: 0.5 }}
            animate={{ rotate: 0, scale: 1 }}
            transition={{ ...spring.snappy, delay: 0.05 }}
            sx={{
              width: 38,
              height: 38,
              borderRadius: 2.5,
              display: "grid",
              placeItems: "center",
              color: "#fff",
              background: brandGradient,
            }}
          >
            {product ? <Edit fontSize="small" /> : <Add fontSize="small" />}
          </Box>
          {product ? "Edit product" : "Add product"}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 1 }}>
            {/* الحقول تطلع ورا بعض بسرعة (أهدى من صفحات الزبون) */}
            <AuthFields gap={stagger.fast} delay={0.05}>
            <AuthAlert severity="error" message={error} />
            <TextField
              label="Title"
              name="title"
              value={form.title}
              onChange={handleChange}
            />
            <TextField
              label="Image link"
              name="image"
              value={form.image}
              onChange={handleChange}
            />
            {/* الصور الإضافية: كل رابط في سطر */}
            <TextField
              label="More image links (one per line)"
              name="images"
              multiline
              minRows={2}
              maxRows={5}
              value={form.images}
              onChange={handleChange}
            />
            {/* معاينة صغيرة، وتظهر بس إذا فيه صور */}
            {extraImages.length > 0 && (
              <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
                {extraImages.map((src, index) => (
                  <Box
                    key={index}
                    component="img"
                    src={src}
                    alt={`Preview ${index + 1}`}
                    sx={{
                      width: 64,
                      height: 64,
                      objectFit: "cover",
                      borderRadius: 2,
                      border: 1,
                      borderColor: "divider",
                    }}
                  />
                ))}
              </Box>
            )}
            <TextField
              label="Price (SAR)"
              name="price"
              type="number"
              value={form.price}
              onChange={handleChange}
            />
            <TextField
              label="Stock"
              name="stock"
              type="number"
              value={form.stock}
              onChange={handleChange}
            />
            {/* قائمة بالتصنيفات الموجودة، و freeSolo تسمح بكتابة تصنيف جديد */}
            <Autocomplete
              freeSolo
              options={categories}
              value={form.category}
              inputValue={form.category}
              onInputChange={(_, value) =>
                setForm((old) => ({ ...old, category: value }))
              }
              renderInput={(params) => (
                <TextField {...params} label="Category" />
              )}
            />
            <TextField
              label="Description"
              name="description"
              multiline
              rows={3}
              value={form.description}
              onChange={handleChange}
            />

            {/* ===== النسخ (السعة واللون): كلها اختيارية ===== */}
            <Box component="section" aria-labelledby="variants-heading" sx={{ pt: 1 }}>
              <Typography id="variants-heading" variant="subtitle1" component="h3" sx={{ fontWeight: 700 }}>
                Variants
              </Typography>
              <Typography id="variants-hint" variant="body2" color="text.secondary">
                Optional. Products with the same group are linked, so shoppers
                can switch between their storage and color on the product page.
              </Typography>
            </Box>
            <TextField
              label="Group"
              name="variantGroup"
              placeholder="iphone-18-pro-max"
              value={form.variantGroup}
              onChange={handleChange}
              slotProps={{ htmlInput: { "aria-describedby": "variants-hint" } }}
            />
            {/* في الجوال فوق بعض، وفي الكمبيوتر جنب بعض */}
            <Box
              sx={{
                display: "grid",
                gap: 2,
                gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr 1fr" },
              }}
            >
              <TextField
                label="Storage"
                name="storage"
                placeholder="256GB"
                value={form.storage}
                onChange={handleChange}
              />
              <TextField
                label="Color"
                name="color"
                placeholder="Black"
                value={form.color}
                onChange={handleChange}
              />
              <TextField
                label="Color hex"
                name="colorHex"
                placeholder="#1f1f21"
                value={form.colorHex}
                onChange={handleChange}
                error={hexInvalid}
                helperText={hexInvalid ? "Use a hex color like #1f1f21" : undefined}
                slotProps={{
                  input: {
                    // دائرة صغيرة تعاين اللون
                    startAdornment: (
                      <InputAdornment position="start">
                        <Box
                          aria-hidden
                          sx={{
                            width: 18,
                            height: 18,
                            borderRadius: "50%",
                            bgcolor: hex && !hexInvalid ? hex : "transparent",
                            border: 1,
                            borderColor: "divider",
                            borderStyle: hex && !hexInvalid ? "solid" : "dashed",
                          }}
                        />
                      </InputAdornment>
                    ),
                  },
                }}
              />
            </Box>
            </AuthFields>
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3 }}>
          <Button color="inherit" onClick={onClose}>
            Cancel
          </Button>
          {/* نفس الزر اللامع حق صفحة الدخول */}
          <ShimmerButton
            type="submit"
            disabled={loading}
            aria-busy={loading}
            startIcon={loading ? <CircularProgress size={16} color="inherit" thickness={5} /> : undefined}
          >
            {loading ? "Saving…" : "Save"}
          </ShimmerButton>
        </DialogActions>
      </Box>
      </motion.div>
    </Dialog>
  );
};

export default ProductFormDialog;
