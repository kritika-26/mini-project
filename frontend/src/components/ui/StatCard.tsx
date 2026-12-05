import type { LucideIcon } from 'lucide-react';
import { Badge } from './Badge';

interface StatCardProps {
  label: string;
  value: string;
  helperText: string;
  badgeText: string;
  badgeVariant?: 'neutral' | 'teal' | 'navy' | 'amber';
  icon: LucideIcon;
}

export function StatCard({
  label,
  value,
  helperText,
  badgeText,
  badgeVariant = 'neutral',
  icon: Icon,
}: StatCardProps) {
  return (
    <div className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-[0_1px_2px_rgba(15,37,55,0.04)] transition-colors hover:border-slate-300">
      <div className="flex items-start justify-between gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-navy-50 text-navy-800">
          <Icon className="h-4 w-4" aria-hidden="true" />
        </div>
        <Badge variant={badgeVariant}>{badgeText}</Badge>
      </div>
      <div className="mt-4">
        <p className="text-xs font-medium uppercase tracking-wider text-slate-500">{label}</p>
        <p className="mt-1 text-2xl font-semibold tracking-tight text-navy-900 tabular-nums">
          {value}
        </p>
        <p className="mt-1.5 text-xs text-slate-500">{helperText}</p>
      </div>
    </div>
  );
}
