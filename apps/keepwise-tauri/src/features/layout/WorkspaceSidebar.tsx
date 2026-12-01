import { type Dispatch, type SetStateAction } from "react";
import { BrandLockup } from "@keep-suite/ui";
import { type ProductTabDef, type ProductTabKey } from "../../types/app";

import { WorkspaceNavIcon } from "./WorkspaceNavIcon";
import { WorkspaceTools, type WorkspaceToolProps } from "./WorkspaceTools";

export function WorkspaceSidebar({
  sidebarCollapsed,
  setSidebarCollapsed,
  resolvedTheme,
  tabs,
  activeTab,
  onOpenQuickEntry,
  setActiveTab,
  tools,
}: {
  sidebarCollapsed: boolean;
  setSidebarCollapsed: Dispatch<SetStateAction<boolean>>;
  resolvedTheme: "light" | "dark";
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
        <BrandLockup
          appId="keepwise"
          theme={resolvedTheme}
          collapsed={sidebarCollapsed}
          iconSize={34}
          wordmarkHeight={36}
        />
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
