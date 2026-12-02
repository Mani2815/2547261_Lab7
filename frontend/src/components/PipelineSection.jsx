import React from 'react';
import StatusBadge, { formatTimestamp } from './StatusBadge';

function StageIcon({ status, index }) {
  const normalized = String(status || 'pending').toLowerCase();

  if (normalized === 'success') {
    return (
      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500 text-white shadow-md shadow-emerald-500/20">
        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
        </svg>
      </div>
    );
  }

  if (normalized === 'running') {
    return (
      <div className="relative flex h-10 w-10 items-center justify-center rounded-full bg-blue-600 text-white shadow-md shadow-blue-500/30">
        <span className="absolute inset-0 animate-ping rounded-full bg-blue-400 opacity-30" />
        <span className="text-sm font-bold">{index}</span>
      </div>
    );
  }

  if (normalized === 'failed') {
    return (
      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-rose-500 text-white shadow-md shadow-rose-500/20">
        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </div>
    );
  }

  return (
    <div className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-slate-300 bg-slate-100 text-sm font-bold text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
      {index}
    </div>
  );
}

export default function PipelineSection({ pipelineData }) {
  if (!pipelineData) {
    return null;
  }

  const stages = pipelineData.stages || [];

  return (
    <section aria-labelledby="pipeline-heading" className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
            Delivery Workflow
          </span>
          <h2
            id="pipeline-heading"
            className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white"
          >
            CI/CD Pipeline Stages
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Each stage is evaluated from real repository metadata, build artifacts, Jest reports, and platform environment variables.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <StatusBadge status="pending" />
          <StatusBadge status="running" />
          <StatusBadge status="success" />
          <StatusBadge status="failed" />
        </div>
      </div>

      {/* Horizontal / Responsive Pipeline Flow */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
          {stages.map((stage, idx) => {
            const isLast = idx === stages.length - 1;
            const isSuccess = stage.status === 'success';
            const isRunning = stage.status === 'running';

            return (
              <div key={stage.key} className="relative flex flex-col">
                <div className="flex items-center gap-3">
                  <StageIcon status={stage.status} index={stage.id} />
                  {!isLast && (
                    <div
                      className={`hidden h-1 flex-1 rounded-full lg:block ${
                        isSuccess
                          ? 'bg-emerald-400 dark:bg-emerald-500/70'
                          : isRunning
                            ? 'bg-blue-400 pipeline-connector-active'
                            : 'bg-slate-200 dark:bg-slate-700'
                      }`}
                    />
                  )}
                </div>

                <div className="mt-4 flex flex-1 flex-col justify-between rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/50">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                        {stage.name}
                      </h3>
                    </div>
                    <div className="mt-2">
                      <StatusBadge status={stage.status} />
                    </div>
                    <p className="mt-3 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      {stage.details}
                    </p>
                  </div>

                  <div className="mt-4 border-t border-slate-200/70 pt-2.5 text-[11px] text-slate-500 dark:border-slate-800 dark:text-slate-400">
                    <div>
                      Source: <span className="font-mono">{stage.source}</span>
                    </div>
                    {stage.updatedAt && (
                      <div className="mt-0.5 truncate">
                        {formatTimestamp(stage.updatedAt)}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
