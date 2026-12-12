const User = require('../models/User');

// GET /api/v1/admin/users  (admin only)
// The password field is select:false in the model, so it is never returned.
const getUsers = async (req, res) => {
    try {
        const users = await User.find().sort({ createdAt: -1 });

        res.status(200).json({
            count: users.length,
            data: users
        });
    } catch (error) {
        console.error('Get users error:', error.message);
        res.status(500).json({ error: 'Server error while loading users' });
    }
};

module.exports = { getUsers };