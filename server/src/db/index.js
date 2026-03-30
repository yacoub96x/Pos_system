const Database = require('better-sqlite3');
const path = require('path');

const dbPath = process.env.DB_PATH || path.join(__dirname, '../../../database/pos.db');
// throw new Error(`DEBUG: dbPath is ${dbPath}`);
const db = new Database(dbPath);

module.exports = db;
