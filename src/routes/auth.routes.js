
const express = require("express");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");
const {
    loginLimiter,
    registerLimiter
} = require("../middleware/rateLimit.middleware");

const router = express.Router();

// POST /api/auth/register
router.post(
    "/register",
    registerLimiter,
    asyncHandler(async (req, res) => {
        const { name, email, password } = req.body;

        // 1. Validate input
        if (!name || !email || !password) {
            const error = new Error("All fields are required");
            error.statusCode = 400;
            throw error;
        }

        if (password.length < 6) {
            const error = new Error(
                "Password must be at least 6 characters"
            );
            error.statusCode = 400;
            throw error;
        }

        // 2. Check existing user
        const existingUser = await User.findOne({
            email: email.toLowerCase().trim()
        });

        if (existingUser) {
            const error = new Error("Email already registered");
            error.statusCode = 409;
            throw error;
        }

        // 3. Hash password
        const hashedPassword = await bcrypt.hash(password, 12);

        // 4. Create user
        const user = await User.create({
            name,
            email: email.toLowerCase().trim(),
            password: hashedPassword
        });

        // 5. Send response
        return res.status(201).json({
            success: true,
            message: "User registered successfully",
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });
    })
);

const jwt = require("jsonwebtoken");

// POST /api/auth/login
router.post(
    "/login",
    loginLimiter,
    asyncHandler(async (req, res) => {
        const { email, password } = req.body;

        // 1. Validate input
        if (!email || !password) {
            const error = new Error("Email and password are required");
            error.statusCode = 400;
            throw error;
        }

        // 2. Find user and explicitly include password
        const user = await User.findOne({
            email: email.toLowerCase().trim()
        }).select("+password");

        if (!user) {
            const error = new Error("Invalid email or password");
            error.statusCode = 401;
            throw error;
        }

        // 3. Compare password with stored hash
        const isPasswordValid = await bcrypt.compare(
            password,
            user.password
        );

        if (!isPasswordValid) {
            const error = new Error("Invalid email or password");
            error.statusCode = 401;
            throw error;
        }

        // 4. Generate JWT
        const token = jwt.sign(
            { userId: user._id },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN || "1d" }
        );

        // 5. Return token
        return res.status(200).json({
            success: true,
            message: "Login successful",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });
    })
);

module.exports = router;
