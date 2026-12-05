import { Menu, Search, ShieldCheck } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Badge } from '../ui/Badge';
import { NAV_ITEMS } from './navigation';
import { useDatasetContext } from '../../context/DatasetContext';

interface TopNavProps {
  onOpenMobileMenu: () => void;
}

export function TopNav({ onOpenMobileMenu }: TopNavProps) {
  const { status } = useDatasetContext();

  const connectionLabel =
    status === 'connected'
      ? 'Backend Connected'
      : status === 'checking'
        ? 'Connecting...'
        : 'Backend Offline';

  const connectionVariant =
    status === 'connected'
      ? 'teal'
      : status === 'checking'
        ? 'neutral'
        : 'amber';
  const location = useLocation();
  const navigate = useNavigate();
  const [quickQuery, setQuickQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);

  const currentNav =
    NAV_ITEMS.find((item) => location.pathname.startsWith(item.path)) ?? NAV_ITEMS[0];

  const matchingModules = useMemo(() => {
    const q = quickQuery.trim().toLowerCase();
    if (!q) return [];
    return NAV_ITEMS.filter(
      (item) =>
        item.label.toLowerCase().includes(q) || item.subtitle.toLowerCase().includes(q)
    );
  }, [quickQuery]);

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-4 border-b border-slate-200/90 bg-white/95 px-4 backdrop-blur-sm sm:px-6">
      {/* Left: Mobile Trigger & Active Route Title */}
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="inline-flex rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 hover:text-navy-900 lg:hidden cursor-pointer"
        >
          <Menu className="h-4 w-4" />
        </button>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="hidden text-xs font-medium text-slate-400 sm:inline">
              Plantorix
            </span>
            <span className="hidden text-xs text-slate-300 sm:inline">/</span>
            <h1 className="truncate text-sm font-semibold tracking-tight text-navy-900 sm:text-base">
              {currentNav.label}
            </h1>
          </div>
          <p className="hidden truncate text-xs text-slate-500 md:block">
            {currentNav.subtitle}
          </p>
        </div>
      </div>

      {/* Right: Quick Module Jump, Workspace Status & Researcher Identity */}
      <div className="flex items-center gap-3">
        <div className="relative hidden sm:block">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={quickQuery}
            onChange={(e) => setQuickQuery(e.target.value)}
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setTimeout(() => setSearchFocused(false), 150)}
            placeholder="Jump to module..."
            aria-label="Jump to module"
            className="w-48 rounded-lg border border-slate-200 bg-slate-50/80 py-1.5 pr-3 pl-8 text-xs text-navy-900 placeholder:text-slate-400 focus:border-teal-500 focus:bg-white focus:outline-none lg:w-60"
          />

          {searchFocused && matchingModules.length > 0 ? (
            <div className="absolute right-0 mt-1.5 w-72 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg">
              {matchingModules.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onMouseDown={() => {
                      navigate(item.path);
                      setQuickQuery('');
                    }}
                    className="flex w-full items-start gap-2.5 rounded-lg px-2.5 py-2 text-left hover:bg-slate-50 cursor-pointer"
                  >
                    <Icon className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-navy-900">{item.label}</p>
                      <p className="truncate text-[11px] text-slate-500">{item.subtitle}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          ) : null}
        </div>

        <Badge variant={connectionVariant} className="hidden lg:inline-flex">
          <span
            className={`h-1.5 w-1.5 rounded-full ${status === 'connected'
                ? 'bg-teal-600'
                : status === 'checking'
                  ? 'bg-slate-400'
                  : 'bg-amber-500'
              }`}
            aria-hidden="true"
          />
          {connectionLabel}
        </Badge>

        <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50/70 px-2.5 py-1.5">
          <div className="flex h-6 w-6 items-center justify-center rounded-full bg-navy-900 text-[11px] font-semibold text-white">
            RP
          </div>
          <div className="hidden xl:block leading-tight">
            <p className="text-xs font-medium text-navy-900">Research Team</p>
            <p className="flex items-center gap-1 text-[10px] text-slate-500">
              <ShieldCheck className="h-3 w-3 text-teal-600" aria-hidden="true" />
              Local Session
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}
