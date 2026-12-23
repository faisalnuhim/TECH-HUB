import { Box, CircularProgress } from "@mui/material";
import LockReset from "@mui/icons-material/LockReset";
import { useRef, useState, type FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { BASE_URL } from "../constants/baseUrl";
import AuthShell from "../components/ui/AuthShell";
import PasswordField from "../components/ui/PasswordField";
import ShimmerButton from "../components/ui/ShimmerButton";
import { AuthAlert, AuthFields } from "../components/ui/AuthFields";

const ResetPasswordPage = () => {
  // نقرأ الكود من الرابط: /reset-password/الكود
  const { token } = useParams();
  const navigate = useNavigate();
  const passwordRef = useRef<HTMLInputElement>(null);
  const confirmRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");

  // يقفل الزر وقت الحفظ
  const [loading, setLoading] = useState(false);
  // تم تغيير الباسورد: الأيقونة تصير صح خضراء والصفحة طالعة
  const [success, setSuccess] = useState(false);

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
      setSuccess(true);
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
        <AuthAlert severity="error" message={error} />
        <ShimmerButton
          type="submit"
          size="large"
          fullWidth
          disabled={loading || success}
          aria-busy={loading}
          startIcon={loading ? <CircularProgress size={18} color="inherit" thickness={5} /> : undefined}
        >
          {success ? "Password updated!" : loading ? "Saving…" : "Reset password"}
        </ShimmerButton>
        </AuthFields>
      </Box>
    </AuthShell>
  );
};

export default ResetPasswordPage;
