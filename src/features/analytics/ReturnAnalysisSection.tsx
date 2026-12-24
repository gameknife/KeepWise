import { useState } from "react";
import { formatCentsShort, formatRatePct, signedMetricTone } from "../../app/amountFormatting";
import { formatPresetLabel, makeEnterToQueryHandler } from "../../app/helpers";
import { type useManualEntryController } from "../accounts/useManualEntryController";
import { type useInvestmentController } from "../investment/useInvestmentController";
import { InvestmentCurvePreview } from "../records/InvestmentCurvePreview";
import { InvestmentReturnsPreview, InvestmentsListPreview } from "../records/RecordsPreviews";
import { type useRecordsController } from "../records/useRecordsController";
import { PrivacyPreviewStat as PreviewStat } from "../shared/PrivacyUi";
import { AccountIdSelect, DateInput, LineAreaChart, SortableHeaderButton, compareSortValues, nextSortState, type AccountSelectOption } from "../shared/UiPrimitives";
import { isRecord, readNumber } from "../../utils/value";
import { PageCover } from "../layout/PageCover";

const RANGE_OPTIONS = [
  { value: "3m", label: "近三月" },
  { value: "6m", label: "近半年" },
  { value: "ytd", label: "今年" },
  { value: "1y", label: "近1年" },
  { value: "3y", label: "近3年" },
  { value: "since_inception", label: "成立以来" },
  { value: "custom", label: "自定义" },
];

export function ReturnAnalysisSection({
  isActive,
  controller,
  recordsController,
  manualEntryController,
  accountSelectOptions,
  accountSelectOptionsLoading,
}: {
  isActive: boolean;
  controller: ReturnType<typeof useInvestmentController>;
  recordsController: ReturnType<typeof useRecordsController>;
  manualEntryController: ReturnType<typeof useManualEntryController>;
  accountSelectOptions: AccountSelectOption[];
  accountSelectOptionsLoading: boolean;
}) {
  const [historyOpen, setHistoryOpen] = useState(false);

  if (!isActive) return null;

  const {
    error: invError,
    result: invResult,
    batchError: invBatchError,
    batchResult: invBatchResult,
    curveError: invCurveError,
    curveResult: invCurveResult,
    curveBenchmarksBusy: invCurveBenchmarksBusy,
    curveQuery: invCurveQuery,
    setSharedQuery: setInvestmentAnalysisSharedQuery,
    refreshReturn: handleInvestmentReturnQuery,
    refreshReturns: handleInvestmentReturnsQuery,
    refreshCurve: handleInvestmentCurveQuery,
    retryBenchmarks: handleRetryInvestmentCurveBenchmarks,
  } = controller;

  const investmentHistoryCount = isRecord(recordsController.investmentsResult)
    ? readNumber(recordsController.investmentsResult, "summary.count")
    : undefined;
  const hasInvestmentFilters = Boolean(
    recordsController.investmentsQuery.account_id ||
    recordsController.investmentsQuery.source_type ||
    recordsController.investmentsQuery.from ||
    recordsController.investmentsQuery.to,
  );

  const handleToggleHistory = () => {
    const next = !historyOpen;
    setHistoryOpen(next);
    if (next) void recordsController.refreshInvestments();
  };

  const handleResetInvestmentFilters = () => {
    recordsController.setInvestmentsQuery({
      limit: 50,
      from: "",
      to: "",
      source_type: "",
      account_id: "",
    });
  };

  return (
    <div className="stack">
      <PageCover title="投资收益" sub="收益率、净值曲线与指数对比">
        <div className="page-header-controls">
          <div className="segmented-control" role="group" aria-label="收益区间">
            {RANGE_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                className={`segmented-btn ${invCurveQuery.preset === opt.value ? "active" : ""}`}
                onClick={() =>
                  setInvestmentAnalysisSharedQuery((previous) => ({
                    ...previous,
                    preset: opt.value,
                  }))
                }
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </PageCover>

      <section className="card panel panel-flat-content panel-return-analysis">
        <div
          className="query-form-grid query-form-grid-compact"
          onKeyDown={makeEnterToQueryHandler(async () => {
            await Promise.all([handleInvestmentReturnQuery(), handleInvestmentCurveQuery(), handleInvestmentReturnsQuery()]);
          })}
        >
          <label className="field">
            <span>投资账户</span>
            <AccountIdSelect
              value={invCurveQuery.account_id}
              onChange={(value) =>
                setInvestmentAnalysisSharedQuery((previous) => ({
                  ...previous,
                  account_id: value,
                }))
              }
              options={accountSelectOptions}
              kinds={["investment"]}
              includePortfolio
              portfolioLabel="投资组合（全部投资账户）"
              emptyLabel={accountSelectOptionsLoading ? "加载账户中..." : "请选择账户"}
              disabled={accountSelectOptionsLoading}
            />
          </label>
          {invCurveQuery.preset === "custom" ? (
            <>
              <label className="field">
                <span>开始日期</span>
                <DateInput
                  value={invCurveQuery.from}
                  onChange={(event) =>
                    setInvestmentAnalysisSharedQuery((previous) => ({
                      ...previous,
                      from: event.target.value,
                    }))
                  }
                  type="date"
                  placeholder="YYYY-MM-DD"
                />
              </label>
              <label className="field">
                <span>结束日期</span>
                <DateInput
                  value={invCurveQuery.to}
                  onChange={(event) =>
                    setInvestmentAnalysisSharedQuery((previous) => ({
                      ...previous,
                      to: event.target.value,
                    }))
                  }
                  type="date"
                  placeholder="YYYY-MM-DD"
                />
              </label>
            </>
          ) : null}
        </div>

        {invError ? <div className="inline-error" role="alert">{invError}</div> : null}
        {invCurveError ? <div className="inline-error" role="alert">{invCurveError}</div> : null}
        {invBatchError ? <div className="inline-error" role="alert">{invBatchError}</div> : null}

        <InvestmentCurvePreview
          data={invCurveResult}
          returnData={invResult}
          onRetryBenchmarks={handleRetryInvestmentCurveBenchmarks}
          benchmarkRetryBusy={invCurveBenchmarksBusy}
          formatCentsShort={formatCentsShort}
          formatRatePct={formatRatePct}
          signedMetricTone={signedMetricTone}
          PreviewStat={PreviewStat}
          LineAreaChart={LineAreaChart}
        />
        <InvestmentReturnsPreview
          data={invBatchResult}
          listOnly
          formatCentsShort={formatCentsShort}
          formatPresetLabel={formatPresetLabel}
          PreviewStat={PreviewStat}
          SortableHeaderButton={SortableHeaderButton}
          nextSortState={nextSortState}
          compareSortValues={compareSortValues}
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
              <h3>历史收益快照明细与修订</h3>
              {typeof investmentHistoryCount === "number" ? (
                <span className="history-drawer-count-pill">共 {investmentHistoryCount} 条</span>
              ) : null}
            </div>
            <span className="history-drawer-subtitle">查看、筛选、修正或删除投资账户历史资产快照与转入转出记录</span>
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
              await recordsController.refreshInvestments();
            })}
          >
            <div className="history-drawer-filter-bar">
              <div className="query-form-grid query-form-grid-compact">
                <label className="field">
                  <span>筛选账户</span>
                  <AccountIdSelect
                    value={`${recordsController.investmentsQuery.account_id ?? ""}`}
                    onChange={(value) => recordsController.setInvestmentsQuery((previous) => ({ ...previous, account_id: value }))}
                    options={accountSelectOptions}
                    kinds={["investment"]}
                    emptyLabel="全部投资账户"
                  />
                </label>
                <label className="field">
                  <span>数据来源</span>
                  <select
                    value={`${recordsController.investmentsQuery.source_type ?? ""}`}
                    onChange={(event) =>
                      recordsController.setInvestmentsQuery((previous) => ({
                        ...previous,
                        source_type: event.target.value,
                      }))
                    }
                  >
                    <option value="">全部来源</option>
                    <option value="manual">手动录入</option>
                    <option value="yzxy_csv">有知有行 CSV</option>
                    <option value="yzxy_xlsx">有知有行 Excel</option>
                  </select>
                </label>
                <label className="field">
                  <span>开始日期</span>
                  <DateInput
                    value={`${recordsController.investmentsQuery.from ?? ""}`}
                    onChange={(event) => recordsController.setInvestmentsQuery((previous) => ({ ...previous, from: event.target.value }))}
                    type="date"
                    placeholder="YYYY-MM-DD"
                  />
                </label>
                <label className="field">
                  <span>结束日期</span>
                  <DateInput
                    value={`${recordsController.investmentsQuery.to ?? ""}`}
                    onChange={(event) => recordsController.setInvestmentsQuery((previous) => ({ ...previous, to: event.target.value }))}
                    type="date"
                    placeholder="YYYY-MM-DD"
                  />
                </label>
                <label className="field">
                  <span>显示条数</span>
                  <select
                    value={String(recordsController.investmentsQuery.limit ?? 50)}
                    onChange={(event) =>
                      recordsController.setInvestmentsQuery((previous) => ({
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
                <span className="inline-hint">筛选条件变更后自动刷新，点击单行“修正”可修改快照日期、总资产与净转入</span>
                <div className="action-row">
                  {hasInvestmentFilters ? (
                    <button type="button" className="secondary-btn table-inline-btn" onClick={handleResetInvestmentFilters}>
                      重置筛选
                    </button>
                  ) : null}
                  <button
                    type="button"
                    className="secondary-btn table-inline-btn"
                    onClick={() => void recordsController.refreshInvestments()}
                    disabled={recordsController.investmentsBusy}
                  >
                    {recordsController.investmentsBusy ? "刷新中..." : "刷新"}
                  </button>
                </div>
              </div>
            </div>

            {recordsController.investmentsError ? <div className="inline-error">{recordsController.investmentsError}</div> : null}

            <InvestmentsListPreview
              data={recordsController.investmentsResult}
              deleteBusy={manualEntryController.deleteBusy}
              deletingId={manualEntryController.deletingId}
              formatCentsShort={formatCentsShort}
              PreviewStat={PreviewStat}
              SortableHeaderButton={SortableHeaderButton}
              nextSortState={nextSortState}
              compareSortValues={compareSortValues}
              onEditRow={(row) => manualEntryController.editRow(row)}
              onDeleteRow={(id, row) => {
                const accountName =
                  (typeof row.account_name === "string" && row.account_name) ||
                  (typeof row.account_id === "string" ? row.account_id : "该记录");
                const snapshotDate = typeof row.snapshot_date === "string" ? row.snapshot_date : "-";
                if (!window.confirm(`确认删除投资记录？\n${accountName} · ${snapshotDate}`)) return;
                void manualEntryController.removeInvestment(id);
              }}
            />
          </div>
        ) : null}
      </section>
    </div>
  );
}
