import { startTransition, useState } from "react";
import { useDebouncedAutoRun } from "../../hooks/useDebouncedAutoRun";
import {
  deleteAnalysisExclusionRule,
  deleteBankTransferWhitelistRule,
  deleteCategoryRule,
  deleteMerchantMapRule,
  queryAnalysisExclusionRules,
  queryBankTransferWhitelistRules,
  queryCategoryRules,
  queryMerchantMapRules,
  queryMerchantRuleSuggestions,
  upsertAnalysisExclusionRule,
  upsertBankTransferWhitelistRule,
  upsertCategoryRule,
  upsertMerchantMapRule,
  type AnalysisExclusionUpsertRequest,
  type BankTransferWhitelistUpsertRequest,
  type CategoryRuleUpsertRequest,
  type MerchantMapUpsertRequest,
  type RulesQueryPayload,
} from "../../api/desktop";
import { formatCentsShort, formatRoundedAmount, maskAmountDisplayText } from "../../app/amountFormatting";
import { toErrorMessage } from "../../app/requestBuilders";
import { type BoolString } from "../../types/app";
import { isRecord, readArray } from "../../utils/value";
import { BoolField, DateInput, SortableHeaderButton, compareSortValues, nextSortState, type TableSortDirection } from "../shared/UiPrimitives";

type RuleTab = "merchant" | "suggestions" | "category" | "whitelist" | "exclusion";

function SimpleRulesTable({
  data,
  columns,
  emptyText,
  onPickDelete,
}: {
  data: RulesQueryPayload | null;
  columns: Array<{ key: string; label: string; kind?: "bool01" }>;
  emptyText: string;
  onPickDelete?: (row: Record<string, unknown>) => void;
}) {
  const [sortKey, setSortKey] = useState(columns[0]?.key ?? "");
  const [sortDir, setSortDir] = useState<TableSortDirection>("asc");
  const rows = isRecord(data) ? readArray(data, "rows").filter(isRecord) : [];
  if (rows.length === 0) return <p className="placeholder">{emptyText}</p>;

  const sorted = [...rows].sort((a, b) => {
    const cmp = compareSortValues(a[sortKey], b[sortKey]);
    return sortDir === "asc" ? cmp : -cmp;
  });

  return (
    <div className="table-wrap">
      <table className="data-table compact">
        <thead>
          <tr>
            {columns.map((col) => (
              <th key={col.key}>
                <SortableHeaderButton
                  label={col.label}
                  sortKey={col.key}
                  activeSortKey={sortKey}
                  sortDir={sortDir}
                  onToggle={(k) => {
                    const next = nextSortState(sortKey, sortDir, k);
                    setSortKey(next.key);
                    setSortDir(next.dir);
                  }}
                />
              </th>
            ))}
            {onPickDelete ? <th>操作</th> : null}
          </tr>
        </thead>
        <tbody>
          {sorted.map((row, idx) => (
            <tr key={`${String(row[columns[0]?.key ?? ""] ?? idx)}-${idx}`}>
              {columns.map((col) => {
                const raw = row[col.key];
                const text =
                  col.kind === "bool01"
                    ? String(raw) === "1" || raw === true
                      ? "启用"
                      : "停用"
                    : raw == null || String(raw).trim() === ""
                      ? "-"
                      : String(raw);
                return <td key={col.key}>{text}</td>;
              })}
              {onPickDelete ? (
                <td>
                  <button type="button" className="danger-btn table-inline-btn" onClick={() => onPickDelete(row)}>
                    删除
                  </button>
                </td>
              ) : null}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function RulesAdminPanel({ onRulesChanged }: { onRulesChanged?: () => void }) {
  const [tab, setTab] = useState<RuleTab>("merchant");
  const [keyword, setKeyword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [data, setData] = useState<RulesQueryPayload | null>(null);
  const [onlyUnmapped, setOnlyUnmapped] = useState<BoolString>("true");

  const [merchantForm, setMerchantForm] = useState<MerchantMapUpsertRequest>({
    merchant_normalized: "",
    expense_category: "",
    confidence: "0.95",
    note: "",
  });
  const [categoryForm, setCategoryForm] = useState<CategoryRuleUpsertRequest>({
    priority: "500",
    match_type: "contains",
    pattern: "",
    expense_category: "",
    confidence: "0.80",
    note: "",
  });
  const [whitelistForm, setWhitelistForm] = useState<BankTransferWhitelistUpsertRequest>({
    name: "",
    is_active: "true",
    note: "",
  });
  const [exclusionForm, setExclusionForm] = useState<AnalysisExclusionUpsertRequest>({
    enabled: "true",
    rule_name: "",
    merchant_contains: "",
    description_contains: "",
    expense_category: "",
    min_amount: "",
    max_amount: "",
    start_date: "",
    end_date: "",
    reason: "",
  });

  async function loadCurrentTab() {
    setBusy(true);
    setError("");
    try {
      const kw = keyword.trim();
      let payload: RulesQueryPayload;
      if (tab === "merchant") {
        payload = await queryMerchantMapRules({ keyword: kw, limit: 300 });
      } else if (tab === "suggestions") {
        payload = await queryMerchantRuleSuggestions({ keyword: kw, limit: 200, only_unmapped: onlyUnmapped });
      } else if (tab === "category") {
        payload = await queryCategoryRules({ keyword: kw, limit: 300 });
      } else if (tab === "whitelist") {
        payload = await queryBankTransferWhitelistRules({ keyword: kw, limit: 300, active_only: "false" });
      } else {
        payload = await queryAnalysisExclusionRules({ keyword: kw, limit: 300, enabled_only: "false" });
      }
      startTransition(() => setData(payload));
    } catch (err) {
      setError(toErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  useDebouncedAutoRun(loadCurrentTab, [tab, keyword, onlyUnmapped], { enabled: true, delayMs: 180 });

  async function runMutation(action: () => Promise<unknown>) {
    setBusy(true);
    setError("");
    try {
      await action();
      onRulesChanged?.();
      await loadCurrentTab();
    } catch (err) {
      setError(toErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  const suggestionRows = tab === "suggestions" && isRecord(data) ? readArray(data, "rows").filter(isRecord) : [];

  return (
    <section className="card panel">
      <div className="panel-header-inline">
        <div>
          <h3>分类与排除规则</h3>
          <p className="panel-subtitle">维护账单导入的自动分类映射、银行转账白名单和分析排除规则。</p>
        </div>
        <div className="segmented-control" role="tablist">
          {([
            { id: "merchant", label: "商户映射" },
            { id: "suggestions", label: "待归类建议" },
            { id: "category", label: "关键词规则" },
            { id: "whitelist", label: "转账白名单" },
            { id: "exclusion", label: "分析排除" },
          ] as Array<{ id: RuleTab; label: string }>).map((item) => (
            <button
              key={item.id}
              type="button"
              className={`segmented-btn ${tab === item.id ? "active" : ""}`}
              onClick={() => {
                setTab(item.id);
                setKeyword("");
              }}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="query-form-grid query-form-grid-compact">
        <label className="field">
          <span>筛选关键词</span>
          <input value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="按名称、分类或备注搜索..." />
        </label>
        {tab === "suggestions" ? (
          <BoolField label="仅看未映射商户" value={onlyUnmapped} onChange={setOnlyUnmapped} />
        ) : null}
      </div>

      {tab === "merchant" ? (
        <div className="rule-inline-form">
          <div className="query-form-grid query-form-grid-compact">
            <label className="field">
              <span>标准化商户名</span>
              <input
                value={merchantForm.merchant_normalized ?? ""}
                onChange={(e) => setMerchantForm((p) => ({ ...p, merchant_normalized: e.target.value }))}
                placeholder="如：美团外卖"
              />
            </label>
            <label className="field">
              <span>消费分类</span>
              <input
                value={merchantForm.expense_category ?? ""}
                onChange={(e) => setMerchantForm((p) => ({ ...p, expense_category: e.target.value }))}
                placeholder="如：餐饮"
              />
            </label>
            <label className="field">
              <span>备注</span>
              <input
                value={merchantForm.note ?? ""}
                onChange={(e) => setMerchantForm((p) => ({ ...p, note: e.target.value }))}
                placeholder="可选"
              />
            </label>
          </div>
          <button
            type="button"
            className="primary-btn"
            disabled={busy || !merchantForm.merchant_normalized?.trim() || !merchantForm.expense_category?.trim()}
            onClick={() =>
              void runMutation(async () => {
                await upsertMerchantMapRule(merchantForm);
                setMerchantForm((p) => ({ ...p, merchant_normalized: "", note: "" }));
              })
            }
          >
            保存映射
          </button>
        </div>
      ) : null}

      {tab === "category" ? (
        <div className="rule-inline-form">
          <div className="query-form-grid query-form-grid-compact">
            <label className="field">
              <span>优先级</span>
              <input value={categoryForm.priority ?? "500"} onChange={(e) => setCategoryForm((p) => ({ ...p, priority: e.target.value }))} />
            </label>
            <label className="field">
              <span>匹配方式</span>
              <select
                value={categoryForm.match_type ?? "contains"}
                onChange={(e) =>
                  setCategoryForm((p) => ({
                    ...p,
                    match_type: e.target.value as CategoryRuleUpsertRequest["match_type"],
                  }))
                }
              >
                <option value="contains">包含</option>
                <option value="exact">精确</option>
                <option value="prefix">前缀</option>
                <option value="regex">正则</option>
              </select>
            </label>
            <label className="field">
              <span>匹配模式</span>
              <input value={categoryForm.pattern ?? ""} onChange={(e) => setCategoryForm((p) => ({ ...p, pattern: e.target.value }))} placeholder="关键词或表达式" />
            </label>
            <label className="field">
              <span>目标分类</span>
              <input value={categoryForm.expense_category ?? ""} onChange={(e) => setCategoryForm((p) => ({ ...p, expense_category: e.target.value }))} placeholder="消费分类" />
            </label>
          </div>
          <button
            type="button"
            className="primary-btn"
            disabled={busy || !categoryForm.pattern?.trim() || !categoryForm.expense_category?.trim()}
            onClick={() =>
              void runMutation(async () => {
                await upsertCategoryRule(categoryForm);
                setCategoryForm((p) => ({ ...p, pattern: "", note: "" }));
              })
            }
          >
            保存规则
          </button>
        </div>
      ) : null}

      {tab === "whitelist" ? (
        <div className="rule-inline-form">
          <div className="query-form-grid query-form-grid-compact">
            <label className="field">
              <span>对手方名称</span>
              <input value={whitelistForm.name ?? ""} onChange={(e) => setWhitelistForm((p) => ({ ...p, name: e.target.value }))} placeholder="个人转账消费白名单姓名" />
            </label>
            <BoolField label="是否启用" value={(whitelistForm.is_active ?? "true") as BoolString} onChange={(v) => setWhitelistForm((p) => ({ ...p, is_active: v }))} />
            <label className="field">
              <span>备注</span>
              <input value={whitelistForm.note ?? ""} onChange={(e) => setWhitelistForm((p) => ({ ...p, note: e.target.value }))} placeholder="可选" />
            </label>
          </div>
          <button
            type="button"
            className="primary-btn"
            disabled={busy || !whitelistForm.name?.trim()}
            onClick={() =>
              void runMutation(async () => {
                await upsertBankTransferWhitelistRule(whitelistForm);
                setWhitelistForm((p) => ({ ...p, name: "", note: "" }));
              })
            }
          >
            保存白名单
          </button>
        </div>
      ) : null}

      {tab === "exclusion" ? (
        <div className="rule-inline-form">
          <div className="query-form-grid query-form-grid-compact">
            <label className="field">
              <span>规则名</span>
              <input value={exclusionForm.rule_name ?? ""} onChange={(e) => setExclusionForm((p) => ({ ...p, rule_name: e.target.value }))} placeholder="唯一规则名" />
            </label>
            <label className="field">
              <span>商户包含</span>
              <input value={exclusionForm.merchant_contains ?? ""} onChange={(e) => setExclusionForm((p) => ({ ...p, merchant_contains: e.target.value }))} />
            </label>
            <label className="field">
              <span>消费分类</span>
              <input value={exclusionForm.expense_category ?? ""} onChange={(e) => setExclusionForm((p) => ({ ...p, expense_category: e.target.value }))} />
            </label>
            <label className="field">
              <span>开始日期</span>
              <DateInput value={exclusionForm.start_date ?? ""} onChange={(e) => setExclusionForm((p) => ({ ...p, start_date: e.target.value }))} placeholder="YYYY-MM-DD" />
            </label>
            <label className="field">
              <span>排除原因</span>
              <input value={exclusionForm.reason ?? ""} onChange={(e) => setExclusionForm((p) => ({ ...p, reason: e.target.value }))} placeholder="例如：代购报销" />
            </label>
          </div>
          <button
            type="button"
            className="primary-btn"
            disabled={busy || !exclusionForm.rule_name?.trim()}
            onClick={() =>
              void runMutation(async () => {
                await upsertAnalysisExclusionRule(exclusionForm);
                setExclusionForm((p) => ({ ...p, rule_name: "", merchant_contains: "", reason: "" }));
              })
            }
          >
            保存排除规则
          </button>
        </div>
      ) : null}

      {error ? <div className="inline-error" role="alert">{error}</div> : null}

      {tab === "merchant" ? (
        <SimpleRulesTable
          data={data}
          emptyText="暂无商户映射规则。"
          columns={[
            { key: "merchant_normalized", label: "商户名" },
            { key: "expense_category", label: "分类" },
            { key: "confidence", label: "置信度" },
            { key: "note", label: "备注" },
          ]}
          onPickDelete={(row) => {
            const name = String(row.merchant_normalized ?? "");
            if (!name || !window.confirm(`确认删除商户映射「${name}」？`)) return;
            void runMutation(() => deleteMerchantMapRule({ merchant_normalized: name }));
          }}
        />
      ) : null}

      {tab === "suggestions" ? (
        suggestionRows.length > 0 ? (
          <div className="table-wrap">
            <table className="data-table compact">
              <thead>
                <tr>
                  <th>商户</th>
                  <th>建议分类</th>
                  <th className="num">交易数</th>
                  <th className="num">待确认</th>
                  <th className="num">总金额(元)</th>
                  <th>操作</th>
                </tr>
              </thead>
              <tbody>
                {suggestionRows.map((row, idx) => {
                  const merchant = String(row.merchant_normalized ?? "-");
                  const suggested = String(row.suggested_expense_category ?? "");
                  const amount =
                    typeof row.total_amount_cents === "number"
                      ? formatCentsShort(row.total_amount_cents)
                      : typeof row.total_amount_yuan === "string"
                        ? maskAmountDisplayText(formatRoundedAmount(Number.parseFloat(row.total_amount_yuan)))
                        : "-";
                  return (
                    <tr key={`${merchant}-${idx}`}>
                      <td>{merchant}</td>
                      <td>{suggested || "-"}</td>
                      <td className="num">{String(row.txn_count ?? 0)}</td>
                      <td className="num">{String(row.review_count ?? 0)}</td>
                      <td className="num">{amount}</td>
                      <td>
                        <button
                          type="button"
                          className="secondary-btn table-inline-btn"
                          onClick={() => {
                            setMerchantForm({
                              merchant_normalized: merchant,
                              expense_category: suggested || String(row.mapped_expense_category ?? ""),
                              confidence: "0.95",
                              note: "",
                            });
                            setTab("merchant");
                          }}
                        >
                          去归类
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="placeholder">暂无待归类商户建议。</p>
        )
      ) : null}

      {tab === "category" ? (
        <SimpleRulesTable
          data={data}
          emptyText="暂无关键词分类规则。"
          columns={[
            { key: "priority", label: "优先级" },
            { key: "match_type", label: "匹配方式" },
            { key: "pattern", label: "模式" },
            { key: "expense_category", label: "分类" },
            { key: "confidence", label: "置信度" },
          ]}
          onPickDelete={(row) => {
            const matchType = String(row.match_type ?? "") as CategoryRuleUpsertRequest["match_type"];
            const pattern = String(row.pattern ?? "");
            if (!pattern || !window.confirm(`确认删除分类规则「${pattern}」？`)) return;
            void runMutation(() => deleteCategoryRule({ match_type: matchType, pattern }));
          }}
        />
      ) : null}

      {tab === "whitelist" ? (
        <SimpleRulesTable
          data={data}
          emptyText="暂无转账白名单。"
          columns={[
            { key: "name", label: "名称" },
            { key: "is_active", label: "状态", kind: "bool01" },
            { key: "note", label: "备注" },
          ]}
          onPickDelete={(row) => {
            const name = String(row.name ?? "");
            if (!name || !window.confirm(`确认删除白名单「${name}」？`)) return;
            void runMutation(() => deleteBankTransferWhitelistRule({ name }));
          }}
        />
      ) : null}

      {tab === "exclusion" ? (
        <SimpleRulesTable
          data={data}
          emptyText="暂无分析排除规则。"
          columns={[
            { key: "enabled", label: "状态", kind: "bool01" },
            { key: "rule_name", label: "规则名" },
            { key: "merchant_contains", label: "商户包含" },
            { key: "expense_category", label: "分类" },
            { key: "reason", label: "原因" },
          ]}
          onPickDelete={(row) => {
            const ruleName = String(row.rule_name ?? "");
            if (!ruleName || !window.confirm(`确认删除排除规则「${ruleName}」？`)) return;
            void runMutation(() => deleteAnalysisExclusionRule({ rule_name: ruleName }));
          }}
        />
      ) : null}
    </section>
  );
}
