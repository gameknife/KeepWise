import { createRoot } from "react-dom/client";
import { SuiteErrorBoundary } from "@keep-suite/ui";
import App from "./App";

// Tag <html> with platform class for platform-specific CSS adjustments.
const userAgent = navigator.userAgent;
if ("__TAURI_INTERNALS__" in window) {
  document.documentElement.classList.add("runtime-tauri");
}
if (/Android/i.test(userAgent)) {
  document.documentElement.classList.add("platform-android");
  if ("__TAURI_INTERNALS__" in window) {
    document.documentElement.classList.add("platform-android-webview");
  }
}
if (/iPhone|iPad|iPod/i.test(userAgent)) {
  document.documentElement.classList.add("platform-ios");
} else if (/Macintosh|Mac OS X/i.test(userAgent)) {
  document.documentElement.classList.add("platform-macos");
}
if (/Windows/i.test(userAgent)) {
  document.documentElement.classList.add("platform-windows");
}
if (userAgent.includes("Linux")) {
  document.documentElement.classList.add("platform-linux");
}

createRoot(document.getElementById("root") as HTMLElement).render(
  <SuiteErrorBoundary appName="知衡">
    <App />
  </SuiteErrorBoundary>,
);
