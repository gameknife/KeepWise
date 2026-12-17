import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { save } from "@tauri-apps/plugin-dialog";
import { getWordmarkSrc } from "@keep-suite/brand";
import { loadKeepSerif } from "@keep-suite/tokens";
import { FocusSheet } from "@keep-suite/ui";
import "./share.css";
import {
  queryConsumptionReport,
  queryFireProgress,
  queryInvestmentCurve,
  queryInvestmentCurveBenchmarks,
  queryInvestmentReturn,
  querySalaryIncomeOverview,
  queryWealthCurve,
  queryWealthOverview,
  writeSharePosterPng,
} from "../../api/desktop";
import { getTodayDateInputValueLocal } from "../../app/helpers";
import { toErrorMessage } from "../../app/requestBuilders";
import { type AppSettings } from "../../types/app";
import { buildAnnualPoster } from "./annualPoster";
import { POSTER_H, POSTER_W, drawSharePoster, type PosterTheme } from "./drawPoster";
import {
  AMOUNT_MODES,
  SHARE_KINDS,
  SHARE_PRESETS,
  buildAllocPoster,
  buildFirePoster,
  buildReturnPoster,
  buildSpendPoster,
  buildWorthPoster,
  type AmountMode,
  type PosterResult,
  type ShareKind,
  type SharePreset,
} from "./posterModel";

const REVIEW_FIELDS = [
  { key: "income", label: "收入" },
  { key: "consumption", label: "消费" },
  { key: "ret", label: "投资" },
  { key: "curve", label: "净资产" },
] as const;

const PORTFOLIO = "__portfolio__";
const ALL_CLASSES = { include_investment: "true", include_cash: "true", include_real_estate: "true", include_liability: "true" };
const CAPTION_HINTS: Record<ShareKind, string> = {
  annual: "比如：这一年，我给自己留了更多选择",
  balance: "比如：攒下了明年旅行的第一笔钱",
  return: "比如：慢慢变富，也是一种节奏",
  worth: "比如：把时间交给复利",
  alloc: "比如：不把鸡蛋放进同一个篮子",
  spend: "比如：花在值得的地方",
  fire: "比如：自由，是可以一点点攒出来的",
};

type LoadedData = { key: string; payloads: Record<string, unknown> };

// 内置衬线字体与套件 SVG 字标，只加载一次
let assetsPromise: Promise<Partial<Record<PosterTheme, HTMLImageElement>>> | null = null;
function loadPosterAssets() {
  if (!assetsPromise) {
    const loadImage = (src: string) => {
      const img = new Image();
      img.src = src;
      return img.decode().then(() => img).catch(() => null);
    };
    assetsPromise = Promise.all([loadKeepSerif(), loadImage(getWordmarkSrc("keepwise", "light")), loadImage(getWordmarkSrc("keepwise", "dark"))]).then(
      ([, light, dark]) => ({ light: light ?? undefined, dark: dark ?? undefined }),
    );
  }
  return assetsPromise;
}

function usesYear(kind: ShareKind) {
  return kind === "annual" || kind === "balance" || kind === "spend";
}

function dataKey(kind: ShareKind, preset: SharePreset, year: string) {
  return kind === "return" || kind === "worth" ? `${kind}:${preset}` : usesYear(kind) ? `${kind}:${year}` : kind;
}

export function SharePosterSheet({
  open,
  initialKind,
  resolvedTheme,
  appSettings,
  isMobile,
  currentYearText,
  onClose,
}: {
  open: boolean;
  initialKind: ShareKind;
  resolvedTheme: PosterTheme;
  appSettings: AppSettings;
  isMobile: boolean;
  currentYearText: string;
  onClose: () => void;
}) {
  const [zoom, setZoom] = useState<0 | 720 | 1080>(0);
  const [fields, setFields] = useState({ income: true, consumption: true, ret: true, curve: true });
  const [kind, setKind] = useState<ShareKind>(initialKind);
  const [preset, setPreset] = useState<SharePreset>("ytd");
  const [year, setYear] = useState(currentYearText);
  const [mode, setMode] = useState<AmountMode>("hide");
  const [posterTheme, setPosterTheme] = useState<PosterTheme>(resolvedTheme);
  const [caption, setCaption] = useState("");
  const [data, setData] = useState<LoadedData | null>(null);
  const [loadError, setLoadError] = useState("");
  const [wordmarks, setWordmarks] = useState<Partial<Record<PosterTheme, HTMLImageElement>> | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const previewRef = useRef<HTMLCanvasElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // 每次打开都默认隐藏金额，并定位到当前页面对应的海报
  useEffect(() => {
    if (!open) return;
    setKind(initialKind);
    setMode("hide");
    setPosterTheme(resolvedTheme);
    setCaption("");
    setMessage("");
    void loadPosterAssets().then(setWordmarks);
  }, [open, initialKind, resolvedTheme]);

  const key = dataKey(kind, preset, year);
  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    setLoadError("");
    setData(null);
    const curveReq = { account_id: PORTFOLIO, preset };
    const load = async (): Promise<Record<string, unknown>> => {
      if (kind === "return") {
        const [ret, curve] = await Promise.all([queryInvestmentReturn(curveReq), queryInvestmentCurve(curveReq)]);
        return { ret, curve };
      }
      if (kind === "worth") return { curve: await queryWealthCurve({ preset, ...ALL_CLASSES }) };
      if (kind === "alloc") return { overview: await queryWealthOverview(ALL_CLASSES) };
      if (kind === "spend") return { consumption: await queryConsumptionReport({ year }) };
      if (kind === "balance") {
        const [consumption, income] = await Promise.all([queryConsumptionReport({ year }), querySalaryIncomeOverview({ year })]);
        return { consumption, income };
      }
      if (kind === "annual") {
        const range = {
          preset: "custom",
          from: `${year}-01-01`,
          to: year === currentYearText ? getTodayDateInputValueLocal() : `${year}-12-31`,
        };
        const results = await Promise.allSettled([
          queryConsumptionReport({ year }),
          querySalaryIncomeOverview({ year }),
          queryInvestmentReturn({ account_id: PORTFOLIO, ...range }),
          queryWealthCurve({ ...ALL_CLASSES, ...range }),
        ]);
        if (results[0].status === "rejected" && results.every((r) => r.status === "rejected")) throw results[0].reason;
        const [consumption, income, ret, curve] = results.map((r) => r.status === "fulfilled" ? r.value : null);
        return { consumption, income, ret, curve };
      }
      return { fire: await queryFireProgress({
          year: currentYearText,
          withdrawal_rate: appSettings.fireWithdrawalRate,
          deduct_liabilities: appSettings.fireDeductLiabilities ? "true" : "false",
        }) };
    };
    load()
      .then((payloads) => {
        if (cancelled) return;
        setData({ key, payloads });
        // 基准指数需要联网取行情，先不带基准出图
        if (kind === "return") {
          queryInvestmentCurveBenchmarks({ ...curveReq, benchmark_source: appSettings.benchmarkMarketDataSource })
            .then((bench) => {
              if (!cancelled) setData({ key, payloads: { ...payloads, bench } });
            })
            .catch(() => undefined);
        }
      })
      .catch((err) => {
        if (!cancelled) setLoadError(toErrorMessage(err));
      });
    return () => {
      cancelled = true;
    };
  }, [open, key, kind, preset, year, currentYearText, appSettings.fireWithdrawalRate, appSettings.fireDeductLiabilities, appSettings.benchmarkMarketDataSource]);

  const result: PosterResult | null = useMemo(() => {
    if (!data || data.key !== key) return null;
    const p = data.payloads;
    if (kind === "return") return buildReturnPoster({ ret: p.ret, curve: p.curve, bench: p.bench ?? null, preset, mode });
    if (kind === "worth") return buildWorthPoster({ curve: p.curve, preset, mode });
    if (kind === "alloc") return buildAllocPoster({ overview: p.overview, mode });
    if (kind === "annual" || kind === "balance") {
      const result = buildAnnualPoster({
        kind, year, mode,
        consumption: kind === "balance" || fields.consumption ? p.consumption : null,
        income: kind === "balance" || fields.income ? p.income : null,
        ret: fields.ret ? p.ret : null,
        curve: fields.curve ? p.curve : null,
      });
      if (kind === "annual" && !result.ok && Object.values(fields).includes(false)) {
        return { ok: false, reason: "所选项目暂无可展示的数据，请调整筛选或年份。" };
      }
      return result;
    }
    if (kind === "spend") return buildSpendPoster({ consumption: p.consumption, year, mode });
    return buildFirePoster({ fire: p.fire, mode });
  }, [data, key, kind, preset, year, mode, fields]);

  const model = result?.ok ? result.model : null;
  useLayoutEffect(() => {
    const source = canvasRef.current;
    const preview = previewRef.current;
    if (!open || !model || !wordmarks || !source || !preview) return;
    drawSharePoster(source, model, {
      theme: posterTheme,
      scheme: appSettings.gainLossColorScheme,
      caption: caption.trim(),
      wordmark: wordmarks[posterTheme] ?? null,
    });

    // 导出保留原始分辨率，预览按屏幕像素密度单独缩放。
    const refresh = () => {
      const width = Math.min(source.width, Math.round(preview.getBoundingClientRect().width * window.devicePixelRatio));
      if (!width) return;
      preview.width = width;
      preview.height = Math.round(width * source.height / source.width);
      const ctx = preview.getContext("2d");
      if (!ctx) return;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(source, 0, 0, preview.width, preview.height);
    };
    refresh();
    const observer = new ResizeObserver(refresh);
    observer.observe(preview);
    window.addEventListener("resize", refresh);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", refresh);
    };
  }, [open, model, wordmarks, posterTheme, caption, appSettings.gainLossColorScheme]);

  if (!open) return null;

  const fileName = `KeepWise-${model?.fileStem ?? kind}${mode === "show" ? "" : "-隐私"}.png`;
  const ready = Boolean(model && wordmarks);

  async function handleSave() {
    if (!canvasRef.current || !ready) return;
    setBusy(true);
    setMessage("");
    try {
      const pngBase64 = canvasRef.current.toDataURL("image/png");
      const target = await save({ title: "保存分享海报", defaultPath: fileName, filters: [{ name: "PNG 图片", extensions: ["png"] }] });
      if (!target) return;
      const path = target.toLowerCase().endsWith(".png") ? target : `${target}.png`;
      const written = await writeSharePosterPng({ path, pngBase64 });
      setMessage(`已保存到 ${written.path}`);
    } catch (err) {
      setMessage(`保存失败：${toErrorMessage(err)}`);
    } finally {
      setBusy(false);
    }
  }

  async function handleCopy() {
    if (!canvasRef.current || !ready) return;
    setMessage("");
    try {
      if (!navigator.clipboard?.write || typeof ClipboardItem === "undefined") {
        throw new Error("当前环境不支持直接复制图片，请使用「保存 PNG 海报」。");
      }
      const blob = await new Promise<Blob | null>((resolve) => canvasRef.current!.toBlob(resolve, "image/png"));
      if (!blob) throw new Error("无法生成 PNG 图片");
      await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
      setMessage("已复制海报，可直接粘贴分享。");
    } catch (err) {
      setMessage(toErrorMessage(err));
    }
  }

  const modeMeta = AMOUNT_MODES.find((m) => m.key === mode)!;
  const kindLabel = SHARE_KINDS.find((k) => k.key === kind)?.label ?? "";
  const yearOptions = Array.from({ length: 6 }, (_, i) => String(Number(currentYearText) - i));

  return (
    <FocusSheet open={open} onClose={zoom ? () => setZoom(0) : onClose} variant={isMobile ? "bottom" : "modal"} maxWidth={zoom ? 1120 : 1060}>
      <div className={`kw-share-sheet${zoom ? " is-zoomed" : ""}`}>
        <div className="kw-share-preview">
          <div className="kw-share-toolbar">
            <strong>{kindLabel}预览</strong>
            <div className="ks-seg" role="group" aria-label="预览大小">
              {([0, 720, 1080] as const).map((size, i) => (
                <button
                  type="button"
                  key={size}
                  disabled={!ready}
                  aria-pressed={zoom === size}
                  className={`ks-seg-btn ${zoom === size ? "is-active" : ""}`}
                  onClick={() => setZoom(size)}
                >
                  {["适应", "放大", "原图"][i]}
                </button>
              ))}
            </div>
          </div>
          <canvas ref={canvasRef} width={POSTER_W * 2} height={POSTER_H * 2} hidden />
          <div className="kw-share-scroll">
            <button
              type="button"
              className="kw-share-paper"
              style={zoom ? { width: zoom } : undefined}
              hidden={!ready}
              onClick={() => setZoom(zoom ? 0 : 720)}
              aria-label={zoom ? "返回分享设置" : "放大海报"}
            >
              <canvas
                ref={previewRef}
                className="kw-share-canvas"
                aria-label={`${kindLabel}分享海报预览`}
              />
            </button>
            {!ready ? (
              <div className="kw-share-empty">
                {loadError ? `读取数据失败：${loadError}` : result && !result.ok ? result.reason : "正在生成海报…"}
              </div>
            ) : null}
          </div>
          {zoom ? (
            <button type="button" className="ks-btn" onClick={() => setZoom(0)}>返回分享设置</button>
          ) : null}
        </div>
        <div className="kw-share-settings">
          <div className="kw-share-head">
            <div>
              <div className="ks-sync-title">分享{kindLabel}</div>
              <div className="ks-sync-muted">知衡手记海报 · 默认隐藏金额，可按需开启</div>
            </div>
            <button type="button" className="ks-tool-btn" onClick={onClose} aria-label="关闭">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>

          <div className="ks-field">
            <label>分享内容</label>
            <div className="kw-share-kinds" role="group" aria-label="分享内容">
              {SHARE_KINDS.map((k) => (
                <button
                  key={k.key}
                  type="button"
                  className={`kw-share-chip ${kind === k.key ? "is-active" : ""}`}
                  aria-pressed={kind === k.key}
                  onClick={() => {
                    if (kind === k.key) return;
                    setKind(k.key);
                    setMode("hide");
                    setMessage("");
                  }}
                >
                  {k.label}
                </button>
              ))}
            </div>
          </div>

          {kind === "annual" ? (
            <div className="ks-field">
              <label>筛选年报内容</label>
              <div className="kw-share-kinds" role="group" aria-label="筛选年报内容">
                {REVIEW_FIELDS.map(({ key, label }) => (
                  <label className="kw-share-filter" key={key}>
                    <input
                      type="checkbox"
                      checked={fields[key]}
                      onChange={() => setFields((prev) => ({ ...prev, [key]: !prev[key] }))}
                    />
                    {label}
                  </label>
                ))}
              </div>
            </div>
          ) : null}

          <div className="ks-sync-grid">
            {kind === "return" || kind === "worth" ? (
              <div className="ks-field">
                <label htmlFor="kw-share-range">时间范围</label>
                <select id="kw-share-range" className="ks-input" value={preset} onChange={(e) => setPreset(e.target.value as SharePreset)}>
                  {SHARE_PRESETS.map((p) => (
                    <option key={p.key} value={p.key}>{p.label}</option>
                  ))}
                </select>
              </div>
            ) : usesYear(kind) ? (
              <div className="ks-field">
                <label htmlFor="kw-share-year">年份</label>
                <select id="kw-share-year" className="ks-input" value={year} onChange={(e) => setYear(e.target.value)}>
                  {yearOptions.map((y) => (
                    <option key={y} value={y}>{y} 年</option>
                  ))}
                </select>
              </div>
            ) : (
              <div className="ks-field">
                <label>时间</label>
                <div className="ks-input kw-share-static">{kind === "fire" ? `${currentYearText} 年预算口径` : "最新一次记账"}</div>
              </div>
            )}
            <div className="ks-field">
              <label>海报质感</label>
              <div className="ks-seg">
                {(["light", "dark"] as const).map((theme) => (
                  <button
                    key={theme}
                    type="button"
                    className={`ks-seg-btn ${posterTheme === theme ? "is-active" : ""}`}
                    aria-pressed={posterTheme === theme}
                    onClick={() => setPosterTheme(theme)}
                  >
                    {theme === "light" ? "纸本浅色" : "墨玉夜读"}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="ks-field">
            <label>金额显示</label>
            <div className="ks-seg">
              {AMOUNT_MODES.map((m) => (
                <button
                  key={m.key}
                  type="button"
                  className={`ks-seg-btn ${mode === m.key ? "is-active" : ""}`}
                  aria-pressed={mode === m.key}
                  onClick={() => setMode(m.key)}
                >
                  {m.key === "hide" ? `${m.label}（推荐）` : m.label}
                </button>
              ))}
            </div>
            <div className={`kw-share-note ${mode === "show" ? "is-warn" : ""}`}>{modeMeta.note}</div>
          </div>

          <div className="ks-field">
            <label htmlFor="kw-share-caption">写一句感想（选填）</label>
            <input
              id="kw-share-caption"
              className="ks-input"
              maxLength={24}
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder={CAPTION_HINTS[kind]}
            />
          </div>

          {kind === "annual" && model && data && REVIEW_FIELDS.some(({ key }) => fields[key] && data.payloads[key] === null) ? (
            <div className="kw-share-note">部分项目没有可用数据或读取失败，海报仅展示已获取的项目。</div>
          ) : null}
          {message ? <div className="kw-share-message">{message}</div> : null}

          <div className="kw-share-actions">
            <button type="button" className="ks-btn" disabled={!ready} onClick={() => void handleCopy()}>
              复制图片
            </button>
            <button type="button" className="ks-btn ks-btn-primary" disabled={!ready || busy} onClick={() => void handleSave()}>
              {busy ? "保存中…" : "保存 PNG 海报"}
            </button>
          </div>
        </div>
      </div>
    </FocusSheet>
  );
}
