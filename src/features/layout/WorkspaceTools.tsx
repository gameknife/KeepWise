export type WorkspaceToolProps = {
  openSettings: () => void;
  openShare?: () => void;
  theme?: { resolved: "light" | "dark"; toggle: () => void };
  amountPrivacyMasked: boolean;
  togglePrivacy: () => void;
  syncQuickState: "syncing" | "pending" | "synced";
  syncQuickTitle: string;
  syncQuickAriaLabel: string;
  handleQuickSyncIndicatorClick: () => Promise<void>;
};

export function WorkspaceTools({
  className,
  openSettings,
  openShare,
  theme,
  amountPrivacyMasked,
  togglePrivacy,
  syncQuickState,
  syncQuickTitle,
  syncQuickAriaLabel,
  handleQuickSyncIndicatorClick,
}: WorkspaceToolProps & { className: string }) {
  return (
    <div className={className}>
      <button
        type="button"
        className={`sidebar-tool-btn sidebar-sync-btn state-${syncQuickState}`}
        onClick={() => void handleQuickSyncIndicatorClick()}
        title={syncQuickTitle}
        aria-label={syncQuickAriaLabel}
        disabled={syncQuickState === "syncing"}
      >
        <span className={`sidebar-tool-icon ${syncQuickState === "syncing" ? "sync-icon-spin" : ""}`} aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 9a7.5 7.5 0 0 0-13-2.5" />
            <path d="M5.5 3.5V7H9" />
            <path d="M5 15a7.5 7.5 0 0 0 13 2.5" />
            <path d="M18.5 20.5V17H15" />
          </svg>
        </span>
        {syncQuickState === "pending" ? (
          <span className="sync-status-dot dot-pending" aria-hidden="true" />
        ) : null}
      </button>

      {theme ? (
        <button
          type="button"
          className="sidebar-tool-btn"
          onClick={theme.toggle}
          title={theme.resolved === "dark" ? "切换到浅色模式" : "切换到深色模式"}
          aria-label={theme.resolved === "dark" ? "切换到浅色模式" : "切换到深色模式"}
        >
          <span className="sidebar-tool-icon" aria-hidden="true">
            {theme.resolved === "dark" ? (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round">
                <path d="M19 14.5A7.5 7.5 0 1 1 9.5 5a6 6 0 0 0 9.5 9.5Z" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4" />
              </svg>
            )}
          </span>
        </button>
      ) : null}

      <button
        type="button"
        className={`sidebar-tool-btn ${amountPrivacyMasked ? "active" : ""}`}
        onClick={togglePrivacy}
        title={amountPrivacyMasked ? "显示实际金额" : "隐藏实际金额"}
        aria-label={amountPrivacyMasked ? "显示实际金额" : "隐藏实际金额"}
        aria-pressed={amountPrivacyMasked}
      >
        <span className="sidebar-tool-icon" aria-hidden="true">
          {amountPrivacyMasked ? (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 3l18 18" />
              <path d="M10.6 10.6a2 2 0 1 0 2.8 2.8" />
              <path d="M9.4 5.4A11 11 0 0 1 12 5c5 0 8.7 3.1 10 7a11.3 11.3 0 0 1-2.7 3.9" />
              <path d="M6.2 6.2C4.8 7.3 3.8 8.7 3 12c1.3 3.9 5 7 10 7 1.1 0 2.1-.1 3-.4" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round">
              <path d="M2.5 12s3.5-7 9.5-7 9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7Z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
          )}
        </span>
      </button>

      {openShare ? (
        <button type="button" className="sidebar-tool-btn" onClick={openShare} title="分享手记海报" aria-label="分享手记海报">
          <span className="sidebar-tool-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 3v12" />
              <path d="m7.5 7.5 4.5-4.5 4.5 4.5" />
              <path d="M5 13v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5" />
            </svg>
          </span>
        </button>
      ) : null}

      <button
        type="button"
        className="sidebar-tool-btn"
        onClick={openSettings}
        title="偏好设置"
        aria-label="偏好设置"
      >
        <span className="sidebar-tool-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="3" />
            <path d="M12 3v2.2M12 18.8V21M3 12h2.2M18.8 12H21M5.6 5.6l1.6 1.6M16.8 16.8l1.6 1.6M18.4 5.6l-1.6 1.6M7.2 16.8l-1.6 1.6" />
          </svg>
        </span>
      </button>
    </div>
  );
}
