import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";

// Восстанавливаем прямую ссылку после перенаправления GitHub Pages 404.html.
const restoredPath = new URLSearchParams(window.location.search).get("__spa");
if (restoredPath && restoredPath.startsWith(import.meta.env.BASE_URL) && !restoredPath.startsWith("//")) {
  window.history.replaceState(null, "", restoredPath);
}

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
