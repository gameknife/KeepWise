import { type Dispatch, type KeyboardEventHandler, type SetStateAction } from "react";
import { type UpsertManualAssetValuationRequest } from "../../api/desktop";
import { AccountIdSelect, DateInput, type AccountSelectOption } from "../shared/UiPrimitives";

type QuickManualAssetValuationModalProps = {
  quickManualAssetOpen: boolean;
  closeQuickManualAssetValuationModal: () => void;
  onSwitchToInvestment: () => void;
  quickManualAssetBusy: boolean;
  makeEnterToQueryHandler: (run: () => void | Promise<void>) => KeyboardEventHandler<HTMLElement>;
  handleQuickManualAssetValuationSubmit: () => void | Promise<void>;
  quickManualAssetForm: UpsertManualAssetValuationRequest;
  setQuickManualAssetForm: Dispatch<SetStateAction<UpsertManualAssetValuationRequest>>;
  handleQuickManualAssetClassChange: (assetClass: string) => void;
  accountSelectOptions: AccountSelectOption[];
  accountSelectOptionsLoading: boolean;
  quickManualAssetAccountKinds: string[];
  quickManualAssetHintToneClass: string;
  quickManualAssetHintText: string;
  quickManualAssetValueWanText: string;
  quickManualAssetError: string;
};

export function QuickManualAssetValuationModal({
  quickManualAssetOpen,
  closeQuickManualAssetValuationModal,
  onSwitchToInvestment,
  quickManualAssetBusy,
  makeEnterToQueryHandler,
  handleQuickManualAssetValuationSubmit,
  quickManualAssetForm,
  setQuickManualAssetForm,
  handleQuickManualAssetClassChange,
  accountSelectOptions,
  accountSelectOptionsLoading,
  quickManualAssetAccountKinds,
  quickManualAssetHintToneClass,
  quickManualAssetHintText,
  quickManualAssetValueWanText,
  quickManualAssetError,
}: QuickManualAssetValuationModalProps) {
  if (!quickManualAssetOpen) return null;

  return (
    <div className="kw-modal-overlay" role="presentation" onClick={closeQuickManualAssetValuationModal}>
      <div
        className="kw-modal-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="quick-manual-asset-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="kw-modal-head">
          <div className="kw-modal-title-group">
            <h3 id="quick-manual-asset-modal-title">记一笔</h3>
            <div className="segmented-control" role="tablist" aria-label="录入类型">
              <button
                type="button"
                className="segmented-btn"
                role="tab"
                aria-selected="false"
                onClick={onSwitchToInvestment}
                disabled={quickManualAssetBusy}
              >
                投资收益快照
              </button>
              <button type="button" className="segmented-btn active" role="tab" aria-selected="true">
                资产 / 负债估值
              </button>
            </div>
          </div>
          <button
            type="button"
            className="secondary-btn table-inline-btn"
            onClick={closeQuickManualAssetValuationModal}
            disabled={quickManualAssetBusy}
            aria-label="关闭"
            title="关闭"
          >
            ×
          </button>
        </div>

        <div className="query-form-grid query-form-grid-compact" onKeyDown={makeEnterToQueryHandler(handleQuickManualAssetValuationSubmit)}>
          <label className="field">
            <span>快照日期</span>
            <DateInput
              value={`${quickManualAssetForm.snapshot_date ?? ""}`}
              onChange={(e) => setQuickManualAssetForm((s) => ({ ...s, snapshot_date: e.target.value }))}
              type="date"
              placeholder="YYYY-MM-DD"
            />
            <div className="quick-manual-inline-hint-slot" aria-hidden="true">
              <div className="quick-manual-inline-hint" />
            </div>
          </label>
          <label className="field">
            <span>资产分类</span>
            <select
              value={`${quickManualAssetForm.asset_class ?? "cash"}`}
              onChange={(e) => handleQuickManualAssetClassChange(e.target.value)}
              disabled={quickManualAssetBusy}
            >
              <option value="cash">现金资产</option>
              <option value="real_estate">不动产</option>
              <option value="liability">负债</option>
            </select>
            <div className="quick-manual-inline-hint-slot" aria-hidden="true">
              <div className="quick-manual-inline-hint" />
            </div>
          </label>
          <label className="field">
            <span>目标账户</span>
            <AccountIdSelect
              value={`${quickManualAssetForm.account_id ?? ""}`}
              onChange={(value) => setQuickManualAssetForm((s) => ({ ...s, account_id: value }))}
              options={accountSelectOptions}
              kinds={quickManualAssetAccountKinds}
              emptyLabel={accountSelectOptionsLoading ? "加载账户中..." : "请选择非投资账户"}
              disabled={accountSelectOptionsLoading || quickManualAssetBusy}
            />
            <div className="quick-manual-inline-hint-slot" aria-live="polite">
              <div className={`quick-manual-inline-hint ${quickManualAssetHintToneClass}`}>
                {quickManualAssetHintText}
              </div>
            </div>
          </label>
          <label className="field">
            <span>快照数值（元）</span>
            <input
              value={`${quickManualAssetForm.value ?? ""}`}
              onChange={(e) => setQuickManualAssetForm((s) => ({ ...s, value: e.target.value }))}
              placeholder="如 100000.00，变现/结清填 0"
            />
            <div className="quick-manual-inline-hint-slot" aria-live="polite">
              <div className="quick-manual-inline-hint">
                {quickManualAssetValueWanText ? `约 ${quickManualAssetValueWanText}` : "可填 0 表示资产变现清仓或负债已结清"}
              </div>
            </div>
          </label>
        </div>

        {quickManualAssetError ? <div className="inline-error" role="alert">{quickManualAssetError}</div> : null}

        <div className="db-actions">
          <button
            type="button"
            className="primary-btn"
            onClick={() => void handleQuickManualAssetValuationSubmit()}
            disabled={
              quickManualAssetBusy ||
              !`${quickManualAssetForm.snapshot_date ?? ""}`.trim() ||
              !`${quickManualAssetForm.asset_class ?? ""}`.trim() ||
              !`${quickManualAssetForm.account_id ?? ""}`.trim() ||
              !`${quickManualAssetForm.value ?? ""}`.trim()
            }
          >
            {quickManualAssetBusy ? "提交中..." : "保存估值快照"}
          </button>
        </div>
      </div>
    </div>
  );
}
