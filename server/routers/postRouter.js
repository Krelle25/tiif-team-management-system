import { Router } from 'express';
import pool from '../config/postgresql.js';
import { isAuthenticated } from '../middleware/authMiddleware.js';
import { hasRole } from '../middleware/roleMiddleware.js';

const router = Router();

router.get("/", async (req, res) => {
    const result = await pool.query(
        `SELECT posts.*, users.username
        FROM posts
        LEFT JOIN users ON posts.created_by = users.id
        ORDER BY posts.created_at DESC`
    );

    res.json(result.rows);
});

router.post("/", isAuthenticated, hasRole ("coach", "admin"), async (req, res) => {
    try {
        const { title, content } = req.body;

        if (!title || !content) {
            return res.status(400).json({
                message: "Missing required fields"
            });
        }

        const result = await pool.query(
            `INSERT INTO posts (title, content, created_by)
             VALUES ($1, $2, $3)
             RETURNING *`,
            [
                title,
                content,
                req.session.user.id
            ]
        );

        const newPost = {
            ...result.rows[0],
            username: req.session.user.username
        };

        const io = req.app.get("io");
        io.emit("post-created", newPost);

        res.status(201).json(newPost);
    } catch (error) {
        console.log(error);
        
        res.status(500).json({
            message: "Server error"
        });
    }
});

export default router;