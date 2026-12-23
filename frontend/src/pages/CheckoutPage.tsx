import { Alert, Autocomplete, Box, CircularProgress, Grid, TextField, Typography } from "@mui/material";
import Container from "@mui/material/Container";
import LockOutlined from "@mui/icons-material/LockOutlined";
import { AnimatePresence, motion, useAnimate } from "framer-motion";
import { useCart } from "../context/Cart/CartContext";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { preloadPath } from "../routes/preload";
import { BASE_URL } from "../constants/baseUrl";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/Auth/AutchContext";
import AnimatedPage from "../components/AnimatedPage";
import OrderSummary from "../components/ui/OrderSummary";
import ShimmerButton from "../components/ui/ShimmerButton";
import SpotlightCard from "../components/ui/SpotlightCard";
import { StaggerGroup, StaggerItem } from "../components/motion";
import { duration, ease, stagger } from "../motion/tokens";
import { useMotionPrefs } from "../motion/useMotionPrefs";
import { cityError, phoneError, SAUDI_CITIES } from "../utils/orderContact";

// رسالة العنوان الفاضي
const ADDRESS_ERROR = "Please enter your delivery address.";

// ترتيب الحقول في الصفحة: أول حقل غلط ياخذ الـ focus
const FIELDS = ["phone", "city", "address"] as const;
type Field = (typeof FIELDS)[number];
const NO_ERRORS: Record<Field, string> = { phone: "", city: "", address: "" };

const CheckoutPage = () => {
  const { cartItems, totalAmount, resetCart } = useCart();
  const { token } = useAuth();
  const [error, setError] = useState(""); // خطأ من السيرفر أو الشبكة
  const [fieldErrors, setFieldErrors] = useState(NO_ERRORS); // خطأ تحت كل حقل
  // القيم محفوظة في الـ state، فتبقى مكتوبة لو فشل الطلب
  const [values, setValues] = useState<Record<Field, string>>({ phone: "", city: "", address: "" });
  const [loading, setLoading] = useState(false);
  const { reduce } = useMotionPrefs();
  // نهز كرت بيانات التوصيل لو فيه حقل غلط
  const [detailsScope, animateDetails] = useAnimate<HTMLDivElement>();

  const phoneRef = useRef<HTMLInputElement>(null);
  const cityRef = useRef<HTMLInputElement>(null);
  const addressRef = useRef<HTMLInputElement>(null);
  const refs = { phone: phoneRef, city: cityRef, address: addressRef };

  const navigate = useNavigate();

  // صفحة النجاح تنزل من الحين، عشان تطلع على طول بعد الدفع
  useEffect(() => preloadPath("/order-success"), []);

  const shakeDetails = () => {
    if (reduce || !detailsScope.current) return;
    animateDetails(
      detailsScope.current,
      { x: [0, -10, 10, -6, 6, 0] },
      { duration: 0.4, ease: "easeInOut" },
    );
  };

  // يحدّث القيمة، ويشيل خطأ الحقل أول ما يكتب
  const setField = (field: Field, value: string) => {
    setValues((old) => ({ ...old, [field]: value }));
    setFieldErrors((old) => (old[field] ? { ...old, [field]: "" } : old));
  };

  const handleConfirmOrder = async (e: FormEvent) => {
    e.preventDefault();
    const { phone, city, address } = values;

    const errors = {
      phone: phoneError(phone),
      city: cityError(city),
      address: address.trim() ? "" : ADDRESS_ERROR,
    };
    setFieldErrors(errors);
    const firstWrong = FIELDS.find((f) => errors[f]);
    if (firstWrong) {
      setError("");
      shakeDetails();
      refs[firstWrong].current?.focus();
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
        // السيرفر يفحص من جديد ويحفظ الجوال بصيغة +9665XXXXXXXX
        body: JSON.stringify({
          phone: phone.trim(),
          city: city.trim(),
          address: address.trim(),
        }),
      });

      if (!response.ok) {
        // نعرض السبب اللي رجعه السيرفر
        const data = await response.json();
        setError(typeof data === "string" ? data : data.message);
        return;
      }
      // السيرفر يرجع الطلب نفسه، نرسله لصفحة النجاح عشان تعرض ملخصه
      // (لو ما قدرنا نقراه، صفحة النجاح تشتغل عادي بدون ملخص)
      const order = await response.json().catch(() => null);

      // الطلب نجح، نفضي السلة من الواجهة قبل ما نروح لصفحة النجاح
      resetCart();

      navigate("/order-success", { state: { order } });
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
            {/* الكروت تطلع وحدة ورا الثانية */}
            <StaggerGroup inView={false} gap={stagger.slow}>
              <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
                <StaggerItem>
                  <div ref={detailsScope}>
                    <SpotlightCard sx={{ p: 3 }}>
                      <Typography variant="h6" sx={{ mb: 2 }}>
                        Delivery details
                      </Typography>
                      {/* الحقل الغلط يصير أحمر ورسالته تحته، ويرجع عادي لما يكتب */}
                      <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                        {/* الجوال والمدينة جنب بعض، وفي الجوال فوق بعض */}
                        <Box
                          sx={{
                            display: "flex",
                            gap: 2,
                            flexDirection: { xs: "column", sm: "row" },
                            "& > *": { flex: 1, minWidth: 0 },
                          }}
                        >
                          <TextField
                            inputRef={phoneRef}
                            label="Phone number"
                            name="phone"
                            type="tel"
                            autoComplete="tel"
                            placeholder="05XXXXXXXX"
                            value={values.phone}
                            onChange={(e) => setField("phone", e.target.value)}
                            error={!!fieldErrors.phone}
                            helperText={fieldErrors.phone || " "}
                            slotProps={{
                              // inputMode: لوحة أرقام في الجوال، و dir: الرقم دايمًا من اليسار.
                              // bidi-override: بدونه الأرقام العربية مع المسافات تنقلب مجموعاتها
                              htmlInput: {
                                inputMode: "tel",
                                dir: "ltr",
                                style: { textAlign: "left", unicodeBidi: "bidi-override" },
                              },
                              // الليبل فوق دايمًا عشان يبين المثال 05XXXXXXXX
                              inputLabel: { shrink: true },
                            }}
                          />
                          {/* freeSolo: يختار من المدن أو يكتب مدينة ثانية */}
                          <Autocomplete
                            freeSolo
                            options={SAUDI_CITIES}
                            value={values.city}
                            inputValue={values.city}
                            onInputChange={(_, value) => setField("city", value)}
                            renderInput={(params) => (
                              <TextField
                                {...params}
                                inputRef={cityRef}
                                label="City"
                                name="city"
                                error={!!fieldErrors.city}
                                helperText={fieldErrors.city || " "}
                              />
                            )}
                          />
                        </Box>
                        <TextField
                          inputRef={addressRef}
                          label="Street, district, postal code"
                          name="address"
                          autoComplete="street-address"
                          multiline
                          minRows={2}
                          value={values.address}
                          onChange={(e) => setField("address", e.target.value)}
                          error={!!fieldErrors.address}
                          helperText={fieldErrors.address || undefined}
                        />
                      </Box>
                    </SpotlightCard>
                  </div>
                </StaggerItem>

                <StaggerItem>
                  <SpotlightCard sx={{ p: 3 }}>
                    <Typography variant="h6" sx={{ mb: 2 }}>
                      Items ({cartItems.length})
                    </Typography>
                    {/* المنتجات بعد بعض */}
                    <StaggerGroup inView={false} gap={stagger.fast} delay={0.25}>
                      <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                        {cartItems.map((item) => (
                          <StaggerItem key={item.productId} y={12}>
                            <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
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
                              <Typography sx={{ fontWeight: 600, whiteSpace: "nowrap" }}>
                                {(item.quantity * item.unitPrice).toFixed(2)} SAR
                              </Typography>
                            </Box>
                          </StaggerItem>
                        ))}
                      </Box>
                    </StaggerGroup>
                  </SpotlightCard>
                </StaggerItem>
              </Box>
            </StaggerGroup>
          </Grid>

          <Grid size={{ xs: 12, md: 4 }}>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: duration.base, ease: ease.out, delay: 0.2 }}
              style={{ height: "100%" }}
            >
              <OrderSummary
                itemsCount={cartItems.reduce((n, i) => n + i.quantity, 0)}
                total={totalAmount}
              >
                {/* رسالة الخطأ تنزل بنعومة */}
                <AnimatePresence initial={false}>
                  {error && (
                    <motion.div
                      key="error"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: duration.base, ease: ease.out }}
                      style={{ overflow: "hidden" }}
                    >
                      <Alert severity="error" role="alert" sx={{ mb: 2 }}>
                        {error}
                      </Alert>
                    </motion.div>
                  )}
                </AnimatePresence>
                <ShimmerButton
                  type="submit"
                  fullWidth
                  size="large"
                  disabled={loading || !cartItems.length}
                  aria-busy={loading}
                  startIcon={
                    loading ? (
                      <CircularProgress size={18} color="inherit" thickness={5} />
                    ) : (
                      <LockOutlined />
                    )
                  }
                  sx={{
                    // وقت الدفع: الزر يبقى واضح (مو باهت) والدائرة تدور
                    "&.Mui-disabled[aria-busy='true']": { opacity: 0.9 },
                  }}
                >
                  {loading ? "Processing…" : "Pay now"}
                </ShimmerButton>
              </OrderSummary>
            </motion.div>
          </Grid>
        </Grid>
      </Container>
    </AnimatedPage>
  );
};

export default CheckoutPage;
