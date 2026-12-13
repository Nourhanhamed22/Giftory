const express = require('express');
const protect = require('../middleware/authMiddleware');
const { saveQuizResult, getMyQuizResults } = require('../controllers/quizResultController');

const router = express.Router();

router.use(protect);
router.get('/', getMyQuizResults);
router.post('/', saveQuizResult);

module.exports = router;