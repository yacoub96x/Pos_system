const request = require('supertest');
const express = require('express');
const { setupTestDb, TEST_DB_PATH } = require('../setup/testDb');
const { getAdminToken, getCashierToken } = require('../setup/authHelper');

const authRoutes = require('../../server/src/routes/auth');
const customerRoutes = require('../../server/src/routes/customers');

const app = express();
app.use(express.json());
app.use('/api/auth', authRoutes);
app.use('/api/customers', customerRoutes);

let db;

beforeAll(() => {
  db = setupTestDb();
});

describe('Test Case 5 — Customer Management', () => {
  const adminToken = getAdminToken();
  const cashierToken = getCashierToken();

  test('5.1 - GET /api/customers returns all customers', async () => {
    const response = await request(app)
      .get('/api/customers')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(response.status).toBe(200);
    expect(Array.isArray(response.body)).toBe(true);
    expect(response.body.length).toBe(2); // Seeded 2 customers
  });

  test('5.2 - POST /api/customers creates a new customer', async () => {
    const newCustomer = {
      name: 'John Doe',
      email: 'john@example.com',
      phone: '555-1234'
    };

    const response = await request(app)
      .post('/api/customers')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(newCustomer);

    expect(response.status).toBe(201);
    expect(response.body.name).toBe('John Doe');

    // Verify in DB
    const customer = db.prepare('SELECT * FROM customers WHERE email = ?').get('john@example.com');
    expect(customer).toBeDefined();
    expect(customer.name).toBe('John Doe');
  });

  test('5.3 - PUT /api/customers/:id updates customer info', async () => {
    const updateData = {
      name: 'Updated Name',
      email: 'updated@example.com'
    };

    const response = await request(app)
      .put('/api/customers/1')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(updateData);

    expect(response.status).toBe(200);
    
    const customer = db.prepare('SELECT * FROM customers WHERE id = 1').get();
    expect(customer.name).toBe('Updated Name');
  });

  test('5.4 - Cashier can view customers but maybe not delete (depending on RBAC)', async () => {
    const response = await request(app)
      .get('/api/customers')
      .set('Authorization', `Bearer ${cashierToken}`);
    
    expect(response.status).toBe(200);
  });
});
