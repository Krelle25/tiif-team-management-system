import { Router } from "express";
import pool from '../config/postgresql.js';
import { isAuthenticated } from "../middleware/authMiddleware.js";
import { hasRole } from "../middleware/roleMiddleware.js";

const router = Router();

router.get("/", isAuthenticated, async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT events.*,
             COUNT(CASE WHEN event_attendance.status = 'coming' THEN 1 END)::int AS coming_count,
             COUNT(CASE WHEN event_attendance.status = 'not_coming' THEN 1 END)::int AS not_coming_count
             FROM events
             LEFT JOIN event_attendance
             ON events.id = event_attendance.event_id
             GROUP BY events.id
             ORDER BY events.event_date ASC`
        );

        res.json(result.rows);
    } catch (error) {
        res.status(500).json({
            message: "Server error"
        });
    }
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
        res.status(500).json({
            message: "Server error"
        });
    }
});

router.post("/:id/attendance", isAuthenticated, async (req, res) => {
    try {
        const eventId = req.params.id;
        const userId = req.session.user.id;
        const { status } = req.body;

        if (!["coming", "not_coming"].includes(status)) {
            return res.status(400).json({
                message: "Invalid attendance status"
            });
        }

        // insert or updates the new status
        await pool.query(
            `INSERT INTO event_attendance
             (user_id, event_id, status)
             VALUES ($1, $2, $3)
             ON CONFLICT (user_id, event_id)
             DO UPDATE SET status = EXCLUDED.status`, // ON CONFLICT = one answer per event 
            [userId, eventId, status]
        );

        // updated event
        const updatedEventResult = await pool.query(
            `SELECT events.*,
             COUNT(CASE WHEN event_attendance.status = 'coming' THEN 1 END)::int AS coming_count,
             COUNT(CASE WHEN event_attendance.status = 'not_coming' THEN 1 END)::int AS not_coming_count
             FROM events
             LEFT JOIN event_attendance
             ON events.id = event_attendance.event_id
             WHERE events.id = $1
             GROUP BY events.id`,
            [eventId]
        );

        // sends the socket event
        const updatedEvent = updatedEventResult.rows[0];

        const io = req.app.get("io");
        // sends to all connected users
        io.emit("attendance-updated", updatedEvent);

        res.json({
            message: status === "coming"
                ? "Marked as coming"
                : "Marked as not coming",
            event: updatedEvent
        });
    } catch (error) {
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
        res.status(500).json({
            message: "Server error"
        });
    }
});

export default router;