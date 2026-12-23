import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import AddShoppingCart from "@mui/icons-material/AddShoppingCart";
import Check from "@mui/icons-material/Check";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { useCart } from "../context/Cart/CartContext";
import { useAuth } from "../context/Auth/AutchContext";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import { duration } from "../motion/tokens";
import { rememberSharedImage, SHARED_TRANSITION } from "../motion/sharedImage";
import SpotlightCard from "./ui/SpotlightCard";

interface Props {
  _id: string;
  title: string;
  image: string;
  price: number;
}

export default function ProductCard({ _id, title, image, price }: Props) {
  const { addItemToCart } = useCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const imgRef = useRef<HTMLImageElement>(null);
  // بعد الضغط على Add نعرض علامة صح لثانية
  const [added, setAdded] = useState(false);

  useEffect(() => {
    if (!added) return;
    const t = setTimeout(() => setAdded(false), 1200);
    return () => clearTimeout(t);
  }, [added]);

  // إذا مسجل دخول نضيف للسلة، وإذا لا نوديه لصفحة الدخول
  const handleAddToCart = () => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }
    addItemToCart(_id);
    setAdded(true);
  };

  // قبل ما نروح لصفحة المنتج نحفظ مكان الصورة، عشان تكبر من هنا لهناك
  const rememberImage = () => rememberSharedImage(_id, imgRef.current);

  return (
    <SpotlightCard
      sx={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        "&:hover .product-img": { transform: "scale(1.06)" },
      }}
    >
      {/* الصورة تكبر شوي عند المرور */}
      <Box
        component={RouterLink}
        to={`/product/${_id}`}
        state={SHARED_TRANSITION}
        onClick={rememberImage}
        aria-label={title}
        sx={{
          display: "block",
          m: 1.5,
          mb: 0,
          borderRadius: 3,
          overflow: "hidden",
          bgcolor: "action.hover",
          aspectRatio: "4 / 3",
          "&:focus-visible": {
            outline: "2px solid",
            outlineColor: "secondary.main",
            outlineOffset: 2,
          },
        }}
      >
        <Box
          ref={imgRef}
          className="product-img"
          component="img"
          src={image}
          alt={title}
          loading="lazy"
          sx={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            display: "block",
            transition: "transform 500ms cubic-bezier(.2,.8,.2,1)",
          }}
        />
      </Box>

      <Box sx={{ p: 2, pt: 1.5 }}>
        <Typography
          variant="subtitle1"
          component="h3"
          sx={{ fontWeight: 600, lineHeight: 1.3, minHeight: "2.6em" }}
        >
          {/* الاسم صار رابط لصفحة المنتج */}
          <Box
            component={RouterLink}
            to={`/product/${_id}`}
            state={SHARED_TRANSITION}
            onClick={rememberImage}
            sx={{
              color: "inherit",
              textDecoration: "none",
              backgroundImage: "linear-gradient(currentColor, currentColor)",
              backgroundSize: "0% 1px",
              backgroundPosition: "0 100%",
              backgroundRepeat: "no-repeat",
              transition: "background-size 300ms ease",
              "&:hover, &:focus-visible": { backgroundSize: "100% 1px" },
            }}
          >
            {title}
          </Box>
        </Typography>
        <Box
          sx={{
            mt: 1.5,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 1,
          }}
        >
          <Typography variant="h6" sx={{ fontWeight: 700 }}>
            {price}
            <Typography
              component="span"
              variant="body2"
              color="text.secondary"
              sx={{ ml: 0.5 }}
            >
              SAR
            </Typography>
          </Typography>
          <Button
            variant="contained"
            size="small"
            onClick={handleAddToCart}
            aria-label={`Add ${title} to cart`}
            startIcon={
              // الأيقونة تتبدل لعلامة صح بعد الإضافة
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={added ? "added" : "add"}
                  initial={{ scale: 0.3, rotate: -45, opacity: 0 }}
                  animate={{ scale: 1, rotate: 0, opacity: 1 }}
                  exit={{ scale: 0.3, rotate: 45, opacity: 0 }}
                  transition={{ duration: duration.fast }}
                  style={{ display: "flex" }}
                >
                  {added ? (
                    <Check fontSize="small" />
                  ) : (
                    <AddShoppingCart fontSize="small" />
                  )}
                </motion.span>
              </AnimatePresence>
            }
            sx={{
              minWidth: 84,
              transition: "transform 150ms ease, background-color 250ms ease",
              "&:active": { transform: "scale(0.94)" },
              ...(added && {
                bgcolor: "success.main",
                color: "#fff",
                "&:hover": { bgcolor: "success.dark" },
              }),
            }}
          >
            {added ? "Added" : "Add"}
          </Button>
        </Box>
      </Box>
    </SpotlightCard>
  );
}
