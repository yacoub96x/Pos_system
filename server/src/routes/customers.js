const express = require('express');
const db = require('../db');
const { authMiddleware, roleMiddleware } = require('../middleware/auth');

const router = express.Router();

router.use(authMiddleware);

// Get all customers
router.get('/', (req, res) => {
  try {
    const customers = db.prepare('SELECT * FROM customers').all();
    res.json(customers);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create customer
router.post('/', (req, res) => {
  const { name, email, phone } = req.body;

  if (!name) {
    return res.status(400).json({ message: 'Name is required' });
  }

  try {
    const stmt = db.prepare('INSERT INTO customers (name, email, phone) VALUES (?, ?, ?)');
    const info = stmt.run(name, email, phone);
    res.status(201).json({ id: info.lastInsertRowid, name, email, phone });
  } catch (err) {
     if (err.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      return res.status(400).json({ message: 'Email already exists' });
    }
    res.status(500).json({ error: err.message });
  }
});

// Update customer
router.put('/:id', (req, res) => {
  const { id } = req.params;
  const { name, email, phone, loyalty_points } = req.body;

  try {
    const stmt = db.prepare('UPDATE customers SET name = ?, email = ?, phone = ?, loyalty_points = ? WHERE id = ?');
    const info = stmt.run(name, email, phone, loyalty_points, id);

    if (info.changes === 0) {
      return res.status(404).json({ message: 'Customer not found' });
    }
    res.json({ message: 'Customer updated successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete customer (Admin/Manager only)
router.delete('/:id', roleMiddleware(['admin', 'manager']), (req, res) => {
  const { id } = req.params;
  try {
    const stmt = db.prepare('DELETE FROM customers WHERE id = ?');
    const info = stmt.run(id);

    if (info.changes === 0) {
      return res.status(404).json({ message: 'Customer not found' });
    }
    res.json({ message: 'Customer deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
