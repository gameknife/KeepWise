// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { deleteAccountCatalogEntry, queryAccountCatalog } = vi.hoisted(() => ({
  deleteAccountCatalogEntry: vi.fn(),
  queryAccountCatalog: vi.fn(),
}));

vi.mock("../../api/desktop", () => ({
  deleteAccountCatalogEntry,
  queryAccountCatalog,
  upsertAccountCatalogEntry: vi.fn(),
}));

import { useAccountCatalogController } from "./useAccountCatalogController";

const REFERENCE_COUNTS = {
  transaction_count: 0,
  investment_record_count: 0,
  asset_valuation_count: 2,
  legacy_asset_count: 0,
  account_note_count: 0,
  reconciliation_count: 0,
};
const ACCOUNT = { account_id: "acct_re_sold", account_name: "已售房产", related_records: REFERENCE_COUNTS };
const NEEDS_CONFIRMATION = { ...ACCOUNT, deleted: false, requires_confirmation: true };
const DELETED = { ...ACCOUNT, deleted: true };

function setupController() {
  const callbacks = { onMutation: vi.fn(), onChanged: vi.fn(), onDeleted: vi.fn() };
  return { ...renderHook(() => useAccountCatalogController(callbacks)), callbacks };
}

describe("useAccountCatalogController account deletion", () => {
  beforeEach(() => {
    deleteAccountCatalogEntry.mockReset();
    queryAccountCatalog.mockReset();
    queryAccountCatalog.mockResolvedValue({ rows: [], summary: {}, groups: {} });
  });

  afterEach(() => vi.restoreAllMocks());

  it("shows the actual related record count and deletes only after the second confirmation", async () => {
    const confirm = vi.spyOn(window, "confirm").mockReturnValue(true);
    deleteAccountCatalogEntry.mockResolvedValueOnce(NEEDS_CONFIRMATION).mockResolvedValueOnce(DELETED);
    const { result, callbacks } = setupController();

    await act(async () => { await result.current.remove("acct_re_sold"); });

    expect(confirm).toHaveBeenCalledOnce();
    expect(confirm).toHaveBeenCalledWith(expect.stringContaining("已售房产"));
    expect(confirm).toHaveBeenCalledWith(expect.stringContaining("资产估值记录：2 条"));
    expect(confirm).toHaveBeenCalledWith(expect.stringContaining("不可撤销"));
    expect(deleteAccountCatalogEntry).toHaveBeenNthCalledWith(1, { account_id: "acct_re_sold" });
    expect(deleteAccountCatalogEntry).toHaveBeenNthCalledWith(2, { account_id: "acct_re_sold", delete_related_records: true });
    expect(result.current.deleteResult).toEqual(DELETED);
    expect(result.current.deleteError).toBe("");
    expect(result.current.deleteBusy).toBe(false);
    expect(result.current.deletingId).toBe("");
    expect(callbacks.onMutation).toHaveBeenCalledOnce();
    expect(callbacks.onChanged).toHaveBeenCalledOnce();
    expect(callbacks.onDeleted).toHaveBeenCalledOnce();
    expect(queryAccountCatalog).toHaveBeenCalledTimes(2);
  });

  it("keeps all data when the second confirmation is cancelled", async () => {
    vi.spyOn(window, "confirm").mockReturnValue(false);
    deleteAccountCatalogEntry.mockResolvedValue(NEEDS_CONFIRMATION);
    const { result, callbacks } = setupController();

    await act(async () => { await result.current.remove("acct_re_sold"); });

    expect(deleteAccountCatalogEntry).toHaveBeenCalledOnce();
    expect(result.current.deleteResult).toBeNull();
    expect(result.current.deleteError).toBe("");
    expect(result.current.deleteBusy).toBe(false);
    expect(result.current.deletingId).toBe("");
    expect(callbacks.onMutation).not.toHaveBeenCalled();
    expect(callbacks.onChanged).not.toHaveBeenCalled();
    expect(callbacks.onDeleted).not.toHaveBeenCalled();
    expect(queryAccountCatalog).not.toHaveBeenCalled();
  });

  it("deletes an unreferenced account without a second confirmation", async () => {
    const confirm = vi.spyOn(window, "confirm");
    deleteAccountCatalogEntry.mockResolvedValue({
      ...DELETED, related_records: { ...REFERENCE_COUNTS, asset_valuation_count: 0 },
    });
    const { result, callbacks } = setupController();

    await act(async () => { await result.current.remove("acct_re_sold"); });

    expect(confirm).not.toHaveBeenCalled();
    expect(deleteAccountCatalogEntry).toHaveBeenCalledOnce();
    expect(result.current.deleteResult?.deleted).toBe(true);
    expect(callbacks.onDeleted).toHaveBeenCalledOnce();
  });

  it("surfaces a confirmed deletion failure and allows a fresh confirmation on retry", async () => {
    const confirm = vi.spyOn(window, "confirm").mockReturnValue(true);
    deleteAccountCatalogEntry
      .mockResolvedValueOnce(NEEDS_CONFIRMATION)
      .mockRejectedValueOnce(new Error("删除账户失败"));
    const { result, callbacks } = setupController();

    await act(async () => { await result.current.remove("acct_re_sold"); });

    expect(result.current.deleteError).toBe("删除账户失败");
    expect(result.current.deleteResult).toBeNull();
    expect(result.current.deleteBusy).toBe(false);
    expect(result.current.deletingId).toBe("");
    expect(callbacks.onMutation).not.toHaveBeenCalled();
    expect(callbacks.onChanged).not.toHaveBeenCalled();
    expect(callbacks.onDeleted).not.toHaveBeenCalled();

    deleteAccountCatalogEntry.mockResolvedValueOnce(NEEDS_CONFIRMATION).mockResolvedValueOnce(DELETED);
    await act(async () => { await result.current.remove("acct_re_sold"); });

    expect(confirm).toHaveBeenCalledTimes(2);
    expect(result.current.deleteError).toBe("");
    expect(result.current.deleteResult).toEqual(DELETED);
    expect(callbacks.onMutation).toHaveBeenCalledOnce();
  });

  it("ignores a missing account ID", async () => {
    const { result } = setupController();
    await act(async () => { await result.current.remove("  "); });
    expect(deleteAccountCatalogEntry).not.toHaveBeenCalled();
    expect(result.current.deleteBusy).toBe(false);
  });
});
