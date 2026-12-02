const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'frontend', 'dist');
const indexHtmlPath = path.join(distDir, 'index.html');
const runtimeDir = path.join(rootDir, '.runtime');
const buildReportPath = path.join(runtimeDir, 'build-report.json');
const pkg = require(path.join(rootDir, 'package.json'));

function getGitInfo() {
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
    return { commit, branch };
  } catch {
    return {
      commit: process.env.GITHUB_SHA?.slice(0, 7) || process.env.GIT_COMMIT?.slice(0, 7) || process.env.RENDER_GIT_COMMIT?.slice(0, 7) || null,
      branch: process.env.GITHUB_REF_NAME || process.env.BRANCH_NAME || process.env.RENDER_GIT_BRANCH || null,
    };
  }
}

function calculateDirectoryStats(dirPath) {
  let fileCount = 0;
  let totalBytes = 0;

  if (!fs.existsSync(dirPath)) {
    return { fileCount, totalBytes };
  }

  for (const entry of fs.readdirSync(dirPath, { withFileTypes: true })) {
    const fullPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      const nested = calculateDirectoryStats(fullPath);
      fileCount += nested.fileCount;
      totalBytes += nested.totalBytes;
    } else if (entry.isFile()) {
      fileCount += 1;
      totalBytes += fs.statSync(fullPath).size;
    }
  }

  return { fileCount, totalBytes };
}

function recordBuild() {
  const exists = fs.existsSync(indexHtmlPath);
  const stats = calculateDirectoryStats(distDir);
  const git = getGitInfo();

  const report = {
    status: exists ? 'success' : 'failed',
    version: pkg.version,
    timestamp: new Date().toISOString(),
    outputDir: 'frontend/dist',
    fileCount: stats.fileCount,
    totalBytes: stats.totalBytes,
    nodeVersion: process.version,
    gitCommit: git.commit,
    gitBranch: git.branch,
    ciPlatform: process.env.GITHUB_ACTIONS
      ? 'github-actions'
      : process.env.JENKINS_URL
        ? 'jenkins'
        : process.env.RENDER
          ? 'render'
          : 'local',
  };

  fs.mkdirSync(runtimeDir, { recursive: true });
  fs.writeFileSync(buildReportPath, JSON.stringify(report, null, 2));

  if (!exists) {
    console.error('Build verification failed: frontend/dist/index.html not found.');
    process.exit(1);
  }

  console.log(
    `Build recorded: ${stats.fileCount} files (${(stats.totalBytes / 1024).toFixed(1)} KB) in frontend/dist`
  );
}

recordBuild();
