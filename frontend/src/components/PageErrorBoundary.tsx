import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Container from "@mui/material/Container";
import Typography from "@mui/material/Typography";
import CloudOff from "@mui/icons-material/CloudOffOutlined";
import { Component, type ReactNode } from "react";
import { useLocation } from "react-router-dom";
import ShimmerButton from "./ui/ShimmerButton";

// خطأ تنزيل ملف صفحة: النت فصل، أو نزلنا نسخة جديدة والملف القديم انحذف
const isLoadError = (error: unknown) =>
  /dynamically imported module|Importing a module script failed|Unable to preload|Failed to fetch|ChunkLoadError|Loading chunk/i.test(
    String((error as Error)?.message ?? error),
  );

interface Props {
  resetKey: string;
  children: ReactNode;
}

interface State {
  error: unknown;
  resetKey: string; // الرابط اللي صار فيه الخطأ
}

class Boundary extends Component<Props, State> {
  state: State = { error: null, resetKey: this.props.resetKey };

  static getDerivedStateFromError(error: unknown) {
    return { error };
  }

  // لو راح لرابط ثاني نرجع نحاول عادي (ما نحتاج Reload)
  static getDerivedStateFromProps(props: Props, state: State) {
    return props.resetKey !== state.resetKey
      ? { error: null, resetKey: props.resetKey }
      : null;
  }

  componentDidCatch(error: unknown) {
    console.error("Page failed", error);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return <PageError loadError={isLoadError(this.state.error)} />;
  }
}

// رسالة ودية بدل صفحة بيضاء. ما نسوي Reload لحاله أبداً (عشان ما يصير تحديث ورا تحديث)
const PageError = ({ loadError }: { loadError: boolean }) => (
  <Container
    maxWidth="sm"
    role="alert"
    sx={{ minHeight: "70vh", display: "grid", placeItems: "center", py: 8, textAlign: "center" }}
  >
    <Box>
      <CloudOff sx={{ fontSize: 56, color: "text.secondary" }} />
      <Typography variant="h5" component="h1" sx={{ mt: 2 }}>
        {loadError ? "This page couldn't load" : "Something went wrong"}
      </Typography>
      <Typography color="text.secondary" sx={{ mt: 1, mb: 3 }}>
        {loadError
          ? "Your connection may have dropped, or we just updated the store. Reloading usually fixes it."
          : "Please reload the page and try again."}
      </Typography>
      <Box sx={{ display: "flex", gap: 1.5, justifyContent: "center", flexWrap: "wrap" }}>
        <ShimmerButton onClick={() => window.location.reload()}>Reload</ShimmerButton>
        {/* رابط عادي (مو تنقل داخلي) عشان يحمل نسخة الموقع الجديدة */}
        <Button color="inherit" href="/">
          Go to the shop
        </Button>
      </Box>
    </Box>
  </Container>
);

// يرجع يحاول لما يتغير الرابط
const PageErrorBoundary = ({ children }: { children: ReactNode }) => {
  const { pathname } = useLocation();
  return <Boundary resetKey={pathname}>{children}</Boundary>;
};

export default PageErrorBoundary;
