import React from 'react';

const NAV_ITEMS = [
  {
    id: 'overview',
    label: 'All Overview',
    description: 'Complete monitor view',
  },
  {
    id: 'dashboard',
    label: 'Dashboard',
    description: 'App status & metrics',
  },
  {
    id: 'pipeline',
    label: 'Pipeline Stages',
    description: '5-stage CI/CD flow',
  },
  {
    id: 'platforms',
    label: 'Platform Info',
    description: 'Jenkins & GitHub Actions',
  },
  {
    id: 'health',
    label: 'Application Health',
    description: 'Live /health probe',
  },
];

export default function Sidebar({
  activeTab,
  onSelectTab,
  runtimePlatform,
  darkMode,
  onToggleDarkMode,
  mobileOpen,
  onCloseMobile,
}) {
  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-950/60 backdrop-blur-sm lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col bg-slate-900 text-slate-100 border-r border-slate-800 transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-slate-800 px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-emerald-500 text-white shadow-lg shadow-blue-500/20">
              <svg
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M4 7h16M4 12h10m-10 5h16"
                />
              </svg>
            </div>
            <div>
              <h1 className="text-sm font-bold tracking-tight text-white">
                CI/CD Monitor
              </h1>
              <p className="text-xs text-slate-400">DevOps Pipeline Lab</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onCloseMobile}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
            aria-label="Close navigation menu"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        <nav className="flex-1 space-y-1.5 px-4 py-5">
          <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Navigation
          </p>
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectTab(item.id);
                  onCloseMobile();
                }}
                className={`flex w-full flex-col rounded-xl px-3.5 py-2.5 text-left transition-all ${
                  isActive
                    ? 'bg-blue-600/20 text-white ring-1 ring-blue-500/40'
                    : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                }`}
              >
                <span className="flex items-center justify-between text-sm font-medium">
                  {item.label}
                  {isActive && (
                    <span className="h-2 w-2 rounded-full bg-emerald-400" />
                  )}
                </span>
                <span className="text-xs text-slate-400">{item.description}</span>
              </button>
            );
          })}
        </nav>

        <div className="border-t border-slate-800 p-4 space-y-3">
          <div className="rounded-xl bg-slate-800/70 p-3.5 border border-slate-700/60">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Detected Runtime
            </div>
            <div className="mt-1 flex items-center justify-between">
              <span className="text-sm font-semibold text-white">
                {runtimePlatform?.name || 'Local Runtime'}
              </span>
              <span className="rounded-md bg-blue-500/20 px-2 py-0.5 text-[11px] font-medium text-blue-300">
                {runtimePlatform?.mode || 'local'}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onToggleDarkMode}
            className="flex w-full items-center justify-between rounded-xl border border-slate-700/70 bg-slate-800/50 px-3.5 py-2.5 text-xs font-medium text-slate-200 transition hover:bg-slate-800"
          >
            <span>{darkMode ? 'Light Canvas Theme' : 'Dark Canvas Theme'}</span>
            <span className="rounded-md bg-slate-700 px-2 py-0.5 text-[11px] text-slate-300">
              {darkMode ? 'Dark' : 'Light'}
            </span>
          </button>
        </div>
      </aside>
    </>
  );
}
