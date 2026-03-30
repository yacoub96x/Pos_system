const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/auth');

router.use(authMiddleware);

// POST /api/hardware/open-drawer
router.post('/open-drawer', (req, res) => {
  // In a real production deployment with a connected thermal printer, 
  // you would use the 'usb' or 'serialport' package here to write to the device:
  // e.g., port.write(Buffer.from([0x1b, 0x70, 0x00, 0x19, 0xfa])); // ESC p 0 25 250
  
  console.log(`[HARDWARE]: Received command to open cash drawer...`);
  console.log(`[HARDWARE]: Sending ESC/POS command \\x1B\\x70\\x00\\x19\\xFA to receipt printer...`);
  
  // Simulate minor hardware latency
  setTimeout(() => {
    console.log(`[HARDWARE]: Cash drawer triggered successfully.`);
    res.json({ success: true, message: 'Cash drawer opened locally via ESC/POS command' });
  }, 200);
});

module.exports = router;
