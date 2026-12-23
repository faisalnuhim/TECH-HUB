import { Box, CircularProgress, Link, TextField, Typography } from "@mui/material";
import PersonAddOutlined from "@mui/icons-material/PersonAddOutlined";
import { useRef, useState, type FormEvent } from "react";
import { BASE_URL } from "../constants/baseUrl";
import { useAuth } from "../context/Auth/AutchContext";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import AuthShell from "../components/ui/AuthShell";
import PasswordField from "../components/ui/PasswordField";
import ShimmerButton from "../components/ui/ShimmerButton";
import { AuthAlert, AuthFields } from "../components/ui/AuthFields";

const RegisterPage = () => {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  // نجح التسجيل: الأيقونة تصير صح خضراء والصفحة طالعة
  const [success, setSuccess] = useState(false);
  const firstNameRef = useRef<HTMLInputElement>(null);
  const lastNameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  const navigate = useNavigate();

  const { login } = useAuth();

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const firstName = firstNameRef.current?.value;
    const lastName = lastNameRef.current?.value;
    const email = emailRef.current?.value;
    const password = passwordRef.current?.value;

    // Validate the form data
    if (!firstName || !lastName || !email || !password) {
      setError("Check submitted data");
      return;
    }

    setError("");
    setLoading(true);
    try {
      const response = await fetch(`${BASE_URL}/user/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          firstName,
          lastName,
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

      // نأخذ التوكن بس، لأن الاسم عندنا من الفورم (firstName فوق)
      const { token } = await response.json();

      if (!token) {
        setError("Incorrect token");
        return;
      }

      setSuccess(true);
      login(firstName, token);
      navigate("/");
    } catch {
      setError("Network error, please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      icon={<PersonAddOutlined />}
      title="Create your account"
      subtitle="Join Tech Faisal and start shopping"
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
        <Box sx={{ display: "flex", gap: 2 }}>
          <TextField
            inputRef={firstNameRef}
            label="First name"
            name="firstName"
            autoComplete="given-name"
            autoFocus
          />
          <TextField
            inputRef={lastNameRef}
            label="Last name"
            name="lastName"
            autoComplete="family-name"
          />
        </Box>
        <TextField
          inputRef={emailRef}
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
        />
        <PasswordField
          inputRef={passwordRef}
          label="Password"
          name="password"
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
          {success ? "Account created!" : loading ? "Creating account…" : "Create account"}
        </ShimmerButton>
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ textAlign: "center" }}
        >
          Already have an account?{" "}
          <Link
            component={RouterLink}
            to="/login"
            underline="hover"
            sx={{ fontWeight: 600 }}
          >
            Login
          </Link>
        </Typography>
        </AuthFields>
      </Box>
    </AuthShell>
  );
};

export default RegisterPage;
