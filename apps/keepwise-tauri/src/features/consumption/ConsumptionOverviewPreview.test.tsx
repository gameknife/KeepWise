// @vitest-environment jsdom
import { fireEvent, render } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { ConsumptionOverviewPreview } from "./ConsumptionOverviewPreview";

it("同名商户合并筛选与金额，保留原编号搜索和分类", () => {
  const change = vi.fn(async () => {});
  const transactions = [
    { id: "a", merchant: "停车场 123456", merchant_display: "停车场", category: "出行", amount: 10.01, description: "第一笔" },
    { id: "b", merchant: "停车场", merchant_display: "停车场", category: "其他", amount: 20.02, description: "第二笔" },
    { id: "c", merchant: "商店", merchant_display: "商店", category: "其他", amount: 55, description: "第三笔" },
  ];
  const view = render(
    <ConsumptionOverviewPreview
      data={{ transactions }}
      selectedYear="2026"
      onYearChange={() => {}}
      onMerchantCategoryChange={change}
      formatCentsShort={cents => ((cents ?? 0) / 100).toFixed(2)}
      PreviewStat={() => null}
      LineAreaChart={() => null}
      SortableHeaderButton={() => null}
      nextSortState={() => ({ key: "amount", dir: "desc" })}
      compareSortValues={() => 0}
    />,
  );
  const chip = view.getByRole("button", { name: "停车场" });
  expect(chip.title).toBe("停车场 | 30.03 元 | 2 笔");
  fireEvent.click(chip);
  expect(view.queryByText("第三笔")).toBeNull();
  fireEvent.click(view.getByText("多个分类 · 2 个名称"));
  fireEvent.change(view.getByLabelText("修改 停车场 123456 的分类"), { target: { value: "其他" } });
  expect(change).toHaveBeenCalledWith("停车场 123456", "其他");
  fireEvent.change(view.getByPlaceholderText(/搜索商户/), { target: { value: "123456" } });
  expect(view.queryByText("第二笔")).toBeNull();
  expect(view.getByText("第一笔")).toBeTruthy();
});
