import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { initDatabase } from './database.js';
import formRoutes from './routes/formRoutes.js';
import { setupWebSocket } from './websocket/audioHandler.js';
import dotenv from "dotenv";

const app = express();
const server = createServer(app);
const PORT = process.env.PORT || 3001;


dotenv.config();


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

server.listen(PORT, () => {
    console.log(`✅ Server running on http://localhost:${PORT}`);
    console.log(`✅ WebSocket ready on ws://localhost:${PORT}`);
});