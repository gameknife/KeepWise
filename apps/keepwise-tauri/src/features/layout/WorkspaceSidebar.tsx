import { type Dispatch, type SetStateAction } from "react";
import { type ProductTabDef, type ProductTabKey } from "../../types/app";

import { WorkspaceNavIcon } from "./WorkspaceNavIcon";
import { WorkspaceTools, type WorkspaceToolProps } from "./WorkspaceTools";

export function WorkspaceSidebar({
  sidebarCollapsed,
  setSidebarCollapsed,
  tabs,
  activeTab,
  onOpenQuickEntry,
  setActiveTab,
  tools,
}: {
  sidebarCollapsed: boolean;
  setSidebarCollapsed: Dispatch<SetStateAction<boolean>>;
  tabs: ProductTabDef[];
  activeTab: ProductTabKey;
  onOpenQuickEntry: () => void;
  setActiveTab: Dispatch<SetStateAction<ProductTabKey>>;
  tools: WorkspaceToolProps;
}) {
  const analyticsTabs = tabs.filter((t) => t.section === "analytics");
  const toolTabs = tabs.filter((t) => t.section === "tools");

  return (
    <aside className={`workspace-sidebar ${sidebarCollapsed ? "collapsed" : ""}`} aria-label="功能导航">
      <div className="workspace-sidebar-head">
        <div className="workspace-brand">
          <div className="workspace-brand-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <rect x="4" y="4" width="4.2" height="16" rx="1.2" fill="currentColor" />
              <path d="M10.2 12 17.5 4h3.2l-6.9 8 7.1 8h-3.3l-7.4-8Z" fill="currentColor" opacity="0.92" />
            </svg>
          </div>
          <span className="workspace-brand-name">KeepWise</span>
        </div>
        <button
          type="button"
          className="sidebar-toggle-btn"
          onClick={() => setSidebarCollapsed((value) => !value)}
          title={sidebarCollapsed ? "展开侧栏" : "收起侧栏"}
          aria-label={sidebarCollapsed ? "展开侧栏" : "收起侧栏"}
        >
          {sidebarCollapsed ? "›" : "‹"}
        </button>
      </div>

      <div className="sidebar-quick-action-wrap">
        <button
          type="button"
          className="sidebar-quick-entry-btn"
          onClick={onOpenQuickEntry}
          title="记一笔（更新投资收益或资产估值快照）"
        >
          <span className="sidebar-quick-plus" aria-hidden="true">+</span>
          <span className="sidebar-quick-label">记一笔</span>
        </button>
      </div>

      <nav className="tab-nav">
        <div className="tab-nav-group">
          {analyticsTabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              className={`tab-nav-btn ${activeTab === tab.key ? "active" : ""}`}
              onClick={() => setActiveTab(tab.key)}
              title={tab.label}
            >
              <span className="tab-nav-icon" aria-hidden="true">
                <WorkspaceNavIcon tabKey={tab.key} />
              </span>
              <span className="tab-nav-title">{tab.label}</span>
            </button>
          ))}
        </div>

        <div className="tab-nav-divider" />

        <div className="tab-nav-group">
          {toolTabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              className={`tab-nav-btn ${activeTab === tab.key ? "active" : ""}`}
              onClick={() => setActiveTab(tab.key)}
              title={tab.label}
            >
              <span className="tab-nav-icon" aria-hidden="true">
                <WorkspaceNavIcon tabKey={tab.key} />
              </span>
              <span className="tab-nav-title">{tab.label}</span>
            </button>
          ))}
        </div>
      </nav>

      <WorkspaceTools className="workspace-sidebar-footer" {...tools} />
    </aside>
  );
}
