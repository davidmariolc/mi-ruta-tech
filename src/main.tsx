import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import "./index.css";
import App from "./app.tsx";

const root = document.querySelector("#root");
if (!root) {
  throw new Error("Missing the root element for the React app.");
}

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>
);
