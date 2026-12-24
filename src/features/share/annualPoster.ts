import { readArray, readNumber, readString } from "../../utils/value";
import {
  amountText, badgeFor, magnitudeText, plainPct, signedPct, toneOf,
  type AmountMode, type PosterBody, type PosterResult,
} from "./posterModel";

type AnnualInput = {
  kind: "annual" | "balance";
  year: string;
  mode: AmountMode;
  consumption: unknown;
  income: unknown;
  ret?: unknown;
  curve?: unknown;
};

function displayAmount(cents: number, mode: AmountMode, signed = false) {
  if (mode === "show") return amountText(cents, signed);
  if (!cents) return "0";
  return (cents < 0 ? "−" : signed ? "+" : "") + magnitudeText(cents);
}

export function buildAnnualPoster({ kind, year, mode, consumption, income, ret, curve }: AnnualInput): PosterResult {
  const costs = new Map(readArray(consumption, "months").map((row) => [
    readString(row, "month"), Math.round((readNumber(row, "amount") ?? 0) * 100),
  ]));
  const earnings = new Map(readArray(income, "rows").map((row) => [
    readString(row, "month_key"), readNumber(row, "total_income_cents") ?? 0,
  ]));
  // 只对两边都有记录的月份算结余，避免把缺失账单算作零消费。
  let earned = 0;
  let spent = 0;
  let matched = 0;
  let positive = 0;
  const months = Array.from({ length: 12 }, (_, i) => {
    const key = `${year}-${String(i + 1).padStart(2, "0")}`;
    const pay = earnings.get(key);
    const cost = costs.get(key);
    if (pay === undefined || pay <= 0 || cost === undefined || cost <= 0) return null;
    earned += pay;
    spent += cost;
    matched++;
    const net = pay - cost;
    if (net > 0) positive++;
    const text = mode === "hide" ? `${signedPct(net / pay, 1)}%` : `${displayAmount(net, mode, true)}元`;
    return { text, tone: toneOf(net) };
  });
  const badge = badgeFor(mode, "金额已隐藏");
  const rate = earned ? `${plainPct((earned - spent) / earned, 1)}%` : "";
  if (kind === "balance") {
    if (!matched) return { ok: false, reason: `${year} 年暂无同时记录工资或公积金与消费的月份。` };
    return { ok: true, model: {
      kind, head: "结余月历", kicker: `${year} · ${mode === "hide" ? "每月结余率" : "每月结余"}`,
      plate: {
        type: "figure", lead: `收支都有记录的 ${matched} 个月里`,
        figure: { value: String(positive), unit: "个月有结余", tone: "ink" },
        sub: `合计结余率 ${rate} · 收入仅计工资和公积金`,
      },
      body: { type: "calendar", months },
      story: "标「—」的月份缺少收入或消费记录，不计入统计。",
      badge, fileStem: `结余月历-${year}`,
    } };
  }

  const rows: Extract<PosterBody, { type: "review" }>["rows"] = [];
  const hidden = mode === "hide";
  const count = readNumber(consumption, "consumption_count");
  const total = readNumber(consumption, "consumption_total_value");
  const pay = readNumber(income, "summary.total_income_cents");
  if (pay && pay > 0) {
    const n = [...earnings.values()].filter((v) => v > 0).length;
    rows.push({ label: "工资与公积金", period: "有收入记录", value: hidden ? `${n} 个月` : `${displayAmount(pay, mode)}元` });
  }
  if (total && count) {
    rows.push({ label: "日常消费", period: `${costs.size} 个月有记录`, value: hidden ? `${count} 笔` : `${displayAmount(Math.round(total * 100), mode)}元` });
  }
  const period = (a: string, b: string) => `${a.slice(5).replace("-", ".")} — ${b.slice(5).replace("-", ".")}`;
  const from = readString(ret, "range.effective_from");
  const to = readString(ret, "range.effective_to");
  const growth = readNumber(ret, "metrics.return_rate");
  if (from?.startsWith(year) && to?.startsWith(year) && from < to && growth !== undefined) {
    rows.push({ label: "投资收益率", period: period(from, to), value: `${signedPct(growth)}%` });
  }
  const points = readArray(curve, "rows").flatMap((row) => {
    const date = readString(row, "snapshot_date");
    const value = readNumber(row, "net_asset_total_cents");
    return date?.startsWith(year) && value !== undefined ? [{ date, value }] : [];
  });
  const first = points[0];
  const last = points[points.length - 1];
  if (first && first.date < last.date && (!hidden || first.value > 0)) {
    const delta = last.value - first.value;
    rows.push({
      label: "净资产变化", period: period(first.date, last.date),
      value: hidden ? `${signedPct(delta / first.value, 1)}%` : `${displayAmount(delta, mode, true)}元`,
    });
  }
  if (!rows.length) return { ok: false, reason: `${year} 年的记录还不足以生成年度回顾。` };
  return { ok: true, model: {
    kind, head: "年度回顾", kicker: "知衡 · 财务手记",
    plate: {
      type: "figure", lead: "我的财务年报",
      figure: { value: year, unit: "", tone: "ink" },
      sub: matched ? `${matched} 个月收支都有记录 · 合计结余率 ${rate}` : "这一年，留在账本里的数字",
    },
    body: { type: "review", rows },
    story: matched ? "结余按同期工资和公积金减去消费计算。" : "仅展示有记录的项目。",
    badge, fileStem: `年度回顾-${year}`,
  } };
}
