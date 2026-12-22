import { Alert, Box } from "@mui/material";
import LockReset from "@mui/icons-material/LockReset";
import { useRef, useState, type FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { BASE_URL } from "../constants/baseUrl";
import AuthShell from "../components/ui/AuthShell";
import PasswordField from "../components/ui/PasswordField";
import ShimmerButton from "../components/ui/ShimmerButton";

const ResetPasswordPage = () => {
  // نقرأ الكود من الرابط: /reset-password/الكود
  const { token } = useParams();
  const navigate = useNavigate();
  const passwordRef = useRef<HTMLInputElement>(null);
  const confirmRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");

  // يقفل الزر وقت الحفظ
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault(); // يمنع تحديث الصفحة
    setError("");

    const password = passwordRef.current?.value;
    const confirm = confirmRef.current?.value;

    // أول شي نشيّك الطول
    if (!password || password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }
    // بعدها نتأكد إن الاثنين نفس الشي
    if (password !== confirm) {
      setError("Passwords do not match");
      return;
    }

    setLoading(true);
    try {
      // نرسل الباسورد الجديد مع الكود اللي في الرابط
      const response = await fetch(`${BASE_URL}/user/reset-password/${token}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Something went wrong");
        return;
      }
      // نجح، نوديه لصفحة الدخول
      navigate("/login");
    } catch {
      // السيرفر طافي أو النت مقطوع
      setError("Network error, please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      icon={<LockReset />}
      title="Set a new password"
      subtitle="Choose a password with at least 6 characters"
    >
      <Box
        component="form"
        onSubmit={onSubmit}
        noValidate
        sx={{ display: "flex", flexDirection: "column", gap: 2 }}
      >
        {/* PasswordField فيه زر العين: يظهر الباسورد أو يخفيه */}
        <PasswordField
          inputRef={passwordRef}
          label="New password"
          name="password"
          autoComplete="new-password"
          autoFocus
        />
        <PasswordField
          inputRef={confirmRef}
          label="Confirm password"
          name="confirmPassword"
          autoComplete="new-password"
        />
        {error && <Alert severity="error">{error}</Alert>}
        <ShimmerButton type="submit" size="large" disabled={loading}>
          {loading ? "Saving…" : "Reset password"}
        </ShimmerButton>
      </Box>
    </AuthShell>
  );
};

export default ResetPasswordPage;
