import { KEEP_SERIF_FAMILY } from "@keep-suite/tokens";
import type { GainLossColorScheme } from "../../types/app";
import type { PosterBody, PosterModel, PosterPlate, PosterTone, ShareKind } from "./posterModel";

// 知衡手记海报配色：纸本浅色（纸色底 + 浅玉底板）/ 墨玉夜读
export type PosterTheme = "light" | "dark";

type PosterTokens = {
  ground: string;
  plate: string;
  ink: string;
  ink2: string;
  muted: string;
  accent: string;
  accentMid: string;
  accentPale: string;
  track: string;
  bench: string;
  rule: string;
  guilloche: string;
  guillocheSoft: string;
  gain: Record<GainLossColorScheme, string>;
  loss: Record<GainLossColorScheme, string>;
  emblem: [string, string];
};

const TOKENS: Record<PosterTheme, PosterTokens> = {
  light: {
    ground: "#f3f2ec",
    plate: "#dbe9e3",
    ink: "#17262a",
    ink2: "#3a474a",
    muted: "#5d6764",
    accent: "#0f766e",
    accentMid: "#4fa596",
    accentPale: "#a9d3c8",
    track: "#e1e4de",
    bench: "#9aa29d",
    rule: "#c9cec8",
    guilloche: "#a6cdc3",
    guillocheSoft: "#b6d6ce",
    gain: { cn_red_up_green_down: "#b23b3b", intl_green_up_red_down: "#1f7a55" },
    loss: { cn_red_up_green_down: "#1f7a55", intl_green_up_red_down: "#b23b3b" },
    emblem: ["#109e90", "#058666"],
  },
  dark: {
    ground: "#10201e",
    plate: "#17302b",
    ink: "#e9eee9",
    ink2: "#c9d4cf",
    muted: "#93a29c",
    accent: "#7fd1c0",
    accentMid: "#4f9e8f",
    accentPale: "#2f5c53",
    track: "rgba(233,238,233,0.12)",
    bench: "#6f817a",
    rule: "rgba(233,238,233,0.16)",
    guilloche: "rgba(127,209,192,0.34)",
    guillocheSoft: "rgba(127,209,192,0.24)",
    gain: { cn_red_up_green_down: "#e3867a", intl_green_up_red_down: "#7fd1a0" },
    loss: { cn_red_up_green_down: "#7fd1a0", intl_green_up_red_down: "#e3867a" },
    emblem: ["#14b8a6", "#058e69"],
  },
};

const SERIF = `"${KEEP_SERIF_FAMILY}", "Noto Serif SC", "Source Han Serif SC", "Songti SC", STSong, serif`;
const SANS = '"Segoe UI Variable", "PingFang SC", "Microsoft YaHei", "Noto Sans SC", sans-serif';
export const POSTER_W = 540;
export const POSTER_H = 720;
const PX = 52;
const PY = 108;
const PW = POSTER_W - PX * 2;
const PH = 260;
const WORDMARK_RATIO = 54 / 38;

// 扭索纹位置：每张一处花环 + 一道波纹，彼此不对称
const ORNAMENT: Record<ShareKind, { rosette: [number, number]; waves: [number, number, number] }> = {
  annual: { rosette: [446, 5], waves: [-6, 284, 234] },
  balance: { rosette: [-28, 268], waves: [234, 442, 24] },
  return: { rosette: [452, -26], waves: [-6, 190, 226] },
  worth: { rosette: [470, 300], waves: [-6, 200, 22] },
  alloc: { rosette: [-64, 318], waves: [250, 440, 22] },
  spend: { rosette: [462, -30], waves: [-6, 190, 226] },
  fire: { rosette: [-34, -30], waves: [246, 442, 226] },
};

// 文字工具

function setText(
  ctx: CanvasRenderingContext2D,
  weight: number,
  size: number,
  color: string,
  align: CanvasTextAlign = "center",
  family = SERIF,
  spacingEm = 0,
) {
  ctx.font = `${weight} ${size}px ${family}`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = "alphabetic";
  ctx.letterSpacing = `${(size * spacingEm).toFixed(2)}px`;
  return size * spacingEm;
}

function fillTracked(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, spacing: number) {
  ctx.fillText(text, x + spacing / 2, y);
}

function fitSize(ctx: CanvasRenderingContext2D, text: string, weight: number, size: number, maxWidth: number) {
  ctx.letterSpacing = "0px";
  let s = size;
  for (; s > size * 0.5; s -= 2) {
    ctx.font = `${weight} ${s}px ${SERIF}`;
    if (ctx.measureText(text).width <= maxWidth) break;
  }
  return s;
}

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number, maxLines: number) {
  const lines: string[] = [];
  let line = "";
  for (const ch of text) {
    if (line && ctx.measureText(line + ch).width > maxWidth) {
      lines.push(line);
      line = "";
      if (lines.length === maxLines) return lines;
    }
    line += ch;
  }
  if (line) lines.push(line);
  return lines;
}

// 扭索纹：花环 + 交织波纹（纸币雕刻纹样）

function rosettePath(cx: number, cy: number) {
  const path = new Path2D();
  for (let k = 0; k < 11; k++) {
    const R = 56 + k * 7;
    for (let i = 0; i <= 240; i++) {
      const th = (i / 240) * Math.PI * 2;
      const r = R + 3.2 * Math.sin(18 * th + k * 0.55);
      const x = cx + r * Math.cos(th);
      const y = cy + r * Math.sin(th);
      if (i) path.lineTo(x, y);
      else path.moveTo(x, y);
    }
  }
  return path;
}

function wavesPath(x0: number, x1: number, y0: number) {
  const path = new Path2D();
  for (let j = 0; j < 6; j++) {
    for (let x = x0; x <= x1; x += 3) {
      const y = y0 + j * 4 + 6 * Math.sin(x * 0.06 + j * 0.8) * Math.sin(((x - x0) / (x1 - x0)) * Math.PI);
      if (x === x0) path.moveTo(x, y);
      else path.lineTo(x, y);
    }
  }
  return path;
}

function drawPlate(ctx: CanvasRenderingContext2D, kind: ShareKind, t: PosterTokens) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(PX, PY, PW, PH);
  ctx.clip();
  ctx.fillStyle = t.plate;
  ctx.fillRect(PX, PY, PW, PH);
  ctx.translate(PX, PY);
  const o = ORNAMENT[kind];
  ctx.lineWidth = 0.6;
  ctx.strokeStyle = t.guilloche;
  ctx.stroke(rosettePath(o.rosette[0], o.rosette[1]));
  ctx.strokeStyle = t.guillocheSoft;
  ctx.stroke(wavesPath(o.waves[0], o.waves[1], o.waves[2]));
  ctx.restore();
}

// 底板内容

function toneColor(tone: PosterTone, t: PosterTokens, scheme: GainLossColorScheme) {
  if (tone === "gain") return t.gain[scheme];
  if (tone === "loss") return t.loss[scheme];
  return t.ink;
}

function drawFigurePlate(
  ctx: CanvasRenderingContext2D,
  plate: Extract<PosterPlate, { type: "figure" }>,
  t: PosterTokens,
  scheme: GainLossColorScheme,
) {
  const cx = POSTER_W / 2;
  fillTracked(ctx, plate.lead, cx, PY + 82, setText(ctx, 400, 15, t.ink2, "center", SERIF, 0.06));

  const { value, unit, tone } = plate.figure;
  const unitSize = unit === "%" ? 40 : 18;
  ctx.letterSpacing = "0px";
  ctx.font = `300 ${unitSize}px ${SERIF}`;
  const uw = unit ? ctx.measureText(unit).width + (unit === "%" ? 2 : 8) : 0;
  // 量级词与分类名比数字更显重，字号收小
  const size = fitSize(ctx, value, 300, /[一-鿿]/.test(value) ? 60 : 84, PW - 48 - uw);
  setText(ctx, 300, size, toneColor(tone, t, scheme), "left", SERIF, -0.02);
  const fw = ctx.measureText(value).width;
  const x0 = cx - (fw + uw) / 2;
  ctx.fillText(value, x0, PY + 170);
  if (unit) {
    setText(ctx, unit === "%" ? 300 : 400, unitSize, unit === "%" ? toneColor(tone, t, scheme) : t.accent, "left");
    ctx.fillText(unit, x0 + fw + (unit === "%" ? 2 : 8), PY + 170);
  }
  setText(ctx, 400, 12.5, t.muted);
  ctx.fillText(plate.sub, cx, PY + 206, PW - 32);
}

function drawSplitPlate(ctx: CanvasRenderingContext2D, plate: Extract<PosterPlate, { type: "split" }>, t: PosterTokens) {
  const cx = POSTER_W / 2;
  fillTracked(ctx, plate.lead, cx, PY + 64, setText(ctx, 400, 15, t.ink2, "center", SERIF, 0.06));
  const barX = PX + 48;
  const barW = PW - 96;
  const fills = [t.accent, t.accentMid, t.accentPale];
  const segs = plate.segments.slice(0, 3);
  const gaps = Math.max(0, segs.length - 1) * 2;
  let x = barX;
  segs.forEach((seg, i) => {
    const w = ((barW - gaps) * seg.pct) / 100;
    ctx.fillStyle = fills[i];
    ctx.fillRect(x, PY + 90, Math.max(1, w), 14);
    x += w + 2;
  });
  segs.forEach((seg, i) => {
    const align: CanvasTextAlign = segs.length === 1 ? "center" : i === 0 ? "left" : i === segs.length - 1 ? "right" : "center";
    const ax = align === "left" ? barX : align === "right" ? barX + barW : cx;
    const num = seg.pct.toFixed(1);
    setText(ctx, 300, 40, t.ink, "left", SERIF, -0.02);
    const nw = ctx.measureText(num).width;
    ctx.font = `300 18px ${SERIF}`;
    const pw = ctx.measureText("%").width;
    const total = nw + pw + 2;
    const start = align === "left" ? ax : align === "right" ? ax - total : ax - total / 2;
    setText(ctx, 300, 40, t.ink, "left", SERIF, -0.02);
    ctx.fillText(num, start, PY + 170);
    setText(ctx, 300, 18, t.ink, "left");
    ctx.fillText("%", start + nw + 2, PY + 170);
    setText(ctx, 400, 12, t.muted, align);
    ctx.fillText(seg.label, ax, PY + 194);
  });
  setText(ctx, 400, 12.5, t.muted);
  ctx.fillText(plate.sub, cx, PY + 230, PW - 32);
}

// 底板下方的图表，返回故事句的基线位置

function drawBody(ctx: CanvasRenderingContext2D, body: PosterBody, t: PosterTokens, scheme: GainLossColorScheme): number {
  const top = PY + PH + 30;
  if (!body) return top + 18;

  if (body.type === "review") {
    const step = Math.min(50, 144 / body.rows.length);
    body.rows.forEach((row, i) => {
      const y = top + i * step + 20;
      setText(ctx, 500, 14, t.ink, "left");
      ctx.fillText(row.label, PX, y);
      setText(ctx, 400, 12, t.muted, "left", SANS);
      ctx.fillText(row.period, PX + 128, y);
      setText(ctx, 500, 18, t.accent, "right");
      ctx.fillText(row.value, PX + PW, y, 160);
      ctx.fillStyle = t.rule;
      ctx.fillRect(PX, y + 11, PW, 0.7);
    });
    return top + step * body.rows.length + 30;
  }

  if (body.type === "calendar") {
    setText(ctx, 600, 14, t.ink);
    const wide = body.months.some((month) => month && ctx.measureText(month.text).width > 61);
    const columns = wide ? 4 : 6;
    const w = (PW + 6) / columns - 6;
    const h = wide ? 43 : 66;
    body.months.forEach((month, i) => {
      const x = PX + (i % columns) * (w + 6);
      const y = top + Math.floor(i / columns) * (h + 6);
      ctx.fillStyle = month ? t.plate : t.track;
      ctx.fillRect(x, y, w, h);
      setText(ctx, 500, 11, t.muted, "center", SANS);
      ctx.fillText(`${i + 1} 月`, x + w / 2, y + (wide ? 15 : 21));
      setText(ctx, 600, 14, month ? toneColor(month.tone, t, scheme) : t.muted);
      ctx.fillText(month?.text ?? "—", x + w / 2, y + (wide ? 34 : 47), w - 6);
    });
    return top + 173;
  }

  if (body.type === "line") {
    const h = 96;
    const bottom = top + h;
    const values = [...body.main.map((p) => p.y), ...(body.bench ?? []).map((p) => p.y), body.baseline];
    let lo = Math.min(...values);
    let hi = Math.max(...values);
    const pad = Math.max((hi - lo) * 0.08, 0.5);
    lo -= pad;
    hi += pad;
    const x = (v: number) => PX + v * PW;
    const y = (v: number) => bottom - 4 - ((v - lo) / (hi - lo)) * (h - 8);
    const line = (points: typeof body.main) => {
      const path = new Path2D();
      points.forEach((p, i) => (i ? path.lineTo(x(p.x), y(p.y)) : path.moveTo(x(p.x), y(p.y))));
      return path;
    };

    const area = line(body.main);
    area.lineTo(x(body.main[body.main.length - 1].x), bottom);
    area.lineTo(x(body.main[0].x), bottom);
    area.closePath();
    ctx.fillStyle = t.plate;
    ctx.fill(area);

    ctx.save();
    ctx.strokeStyle = t.rule;
    ctx.lineWidth = 0.8;
    ctx.setLineDash([1, 3]);
    ctx.beginPath();
    ctx.moveTo(PX, y(body.baseline));
    ctx.lineTo(PX + PW, y(body.baseline));
    ctx.stroke();
    ctx.restore();
    setText(ctx, 400, 10, t.muted, "left");
    ctx.fillText(body.baselineLabel, PX + 2, y(body.baseline) - 5);

    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    if (body.bench) {
      ctx.save();
      ctx.strokeStyle = t.bench;
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 3]);
      ctx.stroke(line(body.bench));
      ctx.restore();
    }
    ctx.strokeStyle = t.accent;
    ctx.lineWidth = 1.3;
    ctx.stroke(line(body.main));
    for (const m of body.markers) {
      ctx.beginPath();
      ctx.arc(x(m.x), y(m.y), 2.6, 0, Math.PI * 2);
      ctx.fillStyle = t.ground;
      ctx.fill();
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }

    const labelY = bottom + 18;
    setText(ctx, 400, 11.5, t.muted, "left");
    ctx.fillText(body.startLabel, PX, labelY);
    ctx.textAlign = "right";
    ctx.fillText(body.endLabel, PX + PW, labelY);
    if (body.legend.length) {
      setText(ctx, 400, 10.5, t.muted, "left", SANS);
      const widths = body.legend.map((l) => 20 + ctx.measureText(l.label).width);
      let lx = POSTER_W / 2 - (widths.reduce((a, b) => a + b, 0) + 14 * (widths.length - 1)) / 2;
      body.legend.forEach((l, i) => {
        ctx.save();
        ctx.strokeStyle = l.style === "bench" ? t.bench : t.accent;
        ctx.lineWidth = l.style === "bench" ? 1 : 1.5;
        if (l.style === "bench") ctx.setLineDash([3, 3]);
        ctx.beginPath();
        if (l.style === "marker") {
          ctx.lineWidth = 1.2;
          ctx.arc(lx + 6, labelY - 4, 3, 0, Math.PI * 2);
        } else {
          ctx.moveTo(lx, labelY - 4);
          ctx.lineTo(lx + 14, labelY - 4);
        }
        ctx.stroke();
        ctx.restore();
        setText(ctx, 400, 10.5, t.muted, "left", SANS);
        ctx.fillText(l.label, lx + 20, labelY);
        lx += widths[i] + 14;
      });
    }
    return labelY + 36;
  }

  if (body.type === "bars") {
    fillTracked(ctx, body.title, PX, top + 10, setText(ctx, 500, 10.5, t.accent, "left", SANS, 0.2));
    const trackX = PX + 104;
    const trackW = PW - 104 - 56;
    const max = body.scale === "relative" ? Math.max(...body.rows.map((r) => r.pct), 1) : 100;
    body.rows.forEach((row, i) => {
      const ry = top + 34 + i * 22;
      setText(ctx, 400, 13.5, t.ink2, "left");
      ctx.fillText(row.label, PX, ry, 96);
      ctx.fillStyle = t.track;
      ctx.fillRect(trackX, ry - 6, trackW, 4);
      ctx.fillStyle = row.highlight ? t.accent : row.muted ? t.bench : t.accentMid;
      ctx.fillRect(trackX, ry - 6, Math.max(2, (trackW * row.pct) / max), 4);
      setText(ctx, 400, 13.5, t.ink2, "right");
      ctx.fillText(row.text, PX + PW, ry);
    });
    return top + 34 + (body.rows.length - 1) * 22 + 36;
  }

  // ruler
  const ry = top + 34;
  ctx.fillStyle = t.rule;
  ctx.fillRect(PX, ry, PW, 1);
  ctx.fillStyle = t.accent;
  ctx.fillRect(PX, ry - 1, (PW * body.pct) / 100, 3);
  for (let i = 0; i <= 10; i++) {
    const tx = PX + (PW * i) / 10;
    const major = i % 5 === 0;
    ctx.fillStyle = t.bench;
    ctx.fillRect(tx, ry - (major ? 7 : 4), 1, major ? 14 : 8);
    if (major) {
      setText(ctx, 400, 10.5, t.muted, i === 0 ? "left" : i === 10 ? "right" : "center");
      ctx.fillText(`${i * 10}%`, tx, ry + 24);
    }
  }
  const mx = PX + (PW * body.pct) / 100;
  ctx.beginPath();
  ctx.arc(mx, ry, 6.5, 0, Math.PI * 2);
  ctx.fillStyle = t.accent;
  ctx.fill();
  setText(ctx, 500, 10.5, t.accent, "center", SANS);
  ctx.fillText("此刻", Math.min(PX + PW - 12, Math.max(PX + 12, mx)), ry - 14);
  return ry + 64;
}

// 品牌标识：软件内同款图标 + 套件 SVG 字标

function drawEmblem(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, t: PosterTokens) {
  ctx.save();
  const grad = ctx.createLinearGradient(x, y, x + size, y + size);
  grad.addColorStop(0, t.emblem[0]);
  grad.addColorStop(1, t.emblem[1]);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.roundRect(x, y, size, size, Math.round(size * 0.27));
  ctx.fill();
  const glyph = size * 0.58;
  ctx.translate(x + (size - glyph) / 2, y + (size - glyph) / 2);
  ctx.scale(glyph / 24, glyph / 24);
  // 支点天平：与套件 BrandEmblem 同一 24 网格线形
  ctx.strokeStyle = "#ffffff";
  ctx.fillStyle = "#ffffff";
  ctx.lineWidth = 2;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.stroke(new Path2D("M3 5.4h18M12 5.4v3M12 8.4l-3.6 10.4h7.2ZM2 11.8l2.6-6.4 2.6 6.4M16.8 11.8l2.6-6.4 2.6 6.4"));
  const pans = new Path2D("M2 11.8a2.6 2.6 0 0 0 5.2 0ZM16.8 11.8a2.6 2.6 0 0 0 5.2 0Z");
  ctx.fill(pans);
  ctx.stroke(pans);
  ctx.restore();
}

function drawFooter(
  ctx: CanvasRenderingContext2D,
  caption: string,
  badge: string | null,
  t: PosterTokens,
  wordmark: HTMLImageElement | null,
) {
  const cx = POSTER_W / 2;
  const lockTop = badge ? POSTER_H - 38 - 24 - 30 : POSTER_H - 38 - 30;
  if (caption) {
    setText(ctx, 400, 14.5, t.ink2, "left", SERIF, 0.04);
    const body = ctx.measureText(caption).width > PW - 40 ? wrapLines(ctx, caption, PW - 40, 1)[0] : caption;
    const ow = ctx.measureText("“").width;
    const bw = ctx.measureText(body).width;
    const cw = ctx.measureText("”").width;
    let x = cx - (ow + bw + cw) / 2;
    const y = lockTop - 26;
    ctx.fillStyle = t.accent;
    ctx.fillText("“", x, y);
    x += ow;
    ctx.fillStyle = t.ink2;
    ctx.fillText(body, x, y);
    ctx.fillStyle = t.accent;
    ctx.fillText("”", x + bw, y);
  }

  const ratio = wordmark?.naturalWidth && wordmark.naturalHeight ? wordmark.naturalWidth / wordmark.naturalHeight : WORDMARK_RATIO;
  const ww = 30 * ratio;
  const x0 = cx - (28 + 10 + ww) / 2;
  drawEmblem(ctx, x0, lockTop + 1, 28, t);
  if (wordmark) ctx.drawImage(wordmark, x0 + 38, lockTop, ww, 30);
  else {
    setText(ctx, 600, 16, t.ink, "left");
    ctx.fillText("知衡", x0 + 38, lockTop + 20);
  }

  if (badge) {
    setText(ctx, 400, 10, t.muted, "left", SANS, 0.12);
    const bw = ctx.measureText(badge).width;
    const bx = cx - (bw + 14) / 2;
    const by = POSTER_H - 38 - 2;
    // 小锁图标
    ctx.save();
    ctx.strokeStyle = t.muted;
    ctx.lineWidth = 1;
    ctx.strokeRect(bx + 1, by - 7, 8, 6);
    ctx.beginPath();
    ctx.arc(bx + 5, by - 7, 2.6, Math.PI, 0);
    ctx.stroke();
    ctx.restore();
    ctx.fillText(badge, bx + 14, by);
  }
}

export function drawSharePoster(
  canvas: HTMLCanvasElement,
  model: PosterModel,
  options: { theme: PosterTheme; scheme: GainLossColorScheme; caption: string; wordmark: HTMLImageElement | null },
) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const t = TOKENS[options.theme];
  ctx.setTransform(canvas.width / POSTER_W, 0, 0, canvas.height / POSTER_H, 0, 0);
  ctx.letterSpacing = "0px";
  ctx.fillStyle = t.ground;
  ctx.fillRect(0, 0, POSTER_W, POSTER_H);

  const cx = POSTER_W / 2;
  fillTracked(ctx, model.head, cx, 61, setText(ctx, 600, 13, t.ink, "center", SERIF, 0.32));
  fillTracked(ctx, model.kicker, cx, 81, setText(ctx, 500, 10.5, t.accent, "center", SANS, /\d/.test(model.kicker) ? 0.16 : 0.3));

  drawPlate(ctx, model.kind, t);
  if (model.plate.type === "figure") drawFigurePlate(ctx, model.plate, t, options.scheme);
  else drawSplitPlate(ctx, model.plate, t);

  const storyY = drawBody(ctx, model.body, t, options.scheme);
  if (model.story) {
    setText(ctx, 400, 14.5, t.ink2);
    wrapLines(ctx, model.story, PW, 2).forEach((line, i) => ctx.fillText(line, cx, storyY + i * 26));
  }

  drawFooter(ctx, options.caption, model.badge, t, options.wordmark);
}
