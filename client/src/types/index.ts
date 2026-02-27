/**
 * TypeScript type definitions for the Calendar App
 * These interfaces define the shape of data throughout the application
 */

/**
 * User interface - represents an authenticated user
 */
export interface User {
  id: string;
  email: string;
}

/**
 * Calendar Event interface - represents a user's calendar event
 */
export interface CalendarEvent {
  id: string;
  userId: string;
  title: string;
  start: string;   // ISO date string (e.g., "2025-03-06T14:00:00Z")
  end: string;     // ISO date string
  allDay: boolean;
  location?: string;
  category?: string;
  color?: string;
}

/**
 * Static Event interface - represents read-only events (holidays, academic calendar)
 */
export interface StaticEvent {
  id: string;
  title: string;
  start: string;
  end: string;
  allDay: boolean;
  type: 'holiday' | 'academic';
  display: 'background';
  backgroundColor?: string;
}

/**
 * Auth Response - server response after successful login/register
 */
export interface AuthResponse {
  token: string;
  user: User;
}

/**
 * Register Request - data sent to register endpoint
 */
export interface RegisterRequest {
  email: string;
  password: string;
}

/**
 * Login Request - data sent to login endpoint
 */
export interface LoginRequest {
  email: string;
  password: string;
}

/**
 * Event Form Data - data for creating/updating events
 */
export interface EventFormData {
  title: string;
  start: string;
  end: string;
  allDay: boolean;
  location?: string;
  category?: string;
  color?: string;
}

/**
 * Toast notification type
 */
export interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error';
}
