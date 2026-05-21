import { Router } from "express";
import pool from "../config/postgresql.js";
import { isAuthenticated } from "../middleware/authMiddleware.js";
import { hasRole } from "../middleware/roleMiddleware.js";

const router = Router();

router.get("/", isAuthenticated, hasRole ("admin"), async (req, res) => {
    const result = await pool.query(
        `SELECT id, username, email, role
         FROM users
         ORDER BY username ASC`
    );

    res.json(result.rows);
});

router.patch("/:id/role", isAuthenticated, hasRole ("admin"), async (req, res) => {
    const userId = req.params.id;
    const { role } = req.body;

    if (!['player', 'coach', 'admin'].includes(role)) {
        return res.status(401).json({
            message: "Invalid role"
        });
    }

    const result = await pool.query(
        `UPDATE users
         SET role = $1
         WHERE id = $2
         RETURNING id, username, email, role`,
        [role, userId]
    );

    res.json(result.rows[0]);
});

export default router;