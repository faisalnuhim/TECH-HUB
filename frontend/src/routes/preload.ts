// تنزيل الصفحة قبل ما يضغط عليها:
// - لما يمرر الماوس على رابط، أو يوصله بالكيبورد (Tab)، أو يلمسه في الجوال
// - الأزرار اللي تنقل بـ navigate() تحط data-preload="/الرابط" عشان تنفع بعد
import { pageFor, type LazyPage } from "./pages";

// نفس اللي يحفظه AuthProvider، عشان ما ننزّل صفحات ما يقدر يفتحها (الأدمن)
const access = () => ({
  isAuthenticated: !!localStorage.getItem("token"),
  isAdmin: localStorage.getItem("isAdmin") === "true",
});

export const preloadPath = (pathname: string) => {
  const page = pageFor(pathname, access());
  // لو فشل: نسكت هنا، ولما يفتح الصفحة تطلع له رسالة فيها زر Reload
  if (page && !page.isLoaded()) page.load().catch(() => {});
};

const onIntent = (event: Event) => {
  const target = event.target as Element | null;
  const el = target?.closest?.("a[href], [data-preload]");
  const raw = el?.getAttribute("data-preload") ?? el?.getAttribute("href");
  if (!raw) return;
  const url = new URL(raw, window.location.href);
  if (url.origin === window.location.origin) preloadPath(url.pathname);
};

let installed = false;
export const installPreloadOnIntent = () => {
  if (installed) return;
  installed = true;
  const passive = { passive: true, capture: true };
  document.addEventListener("pointerover", onIntent, passive); // ماوس (ولمس قبل الضغط)
  document.addEventListener("focusin", onIntent, true); // كيبورد
  document.addEventListener("touchstart", onIntent, passive); // جوال
};

// وقت فراغ المتصفح: ننزّل صفحات غالباً بيفتحها. ما ننزّل شي لو "توفير البيانات" شغال
export const preloadWhenIdle = (list: LazyPage[]) => {
  const connection = (navigator as { connection?: { saveData?: boolean } }).connection;
  if (connection?.saveData) return;
  const run = () => list.forEach((p) => p.load().catch(() => {}));
  if ("requestIdleCallback" in window) {
    const id = window.requestIdleCallback(run, { timeout: 5000 });
    return () => window.cancelIdleCallback(id);
  }
  const id = setTimeout(run, 2000);
  return () => clearTimeout(id);
};
