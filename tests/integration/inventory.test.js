const request = require('supertest');
const express = require('express');
const { setupTestDb, TEST_DB_PATH } = require('../setup/testDb');
const { getAdminToken, getManagerToken, getCashierToken } = require('../setup/authHelper');

// Re-import the app/routes after setting env
const authRoutes = require('../../server/src/routes/auth');
const inventoryRoutes = require('../../server/src/routes/inventory');
const salesRoutes = require('../../server/src/routes/sales');

const app = express();
app.use(express.json());
app.use('/api/inventory', inventoryRoutes);

let db;

beforeAll(() => {
  db = setupTestDb();
});

describe('Test Case 3 — Inventory Management', () => {
  const adminToken = getAdminToken();

  test('3.1 - GET /api/inventory returns all products and quantities', async () => {
    const adminToken = getAdminToken();
    // console.log('DEBUG: adminToken', adminToken);
    // console.log('DEBUG: Secret in test:', process.env.JWT_SECRET);
    
    const response = await request(app)
      .get('/api/inventory')
      .set('Authorization', `Bearer ${adminToken}`);

    if (response.status !== 200) {
      console.log('3.1 Failure Response:', response.status, response.body);
    }

    expect(response.status).toBe(200);
    expect(Array.isArray(response.body)).toBe(true);
    expect(response.body.length).toBeGreaterThan(0);
    expect(response.body[0]).toHaveProperty('product_id');
    expect(response.body[0]).toHaveProperty('name');
    expect(response.body[0]).toHaveProperty('quantity');
  });

  test('3.2 - GET /api/inventory/low-stock returns products below threshold', async () => {
    const response = await request(app)
      .get('/api/inventory/low-stock')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(response.status).toBe(200);
    // Seeded Apple with qty 5 and threshold 10
    const apple = response.body.find(p => p.name === 'Apple');
    expect(apple).toBeDefined();
    expect(apple.quantity).toBeLessThan(apple.low_stock_threshold || 10);
  });

  test('3.3 - POST /api/inventory/adjust (increase) stock', async () => {
    const adjustment = {
      product_id: 2, // Banana (initial qty 20)
      change_type: 'increase',
      quantity_changed: 20,
      reason: 'Restocking'
    };

    const response = await request(app)
      .post('/api/inventory/adjust')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(adjustment);

    expect(response.status).toBe(200);

    // Check quantity in DB
    const inventory = db.prepare('SELECT quantity FROM inventory WHERE product_id = 2').get();
    expect(inventory.quantity).toBe(40);
  });

  test('3.4 - POST /api/inventory/adjust (decrease) stock', async () => {
    const adjustment = {
      product_id: 3, // Bread (initial qty 20)
      change_type: 'decrease',
      quantity_changed: 5,
      reason: 'Damaged goods'
    };

    const response = await request(app)
      .post('/api/inventory/adjust')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(adjustment);

    expect(response.status).toBe(200);

    // Check quantity in DB
    const inventory = db.prepare('SELECT quantity FROM inventory WHERE product_id = 3').get();
    expect(inventory.quantity).toBe(15);
  });

  test('3.5 - low-stock only returns products below threshold after adjustments', async () => {
    // Increase Apple (id 1) to 15 (above threshold 10)
    db.prepare('UPDATE inventory SET quantity = 15 WHERE product_id = 1').run();

    const response = await request(app)
      .get('/api/inventory/low-stock')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(response.status).toBe(200);
    const apple = response.body.find(p => p.name === 'Apple');
    expect(apple).toBeUndefined();
  });

  test('3.6 - Inventory adjustments create log entries', async () => {
    const logs = db.prepare('SELECT * FROM inventory_logs WHERE product_id = 2 AND change_type = "increase"').all();
    expect(logs.length).toBeGreaterThan(0);
    expect(logs[0].quantity_changed).toBe(20);
    expect(logs[0].reason).toBe('Restocking');
  });

  test('3.7 - POST /api/sales blocks transactions exceeding stock', async () => {
    // Seed a product with limited stock
    db.prepare('UPDATE inventory SET quantity = 2 WHERE product_id = 5').run();

    const saleRequest = {
      items: [{ product_id: 5, quantity: 5 }], // Attempting to sell 5 when only 2 available
      payment_method: 'cash',
      amount_paid: 20.0,
      customer_id: null
    };

    const response = await request(app)
      .post('/api/sales')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(saleRequest);

    expect(response.status).toBe(400);
    expect(response.body.message).toContain('Insufficient stock');

    // Check quantity remains unchanged
    const inventory = db.prepare('SELECT quantity FROM inventory WHERE product_id = 5').get();
    expect(inventory.quantity).toBe(2);
  });
});
