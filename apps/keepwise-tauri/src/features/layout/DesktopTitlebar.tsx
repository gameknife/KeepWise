import { useEffect, useState } from "react";
import { getCurrentWindow } from "@tauri-apps/api/window";

function detectDesktopPlatform(): "windows" | "macos" | "other" {
  if (typeof navigator === "undefined") return "other";
  const ua = navigator.userAgent;
  if (/Windows/i.test(ua)) return "windows";
  if (/Macintosh|Mac OS X/i.test(ua) && !/iPhone|iPad|iPod/i.test(ua)) return "macos";
  return "other";
}

function isTauriDesktopRuntime(): boolean {
  return typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;
}

export function DesktopTitlebar({ isMobileMode }: { isMobileMode: boolean }) {
  const isTauri = isTauriDesktopRuntime();
  const platform = detectDesktopPlatform();
  const enabled = !isMobileMode && isTauri && (platform === "windows" || platform === "macos");
  const showWindowControls = enabled && platform === "windows";
  const [isMaximized, setIsMaximized] = useState(false);

  useEffect(() => {
    if (!showWindowControls) return;
    let active = true;
    const appWindow = getCurrentWindow();
    const syncMaximized = async () => {
      try {
        const maximized = await appWindow.isMaximized();
        if (active) setIsMaximized(maximized);
      } catch {
        // 忽略窗口状态查询异常
      }
    };
    void syncMaximized();
    let unlisten: (() => void) | undefined;
    void appWindow
      .onResized(() => {
        void syncMaximized();
      })
      .then((fn) => {
        if (active) {
          unlisten = fn;
        } else {
          fn();
        }
      })
      .catch(() => undefined);
    return () => {
      active = false;
      unlisten?.();
    };
  }, [showWindowControls]);

  if (!enabled) return null;

  async function handleMinimize() {
    try {
      await getCurrentWindow().minimize();
    } catch {
      // 忽略窗口操作异常
    }
  }

  async function handleToggleMaximize() {
    try {
      const appWindow = getCurrentWindow();
      await appWindow.toggleMaximize();
      setIsMaximized(await appWindow.isMaximized());
    } catch {
      // 忽略窗口操作异常
    }
  }

  async function handleClose() {
    try {
      await getCurrentWindow().close();
    } catch {
      // 忽略窗口操作异常
    }
  }

  return (
    <div className={`desktop-titlebar desktop-titlebar-${platform}`}>
      <div
        className="desktop-titlebar-drag"
        data-tauri-drag-region
        onDoubleClick={showWindowControls ? () => void handleToggleMaximize() : undefined}
      />
      {showWindowControls ? (
        <div className="desktop-window-controls" role="group" aria-label="窗口控制">
          <button
            type="button"
            className="window-control-btn"
            onClick={() => void handleMinimize()}
            title="最小化"
            aria-label="最小化"
          >
            <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.2">
              <path d="M2 6h8" />
            </svg>
          </button>
          <button
            type="button"
            className="window-control-btn"
            onClick={() => void handleToggleMaximize()}
            title={isMaximized ? "还原" : "最大化"}
            aria-label={isMaximized ? "还原" : "最大化"}
          >
            {isMaximized ? (
              <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.2">
                <rect x="2" y="3.5" width="6.5" height="6.5" rx="0.6" />
                <path d="M3.8 3.5V2.2c0-.33.27-.6.6-.6h5.4c.33 0 .6.27.6.6v5.4c0 .33-.27.6-.6.6H8.5" />
              </svg>
            ) : (
              <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.2">
                <rect x="2" y="2" width="8" height="8" rx="0.6" />
              </svg>
            )}
          </button>
          <button
            type="button"
            className="window-control-btn window-control-close"
            onClick={() => void handleClose()}
            title="关闭"
            aria-label="关闭"
          >
            <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round">
              <path d="M2.5 2.5l7 7M9.5 2.5l-7 7" />
            </svg>
          </button>
        </div>
      ) : null}
    </div>
  );
}
