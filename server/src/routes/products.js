const express = require('express');
const db = require('../db');
const { authMiddleware, roleMiddleware } = require('../middleware/auth');

const router = express.Router();

// Require auth for all product routes
router.use(authMiddleware);

// Get all products (with inventory info)
router.get('/', (req, res) => {
  try {
    const products = db.prepare(`
      SELECT p.*, i.quantity as stock, i.low_stock_threshold
      FROM products p
      LEFT JOIN inventory i ON p.id = i.product_id
    `).all();
    res.json(products);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create product (Admin or Manager only)
router.post('/', roleMiddleware(['admin', 'manager']), (req, res) => {
  const { barcode, name, description, price, category, stock = 0, low_stock_threshold = 10 } = req.body;

  if (!name || price === undefined) {
    return res.status(400).json({ message: 'Name and price are required' });
  }

  if (price < 0 || stock < 0) {
    return res.status(400).json({ message: 'Price and stock cannot be negative' });
  }

  try {
    db.transaction(() => {
      const stmt = db.prepare('INSERT INTO products (barcode, name, description, price, category) VALUES (?, ?, ?, ?, ?)');
      const info = stmt.run(barcode, name, description, price, category);
      
      const inventoryStmt = db.prepare('INSERT INTO inventory (product_id, quantity, low_stock_threshold) VALUES (?, ?, ?)');
      inventoryStmt.run(info.lastInsertRowid, stock, low_stock_threshold);
      
      res.status(201).json({ id: info.lastInsertRowid, barcode, name, price, stock });
    })();
  } catch (err) {
    if (err.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      return res.status(400).json({ message: 'Barcode already exists' });
    }
    res.status(500).json({ error: err.message });
  }
});

// Update product (Admin or Manager only)
router.put('/:id', roleMiddleware(['admin', 'manager']), (req, res) => {
  const { id } = req.params;
  const { barcode, name, description, price, category, stock, low_stock_threshold } = req.body;

  if (price !== undefined && price < 0) {
    return res.status(400).json({ message: 'Price cannot be negative' });
  }
  if (stock !== undefined && stock < 0) {
    return res.status(400).json({ message: 'Stock cannot be negative' });
  }

  try {
    db.transaction(() => {
        // Update product info
        const stmt = db.prepare('UPDATE products SET barcode = ?, name = ?, description = ?, price = ?, category = ? WHERE id = ?');
        const info = stmt.run(barcode, name, description, price, category, id);

        if (info.changes === 0) {
           throw new Error('Product not found');
        }

        // Update inventory if stock or threshold provided
        if (stock !== undefined || low_stock_threshold !== undefined) {
            const checkInv = db.prepare('SELECT * FROM inventory WHERE product_id = ?').get(id);
            if (checkInv) {
                let updateQ = 'UPDATE inventory SET ';
                const params = [];
                if (stock !== undefined) {
                    updateQ += 'quantity = ? ';
                    params.push(stock);
                }
                if (low_stock_threshold !== undefined) {
                    updateQ += (params.length ? ', ' : '') + 'low_stock_threshold = ? ';
                    params.push(low_stock_threshold);
                }
                updateQ += 'WHERE product_id = ?';
                params.push(id);
                db.prepare(updateQ).run(...params);
            } else if (stock !== undefined) {
                db.prepare('INSERT INTO inventory (product_id, quantity, low_stock_threshold) VALUES (?, ?, ?)')
                  .run(id, stock, low_stock_threshold || 10);
            }
        }
        
        res.json({ message: 'Product updated successfully' });
    })();
  } catch (err) {
    res.status(err.message === 'Product not found' ? 404 : 500).json({ error: err.message });
  }
});

// Delete product (Admin only)
router.delete('/:id', roleMiddleware(['admin']), (req, res) => {
  const { id } = req.params;
  try {
    const stmt = db.prepare('DELETE FROM products WHERE id = ?');
    const info = stmt.run(id);

    if (info.changes === 0) {
      return res.status(404).json({ message: 'Product not found' });
    }
    res.json({ message: 'Product deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
