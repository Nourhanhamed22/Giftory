const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Generate JWT Token
const generateToken = (user) => {
    return jwt.sign(
        {
            id: user._id,
            role: user.role
        },
        process.env.JWT_SECRET,
        { expiresIn: '7d' }
    );
};

// Register a new user
const register = async (req, res) => {
    try {
        const { fullName, email, password } = req.body || {};
        // Validate required fields
        if (![fullName, email, password].every((field) => typeof field === 'string' && field)) {
            return res.status(400).json({
                error: 'Please provide full name, email, and password'
            });
        }

        const trimmedName = fullName.trim();
        const normalizedEmail = email.trim().toLowerCase();

        if (trimmedName.length < 3) {
            return res.status(400).json({
                error: 'Full name must be at least 3 characters'
            });
        }

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(normalizedEmail)) {
            return res.status(400).json({
                error: 'Please enter a valid email address'
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                error: 'Password must be at least 8 characters'
            });
        }

        // Check if email already exists
        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json({
                error: 'Email is already registered'
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 12);

        // Create user
        const user = await User.create({
            fullName: trimmedName,
            email: normalizedEmail,
            password: hashedPassword
        });

        return res.status(201).json({
            message: 'Account created successfully'
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                error: 'Email is already registered'
            });
        }

        console.error('Register error:', error.message);

        return res.status(500).json({
            error: 'Server error during registration'
        });
    }
};

// Login an existing user
const login = async (req, res) => {
    try {
        const { email, password } = req.body || {};
        // Validate required fields
        if (![email, password].every((field) => typeof field === 'string' && field)) {
            return res.status(400).json({
                error: 'Please provide email and password'
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        // Find user and explicitly include password
        const user = await User.findOne({
            email: normalizedEmail
        }).select('+password');

        if (!user) {
            return res.status(401).json({
                error: 'Invalid email or password'
            });
        }

        // Compare passwords
        const isPasswordCorrect = await bcrypt.compare(
            password,
            user.password
        );

        if (!isPasswordCorrect) {
            return res.status(401).json({
                error: 'Invalid email or password'
            });
        }

        // Generate token
        const token = generateToken(user);

        return res.status(200).json({
            message: 'Login successful',
            token,
            user: {
                id: user._id,
                fullName: user.fullName,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error('Login error:', error.message);

        return res.status(500).json({
            error: 'Server error during login'
        });
    }
};

module.exports = {
    register,
    login
};
