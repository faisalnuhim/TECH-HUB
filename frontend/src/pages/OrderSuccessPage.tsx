import CheckCircleOutlined from "@mui/icons-material/CheckCircleOutlined";
import { Box, Button, Container, Typography } from "@mui/material";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import AnimatedPage from "../components/AnimatedPage";
import ShimmerButton from "../components/ui/ShimmerButton";
const OrderSuccessPage = () => {
    const navigate = useNavigate();

    const handleHome = () => {
        navigate("/");
    }
    return (
    <AnimatedPage>
      <Container maxWidth="sm" sx={{ py: 12, textAlign: "center" }}>
        {/* علامة الصح: تبدأ من حجم 0 وتكبر بحركة نطّة */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 200, damping: 12 }}
        >
          <CheckCircleOutlined sx={{ color: "success.main", fontSize: 96 }} />
        </motion.div>

        <Typography variant="h4" component="h1" sx={{ mt: 2 }}>
          Thanks for your order!
        </Typography>
        <Typography color="text.secondary" sx={{ mt: 1, mb: 4 }}>
          We started processing it and will get back to you soon.
        </Typography>

        {/* زرين: يشوف طلباته، أو يرجع يتسوق */}
        <Box sx={{ display: "flex", gap: 2, justifyContent: "center", flexWrap: "wrap" }}>
          <ShimmerButton size="large" onClick={() => navigate("/my-orders")}>
            View my orders
          </ShimmerButton>
          <Button size="large" color="inherit" onClick={handleHome}>
            Continue shopping
          </Button>
        </Box>
      </Container>
    </AnimatedPage>
  );
};

export default OrderSuccessPage;
