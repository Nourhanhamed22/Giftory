const express = require('express');
const router = express.Router();

const { register, login } = require('../controllers/authController');
const { loginLimiter, registerLimiter } = require('../middleware/securityMiddleware');

// Register a new user
router.post('/register', registerLimiter, register);

// Login an existing user
router.post('/login', loginLimiter, login);

module.exports = router;