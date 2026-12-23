import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import { alpha } from "@mui/material/styles";
import Tune from "@mui/icons-material/Tune";
import { useRef } from "react";
import { useCart } from "../context/Cart/CartContext";
import { useAuth } from "../context/Auth/AutchContext";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import { rememberSharedImage, SHARED_TRANSITION } from "../motion/sharedImage";
import SpotlightCard from "./ui/SpotlightCard";
import AddToCartButton from "./ui/AddToCartButton";
import type { ProductListing } from "../utils/groupProducts";

// أقصى عدد دوائر ألوان في الكرت، والباقي يطلع "+N"
const MAX_DOTS = 5;

interface Props {
  listing: ProductListing;
}

export default function ProductCard({ listing }: Props) {
  // الكرت يفتح ويعرض نسخة وحدة: للمنتج العادي هو نفسه،
  // وللمجموعة أرخص نسخة متوفرة (من النسخ المطابقة للبحث)
  const { _id, image, title: productTitle } = listing.primary;
  const { title, grouped } = listing;
  const { addItemToCart } = useCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const imgRef = useRef<HTMLImageElement>(null);
  // إذا مسجل دخول نضيف للسلة، وإذا لا نوديه لصفحة الدخول
  // ترجع true بس لما السيرفر يأكد الإضافة (عشان علامة الصح)
  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      navigate("/login");
      return false;
    }
    return addItemToCart(_id);
  };

  // قبل ما نروح لصفحة المنتج نحفظ مكان الصورة، عشان تكبر من هنا لهناك
  const rememberImage = () => rememberSharedImage(_id, imgRef.current);

  // المجموعة اللي كل نسخها خلصت
  const soldOut = grouped && !listing.inStock;
  const extraColors = listing.colors.length - MAX_DOTS;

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
          position: "relative",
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
          // للمجموعة: اسم النسخة اللي في الصورة (مثلاً اللون)
          alt={productTitle}
          loading="lazy"
          sx={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            display: "block",
            transition: "transform 500ms cubic-bezier(.2,.8,.2,1)",
            opacity: soldOut ? 0.6 : 1,
          }}
        />
        {/* كل النسخ خلصت: شارة فوق الصورة */}
        {soldOut && (
          <Box
            component="span"
            sx={(t) => ({
              position: "absolute",
              top: 10,
              left: 10,
              px: 1,
              py: 0.25,
              borderRadius: 999,
              fontSize: "0.75rem",
              fontWeight: 600,
              color: "error.main",
              bgcolor: alpha(t.palette.background.paper, 0.9),
            })}
          >
            Out of stock
          </Box>
        )}
      </Box>

      {/* flex: السعر والزر ينزلون لتحت، فيتساوون في الصف حتى لو كرت فيه سطر زيادة */}
      <Box sx={{ p: 2, pt: 1.5, flexGrow: 1, display: "flex", flexDirection: "column" }}>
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

        {/* المجموعة: دوائر الألوان وعدد السعات */}
        {grouped && (listing.colors.length > 0 || listing.storageCount > 0) && (
          <Box
            sx={{
              mt: 1,
              display: "flex",
              alignItems: "center",
              flexWrap: "wrap",
              columnGap: 1.5,
              rowGap: 0.5,
            }}
          >
            {listing.colors.length > 0 && (
              <Box
                role="img"
                aria-label={`${listing.colors.length} colors: ${listing.colors.map((c) => c.name).join(", ")}`}
                sx={{ display: "flex", alignItems: "center", gap: 0.5 }}
              >
                {listing.colors.slice(0, MAX_DOTS).map((c) => (
                  <Box
                    key={c.name}
                    title={c.name}
                    sx={(t) => ({
                      width: 14,
                      height: 14,
                      borderRadius: "50%",
                      // ما فيه hex: نص دائرة رمادية
                      background:
                        c.hex ||
                        `linear-gradient(135deg, ${t.palette.action.disabled} 50%, ${t.palette.action.hover} 50%)`,
                      // حد خفيف: الفاتح يبان على الأبيض والغامق على الأسود
                      boxShadow: `inset 0 0 0 1px ${alpha(t.palette.text.primary, 0.2)}`,
                    })}
                  />
                ))}
                {extraColors > 0 && (
                  <Typography component="span" variant="caption" color="text.secondary" sx={{ ml: 0.25 }}>
                    +{extraColors}
                  </Typography>
                )}
              </Box>
            )}
            {listing.storageCount > 0 && (
              <Typography component="span" variant="caption" color="text.secondary">
                {listing.storageCount} storage option{listing.storageCount === 1 ? "" : "s"}
              </Typography>
            )}
          </Box>
        )}

        <Box
          sx={{
            mt: "auto",
            pt: 1.5,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 1,
          }}
        >
          <Typography variant="h6" sx={{ fontWeight: 700 }}>
            {/* المجموعة وأسعارها مختلفة: "From" + أقل سعر */}
            {grouped && listing.priceVaries && (
              <Typography
                component="span"
                variant="body2"
                color="text.secondary"
                sx={{ mr: 0.5 }}
              >
                From
              </Typography>
            )}
            {listing.minPrice}
            <Typography
              component="span"
              variant="body2"
              color="text.secondary"
              sx={{ ml: 0.5 }}
            >
              SAR
            </Typography>
          </Typography>
          {grouped ? (
            // المجموعة: ما نضيف للسلة من هنا، يختار اللون والسعة في صفحة المنتج
            <Button
              component={RouterLink}
              to={`/product/${_id}`}
              state={SHARED_TRANSITION}
              onClick={rememberImage}
              variant="contained"
              size="small"
              startIcon={<Tune fontSize="small" />}
              aria-label={`Choose options for ${title}`}
              sx={{
                minWidth: 92,
                flexShrink: 0,
                transition: "transform 150ms ease, background-color 250ms ease",
                "&:active": { transform: "scale(0.95)" },
              }}
            >
              Choose
            </Button>
          ) : (
            <AddToCartButton
              size="small"
              onAdd={handleAddToCart}
              aria-label={`Add ${title} to cart`}
              sx={{ minWidth: 92 }}
            />
          )}
        </Box>
      </Box>
    </SpotlightCard>
  );
}
