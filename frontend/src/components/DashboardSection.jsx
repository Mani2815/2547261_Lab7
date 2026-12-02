import React from 'react';
import StatusBadge, { formatTimestamp } from './StatusBadge';

export default function DashboardSection({ statusData, healthData }) {
  if (!statusData) {
    return null;
  }

  const liveHealthStatus = healthData?.status || statusData.health?.status || 'healthy';

  return (
    <section aria-labelledby="dashboard-heading" className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
            Dashboard Overview
          </span>
          <h2
            id="dashboard-heading"
            className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white"
          >
            {statusData.projectName}
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Real-time application health paired with verifiable CI/CD build, test, and deployment status.
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="text-slate-500 dark:text-slate-400">Last Updated</div>
          <div className="mt-0.5 font-mono font-medium text-slate-800 dark:text-slate-200">
            {formatTimestamp(statusData.lastUpdated)}
          </div>
        </div>
      </div>

      {/* Distinction banner */}
      <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-4 text-sm text-blue-950 dark:border-blue-900/70 dark:bg-blue-950/30 dark:text-blue-100">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white">
            i
          </div>
          <div>
            <p className="font-semibold">Application Health vs. CI/CD Execution Status</p>
            <p className="mt-1 text-xs leading-relaxed text-blue-900/80 dark:text-blue-200/80">
              {statusData.distinctionNote}
            </p>
          </div>
        </div>
      </div>

      {/* Primary Metric Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {/* Application & Version */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Application &amp; Version
            </span>
            <StatusBadge status={statusData.applicationStatus} />
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              v{statusData.version}
            </span>
            <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              {statusData.environment}
            </span>
          </div>
          <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
            Git Branch:{' '}
            <span className="font-mono font-medium text-slate-700 dark:text-slate-300">
              {statusData.git?.branch || 'not detected'}
            </span>
            {statusData.git?.commit ? ` (${statusData.git.commit})` : ''}
          </p>
        </div>

        {/* Live Backend Server Health */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Live Server Health
            </span>
            <StatusBadge status={liveHealthStatus} />
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-3xl font-bold tracking-tight text-emerald-600 dark:text-emerald-400">
              {healthData?.uptimeSeconds ?? statusData.health?.uptimeSeconds ?? 0}s
            </span>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              server uptime
            </span>
          </div>
          <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
            Measured directly from Express <code className="font-mono">/health</code> endpoint.
          </p>
        </div>

        {/* Latest Build Status */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Build Status
            </span>
            <StatusBadge status={statusData.build?.status} />
          </div>
          <div className="mt-4 text-sm font-medium text-slate-800 dark:text-slate-200">
            {statusData.build?.details}
          </div>
          <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
            Built at: {formatTimestamp(statusData.build?.timestamp)}
          </p>
        </div>

        {/* Automated Test Status */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Test Execution Status
            </span>
            <StatusBadge status={statusData.tests?.status} />
          </div>
          <div className="mt-4 text-sm font-medium text-slate-800 dark:text-slate-200">
            {statusData.tests?.details}
          </div>
          <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
            Last run: {formatTimestamp(statusData.tests?.timestamp)}
          </p>
        </div>

        {/* Deployment Status */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md dark:border-slate-800 dark:bg-slate-900 sm:col-span-2 xl:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Deployment Status ({statusData.deployment?.provider || 'Render'})
            </span>
            <StatusBadge status={statusData.deployment?.status} />
          </div>
          <p className="mt-4 text-sm font-medium text-slate-800 dark:text-slate-200">
            {statusData.deployment?.details}
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
            <span>
              Runtime Mode:{' '}
              <strong className="font-semibold text-slate-700 dark:text-slate-200">
                {statusData.runtimePlatform?.name}
              </strong>
            </span>
            {statusData.deployment?.url && (
              <a
                href={statusData.deployment.url}
                target="_blank"
                rel="noreferrer"
                className="font-medium text-blue-600 underline hover:text-blue-500 dark:text-blue-400"
              >
                {statusData.deployment.url}
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
