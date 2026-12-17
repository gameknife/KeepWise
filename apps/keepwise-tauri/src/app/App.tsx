import { Suspense, lazy, useEffect, useRef, useState } from "react";
import "react-datepicker/dist/react-datepicker.css";
import "../styles/index.css";
import { useDatabaseRuntimeController } from "../features/admin/useDatabaseRuntimeController";
import { ReturnAnalysisSection } from "../features/analytics/ReturnAnalysisSection";
import { WealthOverviewSection } from "../features/analytics/WealthOverviewSection";
import { useAccountCatalogController } from "../features/accounts/useAccountCatalogController";
import { useManualEntryController } from "../features/accounts/useManualEntryController";
import { useBudgetController } from "../features/budget/useBudgetController";
import { useConsumptionController } from "../features/consumption/useConsumptionController";
import { useInvestmentController } from "../features/investment/useInvestmentController";
import { DesktopTitlebar } from "../features/layout/DesktopTitlebar";
import { UpdatePrompt } from "@keep-suite/ui";
import { keepwiseUpdateApi } from "../api/desktop/updater";
import { MobileHomeGrid, MobileWorkspaceHeader } from "../features/layout/MobileWorkspace";
import { WorkspaceSidebar } from "../features/layout/WorkspaceSidebar";
import { WorkspaceContentPanels } from "../features/layout/WorkspaceContentPanels";
import { AppGlobalModals } from "../features/modals/AppGlobalModals";
import { type ShareKind } from "../features/share/posterModel";
import { useRecordsController } from "../features/records/useRecordsController";
import { useSyncRuntimeController } from "../features/sync/useSyncRuntimeController";
import { useWealthController } from "../features/wealth/useWealthController";
import { configureAmountFormatting, formatCentsShort, formatRatePct, signedMetricTone } from "./amountFormatting";
import { useAppAutoRefresh } from "./useAppAutoRefresh";
import { useAppShellController } from "./useAppShellController";
import { type ProductTabDef, type ProductTabKey } from "../types/app";
import { readNumber, readString } from "../utils/value";
import { PageCover } from "../features/layout/PageCover";

const DataManagementSection = lazy(() =>
  import("../features/admin/DataManagementSection").then((module) => ({ default: module.DataManagementSection })),
);
const SharePosterSheet = lazy(() =>
  import("../features/share/SharePosterSheet").then((module) => ({ default: module.SharePosterSheet })),
);
const AnalysisExportSection = lazy(() =>
  import("../features/export/AnalysisExportSection").then((module) => ({ default: module.AnalysisExportSection })),
);

const PRODUCT_TABS: ProductTabDef[] = [
  { key: "wealth-overview", label: "财富总览", subtitle: "净资产、结构与财富曲线", section: "analytics" },
  { key: "return-analysis", label: "投资收益", subtitle: "收益率、净值曲线与指数对比", section: "analytics" },
  { key: "consumption-analysis", label: "消费分析", subtitle: "分类结构、趋势与交易明细", section: "analytics" },
  { key: "income-analysis", label: "收入分析", subtitle: "工资与公积金趋势", section: "analytics" },
  { key: "budget-fire", label: "FIRE进度", subtitle: "财务自由度与年度预算复盘", section: "analytics" },
  { key: "data-management", label: "数据与规则", subtitle: "账单导入、账户、规则与账本", section: "tools" },
  { key: "export-analysis", label: "导出快照", subtitle: "生成并导出 Markdown 资产快照", section: "tools" },
];

const SHARE_KIND_BY_TAB: Partial<Record<ProductTabKey, ShareKind>> = {
  "wealth-overview": "worth",
  "return-analysis": "return",
  "consumption-analysis": "spend",
  "income-analysis": "balance",
  "budget-fire": "fire",
};

const MOBILE_TAB_ORDER: ProductTabKey[] = [
  "wealth-overview", "return-analysis", "budget-fire", "income-analysis",
  "consumption-analysis", "data-management", "export-analysis",
];
const MOBILE_TABS = MOBILE_TAB_ORDER.flatMap((key) => PRODUCT_TABS.filter((tab) => tab.key === key));

function App() {
  const [ledgerVersion, setLedgerVersion] = useState(0);
  const [shareOpen, setShareOpen] = useState(false);
  const currentYearText = String(new Date().getFullYear());

  const bumpLedger = () => setLedgerVersion((v) => v + 1);

  const shellController = useAppShellController({ tabs: PRODUCT_TABS });
  const {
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
  } = shellController;
  const isMobileHome = isMobileMode && !mobileTabMeta;

  const syncController = useSyncRuntimeController({
    onDataRefresh: () => {
      void databaseController.refreshStatus();
      bumpLedger();
    },
    onNeedsSettings: () => setSettingsOpen(true),
  });

  function notifyLocalMutation() {
    syncController.markLocalMutation();
    bumpLedger();
  }

  const databaseController = useDatabaseRuntimeController({
    onTransactionsReset: notifyLocalMutation,
    onAllReset: notifyLocalMutation,
    onImportedDb: notifyLocalMutation,
  });

  const wealthController = useWealthController();
  const consumptionController = useConsumptionController();
  const recordsController = useRecordsController();
  const accountCatalogController = useAccountCatalogController({
    onMutation: notifyLocalMutation,
    onChanged: bumpLedger,
    onDeleted: () => {
      void databaseController.refreshStatus();
      notifyLocalMutation();
    },
  });
  const manualEntryController = useManualEntryController({
    accountOptions: accountCatalogController.selectOptions,
    refreshAccountOptions: accountCatalogController.refreshSelectOptions,
    onMutation: notifyLocalMutation,
  });
  const investmentController = useInvestmentController({
    benchmarkSource: appSettings.benchmarkMarketDataSource,
  });
  const budgetController = useBudgetController({
    fireWithdrawalRate: appSettings.fireWithdrawalRate,
    fireDeductLiabilities: appSettings.fireDeductLiabilities,
    onMutation: notifyLocalMutation,
  });

  const benchmarkSourceRef = useRef(appSettings.benchmarkMarketDataSource);
  configureAmountFormatting({
    amountPrivacyMasked,
    gainLossColorScheme: appSettings.gainLossColorScheme,
  });

  const investmentMetrics = investmentController.result?.metrics;
  const consumptionTotal = readNumber(consumptionController.result, "consumption_total_value");
  const mobileHomeMetrics = isMobileHome ? {
    "wealth-overview": [
      { label: "净资产", value: formatCentsShort(wealthController.overviewResult?.summary?.net_asset_total_cents) },
    ],
    "return-analysis": [
      {
        label: "年化收益率",
        value: formatRatePct(investmentMetrics?.annualized_rate ?? undefined),
        tone: signedMetricTone(investmentMetrics?.annualized_rate ?? undefined),
      },
      { label: "区间净增长", value: formatCentsShort(investmentMetrics?.net_growth_cents) },
    ],
    "budget-fire": [
      { label: "自由度", value: readString(budgetController.fireResult, "metrics.freedom_ratio_pct_text") ?? "-" },
      { label: "可投金额", value: formatCentsShort(readNumber(budgetController.fireResult, "investable_assets.total_cents")) },
    ],
    "income-analysis": [
      { label: "年度收入", value: formatCentsShort(readNumber(budgetController.incomeResult, "summary.total_income_cents")) },
    ],
    "consumption-analysis": [
      { label: "年度消费", value: formatCentsShort(consumptionTotal === undefined ? undefined : Math.round(consumptionTotal * 100)) },
    ],
  } : {};

  useEffect(() => {
    const prev = benchmarkSourceRef.current;
    benchmarkSourceRef.current = appSettings.benchmarkMarketDataSource;
    if (prev === appSettings.benchmarkMarketDataSource) return;
    if (isMobileHome || activeTab !== "return-analysis" || !investmentController.curveResult) return;
    if (investmentController.curveBusy || investmentController.curveBenchmarksBusy) return;
    void investmentController.retryBenchmarks();
  }, [
    appSettings.benchmarkMarketDataSource,
    activeTab,
    isMobileHome,
    investmentController.curveResult,
    investmentController.curveBusy,
    investmentController.curveBenchmarksBusy,
  ]);

  useAppAutoRefresh({
    activeTab: isMobileHome ? null : activeTab,
    loadHomeMetrics: isMobileHome && databaseController.dbStatus?.ready === true,
    ledgerVersion,
    fireWithdrawalRate: appSettings.fireWithdrawalRate,
    fireDeductLiabilities: appSettings.fireDeductLiabilities,
    accountCatalog: accountCatalogController,
    manualEntry: manualEntryController,
    budget: budgetController,
    consumption: consumptionController,
    investment: investmentController,
    records: recordsController,
    wealth: wealthController,
  });

  const accountSelectOptionsLoading =
    accountCatalogController.selectBusy && accountCatalogController.selectOptions.length === 0;
  const workspaceTools = {
    openSettings: () => setSettingsOpen(true),
    openShare: () => setShareOpen(true),
    amountPrivacyMasked,
    togglePrivacy: () => setAmountPrivacyMasked((value) => !value),
    syncQuickState: syncController.quickState,
    syncQuickTitle: syncController.quickTitle,
    syncQuickAriaLabel: syncController.quickAriaLabel,
    handleQuickSyncIndicatorClick: syncController.handleQuickIndicatorClick,
  };

  return (
    <main className={`app-shell ${isMobileMode ? "mobile-shell" : ""}`}>
      <DesktopTitlebar isMobileMode={isMobileMode} />
      {"__TAURI_INTERNALS__" in window && <UpdatePrompt api={keepwiseUpdateApi} appName="知衡" />}
      <div className={`workspace-layout ${!isMobileMode && sidebarCollapsed ? "sidebar-collapsed" : ""} ${appSettings.uiMotionEnabled ? "" : "motion-disabled"}`}>
        {isMobileMode ? (
          <MobileWorkspaceHeader
            tab={mobileTabMeta}
            resolvedTheme={resolvedTheme}
            onBack={goMobileHome}
            tools={workspaceTools}
          />
        ) : (
          <WorkspaceSidebar
            sidebarCollapsed={sidebarCollapsed}
            setSidebarCollapsed={setSidebarCollapsed}
            resolvedTheme={resolvedTheme}
            tabs={PRODUCT_TABS}
            activeTab={activeTab}
            onOpenQuickEntry={manualEntryController.openInvestment}
            setActiveTab={setActiveTab}
            tools={{ ...workspaceTools, theme: { resolved: resolvedTheme, toggle: toggleThemeMode } }}
          />
        )}

        <AppGlobalModals
          manualEntry={manualEntryController}
          accounts={accountCatalogController}
          sync={syncController}
          settingsOpen={settingsOpen}
          setSettingsOpen={setSettingsOpen}
          appSettings={appSettings}
          setAppSettings={setAppSettings}
        />

        {shareOpen ? (
          <Suspense fallback={null}>
            <SharePosterSheet
              open={shareOpen}
              initialKind={(isMobileHome ? undefined : SHARE_KIND_BY_TAB[activeTab]) ?? "annual"}
              resolvedTheme={resolvedTheme}
              appSettings={appSettings}
              isMobile={isMobileMode}
              currentYearText={currentYearText}
              onClose={() => setShareOpen(false)}
            />
          </Suspense>
        ) : null}

        {isMobileHome ? (
          <MobileHomeGrid
            tabs={MOBILE_TABS}
            metrics={mobileHomeMetrics}
            onSelectTab={openMobileTab}
            onOpenInvestment={manualEntryController.openInvestment}
            onOpenAsset={manualEntryController.openAsset}
          />
        ) : (
          <div className="workspace-content" key={isMobileMode ? activeTab : "desktop"}>
            <WealthOverviewSection
              isActive={activeTab === "wealth-overview"}
              controller={wealthController}
              recordsController={recordsController}
              manualEntryController={manualEntryController}
              accountSelectOptions={accountCatalogController.selectOptions}
            />

            <ReturnAnalysisSection
              isActive={activeTab === "return-analysis"}
              controller={investmentController}
              recordsController={recordsController}
              manualEntryController={manualEntryController}
              accountSelectOptions={accountCatalogController.selectOptions}
              accountSelectOptionsLoading={accountSelectOptionsLoading}
            />

            <WorkspaceContentPanels
              activeTab={activeTab}
              consumptionController={consumptionController}
              budgetController={budgetController}
              appSettings={appSettings}
            />

            <Suspense fallback={<section className="card panel">模块加载中...</section>}>
              <DataManagementSection
                isActive={activeTab === "data-management"}
                invalidationEpoch={ledgerVersion}
                onImported={() => {
                  void databaseController.refreshStatus();
                  notifyLocalMutation();
                }}
                onRulesChanged={notifyLocalMutation}
                accountCatalogController={accountCatalogController}
                databaseController={databaseController}
              />

              {activeTab === "export-analysis" ? (
                <div className="stack">
                  <PageCover title="导出快照" sub="生成并导出 Markdown 资产快照" />
                  <AnalysisExportSection
                    isActive
                    currentYearText={currentYearText}
                    defaultHideAmounts={amountPrivacyMasked}
                    fireWithdrawalRate={appSettings.fireWithdrawalRate}
                    fireDeductLiabilities={appSettings.fireDeductLiabilities}
                  />
                </div>
              ) : null}
            </Suspense>
          </div>
        )}
      </div>
    </main>
  );
}

export default App;
