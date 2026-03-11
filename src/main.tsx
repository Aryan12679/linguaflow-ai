import { createRoot } from "react-dom/client";
import "@fontsource/source-code-pro/400.css";
import "@fontsource/source-code-pro/500.css";
import App from "./App.tsx";
import "./index.css";

createRoot(document.getElementById("root")!).render(<App />);
