import { type ProductTabKey } from "../../types/app";

export function WorkspaceNavIcon({ tabKey }: { tabKey: ProductTabKey | "investment-entry" | "asset-entry" }) {
  switch (tabKey) {
    case "investment-entry":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="m4 16 10.5-10.5 4 4L8 20H4v-4ZM14.5 5.5l1.7-1.7a1.4 1.4 0 0 1 2 0l2 2a1.4 1.4 0 0 1 0 2l-1.7 1.7" />
        </svg>
      );
    case "asset-entry":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="5" width="18" height="14" rx="3" />
          <path d="M12 8.5v7m-3.5-3.5h7" />
        </svg>
      );
    case "wealth-overview":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 10.5 12 3l9 7.5" />
          <path d="M5 9.5V20h14V9.5" />
          <path d="M9.5 20v-6h5v6" />
        </svg>
      );
    case "return-analysis":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 3v18h18" />
          <path d="m7 15 4-4 3 3 6-7" />
          <path d="M16 7h4v4" />
        </svg>
      );
    case "consumption-analysis":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="5" width="18" height="14" rx="2.5" />
          <path d="M15 12h6" />
          <circle cx="16.5" cy="12" r="0.8" fill="currentColor" />
        </svg>
      );
    case "income-analysis":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="9" />
          <path d="m9 8 3 3.5L15 8M9 12.5h6M9 15.5h6M12 11.5v5.5" />
        </svg>
      );
    case "budget-fire":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 3c3.5 4 6.5 6.8 6.5 11A6.5 6.5 0 1 1 5.5 14c0-2.6 1.5-4.8 3.2-6.5 0 2 1.4 3 1.4 3-.2-2.6.5-4.9 1.9-7.5Z" />
        </svg>
      );
    case "data-management":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <ellipse cx="12" cy="5.5" rx="8" ry="3" />
          <path d="M4 5.5V12c0 1.7 3.6 3 8 3s8-1.3 8-3V5.5" />
          <path d="M4 12v6.5c0 1.7 3.6 3 8 3s8-1.3 8-3V12" />
        </svg>
      );
    case "export-analysis":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 3h8l5 5v13H6Z" />
          <path d="M14 3v5h5" />
          <path d="M12 17v-5.5M9.5 13.8 12 11.3l2.5 2.5" />
        </svg>
      );
  }
}
