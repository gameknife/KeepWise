import { useState, type CSSProperties, type ComponentType } from "react";
import { isRecord, readArray, readNumber } from "../../utils/value";

type TableSortDirection = "asc" | "desc";

type PreviewStatProps = {
  label: string;
  value: string | number;
  tone?: "default" | "good" | "warn";
};

type LineAreaChartProps = {
  points: Array<{ label: string; value: number }>;
  color?: string;
  xLabelFormatter?: (label: string) => string;
  valueFormatter?: (value: number) => string;
  tooltipFormatter?: (point: { label: string; value: number }) => string;
  height?: number;
  preferZeroBaseline?: boolean;
  maxXTicks?: number;
};

type SortableHeaderButtonProps = {
  label: string;
  sortKey: string;
  activeSortKey: string;
  sortDir: TableSortDirection;
  onToggle: (nextSortKey: string) => void;
};

export function ConsumptionOverviewPreview({
  data,
  appSettings,
  selectedYear,
  onYearChange,
  flat = false,
  onExcludeTransaction,
  onConfirmTransactionReview,
  onMerchantCategoryChange,
  merchantCategoryUpdatingMerchant = "",
  formatCentsShort,
  PreviewStat,
  LineAreaChart,
  SortableHeaderButton,
  nextSortState,
  compareSortValues,
}: {
  data: unknown;
  appSettings?: { consumptionExcludeNeedsReviewByDefault?: boolean };
  selectedYear: string;
  onYearChange: (year: string) => void;
  flat?: boolean;
  onExcludeTransaction?: (id: string, action: "exclude" | "restore", reason: string) => Promise<void>;
  onConfirmTransactionReview?: (id: string) => Promise<void>;
  onMerchantCategoryChange?: (merchant: string, expenseCategory: string) => Promise<void>;
  merchantCategoryUpdatingMerchant?: string;
  formatCentsShort: (cents?: number) => string;
  PreviewStat: ComponentType<PreviewStatProps>;
  LineAreaChart: ComponentType<LineAreaChartProps>;
  SortableHeaderButton: ComponentType<SortableHeaderButtonProps>;
  nextSortState: (
    activeSortKey: string,
    activeSortDir: TableSortDirection,
    targetSortKey: string,
  ) => { key: string; dir: TableSortDirection };
  compareSortValues: (a: unknown, b: unknown) => number;
}) {
  const [catSortKey, setCatSortKey] = useState<string>("amount");
  const [catSortDir, setCatSortDir] = useState<TableSortDirection>("desc");
  const [monthSortKey, setMonthSortKey] = useState<string>("month");
  const [monthSortDir, setMonthSortDir] = useState<TableSortDirection>("asc");
  const [merchantSortKey, setMerchantSortKey] = useState<string>("amount");
  const [merchantSortDir, setMerchantSortDir] = useState<TableSortDirection>("desc");
  const [selectedMonth, setSelectedMonth] = useState<string>("");
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedMerchants, setSelectedMerchants] = useState<string[]>([]);
  const [needsReviewOnly, setNeedsReviewOnly] = useState(false);
  const [txSearchKeyword, setTxSearchKeyword] = useState<string>("");
  const [txPage, setTxPage] = useState<number>(0);
  const [pendingConfirmId, setPendingConfirmId] = useState<string>("");
  const [confirmBusy, setConfirmBusy] = useState(false);
  const [pendingExcludeId, setPendingExcludeId] = useState<string>("");
  const [excludeBusy, setExcludeBusy] = useState(false);
  const TX_PAGE_SIZE = 50;
  if (!isRecord(data)) return null;
  const excludeNeedsReviewByDefault = appSettings?.consumptionExcludeNeedsReviewByDefault !== false;

  type TxRow = {
    id: string;
    month: string;
    date: string;
    merchant: string;
    rawMerchant: string;
    description: string;
    category: string;
    amount: number;
    refund: number;
    needsReview: boolean;
    confidence: number;
    sourcePath: string;
  };

  const transactions = readArray(data, "transactions").filter(isRecord);
  const txRows: TxRow[] = transactions.map((row) => ({
    id: typeof row.id === "string" ? row.id : "",
    month: typeof row.month === "string" ? row.month : "",
    date: typeof row.date === "string" ? row.date : "",
    rawMerchant: typeof row.merchant === "string" ? row.merchant : "",
    merchant: typeof row.merchant_display === "string" && row.merchant_display
      ? row.merchant_display
      : typeof row.merchant === "string" && row.merchant ? row.merchant : "未知商户",
    description: typeof row.description === "string" ? row.description : "",
    category: typeof row.category === "string" && row.category ? row.category : "待分类",
    amount: typeof row.amount === "number" && Number.isFinite(row.amount) ? row.amount : 0,
    refund: typeof row.refunded_cents === "number" ? row.refunded_cents / 100 : 0,
    needsReview: typeof row.needs_review === "boolean" ? row.needs_review : false,
    confidence: typeof row.confidence === "number" && Number.isFinite(row.confidence) ? row.confidence : 0,
    sourcePath: typeof row.source_path === "string" ? row.source_path : "",
  }));

  const availableYears = readArray(data, "available_years")
    .map((v) => (typeof v === "string" ? v : ""))
    .filter((v) => v.length === 4);

  const reviewCount = readNumber(data, "needs_review_count");
  const allExpenseCategoryOptions = readArray(data, "all_expense_categories")
    .map((v) => (typeof v === "string" ? v.trim() : ""))
    .filter((v) => v && v !== "待分类");

  const monthOptions = Array.from(new Set(txRows.map((r) => r.month).filter((m) => m)))
    .sort((a, b) => a.localeCompare(b, "zh-Hans-CN", { numeric: true, sensitivity: "base" }));

  const formatAmountYuan = (amount?: number): string =>
    typeof amount === "number" && Number.isFinite(amount) ? formatCentsShort(Math.round(amount * 100)) : "-";

  const monthScopedTx = txRows.filter((r) => {
    if (needsReviewOnly) {
      if (!r.needsReview) return false;
    } else if (excludeNeedsReviewByDefault && r.needsReview) {
      return false;
    }
    if (selectedMonth && r.month !== selectedMonth) return false;
    return true;
  });

  const buildAgg = <K extends string>(
    rows: TxRow[],
    keySelector: (row: TxRow) => K,
  ): Array<Record<string, unknown>> => {
    const buckets = new Map<K, { amountCents: number; count: number; reviewCount: number; category: string }>();
    for (const row of rows) {
      const key = keySelector(row);
      const item = buckets.get(key) ?? { amountCents: 0, count: 0, reviewCount: 0, category: row.category };
      item.amountCents += Math.round(row.amount * 100);
      item.count += 1;
      item.reviewCount += row.needsReview ? 1 : 0;
      if (item.category !== row.category) item.category = "多个分类";
      buckets.set(key, item);
    }
    return Array.from(buckets.entries()).map(([key, stat]) => ({
      key,
      amount_cents: stat.amountCents,
      amount: Number((stat.amountCents / 100).toFixed(2)),
      count: stat.count,
      review_count: stat.reviewCount,
      category: stat.category,
    }));
  };

  const categoryOptionsAgg = buildAgg(monthScopedTx, (r) => r.category)
    .map((x) => ({
      category: x.key as string,
      amount: x.amount as number,
      count: x.count as number,
      review_count: x.review_count as number,
    }))
    .sort((a, b) => b.amount - a.amount);

  const categoryScopedTx = monthScopedTx.filter((r) =>
    selectedCategories.length === 0 ? true : selectedCategories.includes(r.category),
  );

  const merchantOptionsAgg = buildAgg(categoryScopedTx, (r) => r.merchant)
    .map((x) => ({
      merchant: x.key as string,
      amount: x.amount as number,
      count: x.count as number,
    }))
    .sort((a, b) => b.amount - a.amount);

  const filteredTx = categoryScopedTx.filter((r) =>
    selectedMerchants.length === 0 ? true : selectedMerchants.includes(r.merchant),
  );

  const categories = buildAgg(filteredTx, (r) => r.category)
    .map((x) => ({
      category: x.key as string,
      amount: x.amount as number,
      count: x.count as number,
      review_count: x.review_count as number,
    }))
    .sort((a, b) => b.amount - a.amount);

  const months = buildAgg(filteredTx, (r) => r.month)
    .map((x) => ({
      month: x.key as string,
      amount: x.amount as number,
      count: x.count as number,
      review_count: x.review_count as number,
    }))
    .sort((a, b) => a.month.localeCompare(b.month, "zh-Hans-CN", { numeric: true, sensitivity: "base" }));

  const merchantSources = new Map<string, Map<string, string>>();
  for (const row of filteredTx) {
    const sources = merchantSources.get(row.merchant) ?? new Map<string, string>();
    const category = sources.get(row.rawMerchant);
    sources.set(row.rawMerchant, category && category !== row.category ? "多个分类" : row.category);
    merchantSources.set(row.merchant, sources);
  }

  const merchants = buildAgg(filteredTx, (r) => r.merchant)
    .map((x) => ({
      merchant: x.key as string,
      amount: x.amount as number,
      count: x.count as number,
      category: (x.category as string) || "待分类",
      review_count: x.review_count as number,
    }))
    .sort((a, b) => b.amount - a.amount);
  const merchantCategoryOptions = [
    "待分类",
    ...Array.from(new Set(
      [
        ...allExpenseCategoryOptions,
        ...categoryOptionsAgg.map((x) => x.category),
        ...txRows.map((x) => x.category),
      ]
        .map((v) => `${v ?? ""}`.trim())
        .filter((v) => v && v !== "待分类"),
    )).sort((a, b) => a.localeCompare(b, "zh-Hans-CN", { sensitivity: "base" })),
  ];

  const filteredTotalCents = filteredTx.reduce((sum, r) => sum + Math.round(r.amount * 100), 0);

  const categorySorted = [...categories].sort((a, b) => {
    const cmp = compareSortValues(
      (a as Record<string, unknown>)[catSortKey],
      (b as Record<string, unknown>)[catSortKey],
    );
    return catSortDir === "asc" ? cmp : -cmp;
  });
  const monthSorted = [...months].sort((a, b) => {
    const cmp = compareSortValues(
      (a as Record<string, unknown>)[monthSortKey],
      (b as Record<string, unknown>)[monthSortKey],
    );
    return monthSortDir === "asc" ? cmp : -cmp;
  });
  const merchantSorted = [...merchants].sort((a, b) => {
    const cmp = compareSortValues(
      (a as Record<string, unknown>)[merchantSortKey],
      (b as Record<string, unknown>)[merchantSortKey],
    );
    return merchantSortDir === "asc" ? cmp : -cmp;
  });
  const monthChartPoints = months
    .map((m) => {
      const label = typeof m.month === "string" ? m.month : "";
      const amount = typeof m.amount === "number" ? Math.round(m.amount * 100) : NaN;
      return label && Number.isFinite(amount) ? { label, value: amount } : null;
    })
    .filter((v): v is { label: string; value: number } => v !== null);

  const palette = ["#5b7fa6", "#4f8a6a", "#c2873d", "#b8604f", "#8573ad", "#3f8a84", "#b86b8a", "#8a9a4a"];
  const categoryColorMap = new Map(
    Array.from(
      new Set([
        ...categories.map((row) => row.category),
        ...categoryOptionsAgg.map((row) => row.category),
      ]),
    ).map((category, idx) => [category, palette[idx % palette.length]]),
  );
  const donutRows = categories
    .slice(0, 8)
    .map((row) => ({
      category: row.category,
      amount: row.amount,
      count: row.count,
      color: categoryColorMap.get(row.category) ?? palette[0],
    }))
    .filter((r) => r.amount > 0);
  const donutTotal = donutRows.reduce((sum, r) => sum + r.amount, 0);
  let acc = 0;
  const donutStops = donutRows.map((row, idx) => {
    const start = donutTotal > 0 ? (acc / donutTotal) * 100 : 0;
    acc += row.amount;
    const end = donutTotal > 0 ? (acc / donutTotal) * 100 : 0;
    return { ...row, color: row.color ?? palette[idx % palette.length], start, end };
  });
  const donutStyle =
    donutStops.length > 0
      ? {
          background: `conic-gradient(${donutStops
            .map((s) => `${s.color} ${s.start.toFixed(2)}% ${s.end.toFixed(2)}%`)
            .join(", ")})`,
        }
      : undefined;

  const hexToRgb = (hex: string): string => {
    const normalized = hex.trim().replace("#", "");
    if (!/^[0-9a-fA-F]{6}$/.test(normalized)) return "124, 195, 255";
    const r = Number.parseInt(normalized.slice(0, 2), 16);
    const g = Number.parseInt(normalized.slice(2, 4), 16);
    const b = Number.parseInt(normalized.slice(4, 6), 16);
    return `${r}, ${g}, ${b}`;
  };

  const categoryChipStyle = (category: string): CSSProperties => {
    const color = categoryColorMap.get(category) ?? palette[0];
    return {
      "--consumption-chip-rgb": hexToRgb(color),
    } as CSSProperties;
  };

  const toggleMulti = (values: string[], value: string, setter: (next: string[]) => void) => {
    if (!value) return;
    if (values.includes(value)) {
      setter(values.filter((v) => v !== value));
    } else {
      setter([...values, value]);
    }
  };

  const filterPills = [
    ...(selectedMonth ? [{ kind: "month" as const, label: `月份: ${selectedMonth}` }] : []),
    ...(needsReviewOnly ? [{ kind: "needs_review" as const, label: "待确认" }] : []),
    ...selectedCategories.map((v) => ({ kind: "category" as const, value: v, label: `分类: ${v}` })),
    ...selectedMerchants.map((v) => ({
      kind: "merchant" as const,
      value: v,
      label: `商户: ${v}`,
    })),
  ];

  // 交易明细：基于筛选后数据 + 搜索
  const searchedTx = txSearchKeyword.trim()
    ? filteredTx.filter((r) => {
        const kw = txSearchKeyword.trim().toLowerCase();
        return (
          r.rawMerchant.toLowerCase().includes(kw) ||
          r.merchant.toLowerCase().includes(kw) ||
          r.description.toLowerCase().includes(kw) ||
          r.category.toLowerCase().includes(kw)
        );
      })
    : filteredTx;
  const txTotalPages = Math.max(1, Math.ceil(searchedTx.length / TX_PAGE_SIZE));
  const safeTxPage = Math.min(txPage, txTotalPages - 1);
  const pagedTx = searchedTx.slice(safeTxPage * TX_PAGE_SIZE, (safeTxPage + 1) * TX_PAGE_SIZE);

  // 月均消费
  const monthCount = months.length || 1;
  const monthlyAvgCents = Math.round(filteredTotalCents / monthCount);

  const content = (
    <>
      {availableYears.length > 0 ? (
        <div className="query-form-grid query-form-grid-compact">
          <label className="field">
            <span>年份</span>
            <select
              value={selectedYear}
              onChange={(e) => {
                onYearChange(e.target.value);
                setSelectedMonth("");
                setSelectedCategories([]);
                setSelectedMerchants([]);
                setNeedsReviewOnly(false);
                setTxPage(0);
              }}
            >
              <option value="">全部年份</option>
              {availableYears.map((year) => (
                <option key={year} value={year}>
                  {year}年
                </option>
              ))}
            </select>
          </label>
        </div>
      ) : null}

      <div className="consumption-filter-bar">
        <div className="consumption-filter-row">
          <div className="consumption-filter-inline">
            <span className="consumption-filter-label">快捷筛选</span>
            <div className="consumption-chip-group">
              <button
                type="button"
                className={`consumption-chip ${needsReviewOnly ? "active" : ""}`}
                onClick={() => {
                  setNeedsReviewOnly((prev) => !prev);
                  setSelectedMerchants([]);
                  setTxPage(0);
                }}
                title="只查看待确认交易，便于在高频商户中逐个分配分类"
              >
                待确认
              </button>
            </div>
          </div>
          <div className="consumption-filter-inline">
            <span className="consumption-filter-label">月份</span>
            <div className="consumption-chip-group">
              <button
                type="button"
                className={`consumption-chip ${selectedMonth === "" ? "active" : ""}`}
                onClick={() => setSelectedMonth("")}
              >
                全部
              </button>
              {monthOptions.map((month) => (
                <button
                  key={month}
                  type="button"
                  className={`consumption-chip ${selectedMonth === month ? "active" : ""}`}
                  onClick={() => setSelectedMonth(month)}
                >
                  {month.length >= 7 ? month.slice(5) + "月" : month}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="consumption-filter-inline">
          <span className="consumption-filter-label">分类（多选）</span>
          <div className="consumption-chip-group">
            <button
              type="button"
              className={`consumption-chip ${selectedCategories.length === 0 ? "active" : ""}`}
              onClick={() => setSelectedCategories([])}
            >
              全部
            </button>
            {categoryOptionsAgg.slice(0, 24).map((row) => (
              <button
                key={row.category}
                type="button"
                className={`consumption-chip consumption-category-chip ${selectedCategories.includes(row.category) ? "active" : ""}`}
                onClick={() => toggleMulti(selectedCategories, row.category, setSelectedCategories)}
                style={categoryChipStyle(row.category)}
                title={`${row.category} | ${formatAmountYuan(row.amount)} 元 | ${row.count} 笔`}
              >
                {row.category}
              </button>
            ))}
          </div>
        </div>

        <div className="consumption-filter-inline">
          <span className="consumption-filter-label">商户（多选）</span>
          <div className="consumption-chip-group">
            <button
              type="button"
              className={`consumption-chip ${selectedMerchants.length === 0 ? "active" : ""}`}
              onClick={() => setSelectedMerchants([])}
            >
              全部
            </button>
            {merchantOptionsAgg.slice(0, 30).map((row) => (
              <button
                key={row.merchant}
                type="button"
                className={`consumption-chip ${selectedMerchants.includes(row.merchant) ? "active" : ""}`}
                onClick={() => toggleMulti(selectedMerchants, row.merchant, setSelectedMerchants)}
                title={`${row.merchant} | ${formatAmountYuan(row.amount)} 元 | ${row.count} 笔`}
              >
                {row.merchant}
              </button>
            ))}
          </div>
        </div>

        {filterPills.length > 0 ? (
          <div className="consumption-pill-bar">
            {filterPills.map((pill) => (
              <span key={`${pill.kind}-${"value" in pill ? pill.value : ""}`} className="consumption-pill">
                <span>{pill.label}</span>
                <button
                  type="button"
                  aria-label={`移除筛选：${pill.label}`}
                  onClick={() => {
                    if (pill.kind === "month") setSelectedMonth("");
                    if (pill.kind === "needs_review") setNeedsReviewOnly(false);
                    if (pill.kind === "category" && "value" in pill) {
                      setSelectedCategories((prev) => prev.filter((v) => v !== pill.value));
                    }
                    if (pill.kind === "merchant" && "value" in pill) {
                      setSelectedMerchants((prev) => prev.filter((v) => v !== pill.value));
                    }
                  }}
                >
                  ×
                </button>
              </span>
            ))}
            <button
              type="button"
              className="secondary-btn table-inline-btn"
              onClick={() => {
                setSelectedMonth("");
                setNeedsReviewOnly(false);
                setSelectedCategories([]);
                setSelectedMerchants([]);
              }}
            >
              清空筛选
            </button>
          </div>
        ) : null}
      </div>

      <div className="preview-stat-grid">
        <PreviewStat label="消费总额(元)" value={formatCentsShort(filteredTotalCents)} tone={filteredTotalCents > 0 ? "good" : "warn"} />
        <PreviewStat label="消费笔数" value={filteredTx.length} />
        <PreviewStat label="月均消费(元)" value={formatCentsShort(monthlyAvgCents)} />
        <PreviewStat label="待确认笔数" value={(reviewCount ?? 0)} tone={(reviewCount ?? 0) > 0 ? "warn" : "good"} />
      </div>

      <div className="preview-chart-grid consumption-chart-grid">
        {selectedMonth === "" ? (
          <div className="sparkline-card">
            <div className="sparkline-title">月度消费趋势</div>
            <LineAreaChart
              points={monthChartPoints}
              color="#5b7fa6"
              height={230}
              preferZeroBaseline
              maxXTicks={12}
              xLabelFormatter={(label) => (label.length >= 7 ? label.slice(5) : label)}
              valueFormatter={(v) => formatCentsShort(v)}
              tooltipFormatter={(p) => `${p.label} · ${formatCentsShort(p.value)} 元`}
            />
          </div>
        ) : null}
        <div className="sparkline-card">
          <div className="sparkline-title">分类分布（Top 8）</div>
          <div className="consumption-donut-wrap">
            <div className="consumption-donut" style={donutStyle}>
              <div className="consumption-donut-hole">
                <div className="consumption-donut-total-label">总额</div>
                <div className="consumption-donut-total-value">{formatCentsShort(filteredTotalCents)}</div>
              </div>
            </div>
            <div className="consumption-donut-legend">
              {donutStops.length > 0 ? (
                donutStops.map((item) => (
                  <div key={item.category} className="consumption-legend-row" title={`${item.category}: ${formatAmountYuan(item.amount)}`}>
                    <span className="consumption-legend-dot" style={{ backgroundColor: item.color }} />
                    <span className="consumption-legend-label">{item.category}</span>
                    <span className="consumption-legend-value">
                      {formatAmountYuan(item.amount)} ({donutTotal > 0 ? ((item.amount / donutTotal) * 100).toFixed(1) : "0.0"}%)
                    </span>
                  </div>
                ))
              ) : (
                <p className="placeholder">暂无分类分布数据。</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {categorySorted.length > 0 ? (
        <div className="preview-table-wrap">
          <table className="preview-table">
            <thead>
              <tr>
                <th><SortableHeaderButton label="分类" sortKey="category" activeSortKey={catSortKey} sortDir={catSortDir} onToggle={(key) => {
                  const next = nextSortState(catSortKey, catSortDir, key); setCatSortKey(next.key); setCatSortDir(next.dir);
                }} /></th>
                <th className="num"><SortableHeaderButton label="金额(元)" sortKey="amount" activeSortKey={catSortKey} sortDir={catSortDir} onToggle={(key) => {
                  const next = nextSortState(catSortKey, catSortDir, key); setCatSortKey(next.key); setCatSortDir(next.dir);
                }} /></th>
                <th className="num"><SortableHeaderButton label="笔数" sortKey="count" activeSortKey={catSortKey} sortDir={catSortDir} onToggle={(key) => {
                  const next = nextSortState(catSortKey, catSortDir, key); setCatSortKey(next.key); setCatSortDir(next.dir);
                }} /></th>
                <th className="num"><SortableHeaderButton label="待确认" sortKey="review_count" activeSortKey={catSortKey} sortDir={catSortDir} onToggle={(key) => {
                  const next = nextSortState(catSortKey, catSortDir, key); setCatSortKey(next.key); setCatSortDir(next.dir);
                }} /></th>
              </tr>
            </thead>
            <tbody>
              {categorySorted.map((row, idx) => {
                const category = row.category;
                const amount = row.amount;
                const rowCount = row.count;
                const review = row.review_count;
                return (
                  <tr key={`${category}-${idx}`}>
                    <td className="truncate-cell" title={category}>{category}</td>
                    <td className="num">{formatAmountYuan(amount)}</td>
                    <td className="num">{rowCount}</td>
                    <td className={`num ${review > 0 ? "warn-text" : ""}`}>{review}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : null}

      <div className="preview-chart-stack">
        {selectedMonth === "" && monthSorted.length > 0 ? (
          <div className="sparkline-card full-width-chart-panel">
            <div className="sparkline-title">月度分布</div>
            <div className="preview-table-wrap">
              <table className="preview-table compact">
                <thead>
                  <tr>
                    <th><SortableHeaderButton label="月份" sortKey="month" activeSortKey={monthSortKey} sortDir={monthSortDir} onToggle={(key) => {
                      const next = nextSortState(monthSortKey, monthSortDir, key); setMonthSortKey(next.key); setMonthSortDir(next.dir);
                    }} /></th>
                    <th className="num"><SortableHeaderButton label="金额(元)" sortKey="amount" activeSortKey={monthSortKey} sortDir={monthSortDir} onToggle={(key) => {
                      const next = nextSortState(monthSortKey, monthSortDir, key); setMonthSortKey(next.key); setMonthSortDir(next.dir);
                    }} /></th>
                    <th className="num"><SortableHeaderButton label="笔数" sortKey="count" activeSortKey={monthSortKey} sortDir={monthSortDir} onToggle={(key) => {
                      const next = nextSortState(monthSortKey, monthSortDir, key); setMonthSortKey(next.key); setMonthSortDir(next.dir);
                    }} /></th>
                  </tr>
                </thead>
                <tbody>
                  {monthSorted.map((row, idx) => (
                    <tr key={`${String(row.month)}-${idx}`}>
                      <td>{typeof row.month === "string" ? row.month : "-"}</td>
                      <td className="num">{typeof row.amount === "number" ? formatAmountYuan(row.amount) : "-"}</td>
                      <td className="num">{typeof row.count === "number" ? row.count : "-"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : null}

        {merchantSorted.length > 0 ? (
          <div className="sparkline-card full-width-chart-panel">
            <div className="sparkline-title">高频商户（Top 20）</div>
            <div className="preview-table-wrap">
              <table className="preview-table compact">
                <thead>
                  <tr>
                    <th><SortableHeaderButton label="商户" sortKey="merchant" activeSortKey={merchantSortKey} sortDir={merchantSortDir} onToggle={(key) => {
                      const next = nextSortState(merchantSortKey, merchantSortDir, key); setMerchantSortKey(next.key); setMerchantSortDir(next.dir);
                    }} /></th>
                    <th><SortableHeaderButton label="分类" sortKey="category" activeSortKey={merchantSortKey} sortDir={merchantSortDir} onToggle={(key) => {
                      const next = nextSortState(merchantSortKey, merchantSortDir, key); setMerchantSortKey(next.key); setMerchantSortDir(next.dir);
                    }} /></th>
                    <th className="num">笔数</th>
                    <th className="num"><SortableHeaderButton label="金额(元)" sortKey="amount" activeSortKey={merchantSortKey} sortDir={merchantSortDir} onToggle={(key) => {
                      const next = nextSortState(merchantSortKey, merchantSortDir, key); setMerchantSortKey(next.key); setMerchantSortDir(next.dir);
                    }} /></th>
                  </tr>
                </thead>
                <tbody>
                  {merchantSorted.slice(0, 20).map((row) => {
                    const sources = Array.from(merchantSources.get(row.merchant) ?? []);
                    const editors = sources.map(([raw, category]) => (
                      <label key={raw} className="field">
                        {sources.length > 1 ? <span>{raw}</span> : null}
                        {raw && onMerchantCategoryChange ? (
                          <select
                            aria-label={`修改 ${raw} 的分类`}
                            className="consumption-merchant-category-select"
                            value={category}
                            disabled={merchantCategoryUpdatingMerchant === raw}
                            onChange={(e) => {
                              const next = e.target.value;
                              if (next && next !== category) void onMerchantCategoryChange(raw, next);
                            }}
                          >
                            {category === "多个分类" ? <option disabled>多个分类</option> : null}
                            {merchantCategoryOptions.map(option => <option key={option}>{option}</option>)}
                          </select>
                        ) : category}
                      </label>
                    ));
                    return (
                      <tr key={row.merchant}>
                        <td className="truncate-cell" title={sources.map(([name]) => name).join("、")}>
                          {row.merchant}
                        </td>
                        <td>
                          {sources.length > 1 ? (
                            <details>
                              <summary style={{ cursor: "pointer" }}>{row.category} · {sources.length} 个名称</summary>
                              {editors}
                            </details>
                          ) : editors}
                        </td>
                        <td className="num">{row.count}</td>
                        <td className="num">{typeof row.amount === "number" ? formatAmountYuan(row.amount) : "-"}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        ) : null}
      </div>

      {/* 交易明细表格（内联） */}
      <div className="consumption-tx-section">
        <div className="consumption-tx-header">
          <h4>交易明细</h4>
          <div className="consumption-tx-search">
            <input
              type="text"
              placeholder="搜索商户 / 摘要 / 分类..."
              value={txSearchKeyword}
              onChange={(e) => { setTxSearchKeyword(e.target.value); setTxPage(0); }}
            />
            {txSearchKeyword ? (
              <button type="button" className="consumption-tx-search-clear" onClick={() => { setTxSearchKeyword(""); setTxPage(0); }}>×</button>
            ) : null}
          </div>
          <span className="consumption-tx-count">{searchedTx.length} 笔</span>
        </div>
        {pagedTx.length > 0 ? (
          <div className="preview-table-wrap">
            <table className="preview-table consumption-tx-table">
              <thead>
                <tr>
                  <th>日期</th>
                  <th>商户</th>
                  <th>分类</th>
                  <th className="num">金额(元)</th>
                  <th>摘要</th>
                  <th>操作</th>
                </tr>
              </thead>
              <tbody>
                {pagedTx.map((row) => (
                  <tr key={row.id || `${row.date}-${row.merchant}-${row.amount}`} className={row.needsReview ? "row-needs-review" : ""}>
                    <td>{row.date}</td>
                    <td className="truncate-cell" title={row.rawMerchant}>{row.merchant}</td>
                    <td>{row.category}</td>
                    <td className="num">{formatAmountYuan(row.amount)}{row.refund ? <small>（已退 {formatAmountYuan(row.refund)}）</small> : null}</td>
                    <td className="truncate-cell" title={row.description}>{row.description}</td>
                    <td>
                      {pendingExcludeId === row.id ? (
                        <span className="consumption-tx-confirm">
                          <span>确认剔除？</span>
                          <button
                            type="button"
                            className="consumption-tx-action-btn danger"
                            disabled={excludeBusy}
                            onClick={async () => {
                              if (!onExcludeTransaction) return;
                              setExcludeBusy(true);
                              try {
                                await onExcludeTransaction(row.id, "exclude", "消费分析页剔除");
                              } finally {
                                setExcludeBusy(false);
                                setPendingExcludeId("");
                              }
                            }}
                          >
                            {excludeBusy ? "..." : "确认"}
                          </button>
                          <button type="button" className="consumption-tx-action-btn" onClick={() => setPendingExcludeId("")}>取消</button>
                        </span>
                      ) : (
                        <span className="consumption-tx-actions">
                          {row.needsReview ? (
                            <button
                              type="button"
                              className="consumption-tx-action-btn"
                              title="将这笔交易标记为已确认"
                              disabled={!row.id || !onConfirmTransactionReview || confirmBusy}
                              onClick={async () => {
                                if (!onConfirmTransactionReview || !row.id) return;
                                setPendingConfirmId(row.id);
                                setConfirmBusy(true);
                                try {
                                  await onConfirmTransactionReview(row.id);
                                } finally {
                                  setConfirmBusy(false);
                                  setPendingConfirmId("");
                                }
                              }}
                            >
                              {confirmBusy && pendingConfirmId === row.id ? "确认中..." : "确认"}
                            </button>
                          ) : null}
                          <button
                            type="button"
                            className="consumption-tx-action-btn danger"
                            title="从分析统计中剔除此交易"
                            disabled={!row.id || !onExcludeTransaction || excludeBusy}
                            onClick={() => setPendingExcludeId(row.id)}
                          >
                            剔除
                          </button>
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="placeholder">暂无交易数据。</p>
        )}
        {txTotalPages > 1 ? (
          <div className="consumption-tx-pagination">
            <button type="button" disabled={safeTxPage <= 0} onClick={() => setTxPage(safeTxPage - 1)}>上一页</button>
            <span>{safeTxPage + 1} / {txTotalPages}</span>
            <button type="button" disabled={safeTxPage >= txTotalPages - 1} onClick={() => setTxPage(safeTxPage + 1)}>下一页</button>
          </div>
        ) : null}
      </div>

    </>
  );

  return flat ? content : <div className="subcard preview-card">{content}</div>;
}
