import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.tsx";
import ColorModeProvider from "./context/ColorMode/ColorModeProvider";
import "@fontsource-variable/inter";
import "@fontsource/ibm-plex-sans-arabic/400.css";
import "@fontsource/ibm-plex-sans-arabic/600.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <ColorModeProvider>
      <App />
    </ColorModeProvider>
  </React.StrictMode>,
);
