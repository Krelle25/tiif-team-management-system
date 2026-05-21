import { Router } from "express";
import pool from "../config/postgresql.js";
import { isAuthenticated } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/", isAuthenticated, async (req, res) => {
    const result = await pool.query(
        `SELECT username, email, role, created_at
         FROM users
         WHERE id = $1`,
        [req.session.user.id]
    );

    res.json(result.rows[0]);
});

export default router;