export type BoolString = "true" | "false";
export type ThemeMode = "light" | "dark" | "system";
export type ThemePalette = "emerald" | "warm" | "cobalt" | "sage";
export type GainLossColorScheme = "cn_red_up_green_down" | "intl_green_up_red_down";
export type FireWithdrawalRate = "0.03" | "0.04" | "0.05";
export type BenchmarkMarketDataSource = "eastmoney" | "yahoo";

export type AppSettings = {
  themeMode: ThemeMode;
  themePalette: ThemePalette;
  gainLossColorScheme: GainLossColorScheme;
  defaultPrivacyMaskOnLaunch: boolean;
  uiMotionEnabled: boolean;
  fireWithdrawalRate: FireWithdrawalRate;
  fireDeductLiabilities: boolean;
  consumptionExcludeNeedsReviewByDefault: boolean;
  benchmarkMarketDataSource: BenchmarkMarketDataSource;
};

export type ProductTabKey =
  | "wealth-overview"
  | "return-analysis"
  | "consumption-analysis"
  | "income-analysis"
  | "budget-fire"
  | "data-management"
  | "export-analysis";

export type ProductTabDef = {
  key: ProductTabKey;
  label: string;
  subtitle: string;
  section: "analytics" | "tools";
};
