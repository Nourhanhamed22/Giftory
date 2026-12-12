const express = require('express');
const protect = require('../middleware/authMiddleware');
const {
  getWishlist,
  addToWishlist,
  removeFromWishlist,
  clearWishlist
} = require('../controllers/wishlistController');

const router = express.Router();

// Every wishlist route needs a valid JWT (Authorization: Bearer <token>).
router.use(protect);

router.get('/', getWishlist);
router.post('/', addToWishlist);
router.delete('/:id', removeFromWishlist);
router.delete('/', clearWishlist);

module.exports = router;
