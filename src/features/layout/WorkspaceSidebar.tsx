import { SuiteSidebar, type UtilityClusterProps } from "@keep-suite/ui";
import { type ProductTabDef, type ProductTabKey } from "../../types/app";
import { WORKSPACE_ICONS } from "./WorkspaceNavIcon";

export type WorkspaceToolProps = Omit<UtilityClusterProps, "theme" | "className">;

function navItems(tabs: ProductTabDef[], section: ProductTabDef["section"]) {
  return tabs
    .filter((tab) => tab.section === section)
    .map((tab) => ({ id: tab.key, label: tab.label, icon: WORKSPACE_ICONS[tab.key] }));
}

export function WorkspaceSidebar({
  collapsed,
  onToggleCollapsed,
  resolvedTheme,
  tabs,
  activeTab,
  onSelectTab,
  onOpenQuickEntry,
  tools,
}: {
  collapsed: boolean;
  onToggleCollapsed: () => void;
  resolvedTheme: "light" | "dark";
  tabs: ProductTabDef[];
  activeTab: ProductTabKey;
  onSelectTab: (tab: ProductTabKey) => void;
  onOpenQuickEntry: () => void;
  tools: WorkspaceToolProps;
}) {
  return (
    <SuiteSidebar<ProductTabKey>
      appId="keepwise"
      theme={resolvedTheme}
      collapsed={collapsed}
      onToggleCollapsed={onToggleCollapsed}
      primaryAction={{
        label: "记一笔",
        title: "记一笔（更新投资收益或资产估值快照）",
        onClick: onOpenQuickEntry,
      }}
      groups={[{ items: navItems(tabs, "analytics") }, { items: navItems(tabs, "tools") }]}
      activeId={activeTab}
      onSelect={onSelectTab}
      tools={tools}
    />
  );
}
