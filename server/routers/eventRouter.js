import { Router } from "express";
import pool from '../config/postgresql.js';
import { isAuthenticated } from "../middleware/authMiddleware.js";
import { hasRole } from "../middleware/roleMiddleware.js";

const router = Router();

router.get("/", isAuthenticated, async (req, res) => {
    const result = await pool.query(
        `SELECT events.*,
         COUNT(event_attendance.id) AS attendee_count
         FROM events
         LEFT JOIN event_attendance
         ON events.id = event_attendance.event_id
         GROUP BY events.id
         ORDER BY event_date ASC`
    );

    res.json(result.rows);
});

router.post("/", isAuthenticated, hasRole ("coach", "admin"), async (req, res) => {
    try {
        const { title, description, type, eventDate } = req.body;

        if (!title || !type || !eventDate) {
            return res.status(400).json({
                message: "Missing required fields"
            });
        }

        const result = await pool.query(
            `INSERT INTO events
             (title, description, type, event_date, created_by)
             VALUES ($1, $2, $3, $4, $5)
             RETURNING *`,
            [
                title,
                description,
                type,
                eventDate,
                req.session.user.id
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

router.post("/:id/attend", isAuthenticated, async (req, res) => {
    try {
        const eventId = req.params.id;
        const userId = req.session.user.id;

        await pool.query(
            `INSERT INTO event_attendance
             (user_id, event_id)
             VALUES ($1, $2)
             ON CONFLICT (user_id, event_id) DO NOTHING`, // same user cannot attend same event twice 
            [userId, eventId]
        );

        res.json({
            message: "Attendace registered"
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({
            message: "Server error"
        });
    }
});

router.patch("/:id", isAuthenticated, hasRole("coach", "admin"), async (req, res) => {
    try {
        const eventId = req.params.id;
        const { title, description, type, eventDate } = req.body;

        if (!title || !type || !eventDate) {
            return res.status(400).json({
                message: "Missing required fields"
            });
        }

        const result = await pool.query(
            `UPDATE events
             SET title = $1,
             description = $2,
             type = $3,
             event_date = $4
             WHERE id = $5
             RETURNING *`,
            [title, description, type, eventDate, eventId]
        );

        res.json(result.rows[0]);
    } catch (error) {
        console.log(error);
        res.status(500).json({
            message: "Server error"
        });
    }
});

router.delete("/:id", isAuthenticated, hasRole("coach", "admin"), async (req, res) => {
    try {
        const eventId = req.params.id;

        await pool.query(
            `DELETE FROM events
             WHERE id = $1`,
            [eventId]
        );

        res.json({
            message: "Event deleted"
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({
            message: "Server error"
        });
    }
});

export default router;