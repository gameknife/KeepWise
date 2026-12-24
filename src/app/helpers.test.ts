import { describe, expect, it } from "vitest";
import { parseStoredAppSettings, parseYuanInputToNumber } from "./helpers";

describe("app helpers", () => {
  it("keeps supported stored settings and falls back for incompatible values", () => {
    expect(
      parseStoredAppSettings(
        JSON.stringify({
          themeMode: "dark",
          themePalette: "warm",
          gainLossColorScheme: "intl_green_up_red_down",
          fireWithdrawalRate: "0.04",
          fireDeductLiabilities: true,
          benchmarkMarketDataSource: "yahoo",
          uiMotionEnabled: false,
          unsupported: "ignored",
        }),
      ),
    ).toMatchObject({
      themeMode: "dark",
      themePalette: "warm",
      gainLossColorScheme: "intl_green_up_red_down",
      fireWithdrawalRate: "0.04",
      fireDeductLiabilities: true,
      benchmarkMarketDataSource: "yahoo",
      uiMotionEnabled: false,
    });
    expect(parseStoredAppSettings("not-json").fireWithdrawalRate).toBe("0.03");
    expect(parseStoredAppSettings(JSON.stringify({ fireDeductLiabilities: "yes" })).fireDeductLiabilities).toBe(false);
    expect(parseStoredAppSettings("not-json").themePalette).toBe("emerald");
  });

  it("parses yuan input after removing visual separators", () => {
    expect(parseYuanInputToNumber(" 1,234.50 ")).toBe(1234.5);
    expect(parseYuanInputToNumber(" ")).toBeNull();
    expect(parseYuanInputToNumber("not-a-number")).toBeNull();
  });
});
