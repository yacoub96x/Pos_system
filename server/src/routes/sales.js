const express = require('express');
const db = require('../db');
const { authMiddleware, roleMiddleware } = require('../middleware/auth');

const router = express.Router();

router.use(authMiddleware);

// Get all sales (admin/manager can see all, cashier only sees theirs)
router.get('/', (req, res) => {
  try {
    let query = `
      SELECT s.*, u.username as cashier_name, c.name as customer_name
      FROM sales s
      LEFT JOIN users u ON s.cashier_id = u.id
      LEFT JOIN customers c ON s.customer_id = c.id
    `;
    const params = [];

    if (req.user.role === 'cashier') {
      query += ' WHERE s.cashier_id = ?';
      params.push(req.user.id);
    }

    query += ' ORDER BY s.sale_date DESC';

    const sales = db.prepare(query).all(...params);
    res.json(sales);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Process a new sale
router.post('/', (req, res) => {
  const { customer_id, items, payment_method, amount_paid, discount = 0 } = req.body;
  const cashier_id = req.user.id;

  if (!items || !items.length || !payment_method || !amount_paid) {
    return res.status(400).json({ message: 'Missing required sale parameters' });
  }

  try {
    const result = db.transaction(() => {
      let subtotal = 0;
      
      // Calculate subtotal and prepare items
      const processedItems = items.map(item => {
        const product = db.prepare(`
          SELECT p.price, i.quantity 
          FROM products p 
          JOIN inventory i ON p.id = i.product_id 
          WHERE p.id = ?
        `).get(item.product_id);
        
        if (!product) throw new Error(`Product ID ${item.product_id} not found`);
        
        if (product.quantity < item.quantity) {
           const error = new Error(`Insufficient stock for product ${item.product_id}`);
           error.status = 400;
           throw error;
        }

        const itemSubtotal = product.price * item.quantity;
        subtotal += itemSubtotal;
        
        return {
          ...item,
          unit_price: product.price,
          subtotal: itemSubtotal
        };
      });

      const tax_rate = 0.08; // 8% tax rate for example
      const tax = (subtotal - discount) * tax_rate;
      const total = subtotal - discount + tax;

      // 1. Create Sale Record
      const saleStmt = db.prepare(`
        INSERT INTO sales (cashier_id, customer_id, subtotal, tax, discount, total)
        VALUES (?, ?, ?, ?, ?, ?)
      `);
      const saleInfo = saleStmt.run(cashier_id, customer_id, subtotal, tax, discount, total);
      const sale_id = saleInfo.lastInsertRowid;

      // 2. Insert Sale Items and Deduct Inventory
      const insertItemStmt = db.prepare(`
        INSERT INTO sales_items (sale_id, product_id, quantity, unit_price, subtotal)
        VALUES (?, ?, ?, ?, ?)
      `);
      const deductInventoryStmt = db.prepare(`
        UPDATE inventory SET quantity = quantity - ? WHERE product_id = ?
      `);

      for (const item of processedItems) {
        insertItemStmt.run(sale_id, item.product_id, item.quantity, item.unit_price, item.subtotal);
        deductInventoryStmt.run(item.quantity, item.product_id);
      }

      // 3. Create Payment Record
      const paymentStmt = db.prepare(`
        INSERT INTO payments (sale_id, method, amount)
        VALUES (?, ?, ?)
      `);
      paymentStmt.run(sale_id, payment_method, amount_paid);

      // 4. Update Customer Loyalty Points (if applicable)
      if (customer_id) {
         const pointsEarned = Math.floor(total); // 1 point per dollar
         db.prepare('UPDATE customers SET loyalty_points = loyalty_points + ? WHERE id = ?')
           .run(pointsEarned, customer_id);
      }

      return { sale_id, total };
    })();

    res.status(201).json({ message: 'Sale processed successfully', ...result });
  } catch (err) {
    console.error('Sale transaction failed:', err);
    if (err.status === 400) {
       return res.status(400).json({ message: err.message });
    }
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
