import { readArray, readNumber, readPath, readString } from "../../utils/value";

export type ShareKind = "return" | "worth" | "alloc" | "spend" | "fire";
// hide：只给比例与指数；level：金额只露量级；show：显示真实金额
export type AmountMode = "hide" | "level" | "show";
export type SharePreset = "ytd" | "1y" | "since_inception";
export type PosterTone = "gain" | "loss" | "ink";

export const SHARE_KINDS: Array<{ key: ShareKind; label: string }> = [
  { key: "return", label: "投资收益" },
  { key: "worth", label: "净资产" },
  { key: "alloc", label: "资产配置" },
  { key: "spend", label: "年度账单" },
  { key: "fire", label: "FIRE 进度" },
];

export const SHARE_PRESETS: Array<{ key: SharePreset; label: string }> = [
  { key: "ytd", label: "今年以来" },
  { key: "1y", label: "近一年" },
  { key: "since_inception", label: "成立以来" },
];

export const AMOUNT_MODES: Array<{ key: AmountMode; label: string; note: string }> = [
  { key: "hide", label: "隐藏金额", note: "金额换算成收益率、占比与指数，坐标轴只标百分比。" },
  { key: "level", label: "只露量级", note: "金额只以量级出现，如「数十万」「数百万」，不出现具体数字。" },
  { key: "show", label: "显示金额", note: "海报将包含真实金额，分享前请确认接收对象。" },
];

export type PosterFigure = {
  value: string;
  unit: string;
  tone: PosterTone;
};

export type PosterPlate =
  | { type: "figure"; lead: string; figure: PosterFigure; sub: string }
  | { type: "split"; lead: string; segments: Array<{ label: string; pct: number }>; sub: string };

export type PosterLinePoint = {
  x: number; // 区间内 0..1 的位置
  y: number;
};

export type PosterBody =
  | {
      type: "line";
      main: PosterLinePoint[];
      bench: PosterLinePoint[] | null;
      baseline: number;
      baselineLabel: string;
      markers: PosterLinePoint[];
      startLabel: string;
      endLabel: string;
      legend: Array<{ label: string; style: "main" | "bench" | "marker" }>;
    }
  | {
      type: "bars";
      title: string;
      // share：按 0–100% 绘制；relative：最大一项占满
      scale: "share" | "relative";
      rows: Array<{ label: string; pct: number; text: string; highlight: boolean; muted: boolean }>;
    }
  | { type: "ruler"; pct: number }
  | null;

export type PosterModel = {
  kind: ShareKind;
  head: string;
  kicker: string;
  plate: PosterPlate;
  body: PosterBody;
  story: string;
  // 品牌标识下方的小字，告诉看海报的人金额是刻意隐去的
  badge: string | null;
  fileStem: string;
};

export type PosterResult = { ok: true; model: PosterModel } | { ok: false; reason: string };

/* ── Formatting ── */

const MINUS = "−";
const AMOUNT = new Intl.NumberFormat("zh-CN", { maximumFractionDigits: 0 });

export function signedPct(rate: number, digits = 2): string {
  const pct = rate * 100;
  const text = Math.abs(pct).toFixed(digits);
  if (Number(text) === 0) return text;
  return `${pct > 0 ? "+" : MINUS}${text}`;
}

export function plainPct(ratio: number, digits = 1): string {
  return (ratio * 100).toFixed(digits);
}

export function amountText(cents: number, signed = false): string {
  const yuan = Math.round(cents / 100);
  const body = AMOUNT.format(Math.abs(yuan));
  if (!signed || yuan === 0) return yuan < 0 ? `${MINUS}${body}` : body;
  return `${yuan > 0 ? "+" : MINUS}${body}`;
}

// 只描述量级，不透露具体数字
export function magnitudeText(cents: number): string {
  const yuan = Math.abs(cents) / 100;
  if (yuan < 10_000) return "不足一万";
  if (yuan < 100_000) return "数万";
  if (yuan < 1_000_000) return "数十万";
  if (yuan < 10_000_000) return "数百万";
  if (yuan < 100_000_000) return "数千万";
  return "过亿";
}

function toneOf(value: number): PosterTone {
  if (value > 0) return "gain";
  if (value < 0) return "loss";
  return "ink";
}

const monthDay = (date: string) => `${Number(date.slice(5, 7))}月${Number(date.slice(8, 10))}日`;

function presetLabel(preset: SharePreset) {
  return SHARE_PRESETS.find((p) => p.key === preset)?.label ?? "今年以来";
}

function dotRange(from?: string, to?: string) {
  if (!from || !to) return "";
  const f = from.replace(/-/g, ".");
  return from.slice(0, 4) === to.slice(0, 4) ? `${f} — ${to.slice(5).replace("-", ".")}` : `${f} — ${to.replace(/-/g, ".")}`;
}

function badgeFor(mode: AmountMode, hidden: string) {
  if (mode === "hide") return hidden;
  if (mode === "level") return "金额仅显示量级";
  return null;
}

// 按日期铺开横坐标，快照间隔不均匀时也保持真实间距
function datedPoints(rows: Array<{ date: string; value: number }>): PosterLinePoint[] {
  if (!rows.length) return [];
  const t0 = Date.parse(rows[0].date);
  const span = Date.parse(rows[rows.length - 1].date) - t0;
  return rows.map((row, i) => ({
    x: span > 0 ? (Date.parse(row.date) - t0) / span : rows.length > 1 ? i / (rows.length - 1) : 0.5,
    y: row.value,
  }));
}

function maxDrawdown(values: number[], dates: string[]) {
  let peak = -Infinity;
  let peakDate = "";
  let worst = 0;
  let from = "";
  let to = "";
  values.forEach((v, i) => {
    if (v >= peak) {
      peak = v;
      peakDate = dates[i];
      return;
    }
    const dd = peak > 0 ? (v - peak) / peak : 0;
    if (dd < worst) {
      worst = dd;
      from = peakDate;
      to = dates[i];
    }
  });
  return { rate: worst, from, to };
}

const shortDate = (date: string) => `${date.slice(5, 7)}.${date.slice(8, 10)}`;

/* ── 收益手记 ── */

export function buildReturnPoster(input: {
  ret: unknown;
  curve: unknown;
  bench: unknown;
  preset: SharePreset;
  mode: AmountMode;
}): PosterResult {
  const { ret, curve, bench, preset, mode } = input;
  const rate = readNumber(ret, "metrics.return_rate");
  if (rate === undefined) return { ok: false, reason: "这段时间还没有可计算的投资收益。" };
  const profit = readNumber(ret, "metrics.profit_cents") ?? 0;
  const annualized = readNumber(ret, "metrics.annualized_rate");
  const label = presetLabel(preset);

  const rows = readArray(curve, "rows")
    .map((row) => ({ date: readString(row, "snapshot_date") ?? "", value: readNumber(row, "cumulative_return_rate") }))
    .filter((row): row is { date: string; value: number } => Boolean(row.date) && typeof row.value === "number");

  const benchCurve = readArray(bench, "curves").find((c) => readArray(c, "rows").length > 1);
  const benchLabel = benchCurve ? readString(benchCurve, "label") ?? "基准" : "";
  const benchByDate = new Map<string, number>();
  for (const row of benchCurve ? readArray(benchCurve, "rows") : []) {
    const date = readString(row, "snapshot_date");
    const value = readNumber(row, "cumulative_return_rate");
    if (date && typeof value === "number") benchByDate.set(date, value);
  }
  const benchEnd = benchCurve ? readNumber(benchCurve, "end_return_rate") : undefined;
  const beat = typeof benchEnd === "number" ? (rate - benchEnd) * 100 : undefined;
  const beatText =
    typeof beat === "number" && typeof benchEnd === "number"
      ? `${beat >= 0 ? "跑赢" : "跑输"}${benchLabel} ${Math.abs(beat).toFixed(2)} 个百分点`
      : "";

  const range = dotRange(readString(ret, "range.effective_from"), readString(ret, "range.effective_to"));
  let lead: string;
  let figure: PosterFigure;
  let sub: string;
  if (mode === "hide") {
    lead = `${label}，我的投资收益率`;
    figure = { value: signedPct(rate), unit: "%", tone: toneOf(rate) };
    sub =
      typeof benchEnd === "number"
        ? `同期${benchLabel} ${signedPct(benchEnd)}% · ${beatText}`
        : typeof annualized === "number"
        ? `年化 ${signedPct(annualized)}% · ${range}`
        : range;
  } else {
    lead = `${label}，我的投资收益`;
    figure =
      mode === "level"
        ? { value: `${profit < 0 ? MINUS : "+"}${magnitudeText(profit)}`, unit: "元", tone: toneOf(profit) }
        : { value: amountText(profit, true), unit: "元", tone: toneOf(profit) };
    sub = [`收益率 ${signedPct(rate)}%`, beatText].filter(Boolean).join(" · ");
  }

  let body: PosterBody = null;
  if (rows.length > 1) {
    const benchRows = rows
      .filter((row) => benchByDate.has(row.date))
      .map((row) => ({ date: row.date, value: (benchByDate.get(row.date) ?? 0) * 100 }));
    const t0 = Date.parse(rows[0].date);
    const span = Date.parse(rows[rows.length - 1].date) - t0 || 1;
    body = {
      type: "line",
      main: datedPoints(rows.map((r) => ({ date: r.date, value: r.value * 100 }))),
      bench: benchRows.length > 1 ? benchRows.map((r) => ({ x: (Date.parse(r.date) - t0) / span, y: r.value })) : null,
      baseline: 0,
      baselineLabel: "0%",
      markers: [],
      startLabel: shortDate(rows[0].date),
      endLabel: shortDate(rows[rows.length - 1].date),
      legend: benchRows.length > 1 ? [{ label: "我的组合", style: "main" }, { label: benchLabel, style: "bench" }] : [],
    };
  }

  const dd = maxDrawdown(rows.map((r) => 1 + r.value), rows.map((r) => r.date));
  const story =
    dd.rate < -0.0001
      ? `最大回撤 ${MINUS}${Math.abs(dd.rate * 100).toFixed(2)}%（${monthDay(dd.from)} → ${monthDay(dd.to)}）。`
      : rows.length > 1
      ? "这段时间没有出现回撤。"
      : "";

  return {
    ok: true,
    model: {
      kind: "return",
      head: "收益手记",
      kicker: `${label} · 投资收益`,
      plate: { type: "figure", lead, figure, sub },
      body,
      story,
      badge: badgeFor(mode, "金额已隐藏 · 仅展示比例"),
      fileStem: `收益手记-${label}`,
    },
  };
}

/* ── 净资产手记 ── */

export function buildWorthPoster(input: { curve: unknown; preset: SharePreset; mode: AmountMode }): PosterResult {
  const { curve, preset, mode } = input;
  const rows = readArray(curve, "rows")
    .map((row) => ({ date: readString(row, "snapshot_date") ?? "", value: readNumber(row, "net_asset_total_cents") }))
    .filter((row): row is { date: string; value: number } => Boolean(row.date) && typeof row.value === "number");
  if (rows.length < 2) return { ok: false, reason: "这段时间的净资产记录不足两次，暂时画不出曲线。" };
  const start = rows[0].value;
  const end = rows[rows.length - 1].value;
  if (start <= 0) return { ok: false, reason: "期初净资产为零或负值，无法换算增长比例。" };
  const label = presetLabel(preset);
  const change = (end - start) / start;
  const index = rows.map((r) => ({ date: r.date, value: (r.value / start) * 100 }));

  let lead: string;
  let figure: PosterFigure;
  let sub: string;
  if (mode === "hide") {
    lead = `${label}，我的净资产${change >= 0 ? "增长了" : "回落了"}`;
    figure = { value: plainPct(Math.abs(change)), unit: "%", tone: toneOf(change) };
    sub = `以期初为 100，此刻是 ${index[index.length - 1].value.toFixed(1)}`;
  } else {
    lead = mode === "level" ? "此刻，我的净资产在" : "此刻，我的净资产";
    figure =
      mode === "level"
        ? { value: magnitudeText(end), unit: "元", tone: "ink" }
        : { value: amountText(end), unit: "元", tone: "ink" };
    sub = `较期初 ${signedPct(change, 1)}%`;
  }

  // 标出净资产创新高的月份（每月取第一次）
  const points = datedPoints(index);
  const markers: PosterLinePoint[] = [];
  let peak = index[0].value;
  let lastMonth = "";
  index.forEach((row, i) => {
    if (i === 0 || row.value <= peak) return;
    peak = row.value;
    const month = row.date.slice(0, 7);
    if (month !== lastMonth) {
      markers.push(points[i]);
      lastMonth = month;
    }
  });
  const dd = maxDrawdown(index.map((r) => r.value), index.map((r) => r.date));
  const story = [
    markers.length ? `${markers.length} 个月创下新高` : "这段时间还没有创下新高",
    dd.rate < -0.0001 ? `最深一次回落 ${Math.abs(dd.rate * 100).toFixed(1)}%` : "",
  ]
    .filter(Boolean)
    .join("，") + "。";

  return {
    ok: true,
    model: {
      kind: "worth",
      head: "净资产手记",
      kicker: `${label} · 净资产`,
      plate: { type: "figure", lead, figure, sub },
      body: {
        type: "line",
        main: points,
        bench: null,
        baseline: 100,
        baselineLabel: "100",
        markers: markers.slice(-12),
        startLabel: shortDate(rows[0].date),
        endLabel: shortDate(rows[rows.length - 1].date),
        legend: markers.length ? [{ label: "创新高的月份", style: "marker" }] : [],
      },
      story,
      badge: badgeFor(mode, "金额已隐藏 · 仅展示指数"),
      fileStem: `净资产手记-${label}`,
    },
  };
}

/* ── 配置手记 ── */

export function buildAllocPoster(input: { overview: unknown; mode: AmountMode }): PosterResult {
  const { overview, mode } = input;
  const investment = Math.max(0, readNumber(overview, "summary.investment_total_cents") ?? 0);
  const cash = Math.max(0, readNumber(overview, "summary.cash_total_cents") ?? 0);
  const realEstate = Math.max(0, readNumber(overview, "summary.real_estate_total_cents") ?? 0);
  const liability = Math.abs(readNumber(overview, "summary.liability_total_cents") ?? 0);
  const gross = readNumber(overview, "summary.gross_assets_total_cents") ?? investment + cash + realEstate;
  if (gross <= 0) return { ok: false, reason: "还没有资产记录，先去记一笔吧。" };
  const asOf = readString(overview, "as_of") ?? readString(overview, "summary.as_of") ?? "";

  const segments = [
    { label: "投资", value: investment },
    { label: "不动产", value: realEstate },
    { label: "现金", value: cash },
  ]
    .filter((s) => s.value > 0)
    .sort((a, b) => b.value - a.value)
    .map((s) => ({ label: s.label, pct: (s.value / gross) * 100 }));

  const investable = investment + cash;
  const sub =
    mode === "hide"
      ? `资产负债率 ${plainPct(liability / gross)}%`
      : mode === "level"
      ? `总资产 · ${magnitudeText(gross)}元`
      : `总资产 ${amountText(gross)} 元`;
  const ratio = (label: string, part: number, whole: number, highlight = false) => {
    const pct = whole > 0 ? (part / whole) * 100 : 0;
    return { label, pct, text: `${pct.toFixed(1)}%`, highlight, muted: false };
  };

  return {
    ok: true,
    model: {
      kind: "alloc",
      head: "配置手记",
      kicker: `${asOf ? monthDay(asOf) : "此刻"} · 资产配置`,
      plate: { type: "split", lead: "我的资产，这样分布", segments, sub },
      body: {
        type: "bars",
        title: "几个关键比例",
        scale: "share",
        rows: [
          ratio("可投资产占总资产", investable, gross, true),
          ratio("投资占可投资产", investment, investable),
          ratio("负债占总资产", liability, gross),
        ],
      },
      story: asOf ? `数据截至 ${asOf.replace(/-/g, ".")}。` : "",
      badge: badgeFor(mode, "只含比例 · 不含任何金额"),
      fileStem: `配置手记-${asOf || "当前"}`,
    },
  };
}

/* ── 年度账单 ── */

export function buildSpendPoster(input: { consumption: unknown; income: unknown; year: string; mode: AmountMode }): PosterResult {
  const { consumption, income, year, mode } = input;
  const totalYuan = readNumber(consumption, "consumption_total_value") ?? 0;
  const total = Math.round(totalYuan * 100);
  if (total <= 0) return { ok: false, reason: `${year} 年还没有消费记录。` };
  const incomeCents = readNumber(income, "summary.total_income_cents") ?? 0;
  const savings = incomeCents > 0 ? (incomeCents - total) / incomeCents : null;

  const cats = readArray(consumption, "categories")
    .map((c) => ({ label: readString(c, "category") ?? "待分类", cents: Math.round((readNumber(c, "amount") ?? 0) * 100) }))
    .filter((c) => c.cents > 0)
    .sort((a, b) => b.cents - a.cents);
  const top = cats.slice(0, 4);
  const restCents = total - top.reduce((sum, c) => sum + c.cents, 0);
  const share = (cents: number) => (cents / total) * 100;

  let lead: string;
  let figure: PosterFigure;
  let sub: string;
  const savingsText = savings !== null ? `储蓄率 ${plainPct(savings, 0)}%` : "";
  if (mode === "hide") {
    if (savings !== null) {
      lead = "这一年，我的储蓄率是";
      figure = { value: plainPct(savings, 0), unit: "%", tone: "ink" };
      sub = savings >= 0 ? `每赚 100 元，存下 ${Math.round(savings * 100)} 元` : "这一年花得比赚得多";
    } else {
      lead = "这一年，花得最多的是";
      figure = { value: top[0]?.label ?? "—", unit: "", tone: "ink" };
      sub = top[0] ? `占全部消费 ${share(top[0].cents).toFixed(0)}%` : "";
    }
  } else if (mode === "level") {
    lead = "这一年，我的消费在";
    figure = { value: magnitudeText(total), unit: "元", tone: "ink" };
    sub = savingsText || `共 ${readNumber(consumption, "consumption_count") ?? 0} 笔`;
  } else {
    lead = "这一年，我一共花了";
    figure = { value: amountText(total), unit: "元", tone: "ink" };
    sub = savingsText || `共 ${readNumber(consumption, "consumption_count") ?? 0} 笔`;
  }

  const rows = top.map((c, i) => ({ label: c.label, pct: share(c.cents), text: `${share(c.cents).toFixed(0)}%`, highlight: i === 0, muted: false }));
  if (restCents > 0 && cats.length > top.length) {
    rows.push({ label: "其他", pct: share(restCents), text: `${share(restCents).toFixed(0)}%`, highlight: false, muted: true });
  }

  const months = readArray(consumption, "months")
    .map((m) => ({ month: readString(m, "month") ?? "", value: readNumber(m, "amount") ?? 0 }))
    .filter((m) => m.month && m.value > 0);
  let story = "";
  if (months.length >= 2) {
    const low = months.reduce((a, b) => (b.value < a.value ? b : a));
    const high = months.reduce((a, b) => (b.value > a.value ? b : a));
    story = `${Number(low.month.slice(5, 7))} 月花得最少，${Number(high.month.slice(5, 7))} 月最多。`;
  }

  return {
    ok: true,
    model: {
      kind: "spend",
      head: "年度账单",
      kicker: `${year} · 收支`,
      plate: { type: "figure", lead, figure, sub },
      body: { type: "bars", title: "钱花在了这些地方", scale: "relative", rows },
      story,
      badge: badgeFor(mode, "金额已隐藏 · 仅展示比例"),
      fileStem: `年度账单-${year}`,
    },
  };
}

/* ── FIRE 手记 ── */

export function buildFirePoster(input: { fire: unknown; mode: AmountMode }): PosterResult {
  const { fire, mode } = input;
  const ratio = readNumber(fire, "metrics.freedom_ratio");
  if (ratio === undefined) return { ok: false, reason: "请先在 FIRE 进度页设置月度预算，才能计算自由度。" };
  const years = readNumber(fire, "metrics.coverage_years") ?? 0;
  const required = readNumber(fire, "metrics.required_assets_cents") ?? 0;
  const remaining = readNumber(fire, "metrics.remaining_to_goal_cents") ?? 0;
  const swr = readString(fire, "withdrawal_rate_pct_text") ?? "4.00%";
  const basis = readPath(fire, "deduct_liabilities") === true ? " · 已扣除负债" : "";
  const pct = ratio * 100;
  const done = ratio >= 1;

  const sub =
    mode === "hide"
      ? `按 ${swr} 提取率${basis} · 可覆盖 ${years.toFixed(1)} 年支出`
      : mode === "level"
      ? `目标资产 ${magnitudeText(required)}元 · 可覆盖 ${years.toFixed(1)} 年支出`
      : `目标资产 ${amountText(required)} 元${basis}`;
  const story = done
    ? `已超出目标 ${(pct - 100).toFixed(1)} 个百分点。`
    : mode === "hide"
    ? `还差 ${(100 - pct).toFixed(1)} 个百分点。`
    : mode === "level"
    ? `距目标还差${magnitudeText(remaining)}元。`
    : `距目标还差 ${amountText(remaining)} 元。`;

  return {
    ok: true,
    model: {
      kind: "fire",
      head: "FIRE 手记",
      kicker: "财务自由 · 进度",
      plate: {
        type: "figure",
        lead: done ? "已经实现财务自由，自由度" : "离财务自由，已经走了",
        figure: { value: pct.toFixed(1), unit: "%", tone: "ink" },
        sub,
      },
      body: { type: "ruler", pct: Math.max(0, Math.min(100, pct)) },
      story,
      badge: badgeFor(mode, "金额已隐藏 · 目标与资产不显示"),
      fileStem: "FIRE手记",
    },
  };
}
