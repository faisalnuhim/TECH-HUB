// Navbar زجاجي ثابت فوق (مستوحى من Navigation Menus في 21st.dev)

import * as React from "react";
import AppBar from "@mui/material/AppBar";
import Avatar from "@mui/material/Avatar";
import Badge from "@mui/material/Badge";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Container from "@mui/material/Container";
import Divider from "@mui/material/Divider";
import IconButton from "@mui/material/IconButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import Toolbar from "@mui/material/Toolbar";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import { alpha } from "@mui/material/styles";
import Bolt from "@mui/icons-material/Bolt";
import AdminPanel from "@mui/icons-material/AdminPanelSettingsOutlined";
import DarkMode from "@mui/icons-material/DarkModeOutlined";
import LightMode from "@mui/icons-material/LightModeOutlined";
import Logout from "@mui/icons-material/Logout";
import ReceiptLong from "@mui/icons-material/ReceiptLongOutlined";
import ShoppingBag from "@mui/icons-material/ShoppingBagOutlined";
import Storefront from "@mui/icons-material/StorefrontOutlined";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/Auth/AutchContext";
import { useCart } from "../context/Cart/CartContext";
import { useColorMode } from "../context/ColorMode/ColorModeProvider";
import ShimmerButton from "./ui/ShimmerButton";

function Navbar() {
  const { username, isAuthenticated, isAdmin, logout } = useAuth();
  const { cartItems } = useCart();
  const { mode, toggleMode } = useColorMode();
  const [anchorElUser, setAnchorElUser] = React.useState<null | HTMLElement>(
    null,
  );
  const navigate = useNavigate();

  const handleCloseUserMenu = () => setAnchorElUser(null);

  const handleMyOrders = () => {
    navigate("/my-orders");
    handleCloseUserMenu();
  };

  const handleShop = () => {
    navigate("/");
    handleCloseUserMenu();
  };

  const handleAdmin = () => {
    navigate("/admin/products");
    handleCloseUserMenu();
  };

  const handleLogout = () => {
    logout();
    navigate("/");
    handleCloseUserMenu();
  };

  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={(theme) => ({
        bgcolor: alpha(theme.palette.background.default, 0.7),
        backdropFilter: "saturate(180%) blur(16px)",
        borderBottom: 1,
        borderColor: "divider",
        color: "text.primary",
      })}
    >
      <Container maxWidth="lg">
        <Toolbar disableGutters sx={{ minHeight: 72, gap: 2 }}>
          {/* اللوقو */}
          <Box
            component="button"
            onClick={() => navigate("/")}
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1,
              border: 0,
              bgcolor: "transparent",
              color: "inherit",
              cursor: "pointer",
              p: 0,
              font: "inherit",
            }}
          >
            <Box
              sx={{
                width: 34,
                height: 34,
                borderRadius: 2.5,
                display: "grid",
                placeItems: "center",
                color: "#fff",
                background: "linear-gradient(135deg, #2563eb, #7c3aed)",
              }}
            >
              <Bolt fontSize="small" />
            </Box>
            <Typography variant="h6" sx={{ fontWeight: 700 }}>
              Tech Hub
            </Typography>
          </Box>
          <Button
            color="inherit"
            onClick={() => navigate("/")}
            sx={{ display: { xs: "none", sm: "inline-flex" } }}
          >
            Shop
          </Button>

          <Box sx={{ flexGrow: 1 }} />

          <Tooltip title={mode === "light" ? "Dark mode" : "Light mode"}>
            <IconButton aria-label="Toggle color mode" onClick={toggleMode}>
              {mode === "light" ? <DarkMode /> : <LightMode />}
            </IconButton>
          </Tooltip>

          <Tooltip title="Cart">
            <IconButton aria-label="cart" onClick={() => navigate("/cart")}>
              <Badge badgeContent={cartItems.length} color="secondary">
                {/* هزّة صغيرة كل ما يتغير عدد المنتجات */}
                <motion.span
                  key={cartItems.length}
                  initial={{ scale: 1 }}
                  animate={{ scale: [1, 1.25, 1] }}
                  transition={{ duration: 0.35 }}
                  style={{ display: "flex" }}
                >
                  <ShoppingBag />
                </motion.span>
              </Badge>
            </IconButton>
          </Tooltip>

          {isAuthenticated ? (
            <>
              <Tooltip title="Account">
                <IconButton
                  onClick={(e) => setAnchorElUser(e.currentTarget)}
                  sx={{ p: 0.5 }}
                >
                  <Avatar
                    alt={username || ""}
                    sx={{
                      width: 36,
                      height: 36,
                      fontSize: 15,
                      fontWeight: 600,
                      color: "#fff",
                      background: "linear-gradient(135deg, #2563eb, #7c3aed)",
                    }}
                  >
                    {username?.[0]?.toUpperCase()}
                  </Avatar>
                </IconButton>
              </Tooltip>
              <Menu
                anchorEl={anchorElUser}
                anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
                transformOrigin={{ vertical: "top", horizontal: "right" }}
                open={Boolean(anchorElUser)}
                onClose={handleCloseUserMenu}
                slotProps={{
                  paper: {
                    sx: {
                      mt: 1,
                      minWidth: 200,
                      borderRadius: 3,
                      border: 1,
                      borderColor: "divider",
                    },
                  },
                }}
              >
                <Box sx={{ px: 2, py: 1 }}>
                  <Typography variant="caption" color="text.secondary">
                    Signed in as
                  </Typography>
                  <Typography sx={{ fontWeight: 600 }}>{username}</Typography>
                </Box>
                <Divider />
                {/* يرجع لصفحة التسوق */}
                <MenuItem onClick={handleShop}>
                  <ListItemIcon>
                    <Storefront fontSize="small" />
                  </ListItemIcon>
                  Shop
                </MenuItem>
                <MenuItem onClick={handleMyOrders}>
                  <ListItemIcon>
                    <ReceiptLong fontSize="small" />
                  </ListItemIcon>
                  My Orders
                </MenuItem>
                {/* يظهر للأدمن بس */}
                {isAdmin && (
                  <MenuItem onClick={handleAdmin}>
                    <ListItemIcon>
                      <AdminPanel fontSize="small" />
                    </ListItemIcon>
                    Admin
                  </MenuItem>
                )}
                <MenuItem onClick={handleLogout}>
                  <ListItemIcon>
                    <Logout fontSize="small" />
                  </ListItemIcon>
                  Logout
                </MenuItem>
              </Menu>
            </>
          ) : (
            <Box sx={{ display: "flex", gap: 1 }}>
              <Button
                color="inherit"
                onClick={() => navigate("/register")}
                sx={{ display: { xs: "none", sm: "inline-flex" } }}
              >
                Sign up
              </Button>
              <ShimmerButton onClick={() => navigate("/login")}>
                Login
              </ShimmerButton>
            </Box>
          )}
        </Toolbar>
      </Container>
    </AppBar>
  );
}
export default Navbar;
