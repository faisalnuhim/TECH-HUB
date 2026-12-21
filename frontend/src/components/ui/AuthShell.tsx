import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import type { ReactNode } from "react";
import AnimatedPage from "../AnimatedPage";
import AuroraBackground from "./AuroraBackground";
import SpotlightCard from "./SpotlightCard";

// الإطار المشترك لصفحات الدخول والتسجيل (مستوحى من Sign In blocks في 21st.dev)
interface Props {
  icon: ReactNode;
  title: string;
  subtitle: string;
  children: ReactNode;
}

const AuthShell = ({ icon, title, subtitle, children }: Props) => (
  <Box
    sx={{
      position: "relative",
      minHeight: "calc(100vh - 72px)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      px: 2,
      py: 6,
    }}
  >
    <AuroraBackground />
    <AnimatedPage>
      <SpotlightCard
        sx={{
          position: "relative",
          width: { xs: "100%", sm: 420 },
          maxWidth: "100%",
          p: { xs: 3, sm: 4 },
          backdropFilter: "blur(12px)",
        }}
      >
        <Box sx={{ textAlign: "center", mb: 3 }}>
          <Box
            sx={{
              mx: "auto",
              mb: 2,
              width: 52,
              height: 52,
              borderRadius: 3,
              display: "grid",
              placeItems: "center",
              color: "#fff",
              background: "linear-gradient(135deg, #2563eb, #7c3aed)",
              boxShadow: "0 8px 24px -8px rgba(99,102,241,0.7)",
            }}
          >
            {icon}
          </Box>
          <Typography variant="h5" component="h1">
            {title}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            {subtitle}
          </Typography>
        </Box>
        {children}
      </SpotlightCard>
    </AnimatedPage>
  </Box>
);

export default AuthShell;
