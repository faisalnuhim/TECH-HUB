import { Box, Button, CircularProgress, TextField } from "@mui/material";
import LockReset from "@mui/icons-material/LockReset";
import { useRef, useState, type FormEvent } from "react";
import { Link as RouterLink } from "react-router-dom";
import { BASE_URL } from "../constants/baseUrl";
import AuthShell from "../components/ui/AuthShell";
import ShimmerButton from "../components/ui/ShimmerButton";
import { AuthAlert, AuthFields } from "../components/ui/AuthFields";

const ForgotPasswordPage = () => {
  const emailRef = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // يقفل الزر وقت الإرسال عشان ما ينضغط مرتين
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault(); // يمنع تحديث الصفحة
    // نمسح الرسائل القديمة
    setError("");
    setMessage("");

    const email = emailRef.current?.value;
    if (!email) {
      setError("Please enter your email");
      return;
    }

    setLoading(true);
    try {
      // نرسل الإيميل للسيرفر، وهو يرسل رابط الاستعادة
      const response = await fetch(`${BASE_URL}/user/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Something went wrong");
        return;
      }
      setMessage(data.message);
    } catch {
      // السيرفر طافي أو النت مقطوع
      setError("Network error, please try again.");
    } finally {
      // نفتح الزر مرة ثانية، سواء نجح أو فشل
      setLoading(false);
    }
  };

  return (
    // نفس إطار صفحة الدخول: خلفية متحركة وكرت في النص
    <AuthShell
      icon={<LockReset />}
      title="Forgot your password?"
      subtitle="Enter your email and we will send you a reset link"
      error={error}
      // لما ينرسل الرابط: الأيقونة تصير صح خضراء
      success={!!message}
    >
      {/* فورم حقيقي، فزر Enter يرسل بعد */}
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
        {/* أخضر للنجاح، أحمر للخطأ */}
        <AuthAlert severity="success" message={message} />
        <AuthAlert severity="error" message={error} />
        <ShimmerButton
          type="submit"
          size="large"
          fullWidth
          disabled={loading}
          aria-busy={loading}
          startIcon={loading ? <CircularProgress size={18} color="inherit" thickness={5} /> : undefined}
        >
          {loading ? "Sending…" : "Send reset link"}
        </ShimmerButton>
        <Button component={RouterLink} to="/login" color="inherit" fullWidth>
          Back to login
        </Button>
        </AuthFields>
      </Box>
    </AuthShell>
  );
};

export default ForgotPasswordPage;
