import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "../App";
import "../index.css";
import { installDemoApi } from "./api";
import DemoBanner from "./DemoBanner";

installDemoApi();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <DemoBanner />
    <App />
  </StrictMode>,
);
