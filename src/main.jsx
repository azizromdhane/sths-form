import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import "./style.css";
createRoot(document.getElementById("root")).render(<App />);
if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").then(() => navigator.serviceWorker.ready).then(() => {
  const files = ["/", ...[...document.querySelectorAll("script[src],link[href]")].map((x) => x.src || x.href)];
  caches.open("sths").then((c) => c.addAll(files));
});
