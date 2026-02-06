const express = require('express');
const router = express.Router();
const { generateMenu } = require('../controllers/aiController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.post('/generate-menu', protect, authorize('MANAGER'), generateMenu);

module.exports = router;
