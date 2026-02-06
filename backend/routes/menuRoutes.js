const express = require('express');
const router = express.Router();
const multer = require('multer');
console.log('Menu Routes Loaded');
const upload = multer({ storage: multer.memoryStorage() });
const { addMenuItem, toggleAvailability, getMenu, uploadMenu } = require('../controllers/menuController');
const { protect, authorize } = require('../middleware/authMiddleware');

console.log('uploadMenu type:', typeof uploadMenu);

router.get('/test', (req, res) => res.send('Menu Route Working'));
router.post('/', protect, authorize('MANAGER'), addMenuItem);
router.post('/upload', protect, authorize('MANAGER'), upload.single('file'), uploadMenu);
router.put('/:id/toggle', protect, authorize('MANAGER'), toggleAvailability);
router.get('/', protect, getMenu);

module.exports = router;
