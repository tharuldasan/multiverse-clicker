import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@/react-app/index.css";
import App from "@/react-app/App.tsx";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);

// Force-remove Mocha injected button even inside Shadow DOM
const interval = setInterval(() => {
  const elements = document.querySelectorAll("mocha-app, .mocha-clone-button");
  elements.forEach(el => el.remove());
}, 200);
