import { invoke } from "./invoke";

export type LedgerDbStatus = {
  db_path: string;
  portable_mode: boolean;
  exists: boolean;
  migration_files: string[];
  applied_versions: string[];
  pending_versions: string[];
  schema_migrations_table_exists: boolean;
  ready: boolean;
};

export type LedgerDbExportResult = {
  source_db_path: string;
  target_db_path: string;
  copied_bytes: number;
};

export type LedgerDbMigrateResult = {
  db_path: string;
  created: boolean;
  applied_now: string[];
  skipped: string[];
  applied_total: number;
  pending_total: number;
};

export type LedgerDbImportRepoRuntimeResult = {
  source_db_path: string;
  target_db_path: string;
  replaced_existing: boolean;
  copied_bytes: number;
  migrate_result: LedgerDbMigrateResult;
};

export type LedgerAdminDbTableCountRow = {
  table: string;
  row_count: number;
};

export type LedgerAdminResetRequest = {
  confirm_text?: string;
};

export type LedgerAdminResetSummary = {
  table_count: number;
  total_rows_before: number;
  total_rows_after: number;
  deleted_rows: number;
};

export type LedgerAdminResetAllResult = {
  db_path: string;
  confirm_phrase: string;
  summary: LedgerAdminResetSummary;
  before_rows: LedgerAdminDbTableCountRow[];
  after_rows: LedgerAdminDbTableCountRow[];
};

export type LedgerAdminResetTransactionsResult = {
  db_path: string;
  confirm_phrase: string;
  scopes: string[];
  summary: {
    scope_count: number;
    total_rows_before: number;
    total_rows_after: number;
    deleted_rows: number;
  };
  before_rows: LedgerAdminDbTableCountRow[];
  after_rows: LedgerAdminDbTableCountRow[];
};

export async function loadLedgerDbStatus(): Promise<LedgerDbStatus> {
  return invoke<LedgerDbStatus>("ledger_db_status");
}

export async function importLedgerDbFromPath(source_path: string): Promise<LedgerDbImportRepoRuntimeResult> {
  return invoke<LedgerDbImportRepoRuntimeResult>("ledger_db_import_from_path", {
    sourcePath: source_path,
    source_path,
  });
}

export async function exportLedgerDbToPath(target_path: string): Promise<LedgerDbExportResult> {
  return invoke<LedgerDbExportResult>("ledger_db_export_to_path", {
    targetPath: target_path,
    target_path,
  });
}

export async function runLedgerDbAdminResetAll(
  req: LedgerAdminResetRequest,
): Promise<LedgerAdminResetAllResult> {
  return invoke<LedgerAdminResetAllResult>("ledger_db_admin_reset_all", { req });
}

export async function runLedgerDbAdminResetTransactions(
  req: LedgerAdminResetRequest,
): Promise<LedgerAdminResetTransactionsResult> {
  return invoke<LedgerAdminResetTransactionsResult>("ledger_db_admin_reset_transactions", { req });
}
