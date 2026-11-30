import { startTransition, useEffect, useState } from "react";
import { open, save } from "@tauri-apps/plugin-dialog";

import {
  exportLedgerDbToPath,
  importLedgerDbFromPath,
  loadLedgerDbStatus,
  runLedgerDbAdminResetAll,
  runLedgerDbAdminResetTransactions,
  type LedgerAdminResetAllResult,
  type LedgerAdminResetTransactionsResult,
  type LedgerDbExportResult,
  type LedgerDbImportRepoRuntimeResult,
  type LedgerDbStatus,
} from "../../api/desktop";
import { buildAdminResetRequest, toErrorMessage } from "../../app/requestBuilders";

export function useDatabaseRuntimeController({
  onTransactionsReset,
  onAllReset,
  onImportedDb,
}: {
  onTransactionsReset: () => void;
  onAllReset: () => void;
  onImportedDb: () => void;
}) {
  const [dbStatus, setDbStatus] = useState<LedgerDbStatus | null>(null);
  const [dbStatusError, setDbStatusError] = useState("");
  const [dbBusy, setDbBusy] = useState(false);
  const [dbImportPath, setDbImportPath] = useState("");
  const [dbImportLastResult, setDbImportLastResult] = useState<LedgerDbImportRepoRuntimeResult | null>(null);
  const [dbExportLastResult, setDbExportLastResult] = useState<LedgerDbExportResult | null>(null);
  const [resetConfirmText, setResetConfirmText] = useState("");
  const [resetTransactionsBusy, setResetTransactionsBusy] = useState(false);
  const [resetTransactionsError, setResetTransactionsError] = useState("");
  const [resetTransactionsResult, setResetTransactionsResult] = useState<LedgerAdminResetTransactionsResult | null>(null);
  const [resetAllBusy, setResetAllBusy] = useState(false);
  const [resetAllError, setResetAllError] = useState("");
  const [resetAllResult, setResetAllResult] = useState<LedgerAdminResetAllResult | null>(null);

  async function refreshStatus() {
    setDbStatusError("");
    try {
      const payload = await loadLedgerDbStatus();
      startTransition(() => setDbStatus(payload));
    } catch (err) {
      setDbStatusError(toErrorMessage(err));
    }
  }

  async function resetTransactions() {
    setResetTransactionsBusy(true);
    setResetTransactionsError("");
    try {
      const payload = await runLedgerDbAdminResetTransactions(buildAdminResetRequest(resetConfirmText));
      startTransition(() => setResetTransactionsResult(payload));
      setResetConfirmText("");
      onTransactionsReset();
    } catch (err) {
      setResetTransactionsError(toErrorMessage(err));
    } finally {
      setResetTransactionsBusy(false);
    }
  }

  async function resetAll() {
    setResetAllBusy(true);
    setResetAllError("");
    try {
      const payload = await runLedgerDbAdminResetAll(buildAdminResetRequest(resetConfirmText));
      startTransition(() => setResetAllResult(payload));
      setResetConfirmText("");
      onAllReset();
    } catch (err) {
      setResetAllError(toErrorMessage(err));
    } finally {
      setResetAllBusy(false);
    }
  }

  async function importFromPath() {
    if (!dbImportPath.trim()) return;
    setDbBusy(true);
    setDbStatusError("");
    try {
      const payload = await importLedgerDbFromPath(dbImportPath.trim());
      startTransition(() => setDbImportLastResult(payload));
      await refreshStatus();
      onImportedDb();
    } catch (err) {
      setDbStatusError(toErrorMessage(err));
    } finally {
      setDbBusy(false);
    }
  }

  async function pickImportPath() {
    try {
      const selected = await open({
        multiple: false,
        directory: false,
        title: "选择 KeepWise SQLite 数据库",
        filters: [
          { name: "SQLite DB", extensions: ["db", "sqlite", "sqlite3"] },
          { name: "All Files", extensions: ["*"] },
        ],
      });
      if (typeof selected === "string" && selected.trim()) setDbImportPath(selected);
    } catch (err) {
      setDbStatusError(toErrorMessage(err));
    }
  }

  async function exportBackup() {
    setDbBusy(true);
    setDbStatusError("");
    try {
      const target = await save({
        title: "备份 / 导出便携版 SQLite 账本",
        defaultPath: "keepwise.db",
        filters: [{ name: "SQLite DB", extensions: ["db"] }],
      });
      if (!target) return;
      const result = await exportLedgerDbToPath(target);
      startTransition(() => setDbExportLastResult(result));
    } catch (err) {
      setDbStatusError(toErrorMessage(err));
    } finally {
      setDbBusy(false);
    }
  }

  useEffect(() => {
    void refreshStatus();
  }, []);

  return {
    dbStatus,
    dbStatusError,
    dbBusy,
    dbImportPath,
    setDbImportPath,
    dbImportLastResult,
    dbExportLastResult,
    refreshStatus,
    importFromPath,
    pickImportPath,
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
  };
}
