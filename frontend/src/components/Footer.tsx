import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import Link from "@mui/material/Link";
import Typography from "@mui/material/Typography";
import Bolt from "@mui/icons-material/Bolt";
import { Link as RouterLink } from "react-router-dom";

// فوتر بسيط مستوحى من "Motion Footer" في 21st.dev
const Footer = () => (
  <Box
    component="footer"
    sx={{ mt: 10, borderTop: 1, borderColor: "divider", py: 5 }}
  >
    <Container maxWidth="lg">
      <Box
        sx={{
          display: "flex",
          flexDirection: { xs: "column", sm: "row" },
          alignItems: { xs: "flex-start", sm: "center" },
          justifyContent: "space-between",
          gap: 3,
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Bolt sx={{ color: "secondary.main" }} />
          <Typography sx={{ fontWeight: 700 }}>Tech Hub</Typography>
        </Box>
        <Box sx={{ display: "flex", gap: 3 }}>
          {[
            { to: "/", label: "Shop" },
            { to: "/cart", label: "Cart" },
            { to: "/my-orders", label: "Orders" },
          ].map((l) => (
            <Link
              key={l.to}
              component={RouterLink}
              to={l.to}
              underline="none"
              color="text.secondary"
              sx={{ "&:hover": { color: "text.primary" } }}
            >
              {l.label}
            </Link>
          ))}
        </Box>
        <Typography variant="body2" color="text.secondary">
          © {new Date().getFullYear()} Tech Hub. All rights reserved.
        </Typography>
      </Box>
    </Container>
  </Box>
);

export default Footer;
