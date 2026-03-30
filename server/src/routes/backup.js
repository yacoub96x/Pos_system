const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');
const multer = require('multer');
const { authMiddleware, roleMiddleware } = require('../middleware/auth');

const dbPath = process.env.DB_PATH || path.join(__dirname, '../../../database/pos.db');
const dbDir = path.dirname(dbPath);

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    if (!fs.existsSync(dbDir)) {
      fs.mkdirSync(dbDir, { recursive: true });
    }
    cb(null, dbDir);
  },
  filename: function (req, file, cb) {
    cb(null, 'pos_temp.db');
  }
});

const upload = multer({ storage: storage });

router.use(authMiddleware);
router.use(roleMiddleware(['admin']));

router.get('/download', (req, res) => {
  if (!fs.existsSync(dbPath)) {
    return res.status(404).json({ message: 'Database file not found' });
  }
  
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const filename = `pos_backup_${timestamp}.db`;
  
  res.download(dbPath, filename, (err) => {
    if (err) {
      console.error('Error downloading db:', err);
      if (!res.headersSent) {
         res.status(500).json({ message: 'Failed to download database file' });
      }
    }
  });
});

router.post('/restore', upload.single('database'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'No database file provided' });
  }

  const tempDbPath = path.join(dbDir, 'pos_temp.db');

  try {
    const db = require('../db/index');
    db.close();

    fs.renameSync(tempDbPath, dbPath);
    
    res.json({ message: 'Database restored successfully. Server will restart momentarily.' });
    
    setTimeout(() => {
      process.exit(0);
    }, 1000);

  } catch (err) {
    console.error('Restore error:', err);
    if (fs.existsSync(tempDbPath)) fs.unlinkSync(tempDbPath);
    res.status(500).json({ message: 'Failed to restore database', error: err.message });
  }
});

module.exports = router;
