const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const rootDir = path.resolve(__dirname, '../..');
const pkg = require(path.join(rootDir, 'package.json'));
const distIndexPath = path.join(rootDir, 'frontend', 'dist', 'index.html');
const nodeModulesPath = path.join(rootDir, 'node_modules');
const buildReportPath = path.join(rootDir, '.runtime', 'build-report.json');
const testReportPath = path.join(rootDir, '.runtime', 'test-report.json');

const VALID_STAGE_STATUSES = new Set(['pending', 'running', 'success', 'failed']);

function readJsonSafe(filePath) {
  try {
    if (!fs.existsSync(filePath)) {
      return null;
    }
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch {
    return null;
  }
}

function normalizeStageStatus(value, fallback = 'pending') {
  if (typeof value !== 'string') {
    return fallback;
  }
  const normalized = value.trim().toLowerCase();
  return VALID_STAGE_STATUSES.has(normalized) ? normalized : fallback;
}

function getGitMetadata() {
  const envCommit =
    process.env.PIPELINE_COMMIT ||
    process.env.GITHUB_SHA ||
    process.env.GIT_COMMIT ||
    process.env.RENDER_GIT_COMMIT ||
    null;
  const envBranch =
    process.env.PIPELINE_BRANCH ||
    process.env.GITHUB_REF_NAME ||
    process.env.BRANCH_NAME ||
    process.env.GIT_BRANCH ||
    process.env.RENDER_GIT_BRANCH ||
    null;

  if (envCommit || envBranch) {
    return {
      available: true,
      commit: envCommit ? envCommit.slice(0, 7) : null,
      fullCommit: envCommit,
      branch: envBranch,
      source: 'environment',
    };
  }

  try {
    const commit = execSync('git rev-parse --short HEAD', {
      cwd: rootDir,
      stdio: ['ignore', 'pipe', 'ignore'],
    })
      .toString()
      .trim();
    const branch = execSync('git rev-parse --abbrev-ref HEAD', {
      cwd: rootDir,
      stdio: ['ignore', 'pipe', 'ignore'],
    })
      .toString()
      .trim();
    return {
      available: true,
      commit,
      fullCommit: commit,
      branch,
      source: 'git-cli',
    };
  } catch {
    const gitDirExists = fs.existsSync(path.join(rootDir, '.git'));
    return {
      available: gitDirExists,
      commit: null,
      fullCommit: null,
      branch: null,
      source: gitDirExists ? 'git-dir' : 'none',
    };
  }
}

function detectRuntimePlatform() {
  if (process.env.GITHUB_ACTIONS === 'true') {
    return {
      id: 'github-actions',
      name: 'GitHub Actions',
      mode: 'ci',
      runId: process.env.GITHUB_RUN_NUMBER || process.env.GITHUB_RUN_ID || null,
      workflow: process.env.GITHUB_WORKFLOW || 'CI/CD Pipeline',
    };
  }

  if (process.env.JENKINS_URL) {
    return {
      id: 'jenkins',
      name: 'Jenkins',
      mode: 'ci',
      runId: process.env.BUILD_NUMBER || process.env.BUILD_ID || null,
      workflow: process.env.JOB_NAME || 'Jenkinsfile',
    };
  }

  if (process.env.RENDER === 'true') {
    return {
      id: 'render',
      name: 'Render Cloud',
      mode: 'deployed',
      runId: process.env.RENDER_INSTANCE_ID || null,
      workflow: process.env.RENDER_SERVICE_NAME || 'Render Web Service',
    };
  }

  if (process.env.CI_PLATFORM) {
    return {
      id: process.env.CI_PLATFORM.toLowerCase(),
      name: process.env.CI_PLATFORM,
      mode: 'ci',
      runId: process.env.PIPELINE_RUN_ID || null,
      workflow: process.env.PIPELINE_WORKFLOW || null,
    };
  }

  return {
    id: 'local',
    name: 'Local Runtime',
    mode: 'local',
    runId: null,
    workflow: null,
  };
}

function getBuildDetails() {
  const report = readJsonSafe(buildReportPath);
  const distExists = fs.existsSync(distIndexPath);

  if (report && distExists) {
    return {
      status: normalizeStageStatus(report.status, 'success'),
      timestamp: report.timestamp || null,
      fileCount: report.fileCount || null,
      totalBytes: report.totalBytes || null,
      source: 'build-report',
      details: `Frontend bundle verified in ${report.outputDir || 'frontend/dist'} (${report.fileCount ?? '?'} files).`,
    };
  }

  if (distExists) {
    const stat = fs.statSync(distIndexPath);
    return {
      status: 'success',
      timestamp: stat.mtime.toISOString(),
      fileCount: null,
      totalBytes: null,
      source: 'filesystem',
      details: 'Production frontend build detected at frontend/dist/index.html.',
    };
  }

  return {
    status: 'pending',
    timestamp: null,
    fileCount: 0,
    totalBytes: 0,
    source: 'filesystem',
    details: 'Frontend production bundle not found. Run "npm run build" to generate frontend/dist.',
  };
}

function getTestDetails() {
  const report = readJsonSafe(testReportPath);
  if (report && report.status) {
    const status = normalizeStageStatus(report.status, 'pending');
    return {
      status,
      timestamp: report.timestamp || null,
      totalTests: report.numTotalTests ?? 0,
      passedTests: report.numPassedTests ?? 0,
      failedTests: report.numFailedTests ?? 0,
      durationMs: report.durationMs ?? null,
      source: 'jest-report',
      details: `${report.numPassedTests ?? 0}/${report.numTotalTests ?? 0} automated Jest tests passed.`,
    };
  }

  if (process.env.PIPELINE_TEST_STATUS) {
    const status = normalizeStageStatus(process.env.PIPELINE_TEST_STATUS, 'pending');
    return {
      status,
      timestamp: process.env.PIPELINE_TEST_TIMESTAMP || null,
      totalTests: null,
      passedTests: null,
      failedTests: null,
      durationMs: null,
      source: 'environment',
      details: `Test status reported by CI environment: ${status}.`,
    };
  }

  return {
    status: 'pending',
    timestamp: null,
    totalTests: 0,
    passedTests: 0,
    failedTests: 0,
    durationMs: null,
    source: 'runtime',
    details: 'No Jest test execution report recorded yet. Run "npm test" to record results.',
  };
}

function getDeploymentDetails() {
  if (process.env.DEPLOY_STATUS) {
    const status = normalizeStageStatus(process.env.DEPLOY_STATUS, 'pending');
    return {
      status,
      url: process.env.DEPLOY_URL || process.env.RENDER_EXTERNAL_URL || null,
      provider: 'Render',
      timestamp: process.env.DEPLOY_TIMESTAMP || null,
      source: 'environment',
      details:
        status === 'success'
          ? `Deployed to Render${process.env.DEPLOY_URL ? ` (${process.env.DEPLOY_URL})` : ''}.`
          : `Deployment status reported by pipeline: ${status}.`,
    };
  }

  if (process.env.RENDER === 'true') {
    return {
      status: 'success',
      url: process.env.RENDER_EXTERNAL_URL || null,
      provider: 'Render',
      timestamp: null,
      source: 'render-env',
      details: `Running live on Render (${process.env.RENDER_SERVICE_NAME || 'Web Service'}).`,
    };
  }

  return {
    status: 'pending',
    url: null,
    provider: 'Render',
    timestamp: null,
    source: 'local-runtime',
    details: 'Running locally. Deployment executes on Render via GitHub Actions or Jenkins after build and tests pass.',
  };
}

function getAppInfo() {
  return {
    name: process.env.APP_NAME || 'CI/CD Pipeline Monitor',
    packageName: pkg.name,
    version: pkg.version,
    description: pkg.description,
    status: 'operational',
    environment: process.env.NODE_ENV || 'development',
    endpoints: {
      home: '/',
      health: '/health',
      status: '/api/status',
      pipeline: '/api/pipeline',
    },
  };
}

function getHealth() {
  const memory = process.memoryUsage();
  return {
    status: 'healthy',
    service: process.env.APP_NAME || 'CI/CD Pipeline Monitor',
    version: pkg.version,
    uptimeSeconds: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
    nodeVersion: process.version,
    frontendBuilt: fs.existsSync(distIndexPath),
    memory: {
      rssMb: Number((memory.rss / (1024 * 1024)).toFixed(1)),
      heapUsedMb: Number((memory.heapUsed / (1024 * 1024)).toFixed(1)),
    },
  };
}

function getStatus() {
  const platform = detectRuntimePlatform();
  const git = getGitMetadata();
  const build = getBuildDetails();
  const test = getTestDetails();
  const deployment = getDeploymentDetails();

  return {
    projectName: process.env.APP_NAME || 'CI/CD Pipeline Monitor',
    version: pkg.version,
    applicationStatus: 'operational',
    environment: process.env.NODE_ENV || 'development',
    runtimePlatform: platform,
    health: {
      status: 'healthy',
      uptimeSeconds: Math.round(process.uptime()),
      note: 'Live Express process health measured directly by this server.',
    },
    build,
    tests: test,
    deployment,
    git,
    distinctionNote:
      'Application health reflects live Express server availability (/health), while Build, Test, and Deployment statuses reflect real filesystem artifacts, Jest reports, and CI/CD or Render environment metadata.',
    lastUpdated: new Date().toISOString(),
  };
}

function getPipeline() {
  const platform = detectRuntimePlatform();
  const git = getGitMetadata();
  const dependenciesInstalled = fs.existsSync(nodeModulesPath);
  const build = getBuildDetails();
  const test = getTestDetails();
  const deployment = getDeploymentDetails();

  const checkoutStatus = normalizeStageStatus(
    process.env.PIPELINE_STAGE_CHECKOUT,
    git.available ? 'success' : 'pending'
  );
  const installStatus = normalizeStageStatus(
    process.env.PIPELINE_STAGE_INSTALL,
    dependenciesInstalled ? 'success' : 'pending'
  );
  const buildStatus = normalizeStageStatus(process.env.PIPELINE_STAGE_BUILD, build.status);
  const testStatus = normalizeStageStatus(process.env.PIPELINE_STAGE_TEST, test.status);
  const deployStatus = normalizeStageStatus(process.env.PIPELINE_STAGE_DEPLOY, deployment.status);

  const stages = [
    {
      id: 1,
      key: 'checkout',
      name: 'Source Code Checkout',
      status: checkoutStatus,
      source: git.source,
      details: git.available
        ? `Repository source verified${git.branch ? ` on branch "${git.branch}"` : ''}${git.commit ? ` (${git.commit})` : ''}.`
        : 'Git repository metadata not detected in runtime environment.',
      updatedAt: null,
    },
    {
      id: 2,
      key: 'install',
      name: 'Dependency Installation',
      status: installStatus,
      source: 'filesystem',
      details: dependenciesInstalled
        ? 'Node.js dependencies present in node_modules.'
        : 'Dependencies not installed. Run "npm ci" or "npm install".',
      updatedAt: null,
    },
    {
      id: 3,
      key: 'build',
      name: 'Build',
      status: buildStatus,
      source: build.source,
      details: build.details,
      updatedAt: build.timestamp,
    },
    {
      id: 4,
      key: 'test',
      name: 'Automated Testing',
      status: testStatus,
      source: test.source,
      details: test.details,
      updatedAt: test.timestamp,
    },
    {
      id: 5,
      key: 'deploy',
      name: 'Deployment',
      status: deployStatus,
      source: deployment.source,
      details: deployment.details,
      updatedAt: deployment.timestamp,
    },
  ];

  const platforms = [
    {
      id: 'jenkins',
      name: 'Jenkins Pipeline',
      configFile: 'Jenkinsfile',
      purpose:
        'Automates source checkout from GitHub, clean dependency installation, Vite frontend build, Jest/Supertest execution, and credential-protected Render deployment via a declarative pipeline.',
      stages: ['Checkout', 'Install Dependencies', 'Build', 'Test', 'Deploy'],
      credentialsUsed: 'render-deploy-hook (Jenkins Secret Text)',
      activeInRuntime: platform.id === 'jenkins',
    },
    {
      id: 'github-actions',
      name: 'GitHub Actions Pipeline',
      configFile: '.github/workflows/ci-cd.yml',
      purpose:
        'Runs automated CI checks on every push and pull request to main using npm ci, Vite build, and Jest tests, then triggers Render deployment on main only after CI succeeds.',
      stages: ['Checkout', 'Setup Node.js', 'Install (npm ci)', 'Build', 'Test', 'Deploy to Render'],
      credentialsUsed: 'RENDER_DEPLOY_HOOK (GitHub Repository Secret)',
      activeInRuntime: platform.id === 'github-actions',
    },
  ];

  return {
    runtimePlatform: platform,
    git,
    stages,
    platforms,
    lastUpdated: new Date().toISOString(),
  };
}

module.exports = {
  getAppInfo,
  getHealth,
  getStatus,
  getPipeline,
};
