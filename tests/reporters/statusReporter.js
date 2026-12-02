const fs = require('fs');
const path = require('path');

class StatusReporter {
  onRunComplete(_contexts, results) {
    const runtimeDir = path.resolve(__dirname, '../../.runtime');
    const reportPath = path.join(runtimeDir, 'test-report.json');

    const numTotalTests = results.numTotalTests || 0;
    const numPassedTests = results.numPassedTests || 0;
    const numFailedTests = results.numFailedTests || 0;
    const numFailedTestSuites = results.numFailedTestSuites || 0;
    const numRuntimeErrorTestSuites = results.numRuntimeErrorTestSuites || 0;
    const durationMs = results.startTime ? Date.now() - results.startTime : null;

    let status = 'pending';
    if (numTotalTests > 0) {
      const passedAll =
        numFailedTests === 0 &&
        numFailedTestSuites === 0 &&
        numRuntimeErrorTestSuites === 0 &&
        !results.wasInterrupted;
      status = passedAll ? 'success' : 'failed';
    }

    const report = {
      status,
      numTotalTests,
      numPassedTests,
      numFailedTests,
      numPendingTests: results.numPendingTests || 0,
      durationMs,
      timestamp: new Date().toISOString(),
    };

    try {
      fs.mkdirSync(runtimeDir, { recursive: true });
      fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
    } catch (err) {
      console.warn('Unable to write test report:', err.message);
    }
  }
}

module.exports = StatusReporter;
