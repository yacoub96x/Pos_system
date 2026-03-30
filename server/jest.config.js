const path = require('path');

module.exports = {
  verbose: true,
  testEnvironment: 'node',
  // Set rootDir to the project root (one level up from server/)
  rootDir: path.join(__dirname, '..'),
  // Look for tests in the tests/ directory
  testMatch: ['<rootDir>/tests/**/*.test.js'],
  // Ensure we find the node_modules in server/
  moduleDirectories: ['node_modules', path.join(__dirname, 'node_modules')],
  // Avoid testing node_modules
  testPathIgnorePatterns: ['/node_modules/'],
  // Add setup file
  setupFiles: ['<rootDir>/server/jest.setup.js']
};
