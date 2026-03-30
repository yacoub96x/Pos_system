const express = require('express');
const db = require('../db');
const { authMiddleware, roleMiddleware } = require('../middleware/auth');

const router = express.Router();

router.use(authMiddleware, roleMiddleware(['admin', 'manager']));

// Get daily dashboard summary
router.get('/dashboard', (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    
    // Total sales today
    const salesSummary = db.prepare(`
      SELECT COUNT(id) as total_transactions, SUM(total) as total_revenue
      FROM sales
      WHERE date(sale_date) = ?
    `).get(today);

    // Low stock items
    const lowStock = db.prepare(`
      SELECT p.name, i.quantity, i.low_stock_threshold
      FROM inventory i
      JOIN products p ON i.product_id = p.id
      WHERE i.quantity <= i.low_stock_threshold
    `).all();

    res.json({
      salesSummary: {
        total_transactions: salesSummary.total_transactions || 0,
        total_revenue: salesSummary.total_revenue || 0
      },
      lowStock
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
