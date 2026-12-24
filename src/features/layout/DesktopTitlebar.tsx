import { useMemo } from "react";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { OverlayTitlebar, detectDesktopPlatform, type OverlayWindowActions } from "@keep-suite/ui";

function isTauriDesktopRuntime(): boolean {
  return typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;
}

export function DesktopTitlebar({ isMobileMode }: { isMobileMode: boolean }) {
  const isTauri = isTauriDesktopRuntime();
  const platform = detectDesktopPlatform();
  const enabled = !isMobileMode && isTauri && (platform === "windows" || platform === "macos");

  const actions = useMemo<OverlayWindowActions>(
    () => ({
      startDragging: async () => {
        try {
          await getCurrentWindow().startDragging();
        } catch {
          // ignore
        }
      },
      minimize: async () => {
        try {
          await getCurrentWindow().minimize();
        } catch {
          // ignore
        }
      },
      toggleMaximize: async () => {
        try {
          const w = getCurrentWindow();
          await w.toggleMaximize();
          return await w.isMaximized();
        } catch {
          return false;
        }
      },
      close: async () => {
        try {
          await getCurrentWindow().close();
        } catch {
          // ignore
        }
      },
      isMaximized: async () => {
        try {
          return await getCurrentWindow().isMaximized();
        } catch {
          return false;
        }
      },
    }),
    [],
  );

  if (!enabled) return null;

  return <OverlayTitlebar platform={platform} actions={actions} />;
}
