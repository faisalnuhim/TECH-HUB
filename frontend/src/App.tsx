import { Suspense, useEffect } from "react";
import { BrowserRouter, Route } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import PageTransition from "./components/motion/PageTransition";
import HomePage from "./pages/HomePage";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import AuthProvider from "./context/Auth/AuthProvider";
import ProtectedRoute from "./components/ProtectedRoute";
import CartProvider from "./context/Cart/CartProvider";
import AdminRoute from "./components/AdminRoute";
import PageErrorBoundary from "./components/PageErrorBoundary";
import { PageFallback, RouteProgress } from "./components/PageLoading";
import { pages } from "./routes/pages";
import { installPreloadOnIntent } from "./routes/preload";

// الصفحات غير الرئيسية تنزل لما تنفتح (أو قبلها، شوف routes/pages.ts)
const {
  product: { Component: ProductPage },
  register: { Component: RegisterPage },
  login: { Component: LoginPage },
  forgotPassword: { Component: ForgotPasswordPage },
  resetPassword: { Component: ResetPasswordPage },
  cart: { Component: CartPage },
  checkout: { Component: CheckoutPage },
  orderSuccess: { Component: OrderSuccessPage },
  myOrders: { Component: MyOrdersPage },
  adminProducts: { Component: AdminProductsPage },
  adminOrders: { Component: AdminOrdersPage },
  notFound: { Component: NotFoundPage },
} = pages;

function App() {
  // ننزّل الصفحة لما يمرر على رابطها أو يلمسه، قبل ما يضغط
  useEffect(installPreloadOnIntent, []);

  return (
    <AuthProvider>
      <CartProvider>
        {/* reducedMotion="user": لو الجهاز طالب حركة أقل، framer يلغي الحركة ويخلي الـ fade بس */}
        <MotionConfig reducedMotion="user">
        <BrowserRouter>
          <Navbar />
          {/* شريط رفيع فوق لو ملف الصفحة الجاية تأخر (الصفحة الحالية تبقى لين يوصل) */}
          <RouteProgress />
          {/* لو ملف صفحة ما نزل: رسالة فيها زر Reload بدل صفحة بيضاء */}
          <PageErrorBoundary>
            {/* الـ fallback يطلع بس أول فتح لصفحة ملفها لسه ما نزل.
                بعدها التنقل يصير داخل startTransition، فالصفحة القديمة تبقى بدل الـ fallback */}
            <Suspense fallback={<PageFallback />}>
              {/* انتقال متحرك بين الصفحات، والـ Navbar والـ Footer ثابتين */}
              <PageTransition>
                {/* هنا اهم شي: لازم تسوي راوت للصفحة اللي سويتها عشان تقدر تشوفها */}
                {/* (ولو أضفت صفحة، أضفها بعد في routes/pages.ts) */}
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
                {/* صفحات الأدمن بس (ملفاتها ما تنزل أبداً لغير الأدمن) */}
                <Route element={<AdminRoute />}>
                  <Route path="/admin/products" element={<AdminProductsPage />} />
                  <Route path="/admin/orders" element={<AdminOrdersPage />} />
                </Route>
                {/* أي رابط غلط يوديه لصفحة 404 */}
                <Route path="*" element={<NotFoundPage />} />
              </PageTransition>
            </Suspense>
          </PageErrorBoundary>
          <Footer />
        </BrowserRouter>
        </MotionConfig>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;
