import { type AccountKind, type QueryAccountCatalogRequest } from "../../api/desktop";
import { makeEnterToQueryHandler, parseNumericInputWithFallback, safeNumericInputValue } from "../../app/helpers";
import { type useAccountCatalogController } from "../accounts/useAccountCatalogController";
import { AccountCatalogPreview } from "../records/RecordsPreviews";
import { PrivacyPreviewStat as PreviewStat } from "../shared/PrivacyUi";
import { SortableHeaderButton, compareSortValues, nextSortState } from "../shared/UiPrimitives";

const ACCOUNT_KIND_OPTIONS: Array<{ value: AccountKind; label: string }> = [
  { value: "investment", label: "投资账户" },
  { value: "cash", label: "现金账户" },
  { value: "real_estate", label: "不动产" },
  { value: "bank", label: "银行卡" },
  { value: "credit_card", label: "信用卡" },
  { value: "wallet", label: "电子钱包" },
  { value: "liability", label: "负债" },
  { value: "other", label: "其他" },
];

export function AccountCatalogAdminPanel({
  controller,
}: {
  controller: ReturnType<typeof useAccountCatalogController>;
}) {
  const {
    busy,
    error,
    result,
    query,
    setQuery,
    refresh,
    upsertBusy,
    upsertError,
    upsert,
    modalOpen,
    modalMode,
    form,
    setForm,
    openCreateModal,
    openRenameModal,
    closeModal,
    deleteBusy,
    deleteError,
    deletingId,
    remove,
  } = controller;
  const isRenameMode = modalMode === "rename";

  return (
    <section className="card panel">
      <div className="panel-header-inline">
        <div>
          <h3>账户目录</h3>
          <p className="panel-subtitle">统一管理投资、现金、不动产、银行卡与负债账户。</p>
        </div>
        <button type="button" className="primary-btn" onClick={openCreateModal} disabled={upsertBusy}>
          + 新建账户
        </button>
      </div>

      <div className="query-form-grid query-form-grid-compact" onKeyDown={makeEnterToQueryHandler(refresh)}>
        <label className="field">
          <span>账户类型</span>
          <select
            value={query.kind ?? "all"}
            onChange={(event) =>
              setQuery((previous) => ({
                ...previous,
                kind: event.target.value as QueryAccountCatalogRequest["kind"],
              }))
            }
          >
            <option value="all">全部类型</option>
            {ACCOUNT_KIND_OPTIONS.map((item) => (
              <option key={item.value} value={item.value}>{item.label}</option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>搜索账户</span>
          <input
            value={`${query.keyword ?? ""}`}
            onChange={(event) => setQuery((previous) => ({ ...previous, keyword: event.target.value }))}
            placeholder="输入账户名称或 ID"
          />
        </label>
        <label className="field">
          <span>显示上限</span>
          <input
            type="number"
            min={1}
            max={1000}
            value={safeNumericInputValue(query.limit, 200)}
            onChange={(event) =>
              setQuery((previous) => ({
                ...previous,
                limit: parseNumericInputWithFallback(event.target.value || "200", 200),
              }))
            }
          />
        </label>
      </div>

      {busy ? <p className="muted-meta">加载中...</p> : null}
      {error ? <div className="inline-error" role="alert">{error}</div> : null}
      {deleteError ? <div className="inline-error" role="alert">{deleteError}</div> : null}

      <AccountCatalogPreview
        data={result}
        onEditRow={(accountId: string, accountName: string, accountKind: string) => {
          openRenameModal(accountId, accountName, accountKind);
        }}
        deleteBusy={deleteBusy}
        deletingAccountId={deletingId}
        PreviewStat={PreviewStat}
        SortableHeaderButton={SortableHeaderButton}
        nextSortState={nextSortState}
        compareSortValues={compareSortValues}
        onDeleteRow={(accountId: string, accountName: string) => {
          const ok = window.confirm(`确认删除账户「${accountName}」？\n若存在关联记录，将再次确认是否连同记录一起删除。`);
          if (!ok) return;
          void remove(accountId);
        }}
      />

      {modalOpen ? (
        <div className="kw-modal-overlay" role="presentation" onClick={closeModal}>
          <div
            className="kw-modal-card"
            role="dialog"
            aria-modal="true"
            aria-labelledby="acct-catalog-create-modal-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="kw-modal-head">
              <div>
                <h3 id="acct-catalog-create-modal-title">{isRenameMode ? "修改账户名称" : "新建账户"}</h3>
              </div>
              <button type="button" className="secondary-btn table-inline-btn" onClick={closeModal} disabled={upsertBusy}>
                ×
              </button>
            </div>

            <div className="query-form-grid query-form-grid-compact">
              {isRenameMode ? (
                <label className="field">
                  <span>账户 ID</span>
                  <input value={`${form.account_id ?? ""}`} readOnly />
                </label>
              ) : null}
              <label className="field">
                <span>账户名称</span>
                <input
                  autoFocus
                  value={`${form.account_name ?? ""}`}
                  onChange={(event) =>
                    setForm((previous) => ({
                      ...previous,
                      account_id: isRenameMode ? previous.account_id : "",
                      account_name: event.target.value,
                    }))
                  }
                  placeholder="例如：有知有行长钱"
                />
              </label>
              <label className="field">
                <span>账户类型</span>
                <select
                  value={form.account_kind ?? "cash"}
                  disabled={isRenameMode}
                  onChange={(event) =>
                    setForm((previous) => ({
                      ...previous,
                      account_id: isRenameMode ? previous.account_id : "",
                      account_kind: event.target.value as AccountKind,
                    }))
                  }
                >
                  {ACCOUNT_KIND_OPTIONS.map((item) => (
                    <option key={item.value} value={item.value}>{item.label}</option>
                  ))}
                </select>
              </label>
            </div>

            {upsertError ? <div className="inline-error" role="alert">{upsertError}</div> : null}

            <div className="db-actions">
              <button
                type="button"
                className="primary-btn"
                onClick={() => void upsert()}
                disabled={upsertBusy || !`${form.account_name ?? ""}`.trim()}
              >
                {upsertBusy ? "保存中..." : isRenameMode ? "保存名称" : "保存新账户"}
              </button>
              <button type="button" className="secondary-btn" onClick={closeModal} disabled={upsertBusy}>
                取消
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
