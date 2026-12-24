import { formatCentsShort, maskAmountValueByLabel, signedMetricTone } from "../../app/amountFormatting";
import { makeEnterToQueryHandler } from "../../app/helpers";
import { type AppSettings, type ProductTabKey } from "../../types/app";
import { readArray } from "../../utils/value";
import { BudgetItemsPreview, BudgetMonthlyReviewPreview, BudgetOverviewPreview, FireProgressPreview } from "../budget/BudgetFirePreviews";
import { type useBudgetController } from "../budget/useBudgetController";
import { ConsumptionOverviewPreview } from "../consumption/ConsumptionOverviewPreview";
import { type useConsumptionController } from "../consumption/useConsumptionController";
import { SalaryIncomeOverviewPreview } from "../income/SalaryIncomeOverviewPreview";
import {
  BasePreviewStat,
  BoolField,
  LineAreaChart,
  SortableHeaderButton,
  compareSortValues,
  nextSortState,
} from "../shared/UiPrimitives";
import { PageCover } from "./PageCover";

function PreviewStat({ label, value, tone = "default" }: { label: string; value: string | number; tone?: "default" | "good" | "warn" }) {
  return <BasePreviewStat label={label} value={value} tone={tone} valueFormatter={maskAmountValueByLabel} />;
}

export function WorkspaceContentPanels({
  activeTab,
  consumptionController,
  budgetController,
  appSettings,
}: {
  activeTab: ProductTabKey;
  consumptionController: ReturnType<typeof useConsumptionController>;
  budgetController: ReturnType<typeof useBudgetController>;
  appSettings: AppSettings;
}) {
  const {
    error: consumptionOverviewError,
    result: consumptionOverviewResult,
    year: consumptionYear,
    setYear: setConsumptionYear,
    excludeTransaction: handleConsumptionExcludeTransaction,
    confirmReview: handleConsumptionConfirmReview,
    changeMerchantCategory: handleConsumptionMerchantCategoryChange,
    categoryUpdatingMerchant: consumptionCategoryUpdatingMerchant,
  } = consumptionController;

  const {
    currentYearText,
    yearOptions: budgetYearOptions,
    itemsError: budgetItemsError,
    itemsResult: budgetItemsResult,
    itemUpsertBusy: budgetItemUpsertBusy,
    itemUpsertError: budgetItemUpsertError,
    itemDeleteBusy: budgetItemDeleteBusy,
    itemDeleteError: budgetItemDeleteError,
    itemCreateOpen: budgetItemCreateOpen,
    openItemCreateModal: openBudgetItemCreateModal,
    closeItemCreateModal: closeBudgetItemCreateModal,
    itemDeletingRowId: budgetItemDeletingRowId,
    itemForm: budgetItemForm,
    setItemForm: setBudgetItemForm,
    upsertItem: handleUpsertMonthlyBudgetItem,
    deleteItem: handleDeleteMonthlyBudgetItem,
    overviewError: budgetOverviewError,
    overviewResult: budgetOverviewResult,
    overviewQuery: budgetOverviewQuery,
    setOverviewQuery: setBudgetOverviewQuery,
    refreshOverview: handleBudgetOverviewQuery,
    reviewError: budgetReviewError,
    reviewResult: budgetReviewResult,
    reviewQuery: budgetReviewQuery,
    setReviewQuery: setBudgetReviewQuery,
    refreshReview: handleBudgetMonthlyReviewQuery,
    fireError: fireProgressError,
    fireResult: fireProgressResult,
    incomeError: salaryIncomeError,
    incomeResult: salaryIncomeResult,
    incomeQuery: salaryIncomeQuery,
    setIncomeQuery: setSalaryIncomeQuery,
  } = budgetController;

  if (activeTab === "consumption-analysis") {
    const consumptionYears = readArray(consumptionOverviewResult, "available_years").filter(
      (year): year is string => typeof year === "string" && year.length === 4,
    );
    return (
      <div className="stack">
        <PageCover title="消费分析" sub="分类结构、趋势与交易明细">
          {consumptionYears.length > 0 ? (
            <label className="inline-year-picker">
              <span>年份</span>
              <select value={consumptionYear} onChange={(event) => setConsumptionYear(event.target.value)}>
                <option value="">全部</option>
                {consumptionYears.map((year) => (
                  <option key={year} value={year}>{year}年</option>
                ))}
              </select>
            </label>
          ) : null}
        </PageCover>
        <section className="card panel panel-flat-content panel-consumption-analysis">
          {consumptionOverviewError ? <div className="inline-error" role="alert">{consumptionOverviewError}</div> : null}
          <ConsumptionOverviewPreview
            key={consumptionYear}
            data={consumptionOverviewResult}
            appSettings={appSettings}
            flat
            formatCentsShort={formatCentsShort}
            PreviewStat={PreviewStat}
            LineAreaChart={LineAreaChart}
            SortableHeaderButton={SortableHeaderButton}
            nextSortState={nextSortState}
            compareSortValues={compareSortValues}
            onExcludeTransaction={handleConsumptionExcludeTransaction}
            onConfirmTransactionReview={handleConsumptionConfirmReview}
            onMerchantCategoryChange={handleConsumptionMerchantCategoryChange}
            merchantCategoryUpdatingMerchant={consumptionCategoryUpdatingMerchant}
          />
        </section>
      </div>
    );
  }

  if (activeTab === "income-analysis") {
    return (
      <div className="stack">
        <PageCover title="收入分析" sub="工资与公积金趋势">
          <label className="inline-year-picker">
            <span>年份</span>
            <select
              value={`${salaryIncomeQuery.year ?? currentYearText}`}
              onChange={(event) => setSalaryIncomeQuery((previous) => ({ ...previous, year: event.target.value }))}
            >
              {budgetYearOptions.map((year: string) => (
                <option key={year} value={year}>{year}年</option>
              ))}
            </select>
          </label>
        </PageCover>

        <section className="card panel panel-flat-content panel-income-analysis">
          {salaryIncomeError ? <div className="inline-error" role="alert">{salaryIncomeError}</div> : null}
          <SalaryIncomeOverviewPreview
            data={salaryIncomeResult}
            formatCentsShort={formatCentsShort}
            PreviewStat={PreviewStat}
            LineAreaChart={LineAreaChart}
            SortableHeaderButton={SortableHeaderButton}
            nextSortState={nextSortState}
            compareSortValues={compareSortValues}
          />
        </section>
      </div>
    );
  }

  if (activeTab === "budget-fire") {
    return (
      <div className="stack">
        <PageCover title="FIRE进度" sub="财务自由度与年度预算复盘">
          <label className="inline-year-picker">
            <span>预算年份</span>
            <select
              value={`${budgetOverviewQuery.year ?? budgetReviewQuery.year ?? currentYearText}`}
              onChange={(event) => {
                const nextYear = event.target.value;
                setBudgetOverviewQuery((previous) => ({ ...previous, year: nextYear }));
                setBudgetReviewQuery((previous) => ({ ...previous, year: nextYear }));
              }}
            >
              {budgetYearOptions.map((year: string) => (
                <option key={year} value={year}>{year}年</option>
              ))}
            </select>
          </label>
        </PageCover>

        <section className="card panel panel-flat-content panel-fire-progress">
          {fireProgressError ? <div className="inline-error" role="alert">{fireProgressError}</div> : null}
          <FireProgressPreview
            data={fireProgressResult}
            flat
            PreviewStat={PreviewStat}
            formatCentsShort={formatCentsShort}
          />
        </section>

        <section
          className="card panel panel-flat-content"
          onKeyDown={makeEnterToQueryHandler(async () => {
            await Promise.all([handleBudgetOverviewQuery(), handleBudgetMonthlyReviewQuery()]);
          })}
        >
          {budgetOverviewError ? <div className="inline-error" role="alert">{budgetOverviewError}</div> : null}
          {budgetReviewError ? <div className="inline-error" role="alert">{budgetReviewError}</div> : null}
          <BudgetOverviewPreview
            data={budgetOverviewResult}
            flat
            PreviewStat={PreviewStat}
            formatCentsShort={formatCentsShort}
            signedMetricTone={signedMetricTone}
          />
          <BudgetMonthlyReviewPreview
            data={budgetReviewResult}
            flat
            SortableHeaderButton={SortableHeaderButton}
            formatCentsShort={formatCentsShort}
            nextSortState={nextSortState}
            compareSortValues={compareSortValues}
          />
        </section>

        <section className="card panel">
          <div className="panel-header-inline">
            <h3>月度预算项</h3>
            <button type="button" className="secondary-btn table-inline-btn" onClick={openBudgetItemCreateModal} disabled={budgetItemUpsertBusy}>
              + 新建预算项
            </button>
          </div>
          {budgetItemsError ? <div className="inline-error" role="alert">{budgetItemsError}</div> : null}
          {budgetItemDeleteError ? <div className="inline-error" role="alert">{budgetItemDeleteError}</div> : null}
          {budgetItemUpsertError && !budgetItemCreateOpen ? <div className="inline-error" role="alert">{budgetItemUpsertError}</div> : null}

          <BudgetItemsPreview
            data={budgetItemsResult}
            deleteBusy={budgetItemDeleteBusy}
            deletingItemId={budgetItemDeletingRowId}
            SortableHeaderButton={SortableHeaderButton}
            formatCentsShort={formatCentsShort}
            nextSortState={nextSortState}
            compareSortValues={compareSortValues}
            onDeleteRow={(id: string, name: string) => {
              if (!window.confirm(`确认删除预算项「${name}」？`)) return;
              void handleDeleteMonthlyBudgetItem(id);
            }}
          />

          {budgetItemCreateOpen ? (
            <div className="kw-modal-overlay" role="presentation" onClick={closeBudgetItemCreateModal}>
              <div
                className="kw-modal-card"
                role="dialog"
                aria-modal="true"
                aria-labelledby="budget-item-create-modal-title"
                onClick={(event) => event.stopPropagation()}
              >
                <div className="kw-modal-head">
                  <h3>新建预算项</h3>
                  <button type="button" className="secondary-btn table-inline-btn" onClick={closeBudgetItemCreateModal} disabled={budgetItemUpsertBusy}>
                    ×
                  </button>
                </div>

                <div className="query-form-grid query-form-grid-compact">
                  <label className="field">
                    <span>预算项名称</span>
                    <input
                      autoFocus
                      value={`${budgetItemForm.name ?? ""}`}
                      onChange={(event) => setBudgetItemForm((previous) => ({ ...previous, id: "", name: event.target.value }))}
                      placeholder="如：日常开销"
                    />
                  </label>
                  <label className="field">
                    <span>月预算金额（元）</span>
                    <input
                      value={`${budgetItemForm.monthly_amount ?? ""}`}
                      onChange={(event) => setBudgetItemForm((previous) => ({ ...previous, monthly_amount: event.target.value }))}
                      placeholder="3000.00"
                    />
                  </label>
                  <label className="field">
                    <span>排序</span>
                    <input
                      value={`${budgetItemForm.sort_order ?? ""}`}
                      onChange={(event) => setBudgetItemForm((previous) => ({ ...previous, sort_order: event.target.value }))}
                      placeholder="1000"
                    />
                  </label>
                  <BoolField
                    label="是否启用"
                    value={budgetItemForm.is_active ?? "true"}
                    onChange={(value) => setBudgetItemForm((previous) => ({ ...previous, is_active: value }))}
                  />
                </div>

                {budgetItemUpsertError ? <div className="inline-error" role="alert">{budgetItemUpsertError}</div> : null}

                <div className="db-actions">
                  <button
                    type="button"
                    className="primary-btn"
                    onClick={() => void handleUpsertMonthlyBudgetItem()}
                    disabled={
                      budgetItemUpsertBusy ||
                      !`${budgetItemForm.name ?? ""}`.trim() ||
                      !`${budgetItemForm.monthly_amount ?? ""}`.trim()
                    }
                  >
                    {budgetItemUpsertBusy ? "保存中..." : "保存预算项"}
                  </button>
                </div>
              </div>
            </div>
          ) : null}
        </section>
      </div>
    );
  }

  return null;
}
