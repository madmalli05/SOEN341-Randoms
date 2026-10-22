import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import { featurePages } from "./featurePages";
import "./styles.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App pages={featurePages} />
  </StrictMode>
);
