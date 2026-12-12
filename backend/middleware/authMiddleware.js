const jwt = require('jsonwebtoken');

const protect = (req, res, next) => {
    try {
        let token;

        // Check if Authorization header contains a Bearer token
        if (
            req.headers.authorization &&
            req.headers.authorization.startsWith('Bearer ')
        ) {
            token = req.headers.authorization.split(' ')[1];
        }

        if (!token) {
            return res.status(401).json({
                error: 'Not authorized, no token provided'
            });
        }

        // Verify token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Attach user information to request
        req.user = decoded;

        next();

    } catch (error) {
        return res.status(401).json({
            error: 'Not authorized, token is invalid or expired'
        });
    }
};

// Role-Based Access Control.
// Must run after protect. Usage: authorize('admin') or authorize('staff', 'admin')
const authorize = (...roles) => (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
        return res.status(403).json({
            error: 'Forbidden: you do not have permission to access this resource'
        });
    }

    next();
};

protect.authorize = authorize;

module.exports = protect;