const express = require('express');
const protect = require('../middleware/authMiddleware');
const { getUsers } = require('../controllers/adminController');

const { authorize } = protect;

const router = express.Router();

// Every admin route needs a valid JWT and the admin role.
router.use(protect, authorize('admin'));

router.get('/users', getUsers);

module.exports = router;