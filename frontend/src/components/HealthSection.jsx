import React, { useState } from 'react';
import StatusBadge from './StatusBadge';

export default function HealthSection({ initialHealth, onHealthChecked }) {
  const [checking, setChecking] = useState(false);
  const [result, setResult] = useState(
    initialHealth
      ? {
          ok: true,
          httpStatus: 200,
          latencyMs: null,
          payload: initialHealth,
          checkedAt: initialHealth.timestamp,
        }
      : null
  );
  const [error, setError] = useState(null);

  async function handleCheckHealth() {
    setChecking(true);
    setError(null);
    const start = performance.now();

    try {
      const response = await fetch('/health', {
        headers: { Accept: 'application/json' },
      });
      const latencyMs = Math.round(performance.now() - start);
      const payload = await response.json();

      setResult({
        ok: response.ok && payload.status === 'healthy',
        httpStatus: response.status,
        latencyMs,
        payload,
        checkedAt: new Date().toISOString(),
      });

      if (onHealthChecked) {
        onHealthChecked(payload);
      }
    } catch (err) {
      setError(err.message || 'Failed to reach /health endpoint');
      setResult({
        ok: false,
        httpStatus: 0,
        latencyMs: Math.round(performance.now() - start),
        payload: null,
        checkedAt: new Date().toISOString(),
      });
    } finally {
      setChecking(false);
    }
  }

  return (
    <section aria-labelledby="health-heading" className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
            Live Backend Probe
          </span>
          <h2
            id="health-heading"
            className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white"
          >
            Application Health Check
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Verify live Express server availability by calling the <code className="font-mono">/health</code> API endpoint.
          </p>
        </div>

        <button
          type="button"
          onClick={handleCheckHealth}
          disabled={checking}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 dark:focus:ring-offset-slate-950"
        >
          {checking ? (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
              Checking /health...
            </>
          ) : (
            <>
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                />
              </svg>
              Check Backend Health
            </>
          )}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Server Availability
          </h3>

          <div className="mt-4">
            <StatusBadge
              status={result?.ok ? 'healthy' : error ? 'unhealthy' : 'pending'}
              customLabel={
                result?.ok
                  ? 'Available (HTTP 200)'
                  : error
                    ? 'Unavailable'
                    : 'Ready to Check'
              }
            />
          </div>

          <dl className="mt-6 space-y-3 text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2 dark:border-slate-800">
              <dt className="text-slate-500 dark:text-slate-400">Endpoint</dt>
              <dd className="font-mono font-medium text-slate-800 dark:text-slate-200">
                GET /health
              </dd>
            </div>
            <div className="flex items-center justify-between border-b border-slate-100 pb-2 dark:border-slate-800">
              <dt className="text-slate-500 dark:text-slate-400">HTTP Status</dt>
              <dd className="font-mono font-medium text-slate-800 dark:text-slate-200">
                {result ? result.httpStatus : '—'}
              </dd>
            </div>
            <div className="flex items-center justify-between border-b border-slate-100 pb-2 dark:border-slate-800">
              <dt className="text-slate-500 dark:text-slate-400">Response Latency</dt>
              <dd className="font-mono font-medium text-slate-800 dark:text-slate-200">
                {result?.latencyMs != null ? `${result.latencyMs} ms` : '—'}
              </dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-slate-500 dark:text-slate-400">Node.js Runtime</dt>
              <dd className="font-mono font-medium text-slate-800 dark:text-slate-200">
                {result?.payload?.nodeVersion || '—'}
              </dd>
            </div>
          </dl>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-slate-900 p-6 text-slate-100 shadow-sm lg:col-span-2 dark:border-slate-800">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <span className="font-mono text-xs font-semibold text-emerald-400">
              GET /health — Live JSON Response
            </span>
            <span className="text-xs text-slate-400">
              {result?.checkedAt ? new Date(result.checkedAt).toLocaleTimeString() : 'Not checked'}
            </span>
          </div>

          {error ? (
            <div className="mt-4 rounded-xl border border-rose-500/40 bg-rose-950/40 p-4 font-mono text-xs text-rose-300">
              Error: {error}
            </div>
          ) : (
            <pre className="mt-4 overflow-x-auto font-mono text-xs leading-relaxed text-slate-200">
              {JSON.stringify(result?.payload || { message: 'Click "Check Backend Health" to fetch /health' }, null, 2)}
            </pre>
          )}
        </div>
      </div>
    </section>
  );
}
