const request = require('supertest');
const app = require('../backend/app');
const pkg = require('../package.json');

describe('CI/CD Pipeline Monitor API', () => {
  test('GET / returns HTTP 200 and application information', async () => {
    const response = await request(app)
      .get('/')
      .set('Accept', 'application/json');

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({
      name: expect.any(String),
      packageName: pkg.name,
      version: pkg.version,
      status: 'operational',
      endpoints: {
        home: '/',
        health: '/health',
        status: '/api/status',
        pipeline: '/api/pipeline',
      },
    });
  });

  test('GET /health returns HTTP 200 and healthy server status', async () => {
    const response = await request(app).get('/health');

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({
      status: 'healthy',
      version: pkg.version,
      nodeVersion: process.version,
    });
    expect(typeof response.body.uptimeSeconds).toBe('number');
    expect(response.body.timestamp).toBeTruthy();
  });

  test('GET /api/status returns valid application status and metadata', async () => {
    const response = await request(app).get('/api/status');

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({
      projectName: expect.any(String),
      version: pkg.version,
      applicationStatus: 'operational',
      health: {
        status: 'healthy',
      },
      build: {
        status: expect.stringMatching(/^(pending|running|success|failed)$/),
      },
      tests: {
        status: expect.stringMatching(/^(pending|running|success|failed)$/),
      },
      deployment: {
        status: expect.stringMatching(/^(pending|running|success|failed)$/),
      },
      distinctionNote: expect.any(String),
      lastUpdated: expect.any(String),
    });
  });

  test('GET /api/pipeline returns all 5 CI/CD pipeline stages and platform definitions', async () => {
    const response = await request(app).get('/api/pipeline');

    expect(response.status).toBe(200);
    expect(Array.isArray(response.body.stages)).toBe(true);
    expect(response.body.stages).toHaveLength(5);

    const expectedStageNames = [
      'Source Code Checkout',
      'Dependency Installation',
      'Build',
      'Automated Testing',
      'Deployment',
    ];

    expect(response.body.stages.map((stage) => stage.name)).toEqual(expectedStageNames);

    for (const stage of response.body.stages) {
      expect(['pending', 'running', 'success', 'failed']).toContain(stage.status);
      expect(stage.details).toEqual(expect.any(String));
    }

    expect(Array.isArray(response.body.platforms)).toBe(true);
    expect(response.body.platforms.map((p) => p.id)).toEqual(['jenkins', 'github-actions']);
  });

  test('Unknown /api/* endpoint returns HTTP 404 JSON error', async () => {
    const response = await request(app).get('/api/nonexistent');

    expect(response.status).toBe(404);
    expect(response.body).toHaveProperty('error', 'API endpoint not found');
  });
});
