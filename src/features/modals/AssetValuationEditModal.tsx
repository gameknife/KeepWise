import { type Dispatch, type KeyboardEventHandler, type SetStateAction } from "react";
import { type UpdateAssetValuationRequest } from "../../api/desktop";
import { AccountIdSelect, DateInput, accountKindsForAssetClass, type AccountSelectOption } from "../shared/UiPrimitives";

export function AssetValuationEditModal({
  assetEditModalOpen,
  closeAssetEditModal,
  updateAssetBusy,
  makeEnterToQueryHandler,
  handleUpdateAssetValuationMutation,
  updateAssetForm,
  setUpdateAssetForm,
  handleAssetEditClassChange,
  accountSelectOptions,
  accountSelectOptionsLoading,
  updateAssetError,
}: {
  assetEditModalOpen: boolean;
  closeAssetEditModal: () => void;
  updateAssetBusy: boolean;
  makeEnterToQueryHandler: (run: () => void | Promise<void>) => KeyboardEventHandler<HTMLElement>;
  handleUpdateAssetValuationMutation: () => void | Promise<void>;
  updateAssetForm: UpdateAssetValuationRequest;
  setUpdateAssetForm: Dispatch<SetStateAction<UpdateAssetValuationRequest>>;
  handleAssetEditClassChange: (value: string) => void;
  accountSelectOptions: AccountSelectOption[];
  accountSelectOptionsLoading: boolean;
  updateAssetError: string;
}) {
  const assetClass =
    updateAssetForm.asset_class === "real_estate" || updateAssetForm.asset_class === "liability"
      ? updateAssetForm.asset_class
      : "cash";
  const allowedKinds = accountKindsForAssetClass(assetClass) ?? [];

  return (
    <>
      {assetEditModalOpen ? (
        <div className="kw-modal-overlay" role="presentation" onClick={closeAssetEditModal}>
          <div
            className="kw-modal-card"
            role="dialog"
            aria-modal="true"
            aria-labelledby="asset-edit-modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="kw-modal-head">
              <div>
                <p className="eyebrow">历史估值修订</p>
                <h3 id="asset-edit-modal-title">修正资产估值记录</h3>
              </div>
              <button
                type="button"
                className="secondary-btn table-inline-btn"
                onClick={closeAssetEditModal}
                disabled={updateAssetBusy}
                aria-label="关闭"
                title="关闭"
              >
                ×
              </button>
            </div>

            <div className="query-form-grid query-form-grid-compact" onKeyDown={makeEnterToQueryHandler(handleUpdateAssetValuationMutation)}>
              <label className="field">
                <span>资产类型</span>
                <select
                  value={assetClass}
                  onChange={(e) => handleAssetEditClassChange(e.target.value)}
                  disabled={updateAssetBusy}
                >
                  <option value="cash">现金</option>
                  <option value="real_estate">不动产</option>
                  <option value="liability">负债</option>
                </select>
              </label>
              <label className="field">
                <span>快照日期</span>
                <DateInput
                  value={`${updateAssetForm.snapshot_date ?? ""}`}
                  onChange={(e) => setUpdateAssetForm((s) => ({ ...s, snapshot_date: e.target.value }))}
                  type="date"
                  placeholder="YYYY-MM-DD"
                />
              </label>
              <label className="field">
                <span>账户</span>
                <AccountIdSelect
                  value={`${updateAssetForm.account_id ?? ""}`}
                  onChange={(value) => setUpdateAssetForm((s) => ({ ...s, account_id: value }))}
                  options={accountSelectOptions}
                  kinds={allowedKinds}
                  emptyLabel={accountSelectOptionsLoading ? "加载账户中..." : "留空（按账户名称自动生成）"}
                  disabled={accountSelectOptionsLoading || updateAssetBusy}
                />
              </label>
              <label className="field">
                <span>账户名称（可选）</span>
                <input
                  value={`${updateAssetForm.account_name ?? ""}`}
                  onChange={(e) => setUpdateAssetForm((s) => ({ ...s, account_name: e.target.value }))}
                  placeholder="当账户为空时用于自动生成账户"
                  disabled={updateAssetBusy}
                />
              </label>
              <label className="field field-span-full">
                <span>{assetClass === "liability" ? "负债金额（元，填写正数或 0 表示结清）" : "资产估值（元，填 0 表示已变现清仓）"}</span>
                <input
                  value={`${updateAssetForm.value ?? ""}`}
                  onChange={(e) => setUpdateAssetForm((s) => ({ ...s, value: e.target.value }))}
                  placeholder="如 10000.00，清仓/结清填 0"
                  disabled={updateAssetBusy}
                />
              </label>
            </div>

            {updateAssetError ? <div className="inline-error" role="alert">{updateAssetError}</div> : null}

            <div className="db-actions">
              <button
                type="button"
                className="primary-btn"
                onClick={() => void handleUpdateAssetValuationMutation()}
                disabled={updateAssetBusy || !`${updateAssetForm.id ?? ""}`.trim()}
              >
                {updateAssetBusy ? "保存中..." : "保存修正"}
              </button>
              <button type="button" className="secondary-btn" onClick={closeAssetEditModal} disabled={updateAssetBusy}>
                取消
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
