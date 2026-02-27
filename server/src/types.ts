/**
 * User model - represents a registered user
 */
export interface User {
  id: string;
  email: string;
  password: string; // hashed with bcrypt
}

/**
 * Calendar Event model - represents a user's calendar event
 */
export interface CalendarEvent {
  id: string;
  userId: string;  // link to the user who owns this event
  title: string;
  start: string;   // ISO date string (e.g., "2025-03-06T14:00:00Z")
  end: string;     // ISO date string
  allDay: boolean;
  location?: string;
  category?: string;
  color?: string;
}

/**
 * Auth response payload sent to client after successful login
 */
export interface AuthResponse {
  token: string;
  user: Omit<User, 'password'>;
}

/**
 * Register request body
 */
export interface RegisterRequest {
  email: string;
  password: string;
}

/**
 * Login request body
 */
export interface LoginRequest {
  email: string;
  password: string;
}
