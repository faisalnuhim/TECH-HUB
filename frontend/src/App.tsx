import { BrowserRouter, Route } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import PageTransition from "./components/motion/PageTransition";
import HomePage from "./pages/HomePage";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import RegisterPage from "./pages/RegisterPage";
import AuthProvider from "./context/Auth/AuthProvider";
import LoginPage from "./pages/LoginPage";
import CartPage from "./pages/CartPage";
import ProtectedRoute from "./components/ProtectedRoute";
import CartProvider from "./context/Cart/CartProvider";
import CheckoutPage from "./pages/CheckoutPage";
import OrderSuccessPage from "./pages/OrderSuccessPage";
import MyOrdersPage from "./pages/MyOrdersPage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import ResetPasswordPage from "./pages/ResetPasswordPage";
import ProductPage from "./pages/ProductPage";
import NotFoundPage from "./pages/NotFoundPage";
import AdminRoute from "./components/AdminRoute";
import AdminProductsPage from "./pages/AdminProductsPage";
import AdminOrdersPage from "./pages/AdminOrdersPage";

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        {/* reducedMotion="user": لو الجهاز طالب حركة أقل، framer يلغي الحركة ويخلي الـ fade بس */}
        <MotionConfig reducedMotion="user">
        <BrowserRouter>
          <Navbar />
          {/* انتقال متحرك بين الصفحات، والـ Navbar والـ Footer ثابتين */}
          <PageTransition>
            {/* هنا اهم شي: لازم تسوي راوت للصفحة اللي سويتها عشان تقدر تشوفها */}
            <Route path="/" element={<HomePage />} />
            {/* صفحة المنتج، و :id يتغير حسب المنتج */}
            <Route path="/product/:id" element={<ProductPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route
              path="/reset-password/:token"
              element={<ResetPasswordPage />}
            />
            <Route element={<ProtectedRoute />}>
              <Route path="/cart" element={<CartPage />} />
              <Route path="/checkout" element={<CheckoutPage />} />
              <Route path="/order-success" element={<OrderSuccessPage />} />
              <Route path="/my-orders" element={<MyOrdersPage />} />
            </Route>
            {/* صفحات الأدمن بس */}
            <Route element={<AdminRoute />}>
              <Route path="/admin/products" element={<AdminProductsPage />} />
              <Route path="/admin/orders" element={<AdminOrdersPage />} />
            </Route>
            {/* أي رابط غلط يوديه لصفحة 404 */}
            <Route path="*" element={<NotFoundPage />} />
          </PageTransition>
          <Footer />
        </BrowserRouter>
        </MotionConfig>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;
