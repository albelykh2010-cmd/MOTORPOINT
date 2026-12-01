import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./styles.css";
import "./redesign.css";
import "./pro-max.css";
import "./faq-pro.css";
import "./compact.css";
import "./page-motion.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
