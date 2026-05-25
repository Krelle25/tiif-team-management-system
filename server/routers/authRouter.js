import { Router } from 'express';
import pool from '../config/postgresql.js';
import { comparePassword, hashPassword } from '../util/passwordUtil.js';
import { isAuthenticated } from '../middleware/authMiddleware.js';
import { sendFakeMail } from '../util/fakeMailUtil.js';

const router = Router();

// SIGNUP
router.post("/signup", async (req, res) => {
    try {
        const { username, email, password } = req.body;

        const cleanEmail = email?.trim().toLowerCase();
        const cleanUsername = username?.trim();

        if (!cleanUsername || !cleanEmail || !password) {
            return res.status(400).json({
                message: "Missing fields"
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                message: "Password must be at least 6 characters"
            });
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(cleanEmail)) {
            return res.status(400).json({
                message: "Invalid email"
            });
        }

        const existing = await pool.query(
            'SELECT id FROM users WHERE email = $1',
            [cleanEmail]
        );

        if (existing.rows.length > 0) {
            return res.status(400).json({
                message: "Email already in use"
            });
        }

        const hashed = await hashPassword(password);

        const result = await pool.query(
            `INSERT INTO users (username, email, password, role)
             VALUES ($1, $2, $3, $4)
             RETURNING id, username, email, role`,
            [
                cleanUsername,
                cleanEmail,
                hashed,
                'player'
            ]
        );

        // create session
        req.session.user = result.rows[0];

        const emailResult = await sendFakeMail(
            cleanEmail,
            'Welcome to TIIF Matchday',
            'Your account has been created.',
            '<h1>Welcome to TIIF Matchday</h1>'
        );

        res.status(201).json({
            message: "User created successfully",
            emailPreview: emailResult.preview,
            user: result.rows[0]
        });

    } catch (error) {
        res.status(500).json({
            message: "Server error"
        });
    }
});

// LOGIN
router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;
        const cleanEmail = email?.trim().toLowerCase();

        if (!cleanEmail || !password) {
            return res.status(400).json({
                message: "Missing fields"
            });
        }

        const result = await pool.query(
            'SELECT id, username, email, password, role FROM users WHERE email = $1',
            [cleanEmail]
        );

        if (result.rows.length === 0) {
            return res.status(401).json({
                message: "Invalid credentials"
            });
        }

        const user = result.rows[0];

        const match = await comparePassword(password, user.password);

        if (!match) {
            return res.status(401).json({
                message: "Invalid credentials"
            });
        }

        req.session.user = {
            id: user.id,
            username: user.username,
            email: user.email,
            role: user.role
        };

        res.status(200).json({
            message: "Logged in",
            user: req.session.user
        });

    } catch (error) {
        res.status(500).json({
            message: "Server error"
        });
    }
});

// LOGOUT
router.post("/logout", isAuthenticated, (req, res) => {
    req.session.destroy((error) => {
        if (error) {
            return res.status(500).json({
                message: "Failed to logout"
            });
        }
        res.clearCookie("connect.sid");
        res.json({
            message: "Logged out"
        });
    });
});

// CURRENT USER
router.get("/me", isAuthenticated, (req, res) => {
    res.json({ user: req.session.user });
});

export default router;