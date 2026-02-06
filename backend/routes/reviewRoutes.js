const express = require('express');
const router = express.Router();
const { addReview, getReviews } = require('../controllers/reviewController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.post('/', protect, authorize('STUDENT'), addReview);
router.get('/:menuItemId', getReviews);

module.exports = router;
