const db = require('../../server/src/db');
const path = require('path');
const fs = require('fs');
const bcrypt = require('bcryptjs');

const TEST_DB_PATH = path.join(__dirname, '../../database/test.sqlite');
const SCHEMA_PATH = path.join(__dirname, '../../database/schema.sql');

const setupTestDb = () => {
  const schema = fs.readFileSync(SCHEMA_PATH, 'utf8');
  
  // Try to exec schema (it's IF NOT EXISTS mostly)
  try {
    db.exec(schema);
  } catch (err) {
    console.warn('Schema execution warning:', err.message);
  }
  
  // Clear tables to be safe
  db.exec('PRAGMA foreign_keys = OFF;');
  const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'").all();
  tables.forEach(table => {
    try {
      db.prepare(`DELETE FROM ${table.name}`).run();
    } catch (e) {
      // Some tables might not be deletable or exist yet
    }
  });
  // Reset auto-increment
  try {
    db.prepare("DELETE FROM sqlite_sequence").run();
  } catch (e) {}
  db.exec('PRAGMA foreign_keys = ON;');

  // Seed users
  const salt = bcrypt.genSaltSync(10);
  const insertUser = db.prepare('INSERT INTO users (username, password, role) VALUES (?, ?, ?)');
  insertUser.run('admin', bcrypt.hashSync('admin123', salt), 'admin');
  insertUser.run('manager', bcrypt.hashSync('manager123', salt), 'manager');
  insertUser.run('cashier', bcrypt.hashSync('cashier123', salt), 'cashier');

  // Seed customers
  const insertCustomer = db.prepare('INSERT INTO customers (name, email, phone) VALUES (?, ?, ?)');
  insertCustomer.run('Test Customer 1', 'test1@example.com', '1234567890');
  insertCustomer.run('Test Customer 2', 'test2@example.com', '0987654321');

  // Seed products
  const insertProduct = db.prepare('INSERT INTO products (barcode, name, price, category) VALUES (?, ?, ?, ?)');
  const insertInventory = db.prepare('INSERT INTO inventory (product_id, quantity, low_stock_threshold) VALUES (?, ?, ?)');

  const products = [
    ['1001', 'Apple', 1.5, 'Fruit'],
    ['1002', 'Banana', 0.8, 'Fruit'],
    ['2001', 'Bread', 2.5, 'Bakery'],
    ['2002', 'Cookie', 1.2, 'Bakery'],
    ['3001', 'Milk', 3.0, 'Dairy']
  ];

  products.forEach((p, idx) => {
    const result = insertProduct.run(...p);
    const productId = result.lastInsertRowid;
    // Seed stock: alternate between high and low stock for testing
    const qty = idx === 0 ? 5 : 20; // First item is low stock
    insertInventory.run(productId, qty, 10);
  });

  return db;
};

const teardownTestDb = () => {
  if (fs.existsSync(TEST_DB_PATH)) {
    // We can't always delete immediately if process is holding it, 
    // but better-sqlite3 usually closes on process exit or explicit close.
    // In Jest, we might use global teardown or just let --forceExit handle it.
  }
};

module.exports = { setupTestDb, teardownTestDb, TEST_DB_PATH };
