import { describe, expect, it } from "vitest";
import {
  configureAmountFormatting,
  formatCentsInputValue,
  formatCentsShort,
  formatCentsYuanText,
  formatRatePct,
  formatSignedDeltaCentsShort,
  maskAmountValueByLabel,
  signedMetricTone,
} from "./amountFormatting";

describe("amount formatting", () => {
  it("masks monetary values without masking ratio labels", () => {
    configureAmountFormatting({ amountPrivacyMasked: true, gainLossColorScheme: "cn_red_up_green_down" });

    expect(formatCentsShort(123456)).toBe("****");
    expect(maskAmountValueByLabel("收益率", "12.3%")).toBe("12.3%");
    expect(maskAmountValueByLabel("净资产", "1234.56")).toBe("****");
  });

  it("uses the configured gain/loss color convention", () => {
    configureAmountFormatting({ amountPrivacyMasked: false, gainLossColorScheme: "cn_red_up_green_down" });
    expect(signedMetricTone(1)).toBe("warn");

    configureAmountFormatting({ amountPrivacyMasked: false, gainLossColorScheme: "intl_green_up_red_down" });
    expect(signedMetricTone(1)).toBe("good");
  });

  it("rounds amount displays without changing editable cents", () => {
    configureAmountFormatting({ amountPrivacyMasked: false, gainLossColorScheme: "cn_red_up_green_down" });

    expect(formatCentsShort(123449)).toBe("1,234");
    expect(formatCentsShort(123450)).toBe("1,235");
    expect(formatCentsYuanText(-123450)).toBe("-1,235");
    expect(formatSignedDeltaCentsShort(-49)).toBe("0");
    expect(formatSignedDeltaCentsShort(49)).toBe("0");
    expect(formatSignedDeltaCentsShort(50)).toBe("+1");
    expect(formatCentsInputValue(123456)).toBe("1234.56");
  });

  it("keeps two decimal places for percentages, including rates below one percent", () => {
    expect(formatRatePct(0.145)).toBe("14.50%");
    expect(formatRatePct(-0.005)).toBe("-0.50%");
    expect(formatRatePct(0.0037)).toBe("0.37%");
    expect(formatRatePct(0)).toBe("0.00%");
    expect(formatRatePct()).toBe("-");
  });
});
