import { Box, Button, Container, TextField, Typography } from "@mui/material";
import { useRef, useState } from "react";
import { BASE_URL } from "../constants/baseUrl";

const ForgotPasswordPage = () => {
  const emailRef = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const onSubmit = async () => {
    const email = emailRef.current?.value;
    if (!email) {
      setError("Please enter your email");
      return;
    }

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
    setError("");
    setMessage(data.message);
  };

  return (
    <Container>
      <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", mt: 4, gap: 2 }}>
        <Typography variant="h5">Forgot your password?</Typography>
        <Typography>Enter your email and we will send you a reset link</Typography>
        <TextField inputRef={emailRef} label="Email" sx={{ width: 300 }} />
        <Button variant="contained" onClick={onSubmit}>Send reset link</Button>
        {/* رسالة نجاح بالأخضر أو خطأ بالأحمر */}
        {message && <Typography sx={{ color: "green" }}>{message}</Typography>}
        {error && <Typography sx={{ color: "red" }}>{error}</Typography>}
      </Box>
    </Container>
  );
};

export default ForgotPasswordPage;