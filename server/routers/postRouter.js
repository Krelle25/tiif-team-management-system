import { Router } from 'express';
import pool from '../config/postgresql.js';
import { isAuthenticated } from '../middleware/authMiddleware.js';
import { hasRole } from '../middleware/roleMiddleware.js';

const router = Router();

router.get("/", isAuthenticated, async (req, res) => {
    
    const postsResult = await pool.query(
        `SELECT posts.*, users.username
         FROM posts
         LEFT JOIN users ON posts.created_by = users.id
         ORDER BY posts.created_at DESC`
    );

    const commentsResult = await pool.query(
        `SELECT comments.*, users.username
         FROM comments
         LEFT JOIN users ON comments.user_id = users.id
         ORDER BY comments.created_at ASC`
    );

    const posts = postsResult.rows.map((post) => {
        const comments = commentsResult.rows.filter(
            (comment) => comment.post_id === post.id
        );

        return {
            ...post,
            comments
        };
    });

    res.json(posts);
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

router.post("/:id/comments", isAuthenticated, async (req, res) => {
    try {
        const postId = req.params.id;
        const userId = req.session.user.id;

        const { content } = req.body;

        if (!content) {
            return res.status(400).json({
                message: "Comments cannot be empty"
            });
        }

        const result = await pool.query(
            `INSERT INTO comments
             (user_id, post_id, content)
             VALUES ($1, $2, $3)
             RETURNING *`,
            [userId, postId, content]
        );

        const newComment = {
            ...result.rows[0],
            username: req.session.user.username
        };

        const io = req.app.get("io");
        io.emit("comment-created", newComment);

        res.status(201).json(newComment);
    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: "Server error"
        });
    }
});

router.patch("/:id", isAuthenticated, hasRole ("coach", "admin"), async (req, res) => {
    try {
        const postId = req.params.id;
        const { title, content} = req.body;
        
        if (!title || !content) {
            return res.status(400).json({
                message: "Missing required fields"
            });
        }

        const result = await pool.query(
            `UPDATE posts
            SET title = $1,
            content = $2
            WHERE id = $3
            RETURNING *`,
            [title, content, postId]
        );

        const updatedPost = {
            ...result.rows[0],
            username: req.session.user.username
        };

        res.json(updatedPost);
    } catch (error) {
        console.log(error);
        res.status(500).json({
            message: "Server error"
        });
    }
});


router.delete("/:id", isAuthenticated, hasRole("coach", "admin"), async (req, res) => {
    try {
        const postId = req.params.id;

        await pool.query(
            `DELETE FROM posts
             WHERE id = $1`,
            [postId]
        );

        res.json({
            message: "Post deleted"
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({
            message: "Server error"
        });
    }
});


export default router;