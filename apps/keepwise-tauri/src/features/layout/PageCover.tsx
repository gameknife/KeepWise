import { type ReactNode } from "react";
import { CoverPlate, chineseDateLabel } from "@keep-suite/ui";

/**
 * Page heading in the 森系手记 paper tone: the shared Keep Suite cover plate with the
 * page name in serif, today's date in Chinese numerals and the page's own controls
 * (range, year, sections) on the right. On phones the mobile header already names the
 * page, so the plate collapses to just the controls (see paper.css).
 */
export function PageCover({ title, sub, children }: { title: string; sub?: string; children?: ReactNode }) {
  return (
    <CoverPlate
      className="kw-page-cover"
      titleAs="h2"
      eyebrow={chineseDateLabel(new Date())}
      title={title}
      sub={sub}
      actions={children}
    />
  );
}
