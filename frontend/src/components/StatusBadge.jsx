import React from 'react';

const STATUS_STYLES = {
  success: {
    label: 'Success',
    badge:
      'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/70',
    dot: 'bg-emerald-500',
  },
  healthy: {
    label: 'Healthy',
    badge:
      'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/70',
    dot: 'bg-emerald-500',
  },
  operational: {
    label: 'Operational',
    badge:
      'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/70',
    dot: 'bg-emerald-500',
  },
  running: {
    label: 'Running',
    badge:
      'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/50 dark:text-blue-300 dark:border-blue-800/70',
    dot: 'bg-blue-500 animate-ping',
  },
  pending: {
    label: 'Pending',
    badge:
      'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
    dot: 'bg-slate-400',
  },
  failed: {
    label: 'Failed',
    badge:
      'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800/70',
    dot: 'bg-rose-500',
  },
  unhealthy: {
    label: 'Unreachable',
    badge:
      'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800/70',
    dot: 'bg-rose-500',
  },
};

export function formatTimestamp(value) {
  if (!value) return 'Not recorded yet';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString();
}

export default function StatusBadge({ status = 'pending', customLabel }) {
  const normalized = String(status || 'pending').toLowerCase();
  const style = STATUS_STYLES[normalized] || STATUS_STYLES.pending;
  const isRunning = normalized === 'running';

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border px-2.5 py-1 text-xs font-semibold tracking-wide transition-colors ${style.badge}`}
    >
      <span className="relative flex h-2 w-2">
        {isRunning && (
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-blue-400 opacity-75" />
        )}
        <span
          className={`relative inline-flex h-2 w-2 rounded-full ${
            isRunning ? 'bg-blue-500' : style.dot
          }`}
        />
      </span>
      {customLabel || style.label}
    </span>
  );
}
