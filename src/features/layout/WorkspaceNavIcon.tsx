import {
  Banknote,
  Building2,
  Database,
  FileDown,
  Flame,
  Landmark,
  PencilLine,
  ShoppingBag,
  TrendingUp,
  type LucideIcon,
} from "lucide-react";
import { type ProductTabKey } from "../../types/app";

export const WORKSPACE_ICONS: Record<ProductTabKey | "investment-entry" | "asset-entry", LucideIcon> = {
  "investment-entry": PencilLine,
  "asset-entry": Building2,
  "wealth-overview": Landmark,
  "return-analysis": TrendingUp,
  "consumption-analysis": ShoppingBag,
  "income-analysis": Banknote,
  "budget-fire": Flame,
  "data-management": Database,
  "export-analysis": FileDown,
};

export function WorkspaceNavIcon({ tabKey }: { tabKey: keyof typeof WORKSPACE_ICONS }) {
  const Icon = WORKSPACE_ICONS[tabKey];
  return <Icon size={18} strokeWidth={1.8} />;
}
