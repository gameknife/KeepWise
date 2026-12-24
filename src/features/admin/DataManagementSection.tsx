import { useState } from "react";
import { AccountCatalogAdminPanel } from "./AccountCatalogAdminPanel";
import { type useDatabaseRuntimeController } from "./useDatabaseRuntimeController";
import { type useAccountCatalogController } from "../accounts/useAccountCatalogController";
import { ImportCenterSections } from "../import/ImportCenterSections";
import { type ImportSource } from "../import/useImportCenterController";
import { RulesAdminPanel } from "../rules/RulesAdminPanel";
import { PageCover } from "../layout/PageCover";

type DataTab = "import" | "accounts" | "rules" | "ledger";

export function DataManagementSection({
  isActive,
  invalidationEpoch,
  onImported,
  onRulesChanged,
  accountCatalogController,
  databaseController,
}: {
  isActive: boolean;
  invalidationEpoch: number;
  onImported: (source: ImportSource) => void;
  onRulesChanged: () => void;
  accountCatalogController: ReturnType<typeof useAccountCatalogController>;
  databaseController: ReturnType<typeof useDatabaseRuntimeController>;
}) {
  const [subTab, setSubTab] = useState<DataTab>("import");
  const {
    dbStatus,
    dbStatusError,
    dbBusy,
    dbImportPath,
    setDbImportPath,
    dbImportLastResult,
    dbExportLastResult,
    pickImportPath,
    importFromPath,
    exportBackup,
    resetConfirmText,
    setResetConfirmText,
    resetTransactionsBusy,
    resetTransactionsError,
    resetTransactionsResult,
    resetTransactions,
    resetAllBusy,
    resetAllError,
    resetAllResult,
    resetAll,
  } = databaseController;

  if (!isActive) return null;

  return (
    <div className="stack">
      <PageCover title="数据与规则" sub="账单导入、账户、规则与账本">
        <div className="segmented-control" role="tablist" aria-label="数据管理分区">
          {([
            { id: "import", label: "账单导入" },
            { id: "accounts", label: "账户目录" },
            { id: "rules", label: "分类与规则" },
            { id: "ledger", label: "账本维护" },
          ] as Array<{ id: DataTab; label: string }>).map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={subTab === item.id}
              className={`segmented-btn ${subTab === item.id ? "active" : ""}`}
              onClick={() => setSubTab(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </PageCover>

      {subTab === "import" ? (
        <ImportCenterSections
          active
          invalidationEpoch={invalidationEpoch}
          onImported={onImported}
        />
      ) : null}

      {subTab === "accounts" ? (
        <AccountCatalogAdminPanel controller={accountCatalogController} />
      ) : null}

      {subTab === "rules" ? (
        <RulesAdminPanel onRulesChanged={onRulesChanged} />
      ) : null}

      {subTab === "ledger" ? (
        <div className="stack">
          <section className="card panel">
            <div className="panel-header-inline">
              <div>
                <h3>账本文件与绿色便携备份</h3>
                <p className="panel-subtitle">所有账本、账户与分类规则均保存在单个 SQLite 文件内；将 keepwise.db 放到程序同级目录即可自动启用绿色便携模式。</p>
              </div>
              <div className="action-row">
                {dbStatus ? (
                  <span className={`status-pill ${dbStatus.portable_mode ? "status-ready" : "status-idle"}`}>
                    {dbStatus.portable_mode ? "绿色便携模式" : "标准数据目录"}
                  </span>
                ) : null}
                <button type="button" className="secondary-btn" onClick={() => void exportBackup()} disabled={dbBusy}>
                  导出 keepwise.db 备份
                </button>
              </div>
            </div>

            {dbStatus ? (
              <div className="ledger-path-box">
                <span className="muted-meta">当前数据库路径</span>
                <code className="path-value">{dbStatus.db_path}</code>
              </div>
            ) : null}

            <div className="db-import-path-row">
              <label className="field db-import-path-field">
                <span>导入已有 SQLite 账本（将覆盖当前本地库）</span>
                <input
                  value={dbImportPath}
                  onChange={(e) => setDbImportPath(e.target.value)}
                  placeholder="/path/to/keepwise.db"
                />
              </label>
              <button type="button" className="secondary-btn" onClick={() => void pickImportPath()} disabled={dbBusy}>
                选择文件
              </button>
              <button
                type="button"
                className="primary-btn"
                onClick={() => void importFromPath()}
                disabled={dbBusy || !dbImportPath.trim()}
              >
                {dbBusy ? "导入中..." : "导入账本"}
              </button>
            </div>

            {dbStatusError ? <div className="inline-error" role="alert">{dbStatusError}</div> : null}
            {dbExportLastResult ? (
              <div className="inline-success">
                已导出账本备份至 {dbExportLastResult.target_db_path}（{dbExportLastResult.copied_bytes.toLocaleString()} 字节）。
              </div>
            ) : null}
            {dbImportLastResult ? (
              <div className="inline-success">
                已导入账本（{dbImportLastResult.copied_bytes.toLocaleString()} 字节），自动应用 {dbImportLastResult.migrate_result.applied_now.length} 项结构升级。
              </div>
            ) : null}
          </section>

          <section className="card panel danger-zone">
            <div className="panel-header-inline">
              <div>
                <h3>数据重置（危险操作）</h3>
                <p className="panel-subtitle">清空前请确认已备份。输入确认口令 <code>RESET KEEPWISE</code> 后可执行。</p>
              </div>
            </div>

            <div className="query-form-grid query-form-grid-compact">
              <label className="field">
                <span>确认口令</span>
                <input
                  value={resetConfirmText}
                  onChange={(e) => setResetConfirmText(e.target.value)}
                  placeholder="RESET KEEPWISE"
                />
              </label>
            </div>

            <div className="action-row">
              <button
                type="button"
                className="secondary-btn"
                onClick={() => void resetTransactions()}
                disabled={dbBusy || resetTransactionsBusy || resetAllBusy || resetConfirmText.trim() !== "RESET KEEPWISE"}
              >
                {resetTransactionsBusy ? "清理中..." : "仅清空消费交易流水"}
              </button>
              <button
                type="button"
                className="danger-btn"
                onClick={() => void resetAll()}
                disabled={dbBusy || resetAllBusy || resetTransactionsBusy || resetConfirmText.trim() !== "RESET KEEPWISE"}
              >
                {resetAllBusy ? "重置中..." : "清空全部账本数据"}
              </button>
            </div>

            {resetTransactionsError ? <div className="inline-error" role="alert">{resetTransactionsError}</div> : null}
            {resetAllError ? <div className="inline-error" role="alert">{resetAllError}</div> : null}
            {resetTransactionsResult ? (
              <div className="inline-success">已清空交易流水（共删除 {resetTransactionsResult.summary.deleted_rows} 行）。</div>
            ) : null}
            {resetAllResult ? (
              <div className="inline-success">已完成全量重置（共删除 {resetAllResult.summary.deleted_rows} 行）。</div>
            ) : null}
          </section>
        </div>
      ) : null}
    </div>
  );
}
