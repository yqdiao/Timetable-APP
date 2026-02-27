/**
 * Main server entry point for Express backend
 * This file sets up the Express server, middleware, and routes
 */

import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/auth';
import eventsRoutes from './routes/events';
import { authenticateToken } from './middleware/auth';

// Load environment variables from .env file
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

/**
 * Middleware setup
 */
app.use(cors());  // Enable Cross-Origin Resource Sharing (allows frontend to call backend)
app.use(express.json());  // Parse incoming JSON request bodies

/**
 * Health check endpoint
 * Useful for testing if the server is running
 */
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'Calendar App Server is running' });
});

/**
 * Mount authentication routes
 * All routes in auth.ts will be prefixed with /api/auth
 * Examples:
 * - POST /api/auth/register
 * - POST /api/auth/login
 */
app.use('/api/auth', authRoutes);

/**
 * Mount events routes with authentication middleware
 * All routes in events.ts will be prefixed with /api/events
 * authenticateToken middleware ensures only authenticated users can access these routes
 * Examples:
 * - GET /api/events (protected)
 * - POST /api/events (protected)
 * - PUT /api/events/:id (protected)
 * - DELETE /api/events/:id (protected)
 */
app.use('/api/events', authenticateToken, eventsRoutes);

/**
 * Global error handler
 * Catches any errors not handled by specific routes
 */
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

/**
 * Start the server
 * Listen on the specified PORT for incoming connections
 */
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
});
