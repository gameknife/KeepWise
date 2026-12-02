import { useDebouncedAutoRun } from "../hooks/useDebouncedAutoRun";
import { type useAccountCatalogController } from "../features/accounts/useAccountCatalogController";
import { type useManualEntryController } from "../features/accounts/useManualEntryController";
import { type useBudgetController } from "../features/budget/useBudgetController";
import { type useConsumptionController } from "../features/consumption/useConsumptionController";
import { type useInvestmentController } from "../features/investment/useInvestmentController";
import { type useRecordsController } from "../features/records/useRecordsController";
import { type useWealthController } from "../features/wealth/useWealthController";
import { type ProductTabKey } from "../types/app";

type Inputs = {
  activeTab: ProductTabKey | null;
  loadHomeMetrics: boolean;
  ledgerVersion: number;
  fireWithdrawalRate: string;
  fireDeductLiabilities: boolean;
  accountCatalog: ReturnType<typeof useAccountCatalogController>;
  manualEntry: ReturnType<typeof useManualEntryController>;
  budget: ReturnType<typeof useBudgetController>;
  consumption: ReturnType<typeof useConsumptionController>;
  investment: ReturnType<typeof useInvestmentController>;
  records: ReturnType<typeof useRecordsController>;
  wealth: ReturnType<typeof useWealthController>;
};

export function useAppAutoRefresh(inputs: Inputs): void {
  const { activeTab, loadHomeMetrics, ledgerVersion, accountCatalog, manualEntry, budget, consumption, investment, records, wealth } = inputs;
  const isWealth = activeTab === "wealth-overview";
  const isReturn = activeTab === "return-analysis";
  const isConsumption = activeTab === "consumption-analysis";
  const isIncome = activeTab === "income-analysis";
  const isFire = activeTab === "budget-fire";
  const isData = activeTab === "data-management";

  useDebouncedAutoRun(accountCatalog.refreshSelectOptions, [ledgerVersion, activeTab], {
    enabled: isReturn || isWealth || isData,
    delayMs: 120,
  });
  useDebouncedAutoRun(
    accountCatalog.refresh,
    [ledgerVersion, accountCatalog.query.kind ?? "all", accountCatalog.query.keyword ?? "", accountCatalog.query.limit ?? 200],
    { enabled: isData, delayMs: 160 },
  );
  useDebouncedAutoRun(
    records.refreshInvestments,
    [
      ledgerVersion,
      records.investmentsQuery.limit ?? 50,
      records.investmentsQuery.from ?? "",
      records.investmentsQuery.to ?? "",
      records.investmentsQuery.source_type ?? "",
      records.investmentsQuery.account_id ?? "",
    ],
    { enabled: isReturn, delayMs: 200 },
  );
  useDebouncedAutoRun(
    records.refreshAssets,
    [ledgerVersion, records.assetsQuery.limit ?? 50, records.assetsQuery.from ?? "", records.assetsQuery.to ?? "", records.assetsQuery.asset_class ?? "", records.assetsQuery.account_id ?? ""],
    { enabled: isWealth, delayMs: 200 },
  );
  useDebouncedAutoRun(
    manualEntry.refreshInvestmentAssets,
    [manualEntry.investmentOpen ? "open" : "closed", `${manualEntry.investmentForm.account_id ?? ""}`],
    { enabled: manualEntry.investmentOpen, delayMs: 140 },
  );
  useDebouncedAutoRun(
    manualEntry.refreshAssetValue,
    [manualEntry.assetOpen ? "open" : "closed", manualEntry.assetForm.asset_class ?? "cash", `${manualEntry.assetForm.account_id ?? ""}`],
    { enabled: manualEntry.assetOpen, delayMs: 140 },
  );
  useDebouncedAutoRun(
    wealth.refreshOverview,
    [ledgerVersion, wealth.overviewQuery.include_investment ?? "true", wealth.overviewQuery.include_cash ?? "true", wealth.overviewQuery.include_real_estate ?? "true", wealth.overviewQuery.include_liability ?? "true"],
    { enabled: isWealth || loadHomeMetrics, delayMs: 160 },
  );
  useDebouncedAutoRun(
    wealth.refreshCurve,
    [ledgerVersion, wealth.curveQuery.preset ?? "ytd", wealth.curveQuery.from ?? "", wealth.curveQuery.to ?? "", wealth.curveQuery.include_investment ?? "true", wealth.curveQuery.include_cash ?? "true", wealth.curveQuery.include_real_estate ?? "true", wealth.curveQuery.include_liability ?? "true"],
    { enabled: isWealth, delayMs: 160 },
  );
  useDebouncedAutoRun(
    investment.refreshReturn,
    [ledgerVersion, investment.query.account_id, investment.query.preset, investment.query.from, investment.query.to],
    { enabled: isReturn || loadHomeMetrics, delayMs: 160 },
  );
  useDebouncedAutoRun(
    investment.refreshCurve,
    [ledgerVersion, investment.curveQuery.account_id, investment.curveQuery.preset, investment.curveQuery.from, investment.curveQuery.to],
    { enabled: isReturn, delayMs: 160 },
  );
  useDebouncedAutoRun(
    investment.refreshReturns,
    [ledgerVersion, investment.curveQuery.preset ?? "ytd", investment.curveQuery.from ?? "", investment.curveQuery.to ?? ""],
    { enabled: isReturn, delayMs: 160 },
  );
  useDebouncedAutoRun(consumption.refresh, [ledgerVersion, consumption.year], { enabled: isConsumption || loadHomeMetrics, delayMs: 160 });
  useDebouncedAutoRun(budget.refreshIncome, [ledgerVersion, budget.incomeQuery.year ?? ""], { enabled: isIncome || loadHomeMetrics, delayMs: 160 });
  useDebouncedAutoRun(budget.refreshItems, [ledgerVersion], { enabled: isFire, delayMs: 160 });
  useDebouncedAutoRun(budget.refreshOverview, [ledgerVersion, budget.overviewQuery.year ?? ""], { enabled: isFire, delayMs: 160 });
  useDebouncedAutoRun(budget.refreshReview, [ledgerVersion, budget.reviewQuery.year ?? ""], { enabled: isFire, delayMs: 160 });
  useDebouncedAutoRun(budget.refreshFire, [ledgerVersion, inputs.fireWithdrawalRate, inputs.fireDeductLiabilities], { enabled: isFire || loadHomeMetrics, delayMs: 160 });
}
