import { Box, CircularProgress, Link, TextField, Typography } from "@mui/material";
import LockOutlined from "@mui/icons-material/LockOutlined";
import { useRef, useState, type FormEvent } from "react";
import { BASE_URL } from "../constants/baseUrl";
import { useAuth } from "../context/Auth/AutchContext";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import AuthShell from "../components/ui/AuthShell";
import PasswordField from "../components/ui/PasswordField";
import ShimmerButton from "../components/ui/ShimmerButton";
import { AuthAlert, AuthFields } from "../components/ui/AuthFields";

const LoginPage = () => {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  // نجح الدخول: الأيقونة تصير صح خضراء والصفحة طالعة
  const [success, setSuccess] = useState(false);
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  const navigate = useNavigate();

  const { login } = useAuth();

  // صار فورم حقيقي: زر Enter يرسل بعد
  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const email = emailRef.current?.value;
    const password = passwordRef.current?.value;

    // Validate the form data
    if (!email || !password) {
      setError("Check submitted data");
      return;
    }

    setError("");
    setLoading(true);
    try {
      const response = await fetch(`${BASE_URL}/user/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
        }),
      });

      if (!response.ok) {
        // نعرض السبب اللي رجعه السيرفر
        const data = await response.json();
        setError(typeof data === "string" ? data : data.message);
        return;
      }

      // السيرفر صار يرجع object فيه التوكن والاسم
      const { token, firstName, isAdmin } = await response.json();

      if (!token) {
        setError("Incorrect token");
        return;
      }

      // نحفظ الاسم بدل الإيميل عشان يظهر في الـ Navbar
      setSuccess(true);
      login(firstName, token, isAdmin);
      navigate("/");
    } catch {
      setError("Network error, please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      icon={<LockOutlined />}
      title="Welcome back"
      subtitle="Login to your Tech Faisal account"
      error={error}
      success={success}
    >
      <Box
        component="form"
        onSubmit={onSubmit}
        noValidate
      >
        {/* الحقول تطلع وحدة ورا الثانية */}
        <AuthFields>
        <TextField
          inputRef={emailRef}
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          autoFocus
        />
        <PasswordField
          inputRef={passwordRef}
          label="Password"
          name="password"
          autoComplete="current-password"
        />
        <Box sx={{ display: "flex", justifyContent: "flex-end", mt: -1 }}>
          <Link
            component={RouterLink}
            to="/forgot-password"
            variant="body2"
            underline="hover"
          >
            Forgot password?
          </Link>
        </Box>
        <AuthAlert severity="error" message={error} />
        <ShimmerButton
          type="submit"
          size="large"
          fullWidth
          disabled={loading || success}
          aria-busy={loading}
          startIcon={loading ? <CircularProgress size={18} color="inherit" thickness={5} /> : undefined}
        >
          {success ? "Welcome back!" : loading ? "Signing in…" : "Login"}
        </ShimmerButton>
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ textAlign: "center" }}
        >
          Don't have an account?{" "}
          <Link
            component={RouterLink}
            to="/register"
            underline="hover"
            sx={{ fontWeight: 600 }}
          >
            Create one
          </Link>
        </Typography>
        </AuthFields>
      </Box>
    </AuthShell>
  );
};

export default LoginPage;
