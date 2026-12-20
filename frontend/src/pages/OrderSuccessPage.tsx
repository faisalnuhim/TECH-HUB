import { CheckCircleOutlined } from "@mui/icons-material";
import { Button, Container, Typography } from "@mui/material";
import { useNavigate } from "react-router-dom";

const OrderSuccessPage = () => {
    const navigate = useNavigate();

    const handleHome = () => {
        navigate("/");
    }
  return (
    <Container
      fixed
      sx={{
        mt: 2,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 2,
      }}
    >
      <CheckCircleOutlined sx={{ color: "green", fontSize: '80pxs' }} />
      <Typography variant="h4">Thanks for you order.</Typography>
      <Typography>we started processing it, and we will get back to you soon</Typography>
      <Button variant = "contained" onClick={handleHome}>Go To Home</Button>
    </Container>
  ); 
};

export default OrderSuccessPage;
