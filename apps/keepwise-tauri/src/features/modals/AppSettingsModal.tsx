import { useEffect, useState, type Dispatch, type MouseEvent, type SetStateAction } from "react";
import QRCode from "qrcode";

import type { SyncStatusPayload } from "../../api/desktop/sync";
import type { AppSettings, GainLossColorScheme, ThemeMode, ThemePalette } from "../../types/app";

const PALETTE_OPTIONS: Array<{
  value: ThemePalette;
  title: string;
  desc: string;
  heroGrad: string;
  accent: string;
  surface: string;
}> = [
  {
    value: "emerald",
    title: "翡翠私行",
    desc: "默认 · 清雅翠玉焦点卡 + 玉瓷/曜石层次",
    heroGrad: "linear-gradient(135deg, #c9ede5 0%, #99dcd0 100%)",
    accent: "#0d9488",
    surface: "#f3f5f8",
  },
  {
    value: "warm",
    title: "晨曦暖金",
    desc: "温润燕麦米白 / 黑胡桃深咖 + 香槟暖金",
    heroGrad: "linear-gradient(135deg, #f6e3c6 0%, #e8c796 100%)",
    accent: "#d97706",
    surface: "#f6f3ee",
  },
  {
    value: "cobalt",
    title: "极光蓝调",
    desc: "冰川白 / 深空靛蓝 + 清透蓝调光感",
    heroGrad: "linear-gradient(135deg, #dce5ff 0%, #b7c9fd 100%)",
    accent: "#4f46e5",
    surface: "#f1f4fa",
  },
  {
    value: "sage",
    title: "森系苔绿",
    desc: "知系共享 · 温和苔绿与有机呼吸感",
    heroGrad: "linear-gradient(135deg, #dfecdc 0%, #b8d8be 100%)",
    accent: "#4d8d60",
    surface: "#f4f6f1",
  },
];

const SYNC_QR_RENDER_SIZE = 360;
const SYNC_QR_DISPLAY_SIZE = 240;

type SyncCreateForm = {
  secret_id: string;
  secret_key: string;
  region: string;
  app_id: string;
  sync_password: string;
};

type SyncLinkForm = {
  share_code: string;
  sync_password: string;
};

export function AppSettingsModal({
  settingsOpen,
  setSettingsOpen,
  appSettings,
  setAppSettings,
  syncStatus,
  handleManualSyncNow,
  syncSetupBusy,
  syncSetupError,
  syncActionMessage,
  syncShareCode,
  syncCreateForm,
  setSyncCreateForm,
  syncLinkForm,
  setSyncLinkForm,
  handleSyncSetupCreate,
  handleSyncSetupLink,
  handleSyncShareCodeRefresh,
}: {
  settingsOpen: boolean;
  setSettingsOpen: Dispatch<SetStateAction<boolean>>;
  appSettings: AppSettings;
  setAppSettings: Dispatch<SetStateAction<AppSettings>>;
  syncStatus: SyncStatusPayload | null;
  handleManualSyncNow: () => Promise<void>;
  syncSetupBusy: boolean;
  syncSetupError: string;
  syncActionMessage: string;
  syncShareCode: string;
  syncCreateForm: SyncCreateForm;
  setSyncCreateForm: Dispatch<SetStateAction<SyncCreateForm>>;
  syncLinkForm: SyncLinkForm;
  setSyncLinkForm: Dispatch<SetStateAction<SyncLinkForm>>;
  handleSyncSetupCreate: () => Promise<void>;
  handleSyncSetupLink: () => Promise<void>;
  handleSyncShareCodeRefresh: () => Promise<void>;
}) {
  const [activeCategory, setActiveCategory] = useState<"display" | "fire" | "data" | "sync">("display");
  const [syncShareQrDataUrl, setSyncShareQrDataUrl] = useState("");

  useEffect(() => {
    if (!settingsOpen) return;
    setActiveCategory("display");
  }, [settingsOpen]);

  useEffect(() => {
    if (!syncShareCode || !syncShareCode.trim()) {
      setSyncShareQrDataUrl("");
      return;
    }
    let cancelled = false;
    void QRCode.toDataURL(syncShareCode.trim(), {
      width: SYNC_QR_RENDER_SIZE,
      margin: 3,
      errorCorrectionLevel: "L",
      color: { dark: "#000000", light: "#FFFFFF" },
    })
      .then((url: string) => {
        if (!cancelled) setSyncShareQrDataUrl(url);
      })
      .catch(() => {
        if (!cancelled) setSyncShareQrDataUrl("");
      });
    return () => {
      cancelled = true;
    };
  }, [syncShareCode]);

  if (!settingsOpen) return null;

  return (
    <div className="kw-modal-overlay" role="presentation" onClick={() => setSettingsOpen(false)}>
      <div
        className="kw-modal-card settings-modal-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="app-settings-modal-title"
        onClick={(e: MouseEvent<HTMLDivElement>) => e.stopPropagation()}
      >
        <div className="kw-modal-head">
          <div>
            <h3 id="app-settings-modal-title">偏好设置</h3>
          </div>
          <button type="button" className="secondary-btn table-inline-btn" onClick={() => setSettingsOpen(false)}>
            关闭
          </button>
        </div>

        <div className="settings-group">
          <div className="settings-shell">
            <aside className="settings-nav" aria-label="设置分类">
              <button
                type="button"
                className={`settings-nav-item ${activeCategory === "display" ? "active" : ""}`}
                onClick={() => setActiveCategory("display")}
              >
                <span className="settings-nav-item-title">外观与显示</span>
                <span className="settings-nav-item-subtitle">主题、涨跌色与隐私</span>
              </button>
              <button
                type="button"
                className={`settings-nav-item ${activeCategory === "fire" ? "active" : ""}`}
                onClick={() => setActiveCategory("fire")}
              >
                <span className="settings-nav-item-title">FIRE 参数</span>
                <span className="settings-nav-item-subtitle">安全提取率配置</span>
              </button>
              <button
                type="button"
                className={`settings-nav-item ${activeCategory === "data" ? "active" : ""}`}
                onClick={() => setActiveCategory("data")}
              >
                <span className="settings-nav-item-title">行情数据源</span>
                <span className="settings-nav-item-subtitle">指数对比数据接口</span>
              </button>
              <button
                type="button"
                className={`settings-nav-item ${activeCategory === "sync" ? "active" : ""}`}
                onClick={() => setActiveCategory("sync")}
              >
                <span className="settings-nav-item-title">云同步</span>
                <span className="settings-nav-item-subtitle">多端同步与配对</span>
              </button>
            </aside>

            <div className="settings-content">
              {activeCategory === "display" ? (
                <>
                  <div className="settings-item-card">
                    <div className="settings-item-card-head">
                      <h5>配色方案</h5>
                      <p>在三套私人财富质感主题之间自由切换，实时生效并自动保存。</p>
                    </div>
                    <div className="palette-picker-grid" role="radiogroup" aria-label="配色方案">
                      {PALETTE_OPTIONS.map((item) => {
                        const active = appSettings.themePalette === item.value;
                        return (
                          <button
                            key={item.value}
                            type="button"
                            role="radio"
                            aria-checked={active}
                            className={`palette-picker-card ${active ? "active" : ""}`}
                            onClick={() => setAppSettings((prev) => ({ ...prev, themePalette: item.value }))}
                          >
                            <div className="palette-swatch-bar" style={{ background: item.surface }}>
                              <span className="palette-swatch-hero" style={{ background: item.heroGrad }} />
                              <span className="palette-swatch-dot" style={{ background: item.accent }} />
                            </div>
                            <div className="palette-picker-title">
                              <span>{item.title}</span>
                              {active ? <span className="palette-picker-check">当前</span> : null}
                            </div>
                            <div className="palette-picker-desc">{item.desc}</div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="settings-item-card">
                    <div className="settings-item-card-head">
                      <h5>界面主题</h5>
                      <p>支持清爽浅色、深邃暗黑或自动跟随操作系统外观。</p>
                    </div>
                    <div className="settings-segmented" role="group" aria-label="界面主题">
                      {([
                        { value: "light", label: "浅色模式" },
                        { value: "dark", label: "深色模式" },
                        { value: "system", label: "跟随系统" },
                      ] as Array<{ value: ThemeMode; label: string }>).map((item) => (
                        <button
                          key={item.value}
                          type="button"
                          className={`settings-segmented-btn ${appSettings.themeMode === item.value ? "active" : ""}`}
                          onClick={() => setAppSettings((prev) => ({ ...prev, themeMode: item.value }))}
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="settings-item-card">
                    <div className="settings-item-card-head">
                      <h5>指标正负着色</h5>
                      <p>控制收益率、变化率、差额按正负显示的颜色习惯。</p>
                    </div>
                    <label className="field">
                      <select
                        value={appSettings.gainLossColorScheme}
                        onChange={(e) =>
                          setAppSettings((prev) => ({
                            ...prev,
                            gainLossColorScheme: e.target.value as GainLossColorScheme,
                          }))
                        }
                      >
                        <option value="cn_red_up_green_down">红涨绿跌（中国习惯）</option>
                        <option value="intl_green_up_red_down">绿涨红跌（国际习惯）</option>
                      </select>
                    </label>
                  </div>

                  <div className="settings-item-card">
                    <div className="settings-item-card-head">
                      <h5>默认隐私模式</h5>
                      <p>启动时是否自动将金额隐藏为 ****。</p>
                    </div>
                    <div className="settings-segmented" role="group" aria-label="默认隐私模式">
                      <button
                        type="button"
                        className={`settings-segmented-btn ${appSettings.defaultPrivacyMaskOnLaunch ? "active" : ""}`}
                        onClick={() => setAppSettings((prev) => ({ ...prev, defaultPrivacyMaskOnLaunch: true }))}
                      >
                        默认隐藏
                      </button>
                      <button
                        type="button"
                        className={`settings-segmented-btn ${!appSettings.defaultPrivacyMaskOnLaunch ? "active" : ""}`}
                        onClick={() => setAppSettings((prev) => ({ ...prev, defaultPrivacyMaskOnLaunch: false }))}
                      >
                        默认显示
                      </button>
                    </div>
                  </div>

                  <div className="settings-item-card">
                    <div className="settings-item-card-head">
                      <h5>消费分析待确认过滤</h5>
                      <p>是否在消费分析中默认排除“待确认”交易以减少统计噪音。</p>
                    </div>
                    <div className="settings-segmented" role="group" aria-label="消费分析待确认过滤">
                      <button
                        type="button"
                        className={`settings-segmented-btn ${appSettings.consumptionExcludeNeedsReviewByDefault ? "active" : ""}`}
                        onClick={() =>
                          setAppSettings((prev) => ({ ...prev, consumptionExcludeNeedsReviewByDefault: true }))
                        }
                      >
                        默认排除
                      </button>
                      <button
                        type="button"
                        className={`settings-segmented-btn ${!appSettings.consumptionExcludeNeedsReviewByDefault ? "active" : ""}`}
                        onClick={() =>
                          setAppSettings((prev) => ({ ...prev, consumptionExcludeNeedsReviewByDefault: false }))
                        }
                      >
                        默认显示
                      </button>
                    </div>
                  </div>

                  <div className="settings-item-card">
                    <div className="settings-item-card-head">
                      <h5>界面过渡动效</h5>
                      <p>控制按钮与卡片的微交互动画。</p>
                    </div>
                    <div className="settings-segmented" role="group" aria-label="界面过渡动效">
                      <button
                        type="button"
                        className={`settings-segmented-btn ${appSettings.uiMotionEnabled ? "active" : ""}`}
                        onClick={() => setAppSettings((prev) => ({ ...prev, uiMotionEnabled: true }))}
                      >
                        开启
                      </button>
                      <button
                        type="button"
                        className={`settings-segmented-btn ${!appSettings.uiMotionEnabled ? "active" : ""}`}
                        onClick={() => setAppSettings((prev) => ({ ...prev, uiMotionEnabled: false }))}
                      >
                        关闭
                      </button>
                    </div>
                  </div>
                </>
              ) : activeCategory === "data" ? (
                <div className="settings-item-card">
                  <div className="settings-item-card-head">
                    <h5>投资对比行情源</h5>
                    <p>投资收益页的指数对比数据优先从所选来源拉取，失败时自动回退。</p>
                  </div>
                  <div className="settings-segmented" role="group" aria-label="投资对比行情源">
                    <button
                      type="button"
                      className={`settings-segmented-btn ${appSettings.benchmarkMarketDataSource === "eastmoney" ? "active" : ""}`}
                      onClick={() => setAppSettings((prev) => ({ ...prev, benchmarkMarketDataSource: "eastmoney" }))}
                    >
                      东方财富
                    </button>
                    <button
                      type="button"
                      className={`settings-segmented-btn ${appSettings.benchmarkMarketDataSource === "yahoo" ? "active" : ""}`}
                      onClick={() => setAppSettings((prev) => ({ ...prev, benchmarkMarketDataSource: "yahoo" }))}
                    >
                      Yahoo Finance
                    </button>
                  </div>
                </div>
              ) : activeCategory === "fire" ? (
                <>
                  <div className="settings-item-card">
                    <div className="settings-item-card-head">
                      <h5>安全提取率</h5>
                      <p>用于 FIRE 进度中的目标资产与自由度计算。</p>
                    </div>
                    <div className="settings-segmented" role="group" aria-label="FIRE提取率">
                      {(["0.03", "0.04", "0.05"] as const).map((rate) => (
                        <button
                          key={rate}
                          type="button"
                          className={`settings-segmented-btn ${appSettings.fireWithdrawalRate === rate ? "active" : ""}`}
                          onClick={() => setAppSettings((prev) => ({ ...prev, fireWithdrawalRate: rate }))}
                        >
                          {`${Number(rate) * 100}%`}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="settings-item-card">
                    <div className="settings-item-card-head">
                      <h5>可投资金口径</h5>
                      <p>可投资金 = 投资 + 现金。选择扣除负债后，会再减去全部负债（如房贷、信用卡），更保守地衡量自由度。</p>
                    </div>
                    <div className="settings-segmented" role="group" aria-label="可投资金口径">
                      {([
                        [false, "不扣负债"],
                        [true, "扣除负债"],
                      ] as const).map(([deduct, label]) => (
                        <button
                          key={label}
                          type="button"
                          className={`settings-segmented-btn ${appSettings.fireDeductLiabilities === deduct ? "active" : ""}`}
                          aria-pressed={appSettings.fireDeductLiabilities === deduct}
                          onClick={() => setAppSettings((prev) => ({ ...prev, fireDeductLiabilities: deduct }))}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div className="settings-item-card">
                    <div className="settings-item-card-head">
                      <h5>同步状态</h5>
                      <p>支持多端加密同步（腾讯云 COS），支持自动轮询拉取与手动立即同步。</p>
                    </div>
                    <div className="settings-item-grid">
                      <div className="field">
                        <span>配置状态</span>
                        <strong>{syncStatus?.configured ? "已配置" : "未配置"}</strong>
                      </div>
                      <div className="field">
                        <span>工作区</span>
                        <strong>{syncStatus?.workspace_id || "-"}</strong>
                      </div>
                      <div className="field">
                        <span>最近同步</span>
                        <strong>{syncStatus?.last_sync_at || "-"}</strong>
                      </div>
                      <div className="field">
                        <span>冲突状态</span>
                        <strong>{syncStatus?.conflict ? "存在冲突" : "无冲突"}</strong>
                      </div>
                      {syncStatus?.last_error ? (
                        <div className="field field-span-full">
                          <span>最近错误</span>
                          <strong className="warn-text">{syncStatus.last_error}</strong>
                        </div>
                      ) : null}
                    </div>
                    <div className="action-row">
                      <button
                        type="button"
                        className="primary-btn"
                        onClick={() => void handleManualSyncNow()}
                        disabled={!syncStatus?.configured || !!syncStatus?.syncing}
                      >
                        {syncStatus?.syncing ? "同步中..." : "立即同步"}
                      </button>
                    </div>
                  </div>

                  <div className="settings-item-card">
                    <div className="settings-item-card-head">
                      <h5>创建同步库</h5>
                      <p>首台设备填写 COS 参数创建加密同步空间，并可生成二维码供其他设备配对。</p>
                    </div>
                    <div className="settings-item-grid">
                      <label className="field">
                        <span>SecretId</span>
                        <input
                          value={syncCreateForm.secret_id}
                          onChange={(e) => setSyncCreateForm((prev) => ({ ...prev, secret_id: e.target.value }))}
                          placeholder="AKID..."
                        />
                      </label>
                      <label className="field">
                        <span>SecretKey</span>
                        <input
                          type="password"
                          value={syncCreateForm.secret_key}
                          onChange={(e) => setSyncCreateForm((prev) => ({ ...prev, secret_key: e.target.value }))}
                          placeholder="请输入 SecretKey"
                        />
                      </label>
                      <label className="field">
                        <span>Region</span>
                        <input
                          value={syncCreateForm.region}
                          onChange={(e) => setSyncCreateForm((prev) => ({ ...prev, region: e.target.value }))}
                          placeholder="ap-shanghai"
                        />
                      </label>
                      <label className="field">
                        <span>AppID</span>
                        <input
                          value={syncCreateForm.app_id}
                          onChange={(e) => setSyncCreateForm((prev) => ({ ...prev, app_id: e.target.value }))}
                          placeholder="腾讯云账号 AppID"
                        />
                      </label>
                      <label className="field">
                        <span>同步密码</span>
                        <input
                          type="password"
                          value={syncCreateForm.sync_password}
                          onChange={(e) => setSyncCreateForm((prev) => ({ ...prev, sync_password: e.target.value }))}
                          placeholder="用于端到端加密"
                        />
                      </label>
                    </div>
                    <div className="action-row">
                      <button
                        type="button"
                        className="primary-btn"
                        onClick={() => void handleSyncSetupCreate()}
                        disabled={!!syncSetupBusy}
                      >
                        {syncSetupBusy ? "处理中..." : "创建并绑定"}
                      </button>
                      <button
                        type="button"
                        className="secondary-btn"
                        onClick={() => void handleSyncShareCodeRefresh()}
                        disabled={!!syncSetupBusy}
                      >
                        生成/刷新链接码
                      </button>
                    </div>
                    {syncShareCode ? (
                      <div className="settings-item-grid">
                        <label className="field">
                          <span>同步链接码</span>
                          <textarea
                            value={syncShareCode}
                            rows={4}
                            readOnly
                            onFocus={(e) => e.currentTarget.select()}
                          />
                        </label>
                        {syncShareQrDataUrl ? (
                          <div className="field">
                            <span>同步二维码</span>
                            <img
                              src={syncShareQrDataUrl}
                              alt="同步链接二维码"
                              style={{
                                width: SYNC_QR_DISPLAY_SIZE,
                                height: SYNC_QR_DISPLAY_SIZE,
                                imageRendering: "pixelated",
                                background: "#fff",
                                padding: 8,
                                borderRadius: 8,
                              }}
                            />
                          </div>
                        ) : null}
                      </div>
                    ) : null}
                  </div>

                  <div className="settings-item-card">
                    <div className="settings-item-card-head">
                      <h5>链接已有同步库</h5>
                      <p>在新设备输入同步密码并粘贴同步链接码完成绑定。</p>
                    </div>
                    <div className="settings-item-grid">
                      <label className="field">
                        <span>同步链接码</span>
                        <textarea
                          value={syncLinkForm.share_code}
                          rows={3}
                          onChange={(e) => setSyncLinkForm((prev) => ({ ...prev, share_code: e.target.value }))}
                          placeholder="粘贴同步链接码"
                        />
                      </label>
                      <label className="field">
                        <span>同步密码</span>
                        <input
                          type="password"
                          value={syncLinkForm.sync_password}
                          onChange={(e) => setSyncLinkForm((prev) => ({ ...prev, sync_password: e.target.value }))}
                          placeholder="请输入同步密码"
                        />
                      </label>
                    </div>
                    <div className="action-row">
                      <button
                        type="button"
                        className="primary-btn"
                        onClick={() => void handleSyncSetupLink()}
                        disabled={!!syncSetupBusy}
                      >
                        {syncSetupBusy ? "处理中..." : "链接并同步"}
                      </button>
                    </div>
                    {syncSetupError ? <div className="inline-error">{syncSetupError}</div> : null}
                    {syncActionMessage ? <div className="inline-success">{syncActionMessage}</div> : null}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
