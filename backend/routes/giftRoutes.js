const express = require('express');
const { getGifts, getGiftById } = require('../controllers/giftController');

const router = express.Router();

router.get('/', getGifts);
router.get('/:id', getGiftById);

module.exports = router;