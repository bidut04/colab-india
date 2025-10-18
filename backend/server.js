import app from './app.js';
import http from 'http';
import { initializeSocket } from './socket.js';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

// ES module __dirname simulation
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const server = http.createServer(app);

// Initialize Socket.IO with the HTTP server instance
initializeSocket(server);

const PORT = process.env.PORT || 4000;
server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
