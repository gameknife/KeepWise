import { type ReactNode } from "react";
import { CoverPlate, chineseDateLabel } from "@keep-suite/ui";

/**
 * Page heading on the shared Keep Suite cover plate: the page name in serif with the
 * page's own controls (range, year, sections) on the right. The front page carries the
 * date in Chinese numerals; inner pages use the lower heading strip. On phones the mobile
 * header already names the page, so the plate collapses to just the controls (paper.css).
 */
export function PageCover({
  title,
  sub,
  front = false,
  children,
}: {
  title: string;
  sub?: string;
  front?: boolean;
  children?: ReactNode;
}) {
  return (
    <CoverPlate
      className="kw-page-cover"
      titleAs="h2"
      variant={front ? "plate" : "page"}
      eyebrow={front ? chineseDateLabel(new Date()) : undefined}
      title={title}
      sub={sub}
      actions={children}
    />
  );
}
