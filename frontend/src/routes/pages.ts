// ===== تقسيم الموقع: كل صفحة (غير الرئيسية) في ملف لحالها =====
// الصفحة الرئيسية تنزل مع الموقع، والباقي ينزل لما يحتاجه الزبون:
// - لما يمرر الماوس أو يضغط أو يوصل بالكيبورد على رابطها (preloadIntent.ts)
// - أو وقت فراغ المتصفح بعد الرئيسية (Product و Cart)
// - أو لما يفتحها، و PageTransition ينتظر ملفها قبل ما يبدأ الانتقال
import { lazy, type ComponentType } from "react";
import { matchPath } from "react-router-dom";

type PageModule = { default: ComponentType };
// مين يقدر يفتح الصفحة: الكل، المسجلين، أو الأدمن بس
export type Guard = "auth" | "admin" | null;

export interface LazyPage {
  Component: ComponentType; // React.lazy
  load: () => Promise<PageModule>; // ينزّل الملف (مرة وحدة)
  isLoaded: () => boolean;
}

const lazyPage = (factory: () => Promise<PageModule>): LazyPage => {
  let loaded: PageModule | null = null;
  let promise: Promise<PageModule> | null = null;

  // لو فشل التنزيل نخلي الفشل محفوظ وما نحاول من جديد:
  // المتصفح أصلاً يحفظ فشل الملف لين يسوي Reload، والمحاولة وقت الـ render تصير لفة ما تخلص.
  // فالخطأ يوصل لـ PageErrorBoundary على طول، وزر Reload يحل المشكلة
  const load = () => {
    promise ??= factory().then((mod) => (loaded = mod));
    return promise;
  };

  // لو الملف نازل من قبل، نعطي React.lazy "وعد" يرجع على طول (مو بعد لحظة)،
  // فالصفحة ما تعلق ولا لحظة: الانتقال المشترك وتبديل النسخ يبقون فوريين
  const Component = lazy(() =>
    loaded
      ? ({ then: (done: (m: PageModule) => void) => done(loaded!) } as unknown as Promise<PageModule>)
      : load(),
  );

  return { Component, load, isLoaded: () => loaded !== null };
};

export const pages = {
  product: lazyPage(() => import("../pages/ProductPage")),
  register: lazyPage(() => import("../pages/RegisterPage")),
  login: lazyPage(() => import("../pages/LoginPage")),
  forgotPassword: lazyPage(() => import("../pages/ForgotPasswordPage")),
  resetPassword: lazyPage(() => import("../pages/ResetPasswordPage")),
  cart: lazyPage(() => import("../pages/CartPage")),
  checkout: lazyPage(() => import("../pages/CheckoutPage")),
  orderSuccess: lazyPage(() => import("../pages/OrderSuccessPage")),
  myOrders: lazyPage(() => import("../pages/MyOrdersPage")),
  adminProducts: lazyPage(() => import("../pages/AdminProductsPage")),
  adminOrders: lazyPage(() => import("../pages/AdminOrdersPage")),
  notFound: lazyPage(() => import("../pages/NotFoundPage")),
};

// نفس الروابط اللي في App.tsx (لو أضفت صفحة هناك، أضفها هنا بعد)
const ROUTES: { path: string; page: LazyPage | null; guard: Guard }[] = [
  { path: "/", page: null, guard: null }, // الرئيسية نازلة من البداية
  { path: "/product/:id", page: pages.product, guard: null },
  { path: "/register", page: pages.register, guard: null },
  { path: "/login", page: pages.login, guard: null },
  { path: "/forgot-password", page: pages.forgotPassword, guard: null },
  { path: "/reset-password/:token", page: pages.resetPassword, guard: null },
  { path: "/cart", page: pages.cart, guard: "auth" },
  { path: "/checkout", page: pages.checkout, guard: "auth" },
  { path: "/order-success", page: pages.orderSuccess, guard: "auth" },
  { path: "/my-orders", page: pages.myOrders, guard: "auth" },
  { path: "/admin/products", page: pages.adminProducts, guard: "admin" },
  { path: "/admin/orders", page: pages.adminOrders, guard: "admin" },
  { path: "*", page: pages.notFound, guard: null },
];

interface Access {
  isAuthenticated: boolean;
  isAdmin: boolean;
}

// الصفحة اللي لازم ننزّلها لهذا الرابط، أو null.
// إذا الزبون ما يقدر يفتحها (مثلاً مو أدمن) نرجع null: الحارس يحوله، وملفها ما ينزل أبداً
export const pageFor = (pathname: string, access: Access) => {
  const route = ROUTES.find((r) => matchPath(r.path, pathname));
  if (!route?.page) return null;
  if (route.guard === "auth" && !access.isAuthenticated) return null;
  if (route.guard === "admin" && !access.isAdmin) return null;
  return route.page;
};

// ===== انتظار ملف صفحة وقت التنقل (للشريط اللي فوق) =====
let waiting = 0;
const listeners = new Set<() => void>();
const counted = new WeakSet<Promise<unknown>>();
const emit = () => listeners.forEach((l) => l());

export const pageWait = {
  subscribe: (listener: () => void) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  isWaiting: () => waiting > 0,
};

// PageTransition يناديها قبل ما ينتظر: نعد الملف مرة وحدة لين يخلص (نجح أو فشل)
export const trackPageWait = (promise: Promise<unknown>) => {
  if (counted.has(promise)) return;
  counted.add(promise);
  waiting++;
  queueMicrotask(emit); // مو وقت الـ render نفسه
  promise
    .finally(() => {
      waiting--;
      emit();
    })
    .catch(() => {}); // الخطأ يوصل للـ ErrorBoundary من مكان ثاني
};
