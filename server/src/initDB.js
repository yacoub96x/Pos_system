const fs = require('fs');
const path = require('path');
const db = require('./db');

const initDB = () => {
  const schemaPath = path.join(__dirname, '../../database/schema.sql');
  const schema = fs.readFileSync(schemaPath, 'utf8');

  try {
    db.exec(schema);
    console.log('Database schema fully initialized.');
  } catch (err) {
    console.error('Error initializing schema:', err);
  }
};

initDB();
