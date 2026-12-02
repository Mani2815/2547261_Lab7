module.exports = {
  testEnvironment: 'node',
  testMatch: ['**/tests/**/*.test.js'],
  reporters: [
    'default',
    '<rootDir>/tests/reporters/statusReporter.js',
  ],
  verbose: true,
};
