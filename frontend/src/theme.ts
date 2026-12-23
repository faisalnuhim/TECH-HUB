import { createTheme, type PaletteMode } from "@mui/material";

export const getTheme = (mode: PaletteMode) =>
  createTheme({
    palette: {
      mode,
      primary: { main: mode === "light" ? "#111111" : "#ffffff" },
      // في الداكن نفتّح الأزرق شوي عشان النص الأزرق يكون مقروء على الأسود
      // (التدرج حق البراند ما تغيّر، هذا بس لون "secondary" في الثيم)
      secondary:
        mode === "light"
          ? { main: "#2563eb" }
          : { main: "#60a5fa", contrastText: "#0a0a0a" },
      // ألوان الحالات في الفاتح: أغمق من ألوان MUI الافتراضية عشان الكلام الأبيض فوقها يكون مقروء
      ...(mode === "light" && {
        warning: { main: "#b45309" },
        info: { main: "#0369a1" },
      }),
      background: {
        default: mode === "light" ? "#fafafa" : "#0a0a0a",
        paper: mode === "light" ? "#ffffff" : "#141414",
      },
      text: {
        primary: mode === "light" ? "#111111" : "#ededed",
        secondary: mode === "light" ? "#6b7280" : "#a1a1aa",
      },
      divider: mode === "light" ? "#e5e7eb" : "#27272a",
    },
    typography: {
      fontFamily:
        '"Inter Variable", "IBM Plex Sans Arabic", system-ui, sans-serif',
      h1: { fontWeight: 700, letterSpacing: "-0.03em" },
      h2: { fontWeight: 700, letterSpacing: "-0.02em" },
      h4: { fontWeight: 600, letterSpacing: "-0.01em" },
      h5: { fontWeight: 600 },
      h6: { fontWeight: 600 },
      button: { textTransform: "none", fontWeight: 600 },
    },
    shape: { borderRadius: 12 },
    components: {
      // ستايلات عامة للصفحة كلها
      MuiCssBaseline: {
        styleOverrides: {
          // clip يمنع السكرول الأفقي بدون ما يخرب position: sticky
          // (على html و body الاثنين، عشان الجوال ما يوسّع الصفحة لو شي طلع برا)
          html: { overflowX: "clip" },
          body: {
            overflowX: "clip",
            // تبديل ناعم بين الفاتح والداكن (لو المتصفح ما يدعم View Transitions)
            transition: "background-color 300ms ease, color 300ms ease",
          },
          "::selection": {
            background: "rgba(124, 58, 237, 0.25)",
          },
          // نلغي الـ fade الافتراضي لـ View Transitions، لأن عندنا دائرة تكبر من زر الوضع
          "::view-transition-old(root), ::view-transition-new(root)": {
            animation: "none",
            mixBlendMode: "normal",
          },
        },
      },
      // اللمعة حق الهياكل الرمادية تقف لو المستخدم طالب حركة أقل
      MuiSkeleton: {
        styleOverrides: {
          root: {
            "@media (prefers-reduced-motion: reduce)": {
              animation: "none",
              "&::after": { animation: "none", display: "none" },
            },
          },
        },
      },
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: {
          root: { borderRadius: 999, paddingInline: 20, paddingBlock: 10 },
        },
      },
      MuiCard: {
        defaultProps: { elevation: 0 },
        styleOverrides: {
          root: ({ theme }) => ({
            border: `1px solid ${theme.palette.divider}`,
            borderRadius: 16,
            transition: "box-shadow 250ms ease, transform 250ms ease",
          }),
        },
      },
      MuiTextField: {
        defaultProps: { variant: "outlined", fullWidth: true },
      },
      MuiOutlinedInput: {
        styleOverrides: {
          // هالة ملونة ناعمة حول الحقل لما تكتب فيه
          root: {
            borderRadius: 12,
            transition: "box-shadow 250ms ease",
            "&.Mui-focused": {
              boxShadow: "0 0 0 4px rgba(37, 99, 235, 0.15)",
            },
          },
        },
      },
    },
  });
