const express = require('express');
const router = express.Router();
const {
    createEstablishment,
    getEstablishments,
    joinMess,
    followShop
} = require('../controllers/establishmentController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.route('/')
    .get(getEstablishments)
    .post(protect, authorize('SUPER_ADMIN'), createEstablishment);

router.post('/join', protect, authorize('STUDENT'), joinMess);
router.post('/follow', protect, authorize('STUDENT'), followShop);

module.exports = router;
