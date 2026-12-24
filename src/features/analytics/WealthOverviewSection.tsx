import { useState } from "react";
import { formatCentsShort, formatPct, formatSignedDeltaCentsShort, isAmountPrivacyMasked, signedMetricTone } from "../../app/amountFormatting";
import { computeMonthlyTotalAssetGrowthFromWealthCurve, formatMonthDayLabel, makeEnterToQueryHandler } from "../../app/helpers";
import { type QueryAssetValuationsRequest } from "../../api/desktop";
import { type useManualEntryController } from "../accounts/useManualEntryController";
import { AssetValuationsPreview } from "../records/RecordsPreviews";
import { type useRecordsController } from "../records/useRecordsController";
import { PrivacyPreviewStat as PreviewStat } from "../shared/PrivacyUi";
import { AccountIdSelect, DateInput, SortableHeaderButton, accountKindsForAssetClass, compareSortValues, nextSortState, type AccountSelectOption } from "../shared/UiPrimitives";
import { WealthCurvePreview, WealthOverviewPreview } from "../wealth/WealthPreviews";
import { type useWealthController } from "../wealth/useWealthController";
import { isRecord, readNumber } from "../../utils/value";
import { PageCover } from "../layout/PageCover";

const RANGE_OPTIONS = [
  { value: "3m", label: "近三月" },
  { value: "6m", label: "近半年" },
  { value: "ytd", label: "今年" },
  { value: "1y", label: "近1年" },
  { value: "since_inception", label: "成立以来" },
  { value: "custom", label: "自定义" },
];

export function WealthOverviewSection({
  isActive,
  controller,
  recordsController,
  manualEntryController,
  accountSelectOptions,
}: {
  isActive: boolean;
  controller: ReturnType<typeof useWealthController>;
  recordsController: ReturnType<typeof useRecordsController>;
  manualEntryController: ReturnType<typeof useManualEntryController>;
  accountSelectOptions: AccountSelectOption[];
}) {
  const [historyOpen, setHistoryOpen] = useState(false);

  if (!isActive) return null;

  const {
    overviewError,
    overviewResult,
    curveError,
    curveResult,
    curveQuery,
    setCurveQuery,
    setSharedAssetFilters,
    toggleAssetFilter,
    refreshOverview,
    refreshCurve,
  } = controller;

  const wealthVisibility = {
    investment: curveQuery.include_investment === "true",
    cash: curveQuery.include_cash === "true",
    realEstate: curveQuery.include_real_estate === "true",
    liability: curveQuery.include_liability === "true",
  };
  const allAssetTypesSelected =
    wealthVisibility.investment && wealthVisibility.cash && wealthVisibility.realEstate && wealthVisibility.liability;
  const curveChangePct = isRecord(curveResult) ? readNumber(curveResult, "summary.change_pct") : undefined;
  const monthlyGrowth = computeMonthlyTotalAssetGrowthFromWealthCurve(curveResult);
  const heroBadgeText = monthlyGrowth
    ? `${formatSignedDeltaCentsShort(monthlyGrowth.deltaCents)} 较${formatMonthDayLabel(monthlyGrowth.baselineDate)}`
    : typeof curveChangePct === "number" && Number.isFinite(curveChangePct)
      ? `区间 ${formatPct(curveChangePct)}`
      : undefined;
  const heroBadgeTone: "good" | "warn" =
    (monthlyGrowth ? signedMetricTone(monthlyGrowth.deltaCents) : signedMetricTone(curveChangePct)) === "warn"
      ? "warn"
      : "good";

  const assetHistoryCount = isRecord(recordsController.assetsResult)
    ? readNumber(recordsController.assetsResult, "summary.count")
    : undefined;
  const hasAssetFilters = Boolean(
    recordsController.assetsQuery.asset_class ||
    recordsController.assetsQuery.account_id ||
    recordsController.assetsQuery.from ||
    recordsController.assetsQuery.to,
  );

  const handleToggleHistory = () => {
    const next = !historyOpen;
    setHistoryOpen(next);
    if (next) void recordsController.refreshAssets();
  };

  const handleResetAssetFilters = () => {
    recordsController.setAssetsQuery({
      limit: 50,
      from: "",
      to: "",
      asset_class: "",
      account_id: "",
    });
  };

  return (
    <div className="stack">
      <PageCover front title="财富总览" sub="净资产、结构与财富曲线">
        <div className="page-header-controls">
          <div className="segmented-control" role="group" aria-label="时间区间">
            {RANGE_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                className={`segmented-btn ${curveQuery.preset === opt.value ? "active" : ""}`}
                onClick={() => setCurveQuery((previous) => ({ ...previous, preset: opt.value }))}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </PageCover>

      <section
        className="card panel"
        onKeyDown={makeEnterToQueryHandler(async () => {
          await Promise.all([refreshOverview(), refreshCurve()]);
        })}
      >
        <div className="filter-toolbar-row">
          <div className="wealth-asset-chip-group" role="group" aria-label="资产类型筛选">
            <button
              type="button"
              className={`consumption-chip ${allAssetTypesSelected ? "active" : ""}`}
              onClick={() =>
                setSharedAssetFilters((previous) => ({
                  ...previous,
                  include_investment: "true",
                  include_cash: "true",
                  include_real_estate: "true",
                  include_liability: "true",
                }))
              }
            >
              全部资产
            </button>
            <button
              type="button"
              className={`consumption-chip ${wealthVisibility.investment ? "active" : ""}`}
              onClick={() => toggleAssetFilter("include_investment")}
            >
              <span className="chip-color-dot" style={{ background: "var(--chart-inv)" }} aria-hidden="true" />
              投资
            </button>
            <button
              type="button"
              className={`consumption-chip ${wealthVisibility.cash ? "active" : ""}`}
              onClick={() => toggleAssetFilter("include_cash")}
            >
              <span className="chip-color-dot" style={{ background: "var(--chart-cash)" }} aria-hidden="true" />
              现金
            </button>
            <button
              type="button"
              className={`consumption-chip ${wealthVisibility.realEstate ? "active" : ""}`}
              onClick={() => toggleAssetFilter("include_real_estate")}
            >
              <span className="chip-color-dot" style={{ background: "var(--chart-re)" }} aria-hidden="true" />
              不动产
            </button>
            <button
              type="button"
              className={`consumption-chip ${wealthVisibility.liability ? "active" : ""}`}
              onClick={() => toggleAssetFilter("include_liability")}
            >
              <span className="chip-color-dot" style={{ background: "var(--chart-debt)" }} aria-hidden="true" />
              负债
            </button>
          </div>
        </div>

        {curveQuery.preset === "custom" ? (
          <div className="wealth-filter-date-row">
            <label className="field">
              <span>开始日期</span>
              <DateInput
                value={curveQuery.from}
                onChange={(event) => setCurveQuery((previous) => ({ ...previous, from: event.target.value }))}
                type="date"
                placeholder="YYYY-MM-DD"
              />
            </label>
            <label className="field">
              <span>结束日期</span>
              <DateInput
                value={curveQuery.to}
                onChange={(event) => setCurveQuery((previous) => ({ ...previous, to: event.target.value }))}
                type="date"
                placeholder="YYYY-MM-DD"
              />
            </label>
          </div>
        ) : null}

        {overviewError ? <div className="inline-error" role="alert">{overviewError}</div> : null}
        {curveError ? <div className="inline-error" role="alert">{curveError}</div> : null}

        <WealthOverviewPreview
          data={overviewResult}
          visibility={wealthVisibility}
          heroBadgeText={heroBadgeText}
          heroBadgeTone={heroBadgeTone}
          formatCentsShort={formatCentsShort}
          isAmountPrivacyMasked={isAmountPrivacyMasked}
        />
        <WealthCurvePreview
          data={curveResult}
          visibility={wealthVisibility}
          PreviewStat={PreviewStat}
          formatCentsShort={formatCentsShort}
          formatPct={formatPct}
          signedMetricTone={signedMetricTone}
          formatSignedDeltaCentsShort={formatSignedDeltaCentsShort}
          formatMonthDayLabel={formatMonthDayLabel}
          computeMonthlyTotalAssetGrowthFromWealthCurve={computeMonthlyTotalAssetGrowthFromWealthCurve}
        />
      </section>

      <section className="card history-drawer-card">
        <button
          type="button"
          className="history-drawer-trigger"
          aria-expanded={historyOpen}
          onClick={handleToggleHistory}
        >
          <div className="history-drawer-heading">
            <div className="history-drawer-title-row">
              <h3>历史估值明细与修订</h3>
              {typeof assetHistoryCount === "number" ? (
                <span className="history-drawer-count-pill">共 {assetHistoryCount} 条</span>
              ) : null}
            </div>
            <span className="history-drawer-subtitle">查看、筛选、修正或删除现金、不动产与负债历史估值快照</span>
          </div>
          <span className="history-drawer-toggle-pill">
            <span>{historyOpen ? "收起" : "展开"}</span>
            <svg className="history-drawer-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m6 9 6 6 6-6" />
            </svg>
          </span>
        </button>

        {historyOpen ? (
          <div
            className="history-drawer-body"
            onKeyDown={makeEnterToQueryHandler(async () => {
              await recordsController.refreshAssets();
            })}
          >
            <div className="history-drawer-filter-bar">
              <div className="query-form-grid query-form-grid-compact">
                <label className="field">
                  <span>资产类型</span>
                  <select
                    value={recordsController.assetsQuery.asset_class ?? ""}
                    onChange={(event) => {
                      const nextClass = event.target.value as QueryAssetValuationsRequest["asset_class"];
                      recordsController.setAssetsQuery((previous) => {
                        const allowed = accountKindsForAssetClass(nextClass ?? "") ?? null;
                        const currentAcctId = `${previous.account_id ?? ""}`.trim();
                        const currentKind = accountSelectOptions.find((o) => o.account_id === currentAcctId)?.account_kind;
                        const keepAccount = !allowed || !currentAcctId || (currentKind ? allowed.includes(currentKind) : false);
                        return {
                          ...previous,
                          asset_class: nextClass,
                          account_id: keepAccount ? previous.account_id : "",
                        };
                      });
                    }}
                  >
                    <option value="">全部分类</option>
                    <option value="cash">现金</option>
                    <option value="real_estate">不动产</option>
                    <option value="liability">负债</option>
                  </select>
                </label>
                <label className="field">
                  <span>账户</span>
                  <AccountIdSelect
                    value={`${recordsController.assetsQuery.account_id ?? ""}`}
                    onChange={(value) => recordsController.setAssetsQuery((previous) => ({ ...previous, account_id: value }))}
                    options={accountSelectOptions}
                    kinds={accountKindsForAssetClass(recordsController.assetsQuery.asset_class ?? "") ?? undefined}
                    emptyLabel="全部账户"
                  />
                </label>
                <label className="field">
                  <span>开始日期</span>
                  <DateInput
                    value={`${recordsController.assetsQuery.from ?? ""}`}
                    onChange={(event) => recordsController.setAssetsQuery((previous) => ({ ...previous, from: event.target.value }))}
                    type="date"
                    placeholder="YYYY-MM-DD"
                  />
                </label>
                <label className="field">
                  <span>结束日期</span>
                  <DateInput
                    value={`${recordsController.assetsQuery.to ?? ""}`}
                    onChange={(event) => recordsController.setAssetsQuery((previous) => ({ ...previous, to: event.target.value }))}
                    type="date"
                    placeholder="YYYY-MM-DD"
                  />
                </label>
                <label className="field">
                  <span>显示条数</span>
                  <select
                    value={String(recordsController.assetsQuery.limit ?? 50)}
                    onChange={(event) =>
                      recordsController.setAssetsQuery((previous) => ({
                        ...previous,
                        limit: Number(event.target.value) || 50,
                      }))
                    }
                  >
                    <option value="50">最近 50 条</option>
                    <option value="100">最近 100 条</option>
                    <option value="200">最近 200 条</option>
                    <option value="500">最近 500 条</option>
                  </select>
                </label>
              </div>
              <div className="history-drawer-filter-actions">
                <span className="inline-hint">筛选条件变更后自动刷新，点击单行“修正”可修改日期、账户与金额</span>
                <div className="action-row">
                  {hasAssetFilters ? (
                    <button type="button" className="secondary-btn table-inline-btn" onClick={handleResetAssetFilters}>
                      重置筛选
                    </button>
                  ) : null}
                  <button
                    type="button"
                    className="secondary-btn table-inline-btn"
                    onClick={() => void recordsController.refreshAssets()}
                    disabled={recordsController.assetsBusy}
                  >
                    {recordsController.assetsBusy ? "刷新中..." : "刷新"}
                  </button>
                </div>
              </div>
            </div>

            {recordsController.assetsError ? <div className="inline-error">{recordsController.assetsError}</div> : null}

            <AssetValuationsPreview
              data={recordsController.assetsResult}
              deleteBusy={manualEntryController.assetDeleteBusy}
              deletingId={manualEntryController.deletingAssetId}
              formatCentsShort={formatCentsShort}
              PreviewStat={PreviewStat}
              SortableHeaderButton={SortableHeaderButton}
              nextSortState={nextSortState}
              compareSortValues={compareSortValues}
              onEditRow={(row) => manualEntryController.editAssetRow(row)}
              onDeleteRow={(id, row) => {
                const accountName =
                  (typeof row.account_name === "string" && row.account_name) ||
                  (typeof row.account_id === "string" ? row.account_id : "该记录");
                const snapshotDate = typeof row.snapshot_date === "string" ? row.snapshot_date : "-";
                if (!window.confirm(`确认删除资产估值记录？\n${accountName} · ${snapshotDate}`)) return;
                void manualEntryController.removeAssetValuation(id);
              }}
            />
          </div>
        ) : null}
      </section>
    </div>
  );
}
