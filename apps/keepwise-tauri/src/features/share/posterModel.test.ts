import { buildAnnualPoster } from "./annualPoster";
import { describe, expect, it } from "vitest";
import {
  amountText,
  buildAllocPoster,
  buildFirePoster,
  buildReturnPoster,
  buildSpendPoster,
  buildWorthPoster,
  magnitudeText,
  signedPct,
  type AmountMode,
  type PosterResult,
} from "./posterModel";

const ret = {
  range: { effective_from: "2026-01-01", effective_to: "2026-12-01" },
  metrics: { return_rate: 0.1284, annualized_rate: 0.14, profit_cents: 14_826_000 },
};
const curve = {
  rows: [
    { snapshot_date: "2026-01-01", cumulative_return_rate: 0 },
    { snapshot_date: "2026-03-12", cumulative_return_rate: 0.08 },
    { snapshot_date: "2026-04-08", cumulative_return_rate: 0.0336 },
    { snapshot_date: "2026-12-01", cumulative_return_rate: 0.1284 },
  ],
};
const bench = {
  curves: [
    { label: "沪深300", end_return_rate: 0.0662, rows: [
      { snapshot_date: "2026-01-01", cumulative_return_rate: 0 },
      { snapshot_date: "2026-12-01", cumulative_return_rate: 0.0662 },
    ] },
  ],
};
const wealthCurve = {
  rows: [
    { snapshot_date: "2026-01-01", net_asset_total_cents: 273_300_000 },
    { snapshot_date: "2026-03-01", net_asset_total_cents: 280_000_000 },
    { snapshot_date: "2026-05-01", net_asset_total_cents: 270_000_000 },
    { snapshot_date: "2026-12-01", net_asset_total_cents: 307_200_000 },
  ],
};
const overview = {
  as_of: "2026-12-01",
  summary: {
    investment_total_cents: 129_000_000,
    cash_total_cents: 27_000_000,
    real_estate_total_cents: 220_000_000,
    liability_total_cents: 68_500_000,
    gross_assets_total_cents: 376_000_000,
  },
};
const consumption = {
  consumption_total_value: 186_400,
  consumption_count: 820,
  categories: [
    { category: "餐饮", amount: 52_192 },
    { category: "居住", amount: 41_008 },
    { category: "出行", amount: 22_368 },
    { category: "购物", amount: 20_504 },
    { category: "娱乐", amount: 14_912 },
    { category: "医疗", amount: 35_416 },
  ],
  months: [
    { month: "2026-01", amount: 16_000 },
    { month: "2026-02", amount: 9_000 },
    { month: "2026-11", amount: 21_000 },
  ],
};
const income = {
  summary: { total_income_cents: 32_137_900 },
  rows: [
    { month_key: "2026-01", total_income_cents: 2_000_000 },
    { month_key: "2026-02", total_income_cents: 500_000 },
    { month_key: "2026-03", total_income_cents: 29_637_900 },
  ],
};
const annual = { consumption, income, ret, curve: wealthCurve, year: "2026" };
const fire = {
  withdrawal_rate_pct_text: "4.00%",
  metrics: { freedom_ratio: 0.63, coverage_years: 15.75, required_assets_cents: 486_000_000, remaining_to_goal_cents: 179_800_000 },
};

function buildAll(mode: AmountMode): PosterResult[] {
  return [
    buildReturnPoster({ ret, curve, bench, preset: "ytd", mode }),
    buildWorthPoster({ curve: wealthCurve, preset: "ytd", mode }),
    buildAllocPoster({ overview, mode }),
    buildAnnualPoster({ ...annual, kind: "annual", mode }),
    buildAnnualPoster({ ...annual, kind: "balance", mode }),
    buildSpendPoster({ consumption, year: "2026", mode }),
    buildFirePoster({ fire, mode }),
  ];
}

describe("share poster models", () => {
  it("formats helpers", () => {
    expect(signedPct(0.1284)).toBe("+12.84");
    expect(signedPct(-0.043)).toBe("−4.30");
    expect(amountText(14_826_000, true)).toBe("+148,260");
    expect(magnitudeText(14_826_000)).toBe("数十万");
    expect(magnitudeText(-307_200_000)).toBe("数百万");
  });

  it("never leaks an amount when amounts are hidden", () => {
    const amounts = ["148,260", "148260", "3,072,000", "3,760,000", "186,400", "4,860,000", "数十万", "数百万", "元 "];
    for (const result of buildAll("hide")) {
      expect(result.ok).toBe(true);
      const text = JSON.stringify(result);
      for (const amount of amounts) expect(text).not.toContain(amount);
      if (result.ok) expect(result.model.badge).toBeTruthy();
    }
  });

  it("shows only magnitude words in level mode", () => {
    for (const result of buildAll("level")) {
      const text = JSON.stringify(result);
      expect(text).not.toMatch(/\d{1,3},\d{3}/);
    }
  });

  it("builds the return poster with benchmark and drawdown", () => {
    const hidden = buildReturnPoster({ ret, curve, bench, preset: "ytd", mode: "hide" });
    if (!hidden.ok) throw new Error(hidden.reason);
    expect(hidden.model.plate).toMatchObject({ type: "figure", figure: { value: "+12.84", unit: "%", tone: "gain" } });
    expect(hidden.model.plate.sub).toContain("跑赢沪深300 6.22 个百分点");
    expect(hidden.model.story).toBe("最大回撤 −4.30%（3月12日 → 4月8日）。");
    expect(hidden.model.body?.type).toBe("line");

    const shown = buildReturnPoster({ ret, curve, bench: null, preset: "ytd", mode: "show" });
    if (!shown.ok) throw new Error(shown.reason);
    expect(shown.model.plate).toMatchObject({ figure: { value: "+148,260", unit: "元" } });
    expect(shown.model.badge).toBeNull();
  });

  it("indexes net worth to 100 and marks new-high months", () => {
    const result = buildWorthPoster({ curve: wealthCurve, preset: "ytd", mode: "hide" });
    if (!result.ok) throw new Error(result.reason);
    expect(result.model.plate).toMatchObject({ figure: { value: "12.4", unit: "%" }, sub: "以期初为 100，此刻是 112.4" });
    expect(result.model.body?.type === "line" && result.model.body.markers.length).toBe(2);
    expect(result.model.story).toContain("2 个月创下新高");
  });

  it("derives category shares and allocation ratios", () => {
    const spend = buildSpendPoster({ consumption, year: "2026", mode: "hide" });
    if (!spend.ok) throw new Error(spend.reason);
    expect(spend.model.plate).toMatchObject({ figure: { value: "820", unit: "笔消费" } });
    expect(spend.model.body?.type === "bars" && spend.model.body.rows.map((r) => r.label)).toEqual(["餐饮", "居住", "医疗", "出行", "其他"]);
    expect(spend.model.story).toBe("2 月花得最少，11 月最多。");

    const alloc = buildAllocPoster({ overview, mode: "hide" });
    if (!alloc.ok) throw new Error(alloc.reason);
    expect(alloc.model.plate.type === "split" && alloc.model.plate.segments.map((s) => s.label)).toEqual(["不动产", "投资", "现金"]);
    expect(alloc.model.plate.sub).toBe("资产负债率 18.2%");
  });

  it("notes when FIRE investable assets exclude liabilities", () => {
    const result = buildFirePoster({ fire: { ...fire, deduct_liabilities: true }, mode: "hide" });
    if (!result.ok) throw new Error(result.reason);
    expect(result.model.plate.sub).toBe("按 4.00% 提取率 · 已扣除负债 · 可覆盖 15.8 年支出");
  });

  it("explains why a poster cannot be drawn", () => {
    expect(buildFirePoster({ fire: { metrics: {} }, mode: "hide" })).toMatchObject({ ok: false });
    expect(buildSpendPoster({ consumption: {}, year: "2026", mode: "hide" })).toMatchObject({ ok: false });
    expect(buildWorthPoster({ curve: { rows: [] }, preset: "1y", mode: "hide" })).toMatchObject({ ok: false });
  });
});

describe("年度分享", () => {
  it("按匹配月份汇总收支，不平均月结余率，不补齐空月份", () => {
    const result = buildAnnualPoster({ ...annual, kind: "balance", mode: "hide" });
    if (!result.ok || result.model.body?.type !== "calendar") throw new Error("没有生成月历");
    expect(result.model.plate).toMatchObject({ figure: { value: "1" }, lead: "收支都有记录的 2 个月里" });
    expect(result.model.plate.sub).toContain("0.0%");
    expect(result.model.body.months).toHaveLength(12);
    expect(result.model.body.months.slice(0, 3)).toEqual([
      { text: "+20.0%", tone: "gain" }, { text: "−80.0%", tone: "loss" }, null,
    ]);
    expect(result.model.body.months[10]).toBeNull();
    expect(buildAnnualPoster({ ...annual, year: "2025", kind: "balance", mode: "show" }).ok).toBe(false);
  });

  it("保留投资和净资产的实际区间，缺少收支时不推算结余", () => {
    const data = { ...annual, income: null, consumption: null, kind: "annual" as const, mode: "hide" as const };
    const result = buildAnnualPoster(data);
    if (!result.ok || result.model.body?.type !== "review") throw new Error("没有生成回顾");
    expect(result.model.plate.sub).not.toContain("结余");
    expect(result.model.body.rows).toEqual([
      { label: "投资收益率", period: "01.01 — 12.01", value: "+12.84%" },
      { label: "净资产变化", period: "01.01 — 12.01", value: "+12.4%" },
    ]);
    expect(buildAnnualPoster({ ...data, year: "2025" }).ok).toBe(false);
  });

  it("显示金额时正确换算消费单位并保留结余正负号", () => {
    const result = buildAnnualPoster({ ...annual, kind: "balance", mode: "show" });
    expect(result).toMatchObject({ ok: true, model: { badge: null } });
    expect(JSON.stringify(result)).toContain("+4,000元");
    expect(JSON.stringify(result)).toContain("−4,000元");
    const review = buildAnnualPoster({ ...annual, kind: "annual", mode: "show" });
    expect(JSON.stringify(review)).toContain("186,400元");
  });
});
