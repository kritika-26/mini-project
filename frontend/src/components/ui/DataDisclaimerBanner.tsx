import { Info } from 'lucide-react';
import type { ReactNode } from 'react';

interface DataDisclaimerBannerProps {
  title?: string;
  message: string;
  action?: ReactNode;
}

/**
 * Displays an explicit notice clarifying that UI previews do not represent
 * live backend connections or verified clinical measurements.
 */
export function DataDisclaimerBanner({
  title = 'Research UI Workspace — Offline Preview Mode',
  message,
  action,
}: DataDisclaimerBannerProps) {
  return (
    <div
      role="status"
      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-teal-200/80 bg-teal-50/70 px-4 py-3 text-xs text-navy-900"
    >
      <div className="flex items-start gap-2.5">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" aria-hidden="true" />
        <div>
          <span className="font-semibold text-navy-900">{title}: </span>
          <span className="text-slate-700">{message}</span>
        </div>
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
