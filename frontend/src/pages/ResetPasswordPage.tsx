import { Box, Button, Container, TextField, Typography } from "@mui/material";
import { useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { BASE_URL } from "../constants/baseUrl";

const ResetPasswordPage = () => {
  // نقرأ الكود من الرابط: /reset-password/الكود
  const { token } = useParams();
  const navigate = useNavigate();
  const passwordRef = useRef<HTMLInputElement>(null);
  const confirmRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");

  const onSubmit = async () => {
    const password = passwordRef.current?.value;
    const confirm = confirmRef.current?.value;

    // نتأكد إن الباسوردين نفس الشي قبل ما نرسل
    if (!password || password !== confirm) {
      setError("Passwords do not match");
      return;
    }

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

    // نجح، نوديه لصفحة الدخول يسجل بالباسورد الجديد
    navigate("/login");
  };

  return (
    <Container>
      <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", mt: 4, gap: 2 }}>
        <Typography variant="h5">Set a new password</Typography>
        <TextField inputRef={passwordRef} type="password" label="New password" sx={{ width: 300 }} />
        <TextField inputRef={confirmRef} type="password" label="Confirm password" sx={{ width: 300 }} />
        <Button variant="contained" onClick={onSubmit}>Reset password</Button>
        {error && <Typography sx={{ color: "red" }}>{error}</Typography>}
      </Box>
    </Container>
  );
};

export default ResetPasswordPage;