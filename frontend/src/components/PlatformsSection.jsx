import React from 'react';

export default function PlatformsSection({ pipelineData }) {
  const platforms = pipelineData?.platforms || [
    {
      id: 'jenkins',
      name: 'Jenkins Pipeline',
      configFile: 'Jenkinsfile',
      purpose:
        'Automates source checkout from GitHub, clean dependency installation, Vite frontend build, Jest/Supertest execution, and credential-protected Render deployment via a declarative pipeline.',
      stages: ['Checkout', 'Install Dependencies', 'Build', 'Test', 'Deploy'],
      credentialsUsed: 'render-deploy-hook (Jenkins Secret Text)',
      activeInRuntime: false,
    },
    {
      id: 'github-actions',
      name: 'GitHub Actions Pipeline',
      configFile: '.github/workflows/ci-cd.yml',
      purpose:
        'Runs automated CI checks on every push and pull request to main using npm ci, Vite build, and Jest tests, then triggers Render deployment on main only after CI succeeds.',
      stages: ['Checkout', 'Setup Node.js', 'Install (npm ci)', 'Build', 'Test', 'Deploy to Render'],
      credentialsUsed: 'RENDER_DEPLOY_HOOK (GitHub Repository Secret)',
      activeInRuntime: false,
    },
  ];

  return (
    <section aria-labelledby="platforms-heading" className="space-y-6">
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
          Automation Platforms
        </span>
        <h2
          id="platforms-heading"
          className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white"
        >
          CI/CD Platform Configuration
        </h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Dual-platform DevOps setup supporting both Jenkins declarative pipelines and GitHub Actions workflows.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {platforms.map((platform) => {
          const isJenkins = platform.id === 'jenkins';
          return (
            <article
              key={platform.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
            >
              <div>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div
                      className={`flex h-11 w-11 items-center justify-center rounded-xl text-sm font-bold text-white ${
                        isJenkins
                          ? 'bg-gradient-to-br from-slate-700 to-slate-900 dark:from-slate-600 dark:to-slate-800'
                          : 'bg-gradient-to-br from-blue-600 to-emerald-600'
                      }`}
                    >
                      {isJenkins ? 'JK' : 'GA'}
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                        {platform.name}
                      </h3>
                      <p className="font-mono text-xs text-blue-600 dark:text-blue-400">
                        {platform.configFile}
                      </p>
                    </div>
                  </div>

                  {platform.activeInRuntime ? (
                    <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-800">
                      Active Runner
                    </span>
                  ) : (
                    <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      Configured
                    </span>
                  )}
                </div>

                <div className="mt-5">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Purpose
                  </h4>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {platform.purpose}
                  </p>
                </div>

                <div className="mt-5">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Configured Stages
                  </h4>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {platform.stages.map((stageName, index) => (
                      <span
                        key={stageName}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                      >
                        <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400">
                          {index + 1}
                        </span>
                        {stageName}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-6 rounded-xl border border-slate-200/80 bg-slate-50 p-3.5 text-xs dark:border-slate-800 dark:bg-slate-950/60">
                <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    Config File:
                  </span>
                  <code className="font-mono text-blue-600 dark:text-blue-400">
                    {platform.configFile}
                  </code>
                </div>
                <div className="mt-1.5 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    Deployment Credential:
                  </span>
                  <code className="font-mono text-slate-600 dark:text-slate-400">
                    {platform.credentialsUsed}
                  </code>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
