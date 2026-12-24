import { BrandLockup, CoverPlate, chineseDateLabel } from "@keep-suite/ui";
import { type ProductTabDef, type ProductTabKey } from "../../types/app";
import { WorkspaceNavIcon } from "./WorkspaceNavIcon";
import { WorkspaceTools, type WorkspaceToolProps } from "./WorkspaceTools";

type HomeMetric = {
  label: string;
  value: string;
  tone?: "default" | "good" | "warn";
};

export function MobileWorkspaceHeader({
  tab,
  resolvedTheme,
  onBack,
  tools,
}: {
  tab?: ProductTabDef;
  resolvedTheme: "light" | "dark";
  onBack: () => void;
  tools: WorkspaceToolProps;
}) {
  return (
    <header className="mobile-workspace-header">
      {tab ? (
        <div className="mobile-workspace-heading">
          <button type="button" className="sidebar-tool-btn" onClick={onBack} aria-label="返回首页">
            <span className="sidebar-tool-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="m15 5-7 7 7 7" />
              </svg>
            </span>
          </button>
          <div>
            <h1>{tab.label}</h1>
            <p>{tab.subtitle}</p>
          </div>
        </div>
      ) : (
        <div className="mobile-workspace-heading mobile-brand">
          <BrandLockup appId="keepwise" theme={resolvedTheme} iconSize={28} wordmarkHeight={30} />
        </div>
      )}
      <WorkspaceTools className="mobile-workspace-tools" {...tools} />
    </header>
  );
}

export function MobileHomeGrid({
  tabs,
  metrics,
  onSelectTab,
  onOpenInvestment,
  onOpenAsset,
}: {
  tabs: ProductTabDef[];
  metrics: Partial<Record<ProductTabKey, HomeMetric[]>>;
  onSelectTab: (tab: ProductTabKey) => void;
  onOpenInvestment: () => void;
  onOpenAsset: () => void;
}) {
  const netWorth = metrics["wealth-overview"]?.find((metric) => metric.label === "净资产")?.value;
  const showNetWorth = netWorth && netWorth !== "-" ? netWorth : undefined;
  return (
    <nav className="mobile-home-grid" aria-label="移动端功能首页">
      <CoverPlate
        compact
        className="mobile-home-cover"
        titleAs="h2"
        eyebrow={chineseDateLabel(new Date())}
        title={showNetWorth ? `净资产 ${showNetWorth}` : "知衡 · 账本手记"}
        sub="投资、消费与财务自由度，一页记清。"
      />
      <button type="button" className="mobile-home-tile mobile-home-action" onClick={onOpenInvestment}>
        <span className="mobile-home-tile-heading">
          <span className="mobile-home-tile-icon" aria-hidden="true"><WorkspaceNavIcon tabKey="investment-entry" /></span>
          更新收益
        </span>
        <span className="mobile-home-tile-description">录入投资快照</span>
      </button>
      <button type="button" className="mobile-home-tile mobile-home-action" onClick={onOpenAsset}>
        <span className="mobile-home-tile-heading">
          <span className="mobile-home-tile-icon" aria-hidden="true"><WorkspaceNavIcon tabKey="asset-entry" /></span>
          更新资产
        </span>
        <span className="mobile-home-tile-description">录入资产估值</span>
      </button>
      {tabs.map((tab) => {
        const tabMetrics = metrics[tab.key];
        return (
          <button key={tab.key} type="button" className="mobile-home-tile" onClick={() => onSelectTab(tab.key)}>
            <span className="mobile-home-tile-heading">
              <span className="mobile-home-tile-icon" aria-hidden="true"><WorkspaceNavIcon tabKey={tab.key} /></span>
              {tab.label}
            </span>
            {tabMetrics ? (
              <span className="mobile-home-tile-metrics">
                {tabMetrics.map(({ label, value, tone }) => (
                  <span key={label} className="mobile-home-tile-metric">
                    <span>{label}</span>
                    <strong className={tone ? `tone-${tone}` : undefined}>{value}</strong>
                  </span>
                ))}
              </span>
            ) : <span className="mobile-home-tile-description">{tab.subtitle}</span>}
          </button>
        );
      })}
    </nav>
  );
}
