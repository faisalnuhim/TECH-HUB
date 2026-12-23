// Navbar زجاجي ثابت فوق (مستوحى من Navigation Menus في 21st.dev)
// - يختفي لما تنزل، ويرجع لما تطلع
// - مؤشر ينزلق تحت الرابط المختار
// - رقم السلة ينط كل ما يتغير
// - شريط تقدم السكرول فوق الصفحة

import * as React from "react";
import { flushSync } from "react-dom";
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
import {
  AnimatePresence,
  LayoutGroup,
  motion,
  useAnimate,
  useMotionValueEvent,
  useScroll,
  useSpring,
} from "framer-motion";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/Auth/AutchContext";
import { useCart } from "../context/Cart/CartContext";
import { useColorMode } from "../context/ColorMode/ColorModeProvider";
import { brandGradient, duration, ease, scrollSpring, spring } from "../motion/tokens";
import { useMotionPrefs } from "../motion/useMotionPrefs";
import ShimmerButton from "./ui/ShimmerButton";

// ضغطة خفيفة لأي زر في الـ Navbar
const pressSx = {
  transition: "transform 150ms ease",
  "&:active": { transform: "scale(0.92)" },
} as const;

function Navbar() {
  const { username, isAuthenticated, isAdmin, logout } = useAuth();
  const { cartItems } = useCart();
  const { mode, toggleMode } = useColorMode();
  const { reduce } = useMotionPrefs();
  const { pathname } = useLocation();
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

  // ===== يختفي مع النزول ويرجع مع الطلوع =====
  // نغيّر الـ state بس لما يتغير الاتجاه، مو مع كل حركة سكرول
  const { scrollY, scrollYProgress } = useScroll();
  const [hidden, setHidden] = React.useState(false);
  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    const shouldHide = y > prev && y > 140;
    if (shouldHide !== hidden) setHidden(shouldHide);
  });
  // لا نخفيه وقائمة الحساب مفتوحة
  const isHidden = hidden && !anchorElUser && !reduce;

  // شريط التقدم: يتمدد من اليسار حسب كم نزلت في الصفحة
  const progress = useSpring(scrollYProgress, scrollSpring);

  // ===== هزّة أيقونة السلة لما يتغير العدد (مو أول مرة) =====
  const cartCount = cartItems.length;
  const [cartScope, animateCart] = useAnimate<HTMLSpanElement>();
  const firstCount = React.useRef(true);
  React.useEffect(() => {
    if (firstCount.current) {
      firstCount.current = false;
      return;
    }
    if (reduce || !cartScope.current) return;
    animateCart(
      cartScope.current,
      { rotate: [0, -14, 10, -6, 0], scale: [1, 1.2, 1] },
      { duration: 0.5, ease: ease.out },
    );
  }, [cartCount, reduce, animateCart, cartScope]);

  // ===== التبديل بين الفاتح والداكن: دائرة تكبر من الزر =====
  const handleToggleMode = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (reduce || typeof document.startViewTransition !== "function") {
      toggleMode();
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    // نصف القطر اللي يغطي الشاشة كلها من مكان الزر
    const r = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y),
    );
    const transition = document.startViewTransition(() => {
      // flushSync = نطبق الوضع الجديد فوراً عشان المتصفح يصوّره
      flushSync(() => toggleMode());
    });
    transition.ready
      .then(() => {
        document.documentElement.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${r}px at ${x}px ${y}px)`,
            ],
          },
          {
            duration: 550,
            easing: "cubic-bezier(0.22, 1, 0.36, 1)",
            pseudoElement: "::view-transition-new(root)",
          },
        );
      })
      .catch(() => {});
  };

  // الروابط في النص، والمختار عليه مؤشر ينزلق
  const links = [
    { to: "/", label: "Shop", active: pathname === "/" },
    ...(isAuthenticated
      ? [{ to: "/my-orders", label: "Orders", active: pathname === "/my-orders" }]
      : []),
    ...(isAdmin
      ? [
          {
            to: "/admin/products",
            label: "Admin",
            active: pathname.startsWith("/admin"),
          },
        ]
      : []),
  ];

  return (
    <>
      {/* شريط تقدم السكرول */}
      <motion.div
        aria-hidden
        style={{
          scaleX: progress,
          transformOrigin: "0% 50%",
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          height: 3,
          background: brandGradient,
          zIndex: 1200,
          pointerEvents: "none",
        }}
      />

      {/* الغلاف المتحرك هو اللي sticky، والـ AppBar داخله */}
      <motion.div
        animate={{ y: isHidden ? "-100%" : "0%" }}
        transition={{ duration: duration.base, ease: ease.out }}
        // لو أحد تنقّل بالكيبورد داخل الـ Navbar نرجّعه
        onFocusCapture={() => setHidden(false)}
        style={{ position: "sticky", top: 0, zIndex: 1100 }}
      >
        <AppBar
          position="static"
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
            {/* في الجوالات الصغيرة (320px) نصغّر المسافات عشان الاسم وزر Login يكفون */}
            <Toolbar disableGutters sx={{ minHeight: 72, gap: { xs: 0.5, sm: 2 } }}>
              {/* اللوقو: البرق يلف شوي عند المرور */}
              <Box
                component="button"
                onClick={() => navigate("/")}
                aria-label="Tech Faisal home"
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
                  borderRadius: 2,
                  "& .logo-mark": {
                    transition: "transform 400ms cubic-bezier(.22,1,.36,1)",
                  },
                  "&:hover .logo-mark": { transform: "rotate(-12deg) scale(1.08)" },
                  "&:active .logo-mark": { transform: "scale(0.9)" },
                  "&:focus-visible": {
                    outline: "2px solid",
                    outlineColor: "secondary.main",
                    outlineOffset: 4,
                  },
                }}
              >
                <Box
                  className="logo-mark"
                  sx={{
                    width: 34,
                    height: 34,
                    borderRadius: 2.5,
                    display: "grid",
                    placeItems: "center",
                    color: "#fff",
                    background: brandGradient,
                  }}
                >
                  <Bolt fontSize="small" />
                </Box>
                {/* الاسم أطول من قبل، فنصغّره شوي في الجوال عشان يكفي في 320px */}
                <Typography
                  variant="h6"
                  sx={{
                    fontWeight: 700,
                    whiteSpace: "nowrap",
                    fontSize: { xs: "1.05rem", sm: "1.25rem" },
                  }}
                >
                  Tech Faisal
                </Typography>
              </Box>

              {/* الروابط مع المؤشر المنزلق */}
              <LayoutGroup id="nav-links">
                <Box
                  component="nav"
                  sx={{ display: { xs: "none", sm: "flex" }, gap: 0.5, ml: 1 }}
                >
                  {links.map((l) => (
                    <Button
                      key={l.to}
                      color="inherit"
                      onClick={() => navigate(l.to)}
                      data-preload={l.to}
                      aria-current={l.active ? "page" : undefined}
                      sx={{
                        position: "relative",
                        px: 2,
                        color: l.active ? "text.primary" : "text.secondary",
                        "&:hover": { color: "text.primary", bgcolor: "action.hover" },
                        ...pressSx,
                      }}
                    >
                      {l.active && (
                        <Box
                          component={motion.span}
                          layoutId="nav-indicator"
                          transition={spring.soft}
                          sx={(t) => ({
                            position: "absolute",
                            inset: 0,
                            borderRadius: 999,
                            bgcolor: alpha(t.palette.secondary.main, 0.12),
                            border: 1,
                            borderColor: alpha(t.palette.secondary.main, 0.25),
                          })}
                        />
                      )}
                      <Box component="span" sx={{ position: "relative" }}>
                        {l.label}
                      </Box>
                    </Button>
                  ))}
                </Box>
              </LayoutGroup>

              <Box sx={{ flexGrow: 1 }} />

              {/* زر الوضع: الأيقونة تلف وتتبدل */}
              <Tooltip title={mode === "light" ? "Dark mode" : "Light mode"}>
                <IconButton
                  aria-label="Toggle color mode"
                  onClick={handleToggleMode}
                  sx={pressSx}
                >
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.span
                      key={mode}
                      initial={{ rotate: -90, scale: 0.4, opacity: 0 }}
                      animate={{ rotate: 0, scale: 1, opacity: 1 }}
                      exit={{ rotate: 90, scale: 0.4, opacity: 0 }}
                      transition={{ duration: duration.fast }}
                      style={{ display: "flex" }}
                    >
                      {mode === "light" ? <DarkMode /> : <LightMode />}
                    </motion.span>
                  </AnimatePresence>
                </IconButton>
              </Tooltip>

              <Tooltip title="Cart">
                <IconButton
                  aria-label={`cart, ${cartCount} items`}
                  onClick={() => navigate("/cart")}
                  data-preload="/cart"
                  sx={pressSx}
                >
                  <Badge
                    invisible={cartCount === 0}
                    color="secondary"
                    badgeContent={
                      // الرقم الجديد ينط لما يتغير
                      <motion.span
                        key={cartCount}
                        initial={reduce ? false : { scale: 0.2, y: -6 }}
                        animate={{ scale: 1, y: 0 }}
                        transition={spring.snappy}
                        style={{ display: "inline-block" }}
                      >
                        {cartCount}
                      </motion.span>
                    }
                  >
                    <motion.span ref={cartScope} style={{ display: "flex" }}>
                      <ShoppingBag />
                    </motion.span>
                  </Badge>
                </IconButton>
              </Tooltip>

              {isAuthenticated ? (
                <>
                  <Tooltip title="Account">
                    <IconButton
                      aria-label="Account menu"
                      onClick={(e) => setAnchorElUser(e.currentTarget)}
                      sx={{ p: 0.5, ...pressSx }}
                    >
                      <Avatar
                        alt={username || ""}
                        sx={{
                          width: 36,
                          height: 36,
                          fontSize: 15,
                          fontWeight: 600,
                          color: "#fff",
                          background: brandGradient,
                          transition: "box-shadow 250ms ease",
                          "&:hover": {
                            boxShadow: "0 0 0 3px rgba(124,58,237,0.25)",
                          },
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
                    <MenuItem onClick={handleMyOrders} data-preload="/my-orders">
                      <ListItemIcon>
                        <ReceiptLong fontSize="small" />
                      </ListItemIcon>
                      My Orders
                    </MenuItem>
                    {/* يظهر للأدمن بس */}
                    {isAdmin && (
                      <MenuItem onClick={handleAdmin} data-preload="/admin/products">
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
                    data-preload="/register"
                    sx={{ display: { xs: "none", sm: "inline-flex" }, ...pressSx }}
                  >
                    Sign up
                  </Button>
                  <ShimmerButton
                    onClick={() => navigate("/login")}
                    data-preload="/login"
                    // في الجوال حشوة أصغر عشان يكفي جنب الاسم
                    sx={{ px: { xs: 1.75, sm: 2.5 } }}
                  >
                    Login
                  </ShimmerButton>
                </Box>
              )}
            </Toolbar>
          </Container>
        </AppBar>
      </motion.div>
    </>
  );
}
export default Navbar;
