import { maskAmountValueByLabel } from "../../app/amountFormatting";
import { BasePreviewStat } from "./UiPrimitives";

export function PrivacyPreviewStat({ label, value, tone = "default" }: { label: string; value: string | number; tone?: "default" | "good" | "warn" }) {
  return <BasePreviewStat label={label} value={value} tone={tone} valueFormatter={maskAmountValueByLabel} />;
}
