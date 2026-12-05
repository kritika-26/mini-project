
import { NavLink } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Footprints, Unplug, X } from 'lucide-react';
import { NAV_ITEMS } from './navigation';
import { useDatasetContext } from '../../context/DatasetContext';

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const { status, errorMessage, health } = useDatasetContext();
  const isConnected = status === 'connected';

  const sidebarContent = (isMobile: boolean) => {
    const isCompact = !isMobile && collapsed;

    return (
      <div className="flex h-full flex-col bg-navy-900 text-slate-200">
        {/* Brand Header */}
        <div
          className={`flex h-16 items-center border-b border-navy-800 px-4 ${
            isCompact ? 'justify-center' : 'justify-between'
          }`}
        >
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-teal-600/20 text-teal-200 ring-1 ring-teal-500/30">
              <Footprints className="h-5 w-5" aria-hidden="true" />
            </div>
            {!isCompact ? (
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold tracking-tight text-white">
                  Plantorix
                </p>
                <p className="truncate text-[11px] text-slate-400">
                  Biomechanics &amp; Orthotics
                </p>
              </div>
            ) : null}
          </div>

          {isMobile ? (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation drawer"
              className="rounded-lg p-1.5 text-slate-400 hover:bg-navy-800 hover:text-white cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="hidden lg:inline-flex rounded-lg p-1.5 text-slate-400 hover:bg-navy-800 hover:text-white cursor-pointer"
            >
              {collapsed ? (
                <ChevronRight className="h-4 w-4" />
              ) : (
                <ChevronLeft className="h-4 w-4" />
              )}
            </button>
          )}
        </div>

        {/* Navigation Links */}
        <nav aria-label="Primary Navigation" className="flex-1 space-y-1 px-3 py-4">
          {!isCompact ? (
            <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-widest text-slate-400">
              Research Modules
            </p>
          ) : null}

          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.id}
                to={item.path}
                onClick={isMobile ? onCloseMobile : undefined}
                title={isCompact ? item.label : undefined}
                className={({ isActive }) =>
                  `group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                    isCompact ? 'justify-center px-2' : ''
                  } ${
                    isActive
                      ? 'bg-teal-600/20 text-white ring-1 ring-teal-500/30'
                      : 'text-slate-300 hover:bg-navy-800/80 hover:text-white'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      className={`h-4 w-4 shrink-0 transition-colors ${
                        isActive ? 'text-teal-200' : 'text-slate-400 group-hover:text-slate-200'
                      }`}
                      aria-hidden="true"
                    />
                    {!isCompact ? <span className="truncate">{item.label}</span> : null}
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Connectivity Footer */}
        <div className="border-t border-navy-800 p-3">
          <div
            className={`rounded-lg border p-3 ${
              isCompact ? 'flex justify-center p-2' : ''
            } ${
              isConnected
                ? 'border-emerald-500/30 bg-emerald-500/10'
                : 'border-navy-700/80 bg-navy-950/60'
            }`}
            title={
              isConnected
                ? `Backend connected. ${health?.recordings_found ?? 0} recordings discovered.`
                : errorMessage ?? 'Checking backend connection'
            }
          >
            <div className="flex items-center gap-2.5">
              <Unplug
                className={`h-4 w-4 shrink-0 ${
                  isConnected ? 'text-emerald-400' : 'text-teal-200'
                }`}
                aria-hidden="true"
              />
              {!isCompact ? (
                <div className="min-w-0">
                  <p className="text-xs font-medium text-slate-200">
                    {status === 'checking'
                      ? 'Checking Connection'
                      : isConnected
                        ? 'Backend Connected'
                        : 'Offline UI Mode'}
                  </p>
                  <p className="truncate text-[11px] text-slate-400">
                    {isConnected
                      ? `${health?.recordings_found ?? 0} recordings available`
                      : status === 'checking'
                        ? 'Connecting to Plantorix API...'
                        : errorMessage ?? 'Backend API not connected'}
                  </p>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop Rail */}
      <aside
        className={`hidden lg:block shrink-0 border-r border-navy-800 transition-[width] duration-200 ${
          collapsed ? 'w-20' : 'w-64'
        }`}
      >
        <div className="sticky top-0 h-screen">{sidebarContent(false)}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-navy-950/50 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-72 max-w-[85vw] shadow-xl">
            {sidebarContent(true)}
          </aside>
        </div>
      ) : null}
    </>
  );
}
