const express = require('express');
const { getGifts, getGiftById, recommendGifts } = require('../controllers/giftController');
const protect = require('../middleware/authMiddleware');
const { getReviews, addReview } = require('../controllers/reviewController');

const router = express.Router();

router.get('/', getGifts);
router.get('/recommend', recommendGifts);
router.get('/:id', getGiftById);
router.get('/:id/reviews', getReviews);
router.post('/:id/reviews', protect, addReview);

module.exports = router;