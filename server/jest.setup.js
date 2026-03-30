const path = require('path');
const fs = require('fs');

// Set constants for tests to ensure they match middleware defaults if env fails
process.env.JWT_SECRET = 'fallback_secret_key';
process.env.DB_PATH = path.join(__dirname, '../database/test.sqlite');

console.log(`[SETUP] JWT_SECRET set: ${process.env.JWT_SECRET}`);
console.log(`[SETUP] DB_PATH set: ${process.env.DB_PATH}`);
