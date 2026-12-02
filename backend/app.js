const fs = require('fs');
const path = require('path');
const express = require('express');
const cors = require('cors');
const {
  getAppInfo,
  getHealth,
  getStatus,
  getPipeline,
} = require('./services/statusService');

const app = express();
const distDir = path.resolve(__dirname, '../frontend/dist');
const indexHtmlPath = path.join(distDir, 'index.html');

app.use(cors());
app.use(express.json());

// Serve Vite static assets without intercepting GET /
app.use(express.static(distDir, { index: false }));

app.get('/', (req, res) => {
  const acceptHeader = req.headers.accept || '';
  if (acceptHeader.includes('text/html') && fs.existsSync(indexHtmlPath)) {
    return res.status(200).sendFile(indexHtmlPath);
  }
  return res.status(200).json(getAppInfo());
});

app.get('/health', (req, res) => {
  res.status(200).json(getHealth());
});

app.get('/api/info', (req, res) => {
  res.status(200).json(getAppInfo());
});

app.get('/api/status', (req, res) => {
  res.status(200).json(getStatus());
});

app.get('/api/pipeline', (req, res) => {
  res.status(200).json(getPipeline());
});

app.use('/api/*', (req, res) => {
  res.status(404).json({
    error: 'API endpoint not found',
    path: req.originalUrl,
  });
});

// SPA fallback for browser navigation when production build exists
app.get('*', (req, res) => {
  const acceptHeader = req.headers.accept || '';
  if (acceptHeader.includes('text/html') && fs.existsSync(indexHtmlPath)) {
    return res.status(200).sendFile(indexHtmlPath);
  }
  return res.status(404).json({
    error: 'Route not found',
    path: req.originalUrl,
  });
});

module.exports = app;
