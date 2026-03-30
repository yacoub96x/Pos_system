const bcrypt = require('bcryptjs');
const db = require('./db');

const seedData = async () => {
  const insertUser = db.prepare(
    'INSERT INTO users (username, password, role) VALUES (?, ?, ?)'
  );
  const insertProduct = db.prepare(
    'INSERT INTO products (barcode, name, description, price, category) VALUES (?, ?, ?, ?, ?)'
  );
  const insertInventory = db.prepare(
    'INSERT INTO inventory (product_id, quantity, low_stock_threshold) VALUES (?, ?, ?)'
  );
  const insertCustomer = db.prepare(
    'INSERT INTO customers (name, email, phone) VALUES (?, ?, ?)'
  );

  db.transaction(() => {
    // Users
    const adminPassword = bcrypt.hashSync('admin123', 10);
    const managerPassword = bcrypt.hashSync('manager123', 10);
    const cashierPassword = bcrypt.hashSync('cashier123', 10);

    const users = [
      { username: 'admin', password: adminPassword, role: 'admin' },
      { username: 'manager', password: managerPassword, role: 'manager' },
      { username: 'cashier', password: cashierPassword, role: 'cashier' },
    ];

    for (const user of users) {
      try {
        insertUser.run(user.username, user.password, user.role);
      } catch (err) {
        if (err.code !== 'SQLITE_CONSTRAINT_UNIQUE') {
          console.error('Error inserting user:', err);
        }
      }
    }

    // Products & Inventory
    const products = [
      { barcode: '1001', name: 'Wireless Mouse', desc: 'Ergonomic wireless mouse', price: 25.99, cat: 'Electronics', stock: 50, low: 10 },
      { barcode: '1002', name: 'Mechanical Keyboard', desc: 'RGB mechanical keyboard', price: 89.99, cat: 'Electronics', stock: 30, low: 5 },
      { barcode: '1003', name: 'USB-C Cable', desc: 'Fast charging cable 2m', price: 12.50, cat: 'Accessories', stock: 100, low: 20 },
      { barcode: '1004', name: 'Coffee Mug', desc: 'Ceramic coffee mug 15oz', price: 8.99, cat: 'Home', stock: 80, low: 15 },
      { barcode: '1005', name: 'Notebook', desc: 'A5 leather notebook', price: 15.00, cat: 'Office', stock: 120, low: 25 },
      { barcode: '1006', name: 'Gel Pens', desc: 'Pack of 5 gel pens (black)', price: 6.50, cat: 'Office', stock: 200, low: 30 },
      { barcode: '1007', name: 'Desk Lamp', desc: 'LED desk lamp adjustable', price: 35.00, cat: 'Home', stock: 40, low: 8 },
      { barcode: '1008', name: 'Bluetooth Speaker', desc: 'Portable speaker', price: 45.99, cat: 'Electronics', stock: 25, low: 5 },
      { barcode: '1009', name: 'Water Bottle', desc: 'Stainless steel 1L', price: 18.00, cat: 'Home', stock: 60, low: 12 },
      { barcode: '1010', name: 'Backpack', desc: 'Water-resistant backpack', price: 55.00, cat: 'Accessories', stock: 35, low: 10 },
    ];

    for (const prod of products) {
      try {
        const info = insertProduct.run(prod.barcode, prod.name, prod.desc, prod.price, prod.cat);
        insertInventory.run(info.lastInsertRowid, prod.stock, prod.low);
      } catch (err) {
         if (err.code !== 'SQLITE_CONSTRAINT_UNIQUE') {
            console.error('Error inserting product:', err);
         }
      }
    }

    // Customers
    const customers = [
      { name: 'John Doe', email: 'john.doe@example.com', phone: '555-0101' },
      { name: 'Jane Smith', email: 'jane.smith@example.com', phone: '555-0102' },
      { name: 'Bob Wilson', email: 'bob.wilson@example.com', phone: '555-0103' },
    ];

    for (const cust of customers) {
      try {
        insertCustomer.run(cust.name, cust.email, cust.phone);
      } catch (err) {
         if (err.code !== 'SQLITE_CONSTRAINT_UNIQUE') {
            console.error('Error inserting customer:', err);
         }
      }
    }
  })();
  console.log('Database seeded successfully.');
};

seedData();
