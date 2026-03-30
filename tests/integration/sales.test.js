const request = require('supertest');
const express = require('express');
const { setupTestDb, TEST_DB_PATH } = require('../setup/testDb');
const { getAdminToken, getCashierToken } = require('../setup/authHelper');

const authRoutes = require('../../server/src/routes/auth');
const salesRoutes = require('../../server/src/routes/sales');
const inventoryRoutes = require('../../server/src/routes/inventory');

const app = express();
app.use(express.json());
app.use('/api/auth', authRoutes);
app.use('/api/sales', salesRoutes);
app.use('/api/inventory', inventoryRoutes);

let db;

beforeAll(() => {
  db = setupTestDb();
});

describe('Test Case 4 — Sales Processing', () => {
  const adminToken = getAdminToken();
  const cashierToken = getCashierToken();

  test('4.1 - POST /api/sales processes a valid transaction', async () => {
    const saleRequest = {
      items: [{ product_id: 2, quantity: 2 }], // Banana
      payment_method: 'cash',
      amount_paid: 10.0,
      customer_id: 1,
      discount: 0
    };

    const response = await request(app)
      .post('/api/sales')
      .set('Authorization', `Bearer ${cashierToken}`)
      .send(saleRequest);

    expect(response.status).toBe(201);
    expect(response.body).toHaveProperty('sale_id');
    expect(response.body).toHaveProperty('total');

    // Verify inventory deduction
    const inventory = db.prepare('SELECT quantity FROM inventory WHERE product_id = 2').get();
    expect(inventory.quantity).toBe(18); // Initial 20 - 2

    // Verify sale record
    const sale = db.prepare('SELECT * FROM sales WHERE id = ?').get(response.body.sale_id);
    expect(sale).toBeDefined();
    expect(sale.customer_id).toBe(1);

    // Verify payment record
    const payment = db.prepare('SELECT * FROM payments WHERE sale_id = ?').get(response.body.sale_id);
    expect(payment).toBeDefined();
    expect(payment.method).toBe('cash');
  });

  test('4.2 - POST /api/sales updates customer loyalty points', async () => {
    const customerBefore = db.prepare('SELECT loyalty_points FROM customers WHERE id = 1').get();
    
    const saleRequest = {
      items: [{ product_id: 3, quantity: 1 }], // Bread ($2.50)
      payment_method: 'cash',
      amount_paid: 5.0,
      customer_id: 1
    };

    await request(app)
      .post('/api/sales')
      .set('Authorization', `Bearer ${cashierToken}`)
      .send(saleRequest);

    const customerAfter = db.prepare('SELECT loyalty_points FROM customers WHERE id = 1').get();
    // Assuming 1 point per $ of total. Total for $2.50 + tax (8%) is $2.70
    expect(customerAfter.loyalty_points).toBeGreaterThan(customerBefore.loyalty_points);
  });

  test('4.3 - GET /api/sales returns role-filtered history', async () => {
    // Admin should see all sales
    const adminResponse = await request(app)
      .get('/api/sales')
      .set('Authorization', `Bearer ${adminToken}`);
    
    expect(adminResponse.status).toBe(200);
    const initialCount = adminResponse.body.length;

    // Cashier should only see their own sales
    const cashierResponse = await request(app)
      .get('/api/sales')
      .set('Authorization', `Bearer ${cashierToken}`);
    
    expect(cashierResponse.status).toBe(200);
    // All seeded/new sales so far were by cashier (id 3)
    expect(cashierResponse.body.length).toBe(initialCount);

    // Create a sale as admin (id 1)
    await request(app)
      .post('/api/sales')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
         items: [{ product_id: 4, quantity: 1 }],
         payment_method: 'credit',
         amount_paid: 10.0
      });

    // Cashier should NOT see the admin's sale
    const finalCashierResponse = await request(app)
      .get('/api/sales')
      .set('Authorization', `Bearer ${cashierToken}`);
    
    expect(finalCashierResponse.body.length).toBe(initialCount);
  });
});
