import { useEffect, useMemo, useState } from "react";
import { save } from "@tauri-apps/plugin-dialog";
import { writeText } from "@tauri-apps/plugin-clipboard-manager";
import {
  deleteAccountNote,
  queryAccountCatalog,
  queryAccountNotes,
  queryAnalysisExportSnapshot,
  upsertAccountNote,
  writeAnalysisExportFile,
  type AccountCatalogPayload,
  type AccountNote,
} from "../../api/desktop";
import { useAsyncQuery } from "../../hooks/useAsyncQuery";
import { useDebouncedAutoRun } from "../../hooks/useDebouncedAutoRun";
import { AccountNotesEditor } from "./AccountNotesEditor";
import {
  buildAnalysisMarkdown,
  type AnalysisExportOptions,
  type AnalysisExportProfile,
} from "./buildMarkdown";

const EXPORT_PROFILE_STORAGE_KEY = "keepwise.desktop.export-profile.v1";

type AnalysisExportSectionProps = {
  isActive: boolean;
  currentYearText: string;
  defaultHideAmounts: boolean;
  fireWithdrawalRate: string;
  fireDeductLiabilities: boolean;
};

type StoredExportState = {
  profile?: Partial<AnalysisExportProfile>;
  options?: Partial<AnalysisExportOptions>;
  wealthCurvePreset?: string;
  noteVisibleKind?: string;
};

function defaultProfile(): AnalysisExportProfile {
  return {
    personaSummary: "",
    riskAppetite: "平衡",
    liquidityNeed: "",
    investmentGoals: "",
    analysisAsk: "请帮我分析现有资产配置是否过度集中、是否需要再平衡，以及 FIRE 进度是否合理。",
    currency: "CNY",
  };
}

function defaultOptions(defaultHideAmounts: boolean): AnalysisExportOptions {
  return {
    includeAmounts: !defaultHideAmounts,
    includeConsumptionDetail: false,
    includeEmployerNames: false,
    includeAccountIds: false,
    roundAmountsToWan: false,
    includeJsonAppendix: false,
  };
}

function parseStoredExportState(defaultHideAmounts: boolean): {
  profile: AnalysisExportProfile;
  options: AnalysisExportOptions;
  wealthCurvePreset: string;
  noteVisibleKind: string;
} {
  if (typeof window === "undefined") {
    return {
      profile: defaultProfile(),
      options: defaultOptions(defaultHideAmounts),
      wealthCurvePreset: "since_inception",
      noteVisibleKind: "investment",
    };
  }
  try {
    const parsed = JSON.parse(window.localStorage.getItem(EXPORT_PROFILE_STORAGE_KEY) ?? "{}") as StoredExportState;
    return {
      profile: { ...defaultProfile(), ...(parsed.profile ?? {}) },
      options: { ...defaultOptions(defaultHideAmounts), ...(parsed.options ?? {}) },
      wealthCurvePreset: parsed.wealthCurvePreset ?? "since_inception",
      noteVisibleKind: parsed.noteVisibleKind ?? "investment",
    };
  } catch {
    return {
      profile: defaultProfile(),
      options: defaultOptions(defaultHideAmounts),
      wealthCurvePreset: "since_inception",
      noteVisibleKind: "investment",
    };
  }
}

function toErrorMessage(err: unknown): string {
  return err instanceof Error ? err.message : typeof err === "string" ? err : "Unknown error";
}

export function AnalysisExportSection({
  isActive,
  currentYearText,
  defaultHideAmounts,
  fireWithdrawalRate,
  fireDeductLiabilities,
}: AnalysisExportSectionProps) {
  const initialState = useMemo(() => parseStoredExportState(defaultHideAmounts), [defaultHideAmounts]);
  const [year, setYear] = useState(currentYearText);
  const [wealthCurvePreset, setWealthCurvePreset] = useState(initialState.wealthCurvePreset);
  const [exportWithdrawalRate, setExportWithdrawalRate] = useState(fireWithdrawalRate);
  const [profile, setProfile] = useState<AnalysisExportProfile>(initialState.profile);
  const [options, setOptions] = useState<AnalysisExportOptions>(initialState.options);
  const [noteVisibleKind, setNoteVisibleKind] = useState(initialState.noteVisibleKind);
  const [accountCatalog, setAccountCatalog] = useState<AccountCatalogPayload | null>(null);
  const [notesByAccountId, setNotesByAccountId] = useState<Record<string, AccountNote>>({});
  const [notesBusy, setNotesBusy] = useState(false);
  const [notesError, setNotesError] = useState("");
  const [actionMessage, setActionMessage] = useState("");
  const [actionError, setActionError] = useState("");
  const [exportBusy, setExportBusy] = useState(false);
  const [notesExpanded, setNotesExpanded] = useState(false);
  const [profileExpanded, setProfileExpanded] = useState(false);

  useEffect(() => {
    setExportWithdrawalRate(fireWithdrawalRate);
  }, [fireWithdrawalRate]);

  const snapshotQuery = useAsyncQuery(
    queryAnalysisExportSnapshot,
    {
      year,
      wealth_curve_preset: wealthCurvePreset,
      include_consumption_detail: options.includeConsumptionDetail ? "true" : "false",
      fire_withdrawal_rate: exportWithdrawalRate,
      fire_deduct_liabilities: fireDeductLiabilities ? "true" : "false",
    },
  );

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(
        EXPORT_PROFILE_STORAGE_KEY,
        JSON.stringify({ profile, options, wealthCurvePreset, noteVisibleKind }),
      );
    } catch {
      /* ignore */
    }
  }, [profile, options, wealthCurvePreset, noteVisibleKind]);

  async function loadCatalogAndNotes() {
    setNotesBusy(true);
    setNotesError("");
    try {
      const [catalog, notesPayload] = await Promise.all([
        queryAccountCatalog({ kind: "all", limit: 1000 }),
        queryAccountNotes({}),
      ]);
      setAccountCatalog(catalog);
      const nextNotes: Record<string, AccountNote> = {};
      for (const row of notesPayload.rows) {
        nextNotes[row.account_id] = row;
      }
      setNotesByAccountId(nextNotes);
    } catch (err) {
      setNotesError(toErrorMessage(err));
    } finally {
      setNotesBusy(false);
    }
  }

  useDebouncedAutoRun(
    async () => {
      await Promise.all([
        snapshotQuery.run({
          year,
          wealth_curve_preset: wealthCurvePreset,
          include_consumption_detail: options.includeConsumptionDetail ? "true" : "false",
          fire_withdrawal_rate: exportWithdrawalRate,
          fire_deduct_liabilities: fireDeductLiabilities ? "true" : "false",
        }),
        loadCatalogAndNotes(),
      ]);
    },
    [year, wealthCurvePreset, options.includeConsumptionDetail, exportWithdrawalRate, fireDeductLiabilities],
    { enabled: isActive, delayMs: 200 },
  );

  const mergedSnapshot = useMemo(() => {
    if (!snapshotQuery.result) return null;
    return {
      ...snapshotQuery.result,
      account_notes: Object.values(notesByAccountId),
    };
  }, [snapshotQuery.result, notesByAccountId]);

  const markdown = useMemo(() => {
    if (!mergedSnapshot) return "";
    return buildAnalysisMarkdown(mergedSnapshot, profile, options);
  }, [mergedSnapshot, profile, options]);

  function handleNoteChange(accountId: string, field: "holdings_text" | "risk_note" | "note_text", value: string) {
    setNotesByAccountId((prev) => {
      const current = prev[accountId] ?? {
        account_id: accountId,
        holdings_text: "",
        risk_note: "",
        note_text: "",
        updated_at: "",
      };
      return { ...prev, [accountId]: { ...current, [field]: value } };
    });
  }

  async function handleSaveNotes() {
    setNotesBusy(true);
    setNotesError("");
    setActionMessage("");
    try {
      for (const note of Object.values(notesByAccountId)) {
        const empty = !note.holdings_text.trim() && !note.risk_note.trim() && !note.note_text.trim();
        if (empty) {
          await deleteAccountNote({ account_id: note.account_id });
        } else {
          await upsertAccountNote({
            account_id: note.account_id,
            holdings_text: note.holdings_text,
            risk_note: note.risk_note,
            note_text: note.note_text,
          });
        }
      }
      setActionMessage("账户备注已保存并同步到快照预览。");
      await snapshotQuery.run({
        year,
        wealth_curve_preset: wealthCurvePreset,
        include_consumption_detail: options.includeConsumptionDetail ? "true" : "false",
        fire_withdrawal_rate: exportWithdrawalRate,
        fire_deduct_liabilities: fireDeductLiabilities ? "true" : "false",
      });
    } catch (err) {
      setNotesError(toErrorMessage(err));
    } finally {
      setNotesBusy(false);
    }
  }

  async function handleCopyMarkdown() {
    if (!markdown) return;
    setActionError("");
    setActionMessage("");
    try {
      await writeText(markdown);
      setActionMessage(`已复制 Markdown 快照（${markdown.length} 字符）。`);
    } catch (err) {
      setActionError(toErrorMessage(err));
    }
  }

  async function handleExportMarkdownFile() {
    if (!markdown) return;
    setExportBusy(true);
    setActionError("");
    setActionMessage("");
    try {
      const defaultName = `keepwise-snapshot-${year}.md`;
      const targetPath = await save({
        title: "导出 Markdown 资产快照",
        defaultPath: defaultName,
        filters: [{ name: "Markdown", extensions: ["md"] }],
      });
      if (!targetPath) return;
      const normalizedPath = targetPath.toLowerCase().endsWith(".md") ? targetPath : `${targetPath}.md`;
      const result = await writeAnalysisExportFile({ path: normalizedPath, content: markdown });
      setActionMessage(`已导出到 ${result.path}（${result.bytes} 字节）。`);
    } catch (err) {
      setActionError(toErrorMessage(err));
    } finally {
      setExportBusy(false);
    }
  }

  if (!isActive) return null;

  const yearOptions = Array.from({ length: 6 }, (_, i) => String(Number(currentYearText) - i));

  return (
    <div className="stack">
      <section className="card panel">
        <div className="panel-header-inline">
          <div>
            <h3>Markdown 快照配置</h3>
            <p className="panel-subtitle">汇总资产、收益、收支与 FIRE 进度，一键复制或导出给外部工具分析。</p>
          </div>
          <div className="action-row">
            <button type="button" className="secondary-btn" onClick={() => void handleCopyMarkdown()} disabled={!markdown || snapshotQuery.busy}>
              复制 Markdown
            </button>
            <button type="button" className="primary-btn" onClick={() => void handleExportMarkdownFile()} disabled={!markdown || snapshotQuery.busy || exportBusy}>
              {exportBusy ? "导出中..." : "导出 .md 文件"}
            </button>
          </div>
        </div>

        <div className="query-form-grid query-form-grid-compact">
          <label className="field">
            <span>统计年份</span>
            <select value={year} onChange={(e) => setYear(e.target.value)}>
              {yearOptions.map((item) => (
                <option key={item} value={item}>{item}年</option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>财富曲线区间</span>
            <select value={wealthCurvePreset} onChange={(e) => setWealthCurvePreset(e.target.value)}>
              <option value="3m">近三月</option>
              <option value="6m">近半年</option>
              <option value="ytd">年初至今</option>
              <option value="1y">近1年</option>
              <option value="3y">近3年</option>
              <option value="since_inception">成立以来</option>
            </select>
          </label>
          <label className="field">
            <span>FIRE 安全提取率（SWR）</span>
            <select value={exportWithdrawalRate} onChange={(e) => setExportWithdrawalRate(e.target.value)}>
              <option value="0.03">3.0%（保守 · 33.3x）</option>
              <option value="0.035">3.5%（稳健 · 28.6x）</option>
              <option value="0.04">4.0%（经典 · 25.0x）</option>
              <option value="0.05">5.0%（积极 · 20.0x）</option>
            </select>
          </label>
        </div>

        <div className="checkbox-chip-row">
          <label className="checkbox-chip">
            <input
              type="checkbox"
              checked={options.includeAmounts}
              onChange={(e) => setOptions((prev) => ({ ...prev, includeAmounts: e.target.checked }))}
            />
            <span>包含具体金额</span>
          </label>
          <label className="checkbox-chip">
            <input
              type="checkbox"
              checked={options.roundAmountsToWan}
              onChange={(e) => setOptions((prev) => ({ ...prev, roundAmountsToWan: e.target.checked }))}
            />
            <span>金额按万元四舍五入</span>
          </label>
          <label className="checkbox-chip">
            <input
              type="checkbox"
              checked={options.includeConsumptionDetail}
              onChange={(e) => setOptions((prev) => ({ ...prev, includeConsumptionDetail: e.target.checked }))}
            />
            <span>包含消费明细</span>
          </label>
          <label className="checkbox-chip">
            <input
              type="checkbox"
              checked={options.includeEmployerNames}
              onChange={(e) => setOptions((prev) => ({ ...prev, includeEmployerNames: e.target.checked }))}
            />
            <span>包含发薪单位名称</span>
          </label>
          <label className="checkbox-chip">
            <input
              type="checkbox"
              checked={options.includeJsonAppendix}
              onChange={(e) => setOptions((prev) => ({ ...prev, includeJsonAppendix: e.target.checked }))}
            />
            <span>附带结构化 JSON 附录</span>
          </label>
        </div>

        {snapshotQuery.error ? <div className="inline-error" role="alert">{snapshotQuery.error}</div> : null}
        {actionError ? <div className="inline-error" role="alert">{actionError}</div> : null}
        {actionMessage ? <div className="inline-success">{actionMessage}</div> : null}
      </section>

      <section className="card panel">
        <div className="panel-header-inline">
          <h3>个人背景与分析诉求（可选）</h3>
          <button type="button" className="secondary-btn table-inline-btn" onClick={() => setProfileExpanded((v) => !v)}>
            {profileExpanded ? "收起" : "展开编辑"}
          </button>
        </div>
        {profileExpanded ? (
          <div className="query-form-grid">
            <label className="field">
              <span>风险偏好</span>
              <select
                value={profile.riskAppetite}
                onChange={(e) =>
                  setProfile((prev) => ({
                    ...prev,
                    riskAppetite: e.target.value as AnalysisExportProfile["riskAppetite"],
                  }))
                }
              >
                <option value="保守">保守</option>
                <option value="平衡">平衡</option>
                <option value="进取">进取</option>
              </select>
            </label>
            <label className="field">
              <span>个人情况摘要</span>
              <input
                value={profile.personaSummary}
                onChange={(e) => setProfile((prev) => ({ ...prev, personaSummary: e.target.value }))}
                placeholder="如：一线城市，家庭双职工，无大额短期负债"
              />
            </label>
            <label className="field">
              <span>流动性需求</span>
              <input
                value={profile.liquidityNeed}
                onChange={(e) => setProfile((prev) => ({ ...prev, liquidityNeed: e.target.value }))}
                placeholder="如：未来 12 个月预留 20 万备用金"
              />
            </label>
            <label className="field">
              <span>核心目标</span>
              <input
                value={profile.investmentGoals}
                onChange={(e) => setProfile((prev) => ({ ...prev, investmentGoals: e.target.value }))}
                placeholder="如：稳健跑赢通胀，10 年内达成 FIRE"
              />
            </label>
            <label className="field field-span-full">
              <span>希望分析的问题</span>
              <textarea
                rows={2}
                value={profile.analysisAsk}
                onChange={(e) => setProfile((prev) => ({ ...prev, analysisAsk: e.target.value }))}
              />
            </label>
          </div>
        ) : null}
      </section>

      <section className="card panel">
        <div className="panel-header-inline">
          <h3>账户持仓备注（可选）</h3>
          <div className="action-row">
            {notesExpanded ? (
              <button type="button" className="primary-btn table-inline-btn" onClick={() => void handleSaveNotes()} disabled={notesBusy}>
                {notesBusy ? "保存中..." : "保存备注"}
              </button>
            ) : null}
            <button type="button" className="secondary-btn table-inline-btn" onClick={() => setNotesExpanded((v) => !v)}>
              {notesExpanded ? "收起" : "展开编辑"}
            </button>
          </div>
        </div>
        {notesError ? <div className="inline-error" role="alert">{notesError}</div> : null}
        {notesExpanded ? (
          <AccountNotesEditor
            accountCatalog={accountCatalog}
            notesByAccountId={notesByAccountId}
            visibleKind={noteVisibleKind}
            onVisibleKindChange={setNoteVisibleKind}
            onNoteChange={handleNoteChange}
          />
        ) : null}
      </section>

      <section className="card panel">
        <div className="panel-header-inline">
          <h3>Markdown 快照预览</h3>
          <span className="muted-meta">{snapshotQuery.busy ? "生成中..." : `${markdown.length} 字符`}</span>
        </div>
        <textarea
          className="markdown-preview-box"
          readOnly
          rows={18}
          value={markdown}
          placeholder="快照加载中..."
        />
      </section>
    </div>
  );
}
