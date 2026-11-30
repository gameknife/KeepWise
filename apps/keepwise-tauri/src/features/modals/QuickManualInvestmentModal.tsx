import { type Dispatch, type KeyboardEventHandler, type SetStateAction } from "react";
import { type UpsertManualInvestmentRequest } from "../../api/desktop";
import { AccountIdSelect, DateInput, type AccountSelectOption } from "../shared/UiPrimitives";

type QuickManualInvestmentModalProps = {
  quickManualInvOpen: boolean;
  closeQuickManualInvestmentModal: () => void;
  onSwitchToAsset: () => void;
  quickManualInvBusy: boolean;
  makeEnterToQueryHandler: (run: () => void | Promise<void>) => KeyboardEventHandler<HTMLElement>;
  handleQuickManualInvestmentSubmit: () => void | Promise<void>;
  quickManualInvForm: UpsertManualInvestmentRequest;
  setQuickManualInvForm: Dispatch<SetStateAction<UpsertManualInvestmentRequest>>;
  accountSelectOptions: AccountSelectOption[];
  accountSelectOptionsLoading: boolean;
  quickManualAccountHintToneClass: string;
  quickManualAccountHintText: string;
  quickManualTotalAssetsWanText: string;
  quickManualInvError: string;
};

export function QuickManualInvestmentModal({
  quickManualInvOpen,
  closeQuickManualInvestmentModal,
  onSwitchToAsset,
  quickManualInvBusy,
  makeEnterToQueryHandler,
  handleQuickManualInvestmentSubmit,
  quickManualInvForm,
  setQuickManualInvForm,
  accountSelectOptions,
  accountSelectOptionsLoading,
  quickManualAccountHintToneClass,
  quickManualAccountHintText,
  quickManualTotalAssetsWanText,
  quickManualInvError,
}: QuickManualInvestmentModalProps) {
  if (!quickManualInvOpen) return null;

  return (
    <div className="kw-modal-overlay" role="presentation" onClick={closeQuickManualInvestmentModal}>
      <div
        className="kw-modal-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="quick-manual-investment-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="kw-modal-head">
          <div className="kw-modal-title-group">
            <h3 id="quick-manual-investment-modal-title">记一笔</h3>
            <div className="segmented-control" role="tablist" aria-label="录入类型">
              <button type="button" className="segmented-btn active" role="tab" aria-selected="true">
                投资收益快照
              </button>
              <button
                type="button"
                className="segmented-btn"
                role="tab"
                aria-selected="false"
                onClick={onSwitchToAsset}
                disabled={quickManualInvBusy}
              >
                资产 / 负债估值
              </button>
            </div>
          </div>
          <button
            type="button"
            className="secondary-btn table-inline-btn"
            onClick={closeQuickManualInvestmentModal}
            disabled={quickManualInvBusy}
            aria-label="关闭"
            title="关闭"
          >
            ×
          </button>
        </div>

        <div className="query-form-grid query-form-grid-compact" onKeyDown={makeEnterToQueryHandler(handleQuickManualInvestmentSubmit)}>
          <label className="field">
            <span>快照日期</span>
            <DateInput
              value={`${quickManualInvForm.snapshot_date ?? ""}`}
              onChange={(e) => setQuickManualInvForm((s) => ({ ...s, snapshot_date: e.target.value }))}
              type="date"
              placeholder="YYYY-MM-DD"
            />
            <div className="quick-manual-inline-hint-slot" aria-hidden="true">
              <div className="quick-manual-inline-hint" />
            </div>
          </label>
          <label className="field">
            <span>投资账户</span>
            <AccountIdSelect
              value={`${quickManualInvForm.account_id ?? ""}`}
              onChange={(value) => setQuickManualInvForm((s) => ({ ...s, account_id: value }))}
              options={accountSelectOptions}
              kinds={["investment"]}
              emptyLabel={accountSelectOptionsLoading ? "加载账户中..." : "请选择投资账户"}
              disabled={accountSelectOptionsLoading || quickManualInvBusy}
            />
            <div className="quick-manual-inline-hint-slot" aria-live="polite">
              <div className={`quick-manual-inline-hint ${quickManualAccountHintToneClass}`}>
                {quickManualAccountHintText}
              </div>
            </div>
          </label>
          <label className="field">
            <span>总资产（元）</span>
            <input
              value={`${quickManualInvForm.total_assets ?? ""}`}
              onChange={(e) => setQuickManualInvForm((s) => ({ ...s, total_assets: e.target.value }))}
              placeholder="10000.00"
            />
            <div className="quick-manual-inline-hint-slot" aria-live="polite">
              <div className="quick-manual-inline-hint">{quickManualTotalAssetsWanText ? `约 ${quickManualTotalAssetsWanText}` : ""}</div>
            </div>
          </label>
          <label className="field">
            <span>净转入/转出（元）</span>
            <input
              value={`${quickManualInvForm.transfer_amount ?? ""}`}
              onChange={(e) => setQuickManualInvForm((s) => ({ ...s, transfer_amount: e.target.value }))}
              placeholder="转入为正，转出为负，默认 0"
            />
          </label>
        </div>

        {quickManualInvError ? <div className="inline-error" role="alert">{quickManualInvError}</div> : null}

        <div className="db-actions">
          <button
            type="button"
            className="primary-btn"
            onClick={() => void handleQuickManualInvestmentSubmit()}
            disabled={
              quickManualInvBusy ||
              !`${quickManualInvForm.snapshot_date ?? ""}`.trim() ||
              !`${quickManualInvForm.account_id ?? ""}`.trim() ||
              !`${quickManualInvForm.total_assets ?? ""}`.trim()
            }
          >
            {quickManualInvBusy ? "提交中..." : "保存投资快照"}
          </button>
        </div>
      </div>
    </div>
  );
}
