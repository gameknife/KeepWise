import { useEffect, useMemo, useRef, useState } from "react";
import { save } from "@tauri-apps/plugin-dialog";
import { getWordmarkSrc } from "@keep-suite/brand";
import { FocusSheet } from "@keep-suite/ui";
import "./share.css";
import posterSerifUrl from "../../assets/fonts/keepwise-serif.woff2?url";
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
import { toErrorMessage } from "../../app/requestBuilders";
import { type AppSettings } from "../../types/app";
import { POSTER_FONT, POSTER_H, POSTER_W, drawSharePoster, type PosterTheme } from "./drawPoster";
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

const PORTFOLIO = "__portfolio__";
const ALL_CLASSES = { include_investment: "true", include_cash: "true", include_real_estate: "true", include_liability: "true" };
const CAPTION_HINTS: Record<ShareKind, string> = {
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
    const font = new FontFace(POSTER_FONT, `url(${posterSerifUrl}) format("woff2")`, { weight: "300 600" })
      .load()
      .then((face) => {
        document.fonts.add(face);
      })
      .catch(() => undefined);
    assetsPromise = Promise.all([font, loadImage(getWordmarkSrc("keepwise", "light")), loadImage(getWordmarkSrc("keepwise", "dark"))]).then(
      ([, light, dark]) => ({ light: light ?? undefined, dark: dark ?? undefined }),
    );
  }
  return assetsPromise;
}

function dataKey(kind: ShareKind, preset: SharePreset, year: string) {
  return kind === "return" || kind === "worth" ? `${kind}:${preset}` : kind === "spend" ? `${kind}:${year}` : kind;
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
    const curveReq = { account_id: PORTFOLIO, preset };
    const load = async (): Promise<Record<string, unknown>> => {
      if (kind === "return") {
        const [ret, curve] = await Promise.all([queryInvestmentReturn(curveReq), queryInvestmentCurve(curveReq)]);
        return { ret, curve };
      }
      if (kind === "worth") return { curve: await queryWealthCurve({ preset, ...ALL_CLASSES }) };
      if (kind === "alloc") return { overview: await queryWealthOverview(ALL_CLASSES) };
      if (kind === "spend") {
        const [consumption, income] = await Promise.all([
          queryConsumptionReport({ year }),
          querySalaryIncomeOverview({ year }).catch(() => null),
        ]);
        return { consumption, income };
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
    if (kind === "spend") return buildSpendPoster({ consumption: p.consumption, income: p.income, year, mode });
    return buildFirePoster({ fire: p.fire, mode });
  }, [data, key, kind, preset, year, mode]);

  const model = result?.ok ? result.model : null;
  useEffect(() => {
    if (!open || !model || !wordmarks || !canvasRef.current) return;
    drawSharePoster(canvasRef.current, model, {
      theme: posterTheme,
      scheme: appSettings.gainLossColorScheme,
      caption: caption.trim(),
      wordmark: wordmarks[posterTheme] ?? null,
    });
  }, [open, model, wordmarks, posterTheme, caption, appSettings.gainLossColorScheme]);

  if (!open) return null;

  const fileName = `KeepWise-${model?.fileStem ?? kind}${mode === "show" ? "" : "-隐私"}.png`;
  const ready = Boolean(model && wordmarks);

  async function handleSave() {
    if (!canvasRef.current || !ready) return;
    setBusy(true);
    setMessage("");
    try {
      const target = await save({ title: "保存分享海报", defaultPath: fileName, filters: [{ name: "PNG 图片", extensions: ["png"] }] });
      if (!target) return;
      const path = target.toLowerCase().endsWith(".png") ? target : `${target}.png`;
      const written = await writeSharePosterPng({ path, pngBase64: canvasRef.current.toDataURL("image/png") });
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
    <FocusSheet open={open} onClose={onClose} variant={isMobile ? "bottom" : "modal"} maxWidth={600}>
      <div className="kw-share-sheet">
        <div className="kw-share-head">
          <div>
            <div className="ks-sync-title">分享{kindLabel}手记</div>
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
                onClick={() => setKind(k.key)}
              >
                {k.label}
              </button>
            ))}
          </div>
        </div>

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
          ) : kind === "spend" ? (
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

        <canvas
          ref={canvasRef}
          className="kw-share-canvas"
          width={POSTER_W * 2}
          height={POSTER_H * 2}
          hidden={!model}
          aria-label={`${kindLabel}分享海报预览`}
        />
        {!model ? (
          <div className="kw-share-empty">
            {loadError ? `读取数据失败：${loadError}` : result && !result.ok ? result.reason : "正在生成海报…"}
          </div>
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
    </FocusSheet>
  );
}
