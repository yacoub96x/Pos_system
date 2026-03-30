const express = require('express');
const db = require('../db');
const { authMiddleware, roleMiddleware } = require('../middleware/auth');

const router = express.Router();

router.use(authMiddleware);

// Get all inventory
router.get('/', (req, res) => {
  console.log('HIT: GET /api/inventory');
  try {
    const inventory = db.prepare(`
      SELECT i.*, p.name, p.barcode
      FROM inventory i
      JOIN products p ON i.product_id = p.id
    `).all();
    res.json(inventory);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get low stock inventory (quantity < low_stock_threshold or default 10)
router.get('/low-stock', (req, res) => {
  try {
    const lowStock = db.prepare(`
      SELECT i.*, p.name, p.barcode
      FROM inventory i
      JOIN products p ON i.product_id = p.id
      WHERE i.quantity < i.low_stock_threshold
    `).all();
    res.json(lowStock);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Adjust inventory quantity
router.post('/adjust', roleMiddleware(['admin', 'manager']), (req, res) => {
  const { product_id, change_type, quantity_changed, reason } = req.body;

  if (!product_id || !change_type || !quantity_changed) {
    return res.status(400).json({ message: 'Missing required adjustment fields' });
  }

  try {
    db.transaction(() => {
      // 1. Update Inventory
      const adjustment = change_type === 'increase' ? quantity_changed : -quantity_changed;
      
      const checkStmt = db.prepare('SELECT * FROM inventory WHERE product_id = ?');
      const exists = checkStmt.get(product_id);

      if (exists) {
        db.prepare('UPDATE inventory SET quantity = quantity + ? WHERE product_id = ?')
          .run(adjustment, product_id);
      } else {
        db.prepare('INSERT INTO inventory (product_id, quantity) VALUES (?, ?)')
          .run(product_id, Math.max(0, adjustment));
      }

      // 2. Log the change
      db.prepare(`
        INSERT INTO inventory_logs (product_id, change_type, quantity_changed, reason)
        VALUES (?, ?, ?, ?)
      `).run(product_id, change_type, quantity_changed, reason);
    })();

    res.json({ message: 'Inventory adjusted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update inventory quantity directly
router.put('/:productId', roleMiddleware(['admin', 'manager']), (req, res) => {
  const { productId } = req.params;
  const { quantity, low_stock_threshold } = req.body;

  try {
    const checkStmt = db.prepare('SELECT * FROM inventory WHERE product_id = ?');
    const exists = checkStmt.get(productId);

    if (exists) {
      let updateQuery = 'UPDATE inventory SET quantity = ?';
      const params = [quantity];

      if (low_stock_threshold !== undefined) {
        updateQuery += ', low_stock_threshold = ?';
        params.push(low_stock_threshold);
      }
      
      updateQuery += ' WHERE product_id = ?';
      params.push(productId);

      const stmt = db.prepare(updateQuery);
      stmt.run(...params);
    } else {
       // if inventory record missing somehow, insert it
       const stmt = db.prepare('INSERT INTO inventory (product_id, quantity, low_stock_threshold) VALUES (?, ?, ?)');
       stmt.run(productId, quantity, low_stock_threshold || 10);
    }

    res.json({ message: 'Inventory updated successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
