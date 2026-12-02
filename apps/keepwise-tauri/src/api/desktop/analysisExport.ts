import { invoke } from "./invoke";

export type AnalysisExportSnapshotRequest = {
  year?: string;
  wealth_curve_preset?: string;
  include_consumption_detail?: "true" | "false";
  fire_withdrawal_rate?: string;
  fire_deduct_liabilities?: "true" | "false";
};

export type AnalysisExportWriteFileRequest = {
  path: string;
  content: string;
};

export type AnalysisExportSnapshotPayload = Record<string, unknown>;
export type AnalysisExportWriteFilePayload = { written: true; path: string; bytes: number };

export async function queryAnalysisExportSnapshot(
  req: AnalysisExportSnapshotRequest,
): Promise<AnalysisExportSnapshotPayload> {
  return invoke<AnalysisExportSnapshotPayload>("analysis_export_snapshot", { req });
}

export type SharePosterWritePayload = { written: true; path: string; bytes: number };

export async function writeSharePosterPng(req: { path: string; pngBase64: string }): Promise<SharePosterWritePayload> {
  return invoke<SharePosterWritePayload>("share_poster_write_png", req);
}

export async function writeAnalysisExportFile(
  req: AnalysisExportWriteFileRequest,
): Promise<AnalysisExportWriteFilePayload> {
  return invoke<AnalysisExportWriteFilePayload>("analysis_export_write_file", req);
}
