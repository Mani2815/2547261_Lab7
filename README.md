# CI/CD Pipeline Monitor

A full-stack web application designed for DevOps labs and practical demonstrations to showcase Continuous Integration and Continuous Deployment (CI/CD) using **Jenkins**, **GitHub Actions**, and **Render**.

The dashboard distinguishes between **live application health** (measured directly by the running Express server via `/health`) and **CI/CD pipeline execution status** (derived from verifiable build artifacts, Jest test reports, Git metadata, and CI/Render environment variables).

---

## Technology Stack

- **Frontend:** React.js 18, Tailwind CSS, Vite
- **Backend:** Node.js, Express.js
- **Testing:** Jest, Supertest
- **DevOps & Deployment:** Git, GitHub, GitHub Actions, Jenkins (Declarative Pipeline), Render

---

## Project Structure

```text
.
├── .github/
│   └── workflows/
│       └── ci-cd.yml            # GitHub Actions CI/CD workflow
├── backend/
│   ├── services/
│   │   └── statusService.js     # Real status, health, build, test, and pipeline logic
│   ├── app.js                   # Express app & API routes + Vite static serving
│   └── server.js                # HTTP server entry point (uses process.env.PORT)
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── DashboardSection.jsx
│   │   │   ├── HealthSection.jsx
│   │   │   ├── PipelineSection.jsx
│   │   │   ├── PlatformsSection.jsx
│   │   │   ├── Sidebar.jsx
│   │   │   └── StatusBadge.jsx
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   └── vite.config.mjs
├── scripts/
│   └── record-build.js          # Records verified Vite build output metadata
├── tests/
│   ├── reporters/
│   │   └── statusReporter.js    # Custom Jest reporter writing .runtime/test-report.json
│   └── api.test.js              # Supertest API test suite
├── .env.example
├── .gitignore
├── Jenkinsfile                  # Declarative Jenkins CI/CD pipeline
├── jest.config.js
├── package.json
├── package-lock.json
├── render.yaml
└── README.md
```

---

## API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/` | Returns JSON application metadata for API clients, or serves `frontend/dist/index.html` to browsers |
| `GET` | `/health` | Returns live Express server health, uptime, Node.js version, and memory stats |
| `GET` | `/api/status` | Returns version, runtime platform, live health, build status, test status, and deployment status |
| `GET` | `/api/pipeline` | Returns the 5 pipeline stages (`Pending`, `Running`, `Success`, `Failed`) and Jenkins/GitHub Actions details |
| `GET` | `/api/info` | Always returns JSON application metadata |

---

## Installation Instructions

1. **Prerequisites**
   - Node.js 20+ (tested with Node.js 20+ / 25.x)
   - npm 10+
   - Git

2. **Install Dependencies**

```bash
npm install
```

For clean, reproducible CI-style installation using `package-lock.json`:

```bash
npm ci
```

---

## Build, Test, and Local Execution Commands

### 1. Build the Frontend Production Bundle

Compiles the React + Tailwind frontend with Vite into `frontend/dist/` and records verified build metadata:

```bash
npm run build
```

### 2. Run Automated Tests

Executes Jest and Supertest integration tests across `/`, `/health`, `/api/status`, and `/api/pipeline`:

```bash
npm test
```

### 3. Start the Production Server

Starts Express on `process.env.PORT` (defaults to `3000`) and serves both the API and `frontend/dist/`:

```bash
npm start
```

Open `http://localhost:3000` in your browser to view the dashboard.

### 4. Optional Development Mode (Hot Reload)

Run backend and frontend dev servers in two terminals:

```bash
# Terminal 1: Backend API on port 3000
npm run dev

# Terminal 2: Vite frontend dev server on port 5173 (proxies /api and /health to :3000)
npm run dev:frontend
```

---

## Environment Variable Configuration

Copy `.env.example` to `.env` if you want to customize local settings:

```bash
cp .env.example .env
```

Supported variables:

| Variable | Default | Purpose |
| --- | --- | --- |
| `PORT` | `3000` | Port Express listens on (automatically provided by Render) |
| `NODE_ENV` | `development` | Runtime environment (`development` or `production`) |
| `APP_NAME` | `CI/CD Pipeline Monitor` | Display title returned by API endpoints |
| `CI_PLATFORM` | Auto-detected | Optional override (`github-actions`, `jenkins`, etc.) |
| `DEPLOY_STATUS` | Auto-detected | Optional deployment status (`pending`, `running`, `success`, `failed`) |
| `DEPLOY_URL` | Auto-detected | Optional deployed service URL |

Platform-injected variables (`GITHUB_ACTIONS`, `JENKINS_URL`, `RENDER`, `RENDER_EXTERNAL_URL`, `RENDER_GIT_COMMIT`) are detected automatically when running in those environments.

---

## GitHub Repository Setup

1. Create a new repository on GitHub.
2. Initialize Git locally (if not already initialized) and push to `main`:

```bash
git init
git add .
git commit -m "Initial commit: CI/CD Pipeline Monitor application"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

---

## Render Deployment Instructions

1. Sign in to [Render](https://render.com) and click **New + -> Web Service**.
2. Connect your GitHub repository.
3. Configure the service:
   - **Runtime:** `Node`
   - **Build Command:** `npm ci && npm run build`
   - **Start Command:** `npm start`
   - **Health Check Path:** `/health`
4. Under **Settings -> Build & Deploy**, set **Auto-Deploy** to **No** so deployments only happen after CI tests pass in GitHub Actions or Jenkins.
5. Under **Settings -> Deploy Hook**, copy the **Deploy Hook URL** (keep it secret!).

---

## GitHub Actions Configuration

The workflow file is located at `.github/workflows/ci-cd.yml`.

### How It Works
1. Triggers on `push` and `pull_request` targeting the `main` branch.
2. Checks out source code using `actions/checkout@v4`.
3. Configures Node.js 20 with npm caching.
4. Installs exact dependencies via `npm ci`.
5. Builds the Vite frontend via `npm run build`.
6. Runs Jest + Supertest via `npm test`.
7. Runs the `deploy` job **only** on `push` to `main` when `build-and-test` succeeds, calling the Render Deploy Hook.

### Setup Secret in GitHub
1. Open your GitHub repository -> **Settings** -> **Secrets and variables** -> **Actions**.
2. Click **New repository secret**.
3. Name: `RENDER_DEPLOY_HOOK`
4. Value: Paste your Render Deploy Hook URL.

---

## Jenkins Setup

The declarative pipeline is defined in `Jenkinsfile` at the repository root.

### Stages
1. **Checkout:** Pulls source code from GitHub (`checkout scm`).
2. **Install Dependencies:** Runs `npm ci`.
3. **Build:** Runs `npm run build`.
4. **Test:** Runs `npm test`.
5. **Deploy:** Triggers the Render Deploy Hook using stored Jenkins credentials.

### Configure Jenkins
1. Ensure Jenkins has **NodeJS** (Node 20+) and **Git** installed on the agent.
2. Add the Render Deploy Hook credential:
   - Go to **Manage Jenkins** -> **Credentials** -> **System** -> **Global credentials** -> **Add Credentials**.
   - **Kind:** `Secret text`
   - **Secret:** Paste your Render Deploy Hook URL
   - **ID:** `render-deploy-hook`
3. Create a **Pipeline** job:
   - Under **Pipeline**, set **Definition** to `Pipeline script from SCM`.
   - **SCM:** `Git`
   - **Repository URL:** Your GitHub repository URL.
   - **Branch Specifier:** `*/main`
   - **Script Path:** `Jenkinsfile`
4. Save and click **Build Now** (or configure a GitHub webhook for automatic builds on push).
# 2547261_Lab7
