import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import Typography from "@mui/material/Typography";
import Category from "@mui/icons-material/CategoryOutlined";
import Inventory from "@mui/icons-material/Inventory2Outlined";
import Lock from "@mui/icons-material/LockOutlined";
import LocalShipping from "@mui/icons-material/LocalShippingOutlined";
import Replay from "@mui/icons-material/Replay";
import Verified from "@mui/icons-material/VerifiedOutlined";
import { brandGradient, stagger } from "../../motion/tokens";
import {
  CountUp,
  Reveal,
  ScrollScaleText,
  StaggerGroup,
  StaggerItem,
  TiltCard,
  WordReveal,
} from "../motion";
import SpotlightCard from "../ui/SpotlightCard";

// قسم المميزات: عنوان يكبر مع السكرول، جملة تنوّر كلمة كلمة، وكروت تميل مع الماوس
const FEATURES = [
  { icon: <LocalShipping />, title: "Fast delivery", text: "Your order is packed and on its way quickly." },
  { icon: <Verified />, title: "Original products", text: "Only genuine devices from brands you trust." },
  { icon: <Replay />, title: "Easy returns", text: "Changed your mind? Returning is simple." },
  { icon: <Lock />, title: "Secure checkout", text: "Your account and orders stay protected." },
];

interface Props {
  productsCount: number;
  categoriesCount: number;
}

const FeatureCards = ({ productsCount, categoriesCount }: Props) => (
  <Container maxWidth="lg" sx={{ py: { xs: 8, md: 12 } }}>
    <ScrollScaleText
      align="center"
      sx={{ fontSize: { xs: "2.4rem", md: "4rem" }, fontWeight: 800 }}
    >
      Why shop with us
    </ScrollScaleText>
    <WordReveal
      text="We keep it simple: great tech, honest prices, and a checkout that takes seconds. Everything else is just details."
      align="center"
      sx={{
        mt: 3,
        mb: 8,
        mx: "auto",
        maxWidth: 760,
        fontSize: { xs: "1.25rem", md: "1.75rem" },
        fontWeight: 600,
        lineHeight: 1.4,
      }}
    />

    <StaggerGroup gap={stagger.slow}>
      <Box
        sx={{
          display: "grid",
          gap: 3,
          gridTemplateColumns: {
            xs: "1fr",
            sm: "repeat(2, minmax(0, 1fr))",
            md: "repeat(4, minmax(0, 1fr))",
          },
        }}
      >
        {FEATURES.map((f) => (
          <StaggerItem key={f.title} y={40} style={{ height: "100%" }}>
            <TiltCard style={{ height: "100%", borderRadius: 16 }}>
              <SpotlightCard sx={{ p: 3, height: "100%" }}>
                <Box
                  sx={{
                    width: 48,
                    height: 48,
                    borderRadius: 3,
                    display: "grid",
                    placeItems: "center",
                    color: "#fff",
                    background: brandGradient,
                    mb: 2,
                    boxShadow: "0 10px 24px -10px rgba(124,58,237,0.7)",
                  }}
                >
                  {f.icon}
                </Box>
                <Typography variant="h6">{f.title}</Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                  {f.text}
                </Typography>
              </SpotlightCard>
            </TiltCard>
          </StaggerItem>
        ))}
      </Box>
    </StaggerGroup>

    {/* أرقام حقيقية من المتجر: تعدّ لين توصل */}
    {productsCount > 0 && (
      <Reveal>
        <Box
          sx={{
            mt: 6,
            display: "flex",
            justifyContent: "center",
            gap: { xs: 4, md: 10 },
            flexWrap: "wrap",
            textAlign: "center",
          }}
        >
          {[
            { icon: <Inventory />, value: productsCount, label: "Products" },
            { icon: <Category />, value: categoriesCount, label: "Categories" },
          ].map((s) => (
            <Box key={s.label}>
              <Box sx={{ color: "secondary.main", mb: 0.5 }}>{s.icon}</Box>
              <Typography sx={{ fontWeight: 800, fontSize: { xs: "2.2rem", md: "3rem" }, lineHeight: 1 }}>
                <CountUp value={s.value} duration={1.2} />
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {s.label}
              </Typography>
            </Box>
          ))}
        </Box>
      </Reveal>
    )}
  </Container>
);

export default FeatureCards;
