import React, { useCallback, useEffect, useState } from 'react';
import Sidebar from './components/Sidebar';
import DashboardSection from './components/DashboardSection';
import PipelineSection from './components/PipelineSection';
import PlatformsSection from './components/PlatformsSection';
import HealthSection from './components/HealthSection';

export default function App() {
  const [activeTab, setActiveTab] = useState('overview');
  const [darkMode, setDarkMode] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const [statusData, setStatusData] = useState(null);
  const [pipelineData, setPipelineData] = useState(null);
  const [healthData, setHealthData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const fetchAllData = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError(null);

    try {
      const [statusRes, pipelineRes, healthRes] = await Promise.all([
        fetch('/api/status', { headers: { Accept: 'application/json' } }),
        fetch('/api/pipeline', { headers: { Accept: 'application/json' } }),
        fetch('/health', { headers: { Accept: 'application/json' } }),
      ]);

      if (!statusRes.ok || !pipelineRes.ok || !healthRes.ok) {
        throw new Error('Backend API returned an unexpected status code.');
      }

      const [statusJson, pipelineJson, healthJson] = await Promise.all([
        statusRes.json(),
        pipelineRes.json(),
        healthRes.json(),
      ]);

      setStatusData(statusJson);
      setPipelineData(pipelineJson);
      setHealthData(healthJson);
    } catch (err) {
      setError(err.message || 'Unable to connect to backend API.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchAllData(false);
  }, [fetchAllData]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100 lg:flex">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        runtimePlatform={statusData?.runtimePlatform}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((prev) => !prev)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-slate-200 bg-white/90 px-4 py-3.5 backdrop-blur dark:border-slate-800 dark:bg-slate-900/90 sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 lg:hidden"
              aria-label="Open navigation menu"
            >
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <div>
              <div className="text-sm font-semibold text-slate-900 dark:text-white">
                CI/CD Pipeline Monitor
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Jenkins &amp; GitHub Actions Demonstration
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => fetchAllData(true)}
              disabled={refreshing}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <svg
                className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                />
              </svg>
              {refreshing ? 'Refreshing...' : 'Refresh Status'}
            </button>
          </div>
        </header>

        {/* Main Workspace */}
        <main className="mx-auto w-full max-w-7xl flex-1 space-y-10 px-4 py-8 sm:px-8">
          {loading ? (
            <div className="flex min-h-[320px] flex-col items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white p-8 dark:border-slate-800 dark:bg-slate-900">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
              <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
                Loading live status from backend API...
              </p>
            </div>
          ) : error ? (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-rose-900 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200">
              <h2 className="text-base font-bold">Failed to load backend data</h2>
              <p className="mt-1 text-sm">{error}</p>
              <button
                type="button"
                onClick={() => fetchAllData(false)}
                className="mt-4 rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700"
              >
                Retry Connection
              </button>
            </div>
          ) : (
            <>
              {(activeTab === 'overview' || activeTab === 'dashboard') && (
                <DashboardSection statusData={statusData} healthData={healthData} />
              )}

              {(activeTab === 'overview' || activeTab === 'pipeline') && (
                <PipelineSection pipelineData={pipelineData} />
              )}

              {(activeTab === 'overview' || activeTab === 'platforms') && (
                <PlatformsSection pipelineData={pipelineData} />
              )}

              {(activeTab === 'overview' || activeTab === 'health') && (
                <HealthSection
                  initialHealth={healthData}
                  onHealthChecked={(latestHealth) => setHealthData(latestHealth)}
                />
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
