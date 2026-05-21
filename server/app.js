import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import session from 'express-session';
import pool from './config/postgresql.js';

import authRouter from './routers/authRouter.js';
import eventRouter from './routers/eventRouter.js';
import postRouter from './routers/postRouter.js';
import matchRouter from './routers/matchRouter.js';
import userRouter from './routers/userRouter.js';
import profileRouter from './routers/profileRouter.js';

const app = express();

app.use(cors({
    origin: "http://localhost:5173",
    credentials: true
}));

const sessionMiddleware = session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: true,
    cookie: { secure: false }
});

app.use(sessionMiddleware);

app.use(helmet());
app.use(express.json());

const generalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
	limit: 150, // Limit each IP to 50 requests per `window` (here, per 15 minutes).
	standardHeaders: 'draft-8', // draft-6: `RateLimit-*` headers; draft-7 & draft-8: combined `RateLimit` header
	legacyHeaders: false, // Disable the `X-RateLimit-*` headers.
	ipv6Subnet: 56, // Set to 60 or 64 to be less aggressive, or 52 or 48 to be more aggressive
	// store: ... , // Redis, Memcached, etc. See below.
});

const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,  // 15 minutes
    limit: 20,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    ipv6Subnet: 56,
});

app.use(generalLimiter);

app.use("/api/auth", authRouter);

app.use("/api/events", eventRouter);

app.use("/api/posts", postRouter);

app.use("/api/matches", matchRouter)

app.use("/api/users", userRouter);

app.use("/api/profile", profileRouter);

import http from 'http';
const server = http.createServer(app);

import { Server } from 'socket.io';
import { error } from 'console';
import { existsSync } from 'fs';

const io = new Server(server, {
    cors: {
        origin: "http://localhost:5173",
        credentials: true
    }
});

io.engine.use(sessionMiddleware);

import { handleSockets } from './sockets/socketHandler.js';
handleSockets(io);

app.set('io', io);

const PORT = process.env.PORT ?? 8080;

server.listen(PORT, () => {
    console.log("Server is running on port: " + PORT);
});