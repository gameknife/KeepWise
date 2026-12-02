import { formatCentsYuanText, formatRoundedAmount } from "../../app/amountFormatting";
import { readArray, readNumber, readPath, readString } from "../../utils/value";

export type AnalysisExportProfile = {
  personaSummary: string;
  riskAppetite: "保守" | "平衡" | "进取";
  liquidityNeed: string;
  investmentGoals: string;
  analysisAsk: string;
  currency: string;
};

export type AnalysisExportOptions = {
  includeAmounts: boolean;
  includeConsumptionDetail: boolean;
  includeEmployerNames: boolean;
  includeAccountIds: boolean;
  roundAmountsToWan: boolean;
  includeJsonAppendix: boolean;
};

type NoteMap = Record<string, { holdings_text?: string; risk_note?: string; note_text?: string }>;

const ASSET_CLASS_LABELS: Record<string, string> = {
  investment: "投资",
  cash: "现金",
  real_estate: "不动产",
  liability: "负债",
};

function escapeCell(value: unknown): string {
  const text = `${value ?? ""}`.trim();
  if (!text) return "-";
  return text.replace(/\|/g, "\\|").replace(/\n/g, "<br>");
}

function centsAt(root: unknown, path: string): number | undefined {
  const value = readNumber(root, path);
  return typeof value === "number" && Number.isFinite(value) ? value : undefined;
}

function yuanToCents(root: unknown, path: string): number | undefined {
  const value = readNumber(root, path);
  return typeof value === "number" && Number.isFinite(value) ? Math.round(value * 100) : undefined;
}

function formatAmount(cents: number | undefined, options: AnalysisExportOptions): string {
  if (typeof cents !== "number" || !Number.isFinite(cents)) return "-";
  const sign = cents < 0 ? "-" : "";
  const absCents = Math.abs(cents);
  if (!options.includeAmounts) {
    const yuan = absCents / 100;
    if (yuan >= 5_000_000) return `${sign}>= 500 万`;
    if (yuan >= 1_000_000) return `${sign}100-500 万`;
    if (yuan >= 500_000) return `${sign}50-100 万`;
    if (yuan >= 100_000) return `${sign}10-50 万`;
    return `${sign}< 10 万`;
  }
  if (options.roundAmountsToWan) {
    return `${formatRoundedAmount(cents / 1_000_000)} 万`;
  }
  return formatCentsYuanText(cents);
}

function formatSignedAmount(cents: number | undefined, options: AnalysisExportOptions): string {
  if (typeof cents !== "number" || !Number.isFinite(cents)) return "-";
  const base = formatAmount(cents, options);
  return cents > 0 && base !== "0" && base !== "0 万" ? `+${base}` : base;
}

function percent(part: number | undefined, total: number | undefined, digits = 1): string {
  if (
    typeof part !== "number" ||
    typeof total !== "number" ||
    !Number.isFinite(part) ||
    !Number.isFinite(total) ||
    total === 0
  ) {
    return "-";
  }
  return `${((part / total) * 100).toFixed(digits)}%`;
}

function resolveFireRate(payload: unknown): number | undefined {
  const numeric = readNumber(payload, "fire.withdrawal_rate");
  if (typeof numeric === "number" && Number.isFinite(numeric) && numeric > 0 && numeric < 1) {
    return numeric;
  }
  const raw = readString(payload, "fire_withdrawal_rate");
  if (!raw) return undefined;
  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed > 0 && parsed < 1 ? parsed : undefined;
}

function formatFireRatePct(payload: unknown): string {
  const text = readString(payload, "fire.withdrawal_rate_pct_text");
  if (text) return text;
  const rate = resolveFireRate(payload);
  return typeof rate === "number" ? `${(rate * 100).toFixed(2)}%` : "-";
}

function noteMapFromPayload(payload: unknown): NoteMap {
  const notes: NoteMap = {};
  for (const item of readArray(payload, "account_notes")) {
    const accountId = readString(item, "account_id");
    if (!accountId) continue;
    notes[accountId] = {
      holdings_text: readString(item, "holdings_text") ?? "",
      risk_note: readString(item, "risk_note") ?? "",
      note_text: readString(item, "note_text") ?? "",
    };
  }
  return notes;
}

function markdownTable(headers: string[], rows: string[][], emptyText: string, leftAlignIndices: number[] = [0]): string {
  if (rows.length === 0) return emptyText;
  const leftSet = new Set(leftAlignIndices);
  const align = headers.map((_, idx) => (leftSet.has(idx) ? "---" : "---:"));
  return [
    `| ${headers.join(" | ")} |`,
    `| ${align.join(" | ")} |`,
    ...rows.map((row) => `| ${row.map(escapeCell).join(" | ")} |`),
  ].join("\n");
}

function coreHealthLines(payload: unknown, options: AnalysisExportOptions): string[] {
  const investment = centsAt(payload, "wealth_overview.summary.investment_total_cents") ?? 0;
  const cash = centsAt(payload, "wealth_overview.summary.cash_total_cents") ?? 0;
  const realEstate = centsAt(payload, "wealth_overview.summary.real_estate_total_cents") ?? 0;
  const liability = centsAt(payload, "wealth_overview.summary.liability_total_cents") ?? 0;
  const grossAssets =
    centsAt(payload, "wealth_overview.summary.gross_assets_total_cents") ??
    centsAt(payload, "wealth_overview.summary.wealth_total_cents") ??
    investment + cash + realEstate;
  const netAsset = centsAt(payload, "wealth_overview.summary.net_asset_total_cents") ?? grossAssets - liability;
  const investable = investment + cash;

  const year = readString(payload, "year") ?? "-";
  const totalIncome = centsAt(payload, "salary_income.summary.total_income_cents");
  const monthsWithSalary = readNumber(payload, "salary_income.summary.months_with_salary") ?? 0;
  const consumptionTotal = yuanToCents(payload, "consumption.consumption_total_value");
  const consumptionMonths = readArray(payload, "consumption.months").length;
  const monthlyAvgSpend =
    typeof consumptionTotal === "number" && consumptionMonths > 0
      ? Math.round(consumptionTotal / consumptionMonths)
      : undefined;
  const monthlyBudget = centsAt(payload, "budget_overview.budget.monthly_total_cents");

  const cashRunwayBySpend =
    typeof monthlyAvgSpend === "number" && monthlyAvgSpend > 0 ? `${(cash / monthlyAvgSpend).toFixed(1)} 个月` : "-";
  const cashRunwayByBudget =
    typeof monthlyBudget === "number" && monthlyBudget > 0 ? `${(cash / monthlyBudget).toFixed(1)} 个月` : "-";

  const cashflowSurplus =
    typeof totalIncome === "number" && typeof consumptionTotal === "number" ? totalIncome - consumptionTotal : undefined;
  const savingsRate =
    typeof cashflowSurplus === "number" && typeof totalIncome === "number" && totalIncome > 0
      ? `${((cashflowSurplus / totalIncome) * 100).toFixed(1)}%`
      : "-";

  const activeInvRows = readArray(payload, "wealth_overview.rows")
    .filter((row) => readString(row, "asset_class") === "investment")
    .map((row) => ({
      name: readString(row, "account_name") ?? readString(row, "account_id") ?? "-",
      value: centsAt(row, "value_cents") ?? 0,
    }))
    .filter((row) => row.value > 0)
    .sort((a, b) => b.value - a.value);

  const top1Inv = activeInvRows[0];
  const top3InvSum = activeInvRows.slice(0, 3).reduce((acc, item) => acc + item.value, 0);
  const concentrationText =
    top1Inv && investment > 0
      ? `最大单一账户「${top1Inv.name}」占投资组合 ${percent(top1Inv.value, investment)}（占净资产 ${percent(top1Inv.value, netAsset)}）；前 ${Math.min(3, activeInvRows.length)} 大投资账户合计占投资组合 ${percent(top3InvSum, investment)}`
      : "暂无活跃投资账户";

  const staleAccounts = readArray(payload, "wealth_overview.rows")
    .filter((row) => (centsAt(row, "value_cents") ?? 0) !== 0 && (readNumber(row, "stale_days") ?? 0) > 30)
    .map((row) => `${readString(row, "account_name") ?? readString(row, "account_id") ?? "-"}（${readNumber(row, "stale_days")}天）`);

  const swrText = formatFireRatePct(payload);
  const freedomText = readString(payload, "fire.metrics.freedom_ratio_pct_text") ?? "-";
  const coverageText = readString(payload, "fire.metrics.coverage_years_text") ?? "-";

  return [
    `- **资产负债概览**：总资产 ${formatAmount(grossAssets, options)} 元｜净资产 ${formatAmount(netAsset, options)} 元｜可投资产（投资+现金）${formatAmount(investable, options)} 元｜总负债 ${formatAmount(liability, options)} 元`,
    `- **杠杆与配置比率**：资产负债率 ${percent(liability, grossAssets)}｜可投资产占总资产 ${percent(investable, grossAssets)}｜投资占可投资产 ${percent(investment, investable)}（现金占可投资产 ${percent(cash, investable)}）`,
    `- **流动性安全垫**：当前现金可覆盖实际月均消费 ${cashRunwayBySpend}（按月预算计 ${cashRunwayByBudget}）`,
    `- **${year} 年现金流与储蓄率**：账面总收入 ${formatAmount(totalIncome, options)} 元（${monthsWithSalary}个月有入账）− 累计消费 ${formatAmount(consumptionTotal, options)} 元（${consumptionMonths}个月有记录）= 净结余 ${formatSignedAmount(cashflowSurplus, options)} 元，表观储蓄率 ${savingsRate}`,
    `- **FIRE 自由度摘要**：按当前设定 **${swrText} 安全提取率**，自由度 **${freedomText}**，资金覆盖年限 ${coverageText}`,
    `- **投资账户集中度**：${concentrationText}`,
    `- **数据新鲜度检查**：${staleAccounts.length > 0 ? `有 ${staleAccounts.length} 个活跃账户超过 30 天未更新：${staleAccounts.join("、")}` : "全部活跃账户快照均在 30 天内更新"}`,
  ];
}

function wealthSummaryRows(payload: unknown, options: AnalysisExportOptions): string[][] {
  const investment = centsAt(payload, "wealth_overview.summary.investment_total_cents");
  const cash = centsAt(payload, "wealth_overview.summary.cash_total_cents");
  const realEstate = centsAt(payload, "wealth_overview.summary.real_estate_total_cents");
  const liability = centsAt(payload, "wealth_overview.summary.liability_total_cents");
  const grossAssets =
    centsAt(payload, "wealth_overview.summary.gross_assets_total_cents") ??
    centsAt(payload, "wealth_overview.summary.wealth_total_cents") ??
    (typeof investment === "number" || typeof cash === "number" || typeof realEstate === "number"
      ? (investment ?? 0) + (cash ?? 0) + (realEstate ?? 0)
      : undefined);
  const netAsset = centsAt(payload, "wealth_overview.summary.net_asset_total_cents");
  const investable =
    typeof investment === "number" || typeof cash === "number" ? (investment ?? 0) + (cash ?? 0) : undefined;
  const asOf = readString(payload, "wealth_overview.summary.as_of") ?? readString(payload, "as_of") ?? "-";

  return [
    ["投资", formatAmount(investment, options), percent(investment, grossAssets), percent(investment, netAsset), asOf],
    ["现金", formatAmount(cash, options), percent(cash, grossAssets), percent(cash, netAsset), asOf],
    ["不动产", formatAmount(realEstate, options), percent(realEstate, grossAssets), percent(realEstate, netAsset), asOf],
    ["**总资产**", `**${formatAmount(grossAssets, options)}**`, "100.0%", percent(grossAssets, netAsset), asOf],
    ["**可投资产（投资+现金）**", `**${formatAmount(investable, options)}**`, percent(investable, grossAssets), percent(investable, netAsset), asOf],
    ["总负债", formatAmount(liability, options), percent(liability, grossAssets), percent(liability, netAsset), asOf],
    ["**净资产**", `**${formatAmount(netAsset, options)}**`, percent(netAsset, grossAssets), "100.0%", asOf],
  ];
}

function accountRows(
  payload: unknown,
  assetClass: string,
  notes: NoteMap,
  options: AnalysisExportOptions,
): { rows: string[][]; zeroedCount: number } {
  const netAsset = centsAt(payload, "wealth_overview.summary.net_asset_total_cents");
  const classRows = readArray(payload, "wealth_overview.rows").filter(
    (row) => readString(row, "asset_class") === assetClass,
  );
  let zeroedCount = 0;
  const activeRows: string[][] = [];
  for (const row of classRows) {
    const valueCents = centsAt(row, "value_cents");
    if (valueCents === 0) {
      zeroedCount += 1;
      continue;
    }
    const accountId = readString(row, "account_id") ?? "";
    const account = options.includeAccountIds
      ? `${readString(row, "account_name") ?? accountId} (${accountId})`
      : readString(row, "account_name") ?? accountId;
    activeRows.push([
      account,
      formatAmount(valueCents, options),
      percent(valueCents, netAsset),
      readString(row, "snapshot_date") ?? "-",
      `${readNumber(row, "stale_days") ?? 0}`,
      notes[accountId]?.holdings_text ?? "",
      notes[accountId]?.risk_note ?? "",
      notes[accountId]?.note_text ?? "",
    ]);
  }
  return { rows: activeRows, zeroedCount };
}

function sampledCurveRows(payload: unknown, options: AnalysisExportOptions): string[][] {
  const rows = readArray(payload, "wealth_curve.rows");
  const picked =
    rows.length <= 16
      ? rows
      : (() => {
          const step = Math.max(1, Math.floor(rows.length / 14));
          const list = rows.filter((_, idx) => idx === 0 || idx === rows.length - 1 || idx % step === 0);
          return list.length > 16 ? [...list.slice(0, 15), rows[rows.length - 1]] : list;
        })();

  return picked.map((row) => [
    readString(row, "snapshot_date") ?? "-",
    formatAmount(centsAt(row, "investment_total_cents"), options),
    formatAmount(centsAt(row, "cash_total_cents"), options),
    formatAmount(centsAt(row, "real_estate_total_cents"), options),
    formatAmount(centsAt(row, "liability_total_cents"), options),
    formatAmount(centsAt(row, "net_asset_total_cents"), options),
    formatSignedAmount(
      centsAt(row, "net_asset_net_growth_cents") ?? centsAt(row, "wealth_net_growth_cents"),
      options,
    ),
  ]);
}

function formatDrawdownCell(payload: unknown, key: string): string {
  const pctText = readString(payload, `investment_returns.drawdowns.${key}.max_drawdown_pct_text`);
  if (!pctText || pctText === "-") return "-";
  const peak = readString(payload, `investment_returns.drawdowns.${key}.peak_date`);
  const trough = readString(payload, `investment_returns.drawdowns.${key}.trough_date`);
  if (peak && trough) {
    return `${pctText} (${peak.slice(2)}→${trough.slice(2)})`;
  }
  return pctText;
}

function portfolioReturnRows(payload: unknown, options: AnalysisExportOptions): string[][] {
  return [
    ["今年以来 (YTD)", "portfolio_ytd"],
    ["近 1 年", "portfolio_1y"],
    ["近 3 年", "portfolio_3y"],
    ["成立以来", "portfolio_since_inception"],
  ].map(([label, key]) => {
    const metricsRoot = `investment_returns.${key}.metrics`;
    const rangeRoot = `investment_returns.${key}.range`;
    const from = readString(payload, `${rangeRoot}.effective_from`);
    const to = readString(payload, `${rangeRoot}.effective_to`);
    const effectiveRange = from && to ? `${from} ~ ${to}` : "-";
    return [
      label,
      effectiveRange,
      formatAmount(centsAt(payload, `${metricsRoot}.begin_assets_cents`), options),
      formatAmount(centsAt(payload, `${metricsRoot}.end_assets_cents`), options),
      formatSignedAmount(centsAt(payload, `${metricsRoot}.net_flow_cents`), options),
      formatSignedAmount(centsAt(payload, `${metricsRoot}.profit_cents`), options),
      readString(payload, `${metricsRoot}.return_rate_pct`) ?? "-",
      readString(payload, `${metricsRoot}.annualized_rate_pct`) ?? "-",
      formatDrawdownCell(payload, key),
    ];
  });
}

function accountReturnRows(payload: unknown, options: AnalysisExportOptions): string[][] {
  const netAsset = centsAt(payload, "wealth_overview.summary.net_asset_total_cents");
  const invTotal = centsAt(payload, "wealth_overview.summary.investment_total_cents");

  const byId1y = new Map<string, string>();
  for (const row of readArray(payload, "investment_returns.accounts_1y.rows")) {
    const id = readString(row, "account_id");
    const pct = readString(row, "return_rate_pct");
    if (id && pct) byId1y.set(id, pct);
  }
  const byIdYtd = new Map<string, string>();
  for (const row of readArray(payload, "investment_returns.accounts_ytd.rows")) {
    const id = readString(row, "account_id");
    const pct = readString(row, "return_rate_pct");
    if (id && pct) byIdYtd.set(id, pct);
  }

  return readArray(payload, "investment_returns.accounts_since_inception.rows").map((row) => {
    const id = readString(row, "account_id") ?? "";
    const name = (readString(row, "account_name") ?? id) || "-";
    const from = readString(row, "effective_from");
    const to = readString(row, "effective_to");
    const rangeText = from && to ? `${from.slice(0, 7)}~${to.slice(0, 7)}` : "-";
    const endAssets = centsAt(row, "end_assets_cents");
    const sinceRet = readString(row, "return_rate_pct") ?? "-";
    const annRet = readString(row, "annualized_rate_pct") ?? "-";
    const ret1y = byId1y.get(id) ?? "-";
    const retYtd = byIdYtd.get(id) ?? "-";
    return [
      name,
      rangeText,
      formatAmount(endAssets, options),
      percent(endAssets, invTotal),
      percent(endAssets, netAsset),
      formatSignedAmount(centsAt(row, "net_flow_cents"), options),
      formatSignedAmount(centsAt(row, "profit_cents"), options),
      `${sinceRet} / ${annRet}`,
      `${ret1y} / ${retYtd}`,
    ];
  });
}

function incomeLines(payload: unknown, options: AnalysisExportOptions): string[] {
  const year = readString(payload, "year") ?? "-";
  const salaryTotal = centsAt(payload, "salary_income.summary.salary_total_cents");
  const fundTotal = centsAt(payload, "salary_income.summary.housing_fund_total_cents");
  const totalIncome = centsAt(payload, "salary_income.summary.total_income_cents");
  const monthsWithSalary = readNumber(payload, "salary_income.summary.months_with_salary") ?? 0;
  const monthlyAvg =
    typeof totalIncome === "number" && monthsWithSalary > 0 ? Math.round(totalIncome / monthsWithSalary) : undefined;

  const prevYear = readString(payload, "prior_year_summary.year");
  const prevIncome = centsAt(payload, "prior_year_summary.total_income_cents");
  const yoyText =
    prevYear && typeof totalIncome === "number" && typeof prevIncome === "number" && prevIncome > 0
      ? `（对比 ${prevYear} 全年 ${formatAmount(prevIncome, options)} 元，${(((totalIncome - prevIncome) / prevIncome) * 100 >= 0 ? "+" : "")}${(((totalIncome - prevIncome) / prevIncome) * 100).toFixed(1)}%）`
      : "";

  const employers = readArray(payload, "salary_income.employers").map((item, idx) => {
    const name = options.includeEmployerNames
      ? readString(item, "employer") ?? "未知雇主"
      : `雇主 ${String.fromCharCode(65 + idx)}`;
    const amount = formatAmount(centsAt(item, "amount_cents"), options);
    const txCount = readNumber(item, "tx_count");
    return `${name} ${amount}${typeof txCount === "number" ? `（${txCount}笔）` : ""}`;
  });
  return [
    `- ${year} 年总收入（工资+公积金）：${formatAmount(totalIncome, options)} 元${yoyText}`,
    `- 其中累计工资：${formatAmount(salaryTotal, options)} 元（有效发薪 ${monthsWithSalary} 个月，月均总收入约 ${formatAmount(monthlyAvg, options)} 元）`,
    `- 其中累计住房公积金：${formatAmount(fundTotal, options)} 元`,
    `- 雇主分布：${employers.length > 0 ? employers.join(" / ") : "暂无记录"}`,
  ];
}

function consumptionSectionLines(payload: unknown, options: AnalysisExportOptions): string[] {
  const year = readString(payload, "year") ?? "-";
  const total = yuanToCents(payload, "consumption.consumption_total_value");
  const excludedTotal = yuanToCents(payload, "consumption.excluded_consumption_total_value");
  const txCount = readNumber(payload, "consumption.consumption_count");
  const reviewCount = readNumber(payload, "consumption.needs_review_count");
  const excludedCount = readNumber(payload, "consumption.excluded_consumption_count");
  const months = readArray(payload, "consumption.months");
  const monthlyAvg = months.length > 0 && typeof total === "number" ? Math.round(total / months.length) : undefined;
  const annualizedSpend = typeof monthlyAvg === "number" ? monthlyAvg * 12 : undefined;

  const prevYear = readString(payload, "prior_year_summary.year");
  const prevConsumption = centsAt(payload, "prior_year_summary.consumption_total_cents");
  const yoyText =
    prevYear && typeof total === "number" && typeof prevConsumption === "number" && prevConsumption > 0
      ? `（对比 ${prevYear} 全年 ${formatAmount(prevConsumption, options)} 元，${(((total - prevConsumption) / prevConsumption) * 100 >= 0 ? "+" : "")}${(((total - prevConsumption) / prevConsumption) * 100).toFixed(1)}%）`
      : "";

  const lines: string[] = [
    `- ${year} 年累计有效消费：${formatAmount(total, options)} 元${yoyText}${typeof txCount === "number" ? `（共 ${txCount} 笔）` : ""}`,
    `- 月均支出：${formatAmount(monthlyAvg, options)} 元（按已记录 ${months.length} 个月推算，年化消费约 ${formatAmount(annualizedSpend, options)} 元）`,
    `- 统计口径质量：待确认交易 ${reviewCount ?? 0} 笔；分析排除项 ${excludedCount ?? 0} 笔（合计 ${formatAmount(excludedTotal, options)} 元）`,
  ];

  // Category breakdown table (non-PII aggregate, always exported when available)
  const rawCategories = readArray(payload, "consumption.categories");
  const categoryRows: string[][] =
    rawCategories.length > 0
      ? rawCategories.slice(0, 12).map((item) => {
          const amountCents = yuanToCents(item, "amount");
          return [
            readString(item, "category") ?? "待分类",
            formatAmount(amountCents, options),
            percent(amountCents, total),
            `${readNumber(item, "count") ?? "-"}`,
          ];
        })
      : readArray(payload, "consumption.top_expense_categories")
          .slice(0, 10)
          .map((item) => {
            const rawVal = Number(readString(item, "amount") ?? "");
            const amountCents = Number.isFinite(rawVal) ? Math.round(rawVal * 100) : undefined;
            return [
              readString(item, "expense_category") ?? "待分类",
              formatAmount(amountCents, options),
              percent(amountCents, total),
              "-",
            ];
          });

  if (categoryRows.length > 0) {
    lines.push(
      "",
      "#### 消费分类结构（TOP 12）",
      "",
      markdownTable(["消费分类", "金额（元）", "占消费比", "交易笔数"], categoryRows, "暂无分类统计。"),
    );
  }

  if (options.includeConsumptionDetail) {
    const merchantRows = readArray(payload, "consumption.merchants")
      .slice(0, 15)
      .map((item) => {
        const amountCents = yuanToCents(item, "amount");
        return [
          readString(item, "merchant") ?? "-",
          readString(item, "category") ?? "待分类",
          formatAmount(amountCents, options),
          `${readNumber(item, "count") ?? "-"}`,
        ];
      });
    if (merchantRows.length > 0) {
      lines.push(
        "",
        "#### 高频/大额商户汇总（TOP 15）",
        "",
        markdownTable(["商户", "分类", "金额（元）", "笔数"], merchantRows, "暂无商户明细。", [0, 1]),
      );
    }

    const largeTxRows = readArray(payload, "consumption.transactions")
      .map((item) => ({
        date: readString(item, "date") ?? "-",
        merchant: readString(item, "merchant") ?? "-",
        category: readString(item, "category") ?? "待分类",
        amountCents: yuanToCents(item, "amount") ?? 0,
      }))
      .sort((a, b) => b.amountCents - a.amountCents)
      .slice(0, 15)
      .map((item) => [item.date, item.merchant, item.category, formatAmount(item.amountCents, options)]);
    if (largeTxRows.length > 0) {
      lines.push(
        "",
        "#### 单笔大额消费（TOP 15）",
        "",
        markdownTable(["日期", "商户", "分类", "金额（元）"], largeTxRows, "暂无大额单笔记录。", [0, 1, 2]),
      );
    }
  } else {
    lines.push("", "- 消费交易与商户明细：已按隐私设置脱敏（保留分类与月度汇总）。");
  }

  return lines;
}

function monthlyCashflowTable(payload: unknown, options: AnalysisExportOptions): string {
  const incomeMap = new Map<string, number>();
  for (const row of readArray(payload, "salary_income.rows")) {
    const key = readString(row, "month_key");
    const val = centsAt(row, "total_income_cents");
    if (key && typeof val === "number") incomeMap.set(key, val);
  }
  const spendMap = new Map<string, number>();
  for (const row of readArray(payload, "consumption.months")) {
    const key = readString(row, "month");
    const val = yuanToCents(row, "amount");
    if (key && typeof val === "number") spendMap.set(key, val);
  }
  const budgetMap = new Map<string, { budget?: number; status?: string; usage?: string }>();
  for (const row of readArray(payload, "budget_monthly_review.rows")) {
    const key = readString(row, "month_key");
    if (!key) continue;
    budgetMap.set(key, {
      budget: centsAt(row, "budget_cents"),
      status: readString(row, "status"),
      usage: readString(row, "usage_rate_pct_text"),
    });
  }

  const allMonths = Array.from(new Set([...incomeMap.keys(), ...spendMap.keys(), ...budgetMap.keys()])).sort();
  const activeMonths = allMonths.filter((m) => (incomeMap.get(m) ?? 0) > 0 || (spendMap.get(m) ?? 0) > 0);
  const rows = activeMonths.map((m) => {
    const inc = incomeMap.get(m);
    const spd = spendMap.get(m);
    const bgt = budgetMap.get(m);
    const net = typeof inc === "number" && typeof spd === "number" ? inc - spd : undefined;
    const budgetStatus = bgt?.usage && bgt?.status ? `${bgt.usage} (${bgt.status})` : bgt?.status ?? "-";
    return [
      m,
      formatAmount(inc, options),
      formatAmount(spd, options),
      formatAmount(bgt?.budget, options),
      formatSignedAmount(net, options),
      budgetStatus,
    ];
  });

  return markdownTable(
    ["月份", "月收入（元）", "月消费（元）", "月预算（元）", "月结余（元）", "预算执行"],
    rows,
    "暂无月度收支记录。",
  );
}

function budgetFireSectionLines(payload: unknown, options: AnalysisExportOptions): string[] {
  const swrRate = resolveFireRate(payload);
  const swrText = formatFireRatePct(payload);
  const swrMultiple = typeof swrRate === "number" && swrRate > 0 ? `${(1 / swrRate).toFixed(1)}x` : "-";

  const monthlyBudget =
    centsAt(payload, "budget_overview.budget.monthly_total_cents") ??
    centsAt(payload, "fire.budget.monthly_total_cents");
  const annualBudget =
    centsAt(payload, "budget_overview.budget.annual_total_cents") ??
    centsAt(payload, "fire.budget.annual_total_cents");
  const ytdBudget = centsAt(payload, "budget_overview.budget.ytd_budget_cents");
  const ytdSpent = centsAt(payload, "budget_overview.actual.spent_total_cents");
  const elapsedMonths = readNumber(payload, "budget_overview.analysis_scope.elapsed_months");
  const annualUsageText = readString(payload, "budget_overview.metrics.usage_rate_pct_text") ?? "-";
  const ytdUsageText = readString(payload, "budget_overview.metrics.ytd_usage_rate_pct_text") ?? "-";
  const overBudgetMonths = readNumber(payload, "budget_monthly_review.summary.over_budget_months");

  // Fix: real backend key is fire.investable_assets.total_cents (keep fallback for compatibility)
  const investableTotal =
    centsAt(payload, "fire.investable_assets.total_cents") ??
    centsAt(payload, "fire.investable_assets.investable_assets_cents") ??
    (() => {
      const inv = centsAt(payload, "wealth_overview.summary.investment_total_cents");
      const cash = centsAt(payload, "wealth_overview.summary.cash_total_cents");
      return typeof inv === "number" || typeof cash === "number" ? (inv ?? 0) + (cash ?? 0) : undefined;
    })();
  const investableInv =
    centsAt(payload, "fire.investable_assets.investment_cents") ??
    centsAt(payload, "wealth_overview.summary.investment_total_cents");
  const investableCash =
    centsAt(payload, "fire.investable_assets.cash_cents") ??
    centsAt(payload, "wealth_overview.summary.cash_total_cents");

  const deductsLiabilities = readPath(payload, "fire.deduct_liabilities") === true;
  const deductedLiability = centsAt(payload, "fire.investable_assets.deducted_liability_cents") ?? 0;
  const requiredAssets = centsAt(payload, "fire.metrics.required_assets_cents");
  const goalGap = centsAt(payload, "fire.metrics.goal_gap_cents");
  const remainingToGoal = centsAt(payload, "fire.metrics.remaining_to_goal_cents");
  const freedomText = readString(payload, "fire.metrics.freedom_ratio_pct_text") ?? "-";
  const coverageText = readString(payload, "fire.metrics.coverage_years_text") ?? "-";

  const passiveAnnual =
    typeof investableTotal === "number" && typeof swrRate === "number"
      ? Math.round(investableTotal * swrRate)
      : undefined;
  const passiveMonthly = typeof passiveAnnual === "number" ? Math.round(passiveAnnual / 12) : undefined;

  // Compare budget baseline vs actual annualized spending
  const consumptionTotal = yuanToCents(payload, "consumption.consumption_total_value");
  const consumptionMonths = readArray(payload, "consumption.months").length;
  const actualAnnualizedSpend =
    typeof consumptionTotal === "number" && consumptionMonths > 0
      ? Math.round((consumptionTotal / consumptionMonths) * 12)
      : undefined;
  const budgetVsActualHint =
    typeof annualBudget === "number" && annualBudget > 0 && typeof actualAnnualizedSpend === "number"
      ? `（同期实际消费年化约 ${formatAmount(actualAnnualizedSpend, options)} 元，${actualAnnualizedSpend > annualBudget ? "高于预算基准" : "低于预算基准"} ${percent(Math.abs(actualAnnualizedSpend - annualBudget), annualBudget)}）`
      : "";

  const gapDescription =
    typeof remainingToGoal === "number" && remainingToGoal > 0
      ? `尚需积累 ${formatAmount(remainingToGoal, options)} 元`
      : typeof goalGap === "number" && goalGap >= 0 && typeof requiredAssets === "number" && requiredAssets > 0
        ? `已达成目标并超出 ${formatSignedAmount(goalGap, options)} 元`
        : "-";

  const lines: string[] = [
    "### 8.1 当前设定下的 FIRE 核心进度",
    `- **设定安全提取率（SWR）**：**${swrText}**（对应 FIRE 目标倍数 ${swrMultiple} 年支出）`,
    `- **年支出基准（预算口径）**：${formatAmount(annualBudget, options)} 元（月预算 ${formatAmount(monthlyBudget, options)} 元 × 12）${budgetVsActualHint}`,
    deductsLiabilities
      ? `- **可投资金融资产（已扣除负债）**：${formatAmount(investableTotal, options)} 元（= 投资资产 ${formatAmount(investableInv, options)} 元 + 现金 ${formatAmount(investableCash, options)} 元 − 负债 ${formatAmount(deductedLiability, options)} 元；不含自住房产）`
      : `- **可投资金融资产**：${formatAmount(investableTotal, options)} 元（其中投资资产 ${formatAmount(investableInv, options)} 元 + 现金 ${formatAmount(investableCash, options)} 元；不含自住房产）`,
    `- **FIRE 目标资产**：${formatAmount(requiredAssets, options)} 元（= 年预算 ÷ ${swrText}）`,
    `- **当前自由度（按 ${swrText} 提取率）**：**${freedomText}**`,
    `- **可投资产覆盖年限**：${coverageText}（= 可投资产 ÷ 年预算）`,
    `- **目标差距**：${gapDescription}`,
    `- **按 ${swrText} 测算的永续被动现金流**：每年约 ${formatAmount(passiveAnnual, options)} 元（折合每月约 ${formatAmount(passiveMonthly, options)} 元）`,
  ];

  // SWR sensitivity table across 3.0% / 3.5% / 4.0% / 5.0%
  if (typeof annualBudget === "number" && annualBudget > 0 && typeof investableTotal === "number") {
    const rates = [0.03, 0.035, 0.04, 0.05];
    if (typeof swrRate === "number" && !rates.some((r) => Math.abs(r - swrRate) < 1e-6)) {
      rates.push(swrRate);
      rates.sort((a, b) => a - b);
    }
    const swrRows = rates.map((rate) => {
      const isCurrent = typeof swrRate === "number" && Math.abs(rate - swrRate) < 1e-6;
      const req = Math.ceil(annualBudget / rate);
      const ratioPct = `${(((investableTotal * rate) / annualBudget) * 100).toFixed(2)}%`;
      const gap = Math.max(0, req - investableTotal);
      const surplus = investableTotal - req;
      const monthlyWithdraw = Math.round((investableTotal * rate) / 12);
      const label = `${(rate * 100).toFixed(1)}%${isCurrent ? "（当前设定）" : ""}`;
      return [
        isCurrent ? `**${label}**` : label,
        `${(1 / rate).toFixed(1)}x`,
        formatAmount(req, options),
        isCurrent ? `**${ratioPct}**` : ratioPct,
        gap > 0 ? `缺口 ${formatAmount(gap, options)}` : `盈余 ${formatSignedAmount(surplus, options)}`,
        formatAmount(monthlyWithdraw, options),
      ];
    });
    lines.push(
      "",
      "### 8.2 不同安全提取率（SWR）敏感性对照",
      "",
      markdownTable(
        ["安全提取率", "目标倍数", "FIRE 目标资产（元）", "当前自由度", "距目标差距（元）", "当前月可提取（元）"],
        swrRows,
        "暂无 FIRE 测算数据。",
      ),
    );
  }

  // Budget execution summary + active budget items breakdown
  lines.push(
    "",
    "### 8.3 年度预算执行与预算项明细",
    `- 年度总预算：${formatAmount(annualBudget, options)} 元｜YTD 已用：${formatAmount(ytdSpent, options)} 元（全年使用率 ${annualUsageText}；按已过 ${elapsedMonths ?? "-"} 个月计 YTD 预算 ${formatAmount(ytdBudget, options)} 元，YTD 使用率 ${ytdUsageText}${typeof overBudgetMonths === "number" ? `，超预算月份 ${overBudgetMonths} 个` : ""}）`,
  );

  const activeBudgetItems = readArray(payload, "budget_items.rows")
    .filter((row) => row && typeof row === "object" && (row as Record<string, unknown>).is_active !== false)
    .map((row) => {
      const mCents = centsAt(row, "monthly_amount_cents");
      const aCents = centsAt(row, "annual_amount_cents") ?? (typeof mCents === "number" ? mCents * 12 : undefined);
      return [
        readString(row, "name") ?? "-",
        formatAmount(mCents, options),
        formatAmount(aCents, options),
        percent(mCents, monthlyBudget),
      ];
    });
  if (activeBudgetItems.length > 0) {
    lines.push(
      "",
      markdownTable(["预算项", "月预算（元）", "年预算（元）", "占总预算比"], activeBudgetItems, "暂无启用预算项。"),
    );
  }

  return lines;
}

export function buildAnalysisMarkdown(
  payload: unknown,
  profile: AnalysisExportProfile,
  options: AnalysisExportOptions,
): string {
  const notes = noteMapFromPayload(payload);
  const generatedAt = readString(payload, "generated_at") ?? "-";
  const asOf = readString(payload, "as_of") || readString(payload, "wealth_overview.summary.as_of") || "-";
  const year = readString(payload, "year") ?? "-";
  const swrText = formatFireRatePct(payload);
  const privacy = [
    options.includeAmounts ? (options.roundAmountsToWan ? "金额按万元取整" : "金额精确可见") : "金额分桶脱敏",
    options.includeConsumptionDetail ? "消费商户与大额明细可见" : "消费明细已脱敏（保留分类汇总）",
    options.includeEmployerNames ? "雇主名称可见" : "雇主名称已匿名",
    options.includeAccountIds ? "账户 ID 可见" : "账户 ID 已隐藏",
  ].join("、");

  const sections: string[] = [
    "# KeepWise 个人财务分析快照",
    "",
    `- 生成时间：${generatedAt}`,
    `- 资产数据截至：${asOf}｜收支统计年份：${year} 年`,
    `- 货币单位：${profile.currency || "CNY"}｜FIRE 设定安全提取率（SWR）：**${swrText}**`,
    `- 隐私模式：${privacy}`,
    "",
    "## 1. 用户画像与约束",
    profile.personaSummary.trim() || "暂无补充。",
    "",
    `- 风险偏好：${profile.riskAppetite}`,
    `- 短期流动性需求：${profile.liquidityNeed.trim() || "暂无补充。"}`,
    `- 长期财务目标：${profile.investmentGoals.trim() || "暂无补充。"}`,
    "",
    "## 2. 核心财务健康指标速览",
    ...coreHealthLines(payload, options),
    "",
    "## 3. 净资产结构摘要",
    "",
    markdownTable(
      ["资产类别", "金额（元）", "占总资产", "占净资产", "最近更新"],
      wealthSummaryRows(payload, options),
      "暂无净资产摘要。",
    ),
    "",
    "> 口径说明：总资产 = 投资 + 现金 + 不动产；可投资产 = 投资 + 现金（不含房产）；净资产 = 总资产 - 总负债。",
    "",
    "## 4. 活跃账户明细",
  ];

  let totalZeroedAccounts = 0;
  for (const assetClass of ["investment", "cash", "real_estate", "liability"]) {
    const { rows, zeroedCount } = accountRows(payload, assetClass, notes, options);
    totalZeroedAccounts += zeroedCount;
    sections.push(
      "",
      `### 4.${["investment", "cash", "real_estate", "liability"].indexOf(assetClass) + 1} ${ASSET_CLASS_LABELS[assetClass]}账户`,
      "",
      markdownTable(
        ["账户", "最新资产", "占净资产", "快照日期", "stale_days", "持仓/投向", "风险备注", "补充说明"],
        rows,
        `暂无活跃${ASSET_CLASS_LABELS[assetClass]}账户记录。`,
        [0, 5, 6, 7],
      ),
    );
  }
  if (totalZeroedAccounts > 0) {
    sections.push(
      "",
      `> 注：另有 ${totalZeroedAccounts} 个历史账户最新估值已归零（如已变现清仓资产或已结清负债），已从当前活跃清单隐藏，但在第 5 节历史财富曲线中完整保留其变现前记录。`,
    );
  }

  sections.push(
    "",
    "## 5. 财富结构演变趋势（采样）",
    "",
    markdownTable(
      ["日期", "投资", "现金", "不动产", "负债", "净资产", "净资产累计变动"],
      sampledCurveRows(payload, options),
      "暂无财富曲线记录。",
    ),
    "",
    "> 数据口径：按时间采样自 wealth_curve_query；各账户估值在两次快照之间向后结转；净资产累计变动 = 当点净资产 - 起点净资产。",
    "",
    "## 6. 投资收益与风险分析",
    "",
    "### 6.1 投资组合层（Modified Dietz 收益 + 最大回撤）",
    "",
    markdownTable(
      ["区间", "有效日期", "期初", "期末", "净投入", "投资净利", "区间收益率", "年化收益率", "最大回撤（峰→谷）"],
      portfolioReturnRows(payload, options),
      "暂无组合收益记录。",
      [0, 1],
    ),
    "",
    "### 6.2 各投资账户表现（成立以来 + 近期对比）",
    "",
    markdownTable(
      ["账户", "有效区间", "期末资产", "占组合", "占净资产", "累计净投入", "累计净利", "成立以来收益/年化", "近1年/今年收益"],
      accountReturnRows(payload, options),
      "暂无账户层收益记录。",
      [0, 1],
    ),
    "",
    "## 7. 收入、消费与月度现金流",
    "",
    "### 7.1 收入汇总（基于银行流水代发记录）",
    ...incomeLines(payload, options),
    "",
    "### 7.2 消费结构分析",
    ...consumptionSectionLines(payload, options),
    "",
    "### 7.3 月度收支与预算节律",
    "",
    monthlyCashflowTable(payload, options),
    "",
    "## 8. 预算明细与 FIRE 财务自由度",
    "",
    ...budgetFireSectionLines(payload, options),
    "",
    "## 9. 我希望外部财务分析师重点诊断的问题",
    profile.analysisAsk.trim() || "请基于上述资产结构、投资风险收益、现金流储蓄率、预算执行和 FIRE 进度，给出资产配置、集中度风险、再平衡与 FIRE 达成路径建议。",
    "",
    "---",
    "",
    "## 附录 A：数据口径与算法说明",
    "- **金额单位**：元（CNY）；若开启金额分桶脱敏则以区间标签展示，比率与百分比保持精确。",
    "- **投资收益率算法**：Modified Dietz（资金加权收益率）；最大回撤按组合累计净值曲线日度插值计算。",
    `- **FIRE 核心公式**：FIRE 目标资产 = 年度预算 ÷ 安全提取率（当前设定 **${swrText}**）；自由度 = (可投资产 × 安全提取率) ÷ 年度预算；可投资产仅计入投资 + 现金，不含自住房产；若在设置中选择「扣除负债」，可投资产再减去全部负债（不低于 0）。`,
    "- **收支口径**：收入来自银行流水中的代发工资与代发住房公积金（不含投资浮盈与非工资转账）；消费默认排除 needs_review 与 excluded_in_analysis 交易。",
    "- **时效性**：stale_days = 账户最新快照日期距 as_of 的天数；超过 30 天表示估值可能滞后。",
  );

  if (options.includeJsonAppendix) {
    sections.push("", "## 附录 B：原始结构化 JSON 数据", "", "```json", JSON.stringify(payload, null, 2), "```");
  }

  return sections.join("\n").trimEnd();
}
