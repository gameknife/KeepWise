import { useEffect, useState } from "react";
import { type AppSettings, type ProductTabDef, type ProductTabKey, type ThemeMode } from "../types/app";
import { DEFAULT_APP_SETTINGS, parseStoredAppSettings } from "./helpers";

const STORAGE_KEY = "keepwise.desktop.app-settings.v1";
const MOBILE_LAYOUT_QUERY = "(max-width: 760px)";

function usesMobileLayout() {
  if (typeof window === "undefined") return false;
  return (
    import.meta.env.VITE_FORCE_MOBILE === "1" ||
    /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1) ||
    window.matchMedia?.(MOBILE_LAYOUT_QUERY).matches === true
  );
}

function readMobileTab(): ProductTabKey | null {
  return typeof window === "undefined" ? null : window.history.state?.keepwiseMobileTab ?? null;
}

function resolveAppliedTheme(mode: ThemeMode): "light" | "dark" {
  if (mode === "light" || mode === "dark") return mode;
  if (typeof window !== "undefined" && typeof window.matchMedia === "function") {
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  return "light";
}

export function useAppShellController(inputs: { tabs: ProductTabDef[] }) {
  const [desktopTab, setActiveTab] = useState<ProductTabKey>("wealth-overview");
  const [mobileTab, setMobileTab] = useState(readMobileTab);
  const [isMobileMode, setIsMobileMode] = useState(usesMobileLayout);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [appSettings, setAppSettings] = useState<AppSettings>(() =>
    typeof window === "undefined"
      ? DEFAULT_APP_SETTINGS
      : parseStoredAppSettings(window.localStorage.getItem(STORAGE_KEY)),
  );
  const [amountPrivacyMasked, setAmountPrivacyMasked] = useState(() => appSettings.defaultPrivacyMaskOnLaunch);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [resolvedTheme, setResolvedTheme] = useState<"light" | "dark">(() => resolveAppliedTheme(appSettings.themeMode));

  const mobileTabMeta = inputs.tabs.find((tab) => tab.key === mobileTab);
  const activeTab = isMobileMode && mobileTabMeta ? mobileTabMeta.key : desktopTab;

  useEffect(() => {
    const media = window.matchMedia?.(MOBILE_LAYOUT_QUERY);
    const updateLayout = () => setIsMobileMode(usesMobileLayout());
    const restoreTab = () => setMobileTab(readMobileTab());
    media?.addEventListener("change", updateLayout);
    window.addEventListener("popstate", restoreTab);
    updateLayout();
    return () => {
      media?.removeEventListener("change", updateLayout);
      window.removeEventListener("popstate", restoreTab);
    };
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(appSettings));
    } catch {
      /* storage can be unavailable */
    }
  }, [appSettings]);

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.setAttribute("data-palette", appSettings.themePalette);
      document.documentElement.setAttribute("data-ks-palette", appSettings.themePalette);
    }
  }, [appSettings.themePalette]);

  useEffect(() => {
    const apply = () => {
      const next = resolveAppliedTheme(appSettings.themeMode);
      setResolvedTheme(next);
      if (typeof document !== "undefined") {
        document.documentElement.setAttribute("data-theme", next);
        document.documentElement.setAttribute("data-palette", appSettings.themePalette);
        document.documentElement.setAttribute("data-ks-theme", next);
        document.documentElement.setAttribute("data-ks-palette", appSettings.themePalette);
        document.documentElement.style.colorScheme = next;
      }
    };
    apply();
    if (appSettings.themeMode !== "system" || typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return;
    }
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => apply();
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, [appSettings.themeMode, appSettings.themePalette]);

  function toggleThemeMode() {
    setAppSettings((prev) => ({
      ...prev,
      themeMode: resolveAppliedTheme(prev.themeMode) === "dark" ? "light" : "dark",
    }));
  }

  function openMobileTab(tab: ProductTabKey) {
    if (readMobileTab() !== tab) {
      window.history.pushState({ ...window.history.state, keepwiseMobileTab: tab }, "");
    }
    setMobileTab(tab);
  }

  function goMobileHome() {
    window.history.back();
  }

  return {
    activeTab,
    setActiveTab,
    isMobileMode,
    mobileTabMeta,
    openMobileTab,
    goMobileHome,
    sidebarCollapsed,
    setSidebarCollapsed,
    appSettings,
    setAppSettings,
    resolvedTheme,
    toggleThemeMode,
    amountPrivacyMasked,
    setAmountPrivacyMasked,
    settingsOpen,
    setSettingsOpen,
  };
}
