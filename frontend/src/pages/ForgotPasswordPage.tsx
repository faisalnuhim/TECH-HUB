import { Alert, Box, Button, TextField } from "@mui/material";
import LockReset from "@mui/icons-material/LockReset";
import { useRef, useState, type FormEvent } from "react";
import { Link as RouterLink } from "react-router-dom";
import { BASE_URL } from "../constants/baseUrl";
import AuthShell from "../components/ui/AuthShell";
import ShimmerButton from "../components/ui/ShimmerButton";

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
    >
      {/* فورم حقيقي، فزر Enter يرسل بعد */}
      <Box
        component="form"
        onSubmit={onSubmit}
        noValidate
        sx={{ display: "flex", flexDirection: "column", gap: 2 }}
      >
        <TextField
          inputRef={emailRef}
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          autoFocus
        />
        {/* أخضر للنجاح، أحمر للخطأ */}
        {message && <Alert severity="success">{message}</Alert>}
        {error && <Alert severity="error">{error}</Alert>}
        <ShimmerButton type="submit" size="large" disabled={loading}>
          {loading ? "Sending…" : "Send reset link"}
        </ShimmerButton>
        <Button component={RouterLink} to="/login" color="inherit">
          Back to login
        </Button>
      </Box>
    </AuthShell>
  );
};

export default ForgotPasswordPage;
