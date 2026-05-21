import { Router } from "express";
import pool from '../config/postgresql.js';
import { isAuthenticated } from "../middleware/authMiddleware.js";
import { hasRole } from "../middleware/roleMiddleware.js";

const router = Router();

router.get("/", async (req, res) => {
    const result = await pool.query(
        `SELECT * FROM events
        WHERE type = 'match'
        ORDER BY event_date ASC`
    );

    res.json(result.rows);
});

router.get("/:id/lineup", async (req, res) => {
    try {
        const eventId = req.params.id;

        const result = await pool.query(
            `SELECT match_lineup.*, users.username
            FROM match_lineup
            JOIN users ON match_lineup.user_id = users.id
            WHERE match_lineup.event_id = $1
            ORDER BY squad_role, position`,
            [eventId]
        );

        res.json(result.rows);
    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: "Server error"
        });
    }
});

router.get("/:id/available-players", isAuthenticated, hasRole ("coach", "admin"), async (req, res) => {
    const eventId = req.params.id;

    const result = await pool.query(
        `SELECT users.id, users.username
        FROM event_attendance
        JOIN users ON event_attendance.user_id = users.id
        WHERE event_attendance.event_id = $1
        ORDER BY users.username ASC`,
        [eventId]
    );

    res.json(result.rows);
});

router.post("/:id/lineup", isAuthenticated, hasRole ("coach", "admin"), async (req, res) => {
    try {
        const eventId = req.params.id;

        const {
            userId,
            position,
            squadRole,
        } = req.body;

        // check required fields
        if (!userId || !position || !squadRole) {
            return res.status(400).json({
                message: "Missing required fields"
            });
        }

        const attendanceResult = await pool.query(
            `SELECT * FROM event_attendance
            WHERE event_id = $1
            AND user_id = $2`,
            [eventId, userId]
        );

        if (attendanceResult.rows.length === 0) {
            return res.status(403).json({
                message: "Player has not registered attendance"
            });
        }

        const result = await pool.query(
            `INSERT INTO match_lineup
            (event_id, user_id, position, squad_role)
            VALUES ($1, $2, $3, $4)
            ON CONFLICT (event_id, user_id)
            DO UPDATE SET
                position = EXCLUDED.position,
                squad_role = EXCLUDED.squad_role
            RETURNING *`,
            [
                eventId, 
                userId,
                position,
                squadRole
            ]
        );

        res.status(201).json(result.rows[0]);
    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: "Server error"
        });
    }
});

export default router;