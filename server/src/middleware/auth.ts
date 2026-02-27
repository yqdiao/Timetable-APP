import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

/**
 * Extends Express Request to include userId property
 * This allows protected routes to access the authenticated user's ID
 */
declare global {
  namespace Express {
    interface Request {
      userId?: string;
    }
  }
}

/**
 * JWT Authentication Middleware
 *
 * This middleware validates JWT tokens in the Authorization header.
 * If the token is valid, it extracts the userId and attaches it to the request.
 * If invalid or missing, it returns a 401 Unauthorized error.
 *
 * Usage: Apply this middleware to any route that requires authentication.
 */
export const authenticateToken = (req: Request, res: Response, next: NextFunction): void => {
  // Get the Authorization header from the request
  const authHeader = req.headers['authorization'];
  
  // Extract the token (format: "Bearer <token>")
  const token = authHeader && authHeader.split(' ')[1];

  // If no token is provided, return 401 Unauthorized
  if (!token) {
    res.status(401).json({ error: 'Access token required' });
    return;
  }

  // Verify the JWT token using the secret key from environment variables
  jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret', (err, decoded) => {
    if (err) {
      // Token is invalid or expired
      res.status(403).json({ error: 'Invalid or expired token' });
      return;
    }

    // Token is valid: extract userId from decoded payload
    // The decoded object has the shape { userId: string }
    req.userId = (decoded as any).userId;
    
    // Continue to the next middleware/route handler
    next();
  });
};
