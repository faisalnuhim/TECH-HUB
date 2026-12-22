import { Container, Typography } from "@mui/material";
import { useNavigate } from "react-router-dom";
import AnimatedPage from "../components/AnimatedPage";
import GradientText from "../components/ui/GradientText";
import ShimmerButton from "../components/ui/ShimmerButton";

const NotFoundPage = () => {
  const navigate = useNavigate();

  return (
    <AnimatedPage>
      <Container maxWidth="sm" sx={{ py: 12, textAlign: "center" }}>
        {/* رقم 404 كبير بألوان متدرجة، وأصغر شوي في الجوال (xs) */}
        <Typography variant="h1" sx={{ fontSize: { xs: "6rem", sm: "9rem" } }}>
          <GradientText>404</GradientText>
        </Typography>
        <Typography variant="h5" component="h2">
          Page not found
        </Typography>
        <Typography color="text.secondary" sx={{ mt: 1, mb: 4 }}>
          The page you are looking for does not exist.
        </Typography>
        {/* يرجعه للصفحة الرئيسية */}
        <ShimmerButton size="large" onClick={() => navigate("/")}>
          Back to shop
        </ShimmerButton>
      </Container>
    </AnimatedPage>
  );
};

export default NotFoundPage;