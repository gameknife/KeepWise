import { describe, expect, it } from "vitest";

import { buildAnalysisMarkdown, type AnalysisExportOptions, type AnalysisExportProfile } from "./buildMarkdown";

const profile: AnalysisExportProfile = {
  personaSummary: "长期投资者",
  riskAppetite: "平衡",
  liquidityNeed: "保留应急金",
  investmentGoals: "长期增值",
  analysisAsk: "检查集中度",
  currency: "CNY",
};

const options: AnalysisExportOptions = {
  includeAmounts: true,
  includeConsumptionDetail: false,
  includeEmployerNames: false,
  includeAccountIds: false,
  roundAmountsToWan: false,
  includeJsonAppendix: false,
};

const payload = {
  generated_at: "2026-07-16T10:00:00+08:00",
  as_of: "2026-07-15",
  year: "2026",
  fire_withdrawal_rate: "0.03",
  wealth_overview: {
    summary: {
      as_of: "2026-07-15",
      investment_total_cents: 12_000_000,
      cash_total_cents: 3_000_000,
      real_estate_total_cents: 0,
      liability_total_cents: 0,
      gross_assets_total_cents: 15_000_000,
      net_asset_total_cents: 15_000_000,
    },
    rows: [
      { account_id: "secret-id", account_name: "证券账户", asset_class: "investment", value_cents: 12_000_000, snapshot_date: "2026-07-15", stale_days: 0 },
      { account_id: "sold-house", account_name: "已变现房产", asset_class: "real_estate", value_cents: 0, snapshot_date: "2026-06-01", stale_days: 44 },
    ],
  },
  investment_returns: {
    portfolio_since_inception: {
      range: { effective_from: "2025-01-01", effective_to: "2026-07-15" },
      metrics: {
        begin_assets_cents: 10_000_000,
        end_assets_cents: 12_000_000,
        net_flow_cents: 1_000_000,
        profit_cents: 1_000_000,
        return_rate_pct: "9.52%",
        annualized_rate_pct: "6.20%",
      },
    },
    drawdowns: {
      portfolio_since_inception: {
        max_drawdown: -0.0825,
        max_drawdown_pct_text: "-8.25%",
        peak_date: "2026-02-10",
        trough_date: "2026-04-03",
      },
    },
  },
  fire: {
    withdrawal_rate: 0.03,
    withdrawal_rate_pct_text: "3.00%",
    investable_assets: {
      investment_cents: 12_000_000,
      cash_cents: 3_000_000,
      total_cents: 15_000_000,
    },
    metrics: {
      coverage_years_text: "12.50 年",
      freedom_ratio_pct_text: "37.50%",
      required_assets_cents: 40_000_000,
      goal_gap_cents: -25_000_000,
      remaining_to_goal_cents: 25_000_000,
    },
  },
  budget_overview: {
    analysis_scope: { elapsed_months: 7 },
    budget: { monthly_total_cents: 100_000, annual_total_cents: 1_200_000, ytd_budget_cents: 700_000 },
    actual: { spent_total_cents: 600_000 },
    metrics: { usage_rate_pct_text: "50.00%", ytd_usage_rate_pct_text: "85.71%" },
  },
  budget_items: {
    rows: [{ name: "日常开销", monthly_amount_cents: 100_000, annual_amount_cents: 1_200_000, is_active: true }],
  },
  salary_income: {
    summary: { salary_total_cents: 1_400_000, housing_fund_total_cents: 200_000, total_income_cents: 1_600_000, months_with_salary: 7 },
    employers: [{ employer: "测试公司", tx_count: 7, amount_cents: 1_400_000 }],
    rows: [{ month_key: "2026-07", total_income_cents: 230_000 }],
  },
  consumption: {
    consumption_total_value: 6000,
    consumption_count: 42,
    needs_review_count: 0,
    excluded_consumption_count: 1,
    excluded_consumption_total_value: 500,
    categories: [{ category: "餐饮美食", amount: 2500, count: 20 }],
    months: [{ month: "2026-07", amount: 6000, count: 42 }],
  },
  account_notes: [{ account_id: "secret-id", holdings_text: "沪深300", risk_note: "波动", note_text: "长期核心仓位" }],
};

describe("buildAnalysisMarkdown", () => {
  it("emits FIRE withdrawal rate, drawdown, health summary, and all account note fields while filtering zeroed accounts", () => {
    const markdown = buildAnalysisMarkdown(payload, profile, options);
    expect(markdown).toContain("# KeepWise 个人财务分析快照");
    expect(markdown).toContain("3.00%");
    expect(markdown).toContain("33.3x");
    expect(markdown).toContain("37.50%");
    expect(markdown).toContain("400,000");
    expect(markdown).toContain("150,000");
    expect(markdown).toContain("250,000");
    expect(markdown).toContain("3.0%（当前设定）");
    expect(markdown).toContain("-8.25%");
    expect(markdown).toContain("12.50 年");
    expect(markdown).toContain("3.5%");
    expect(markdown).not.toContain("400,000.00");
    expect(markdown).toContain("餐饮美食");
    expect(markdown).toContain("长期核心仓位");
    expect(markdown).toContain("另有 1 个历史账户最新估值已归零");
    expect(markdown).not.toContain("已变现房产");
    expect(markdown).not.toContain("secret-id");
    expect(markdown).not.toContain("测试公司");
  });

  it("rounds compact amounts to whole 万 and keeps the raw JSON appendix precise", () => {
    const markdown = buildAnalysisMarkdown(payload, profile, {
      ...options,
      roundAmountsToWan: true,
      includeJsonAppendix: true,
    });
    expect(markdown).toContain("40 万");
    expect(markdown).not.toContain("40.0 万");
    expect(markdown).toContain('"max_drawdown": -0.0825');
  });

  it("uses amount buckets across all sections when exact amounts are hidden", () => {
    const markdown = buildAnalysisMarkdown(payload, profile, { ...options, includeAmounts: false });
    expect(markdown).toContain("金额分桶脱敏");
    expect(markdown).toContain("10-50 万");
    expect(markdown).toContain("3.00%");
    expect(markdown).not.toContain("120,000");
    expect(markdown).not.toContain("400,000");
    expect(markdown).not.toContain("2,500");
  });

  it("describes investable assets net of liabilities when FIRE deducts them", () => {
    const deducted = {
      ...payload,
      fire: {
        ...((payload as Record<string, unknown>).fire as Record<string, unknown> | undefined),
        deduct_liabilities: true,
        investable_assets: { total_cents: 12_000_000, investment_cents: 12_000_000, cash_cents: 3_000_000, deducted_liability_cents: 3_000_000 },
      },
    };
    const markdown = buildAnalysisMarkdown(deducted, profile, options);
    expect(markdown).toContain("可投资金融资产（已扣除负债）");
    expect(markdown).toContain("− 负债 30,000 元");
  });
});
