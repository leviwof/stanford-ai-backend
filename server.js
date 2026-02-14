import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { initDatabase } from './database.js';
import formRoutes from './routes/formRoutes.js';
import { setupWebSocket } from './websocket/audioHandler.js';
import dotenv from "dotenv";

dotenv.config();

const app = express();
const server = createServer(app);
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Initialize database
initDatabase();

// REST Routes
app.use('/api', formRoutes);

// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Setup WebSocket for voice
setupWebSocket(server);

// Global error handlers to prevent crashes
process.on('uncaughtException', (err) => {
    console.error('⚠️ Uncaught Exception:', err.message);
});

process.on('unhandledRejection', (reason) => {
    console.error('⚠️ Unhandled Rejection:', reason);
});

server.listen(PORT, () => {
    console.log(`✅ Server running on http://localhost:${PORT}`);
    console.log(`✅ WebSocket ready on ws://localhost:${PORT}`);
});