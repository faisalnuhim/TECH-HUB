import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import AddShoppingCart from "@mui/icons-material/AddShoppingCart";
import { useCart } from "../context/Cart/CartContext";
import { useAuth } from "../context/Auth/AutchContext";
import { Link as RouterLink, useNavigate } from "react-router-dom";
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

  // إذا مسجل دخول نضيف للسلة، وإذا لا نوديه لصفحة الدخول
  const handleAddToCart = () => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }
    addItemToCart(_id);
  };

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
        sx={{
          display: "block",
          m: 1.5,
          mb: 0,
          borderRadius: 3,
          overflow: "hidden",
          bgcolor: "action.hover",
          aspectRatio: "4 / 3",
        }}
      >
        <Box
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
            sx={{ color: "inherit", textDecoration: "none" }}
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
            startIcon={<AddShoppingCart />}
            onClick={handleAddToCart}
          >
            Add
          </Button>
        </Box>
      </Box>
    </SpotlightCard>
  );
}
