/**
 * API Service
 * 
 * This module provides functions to communicate with the backend server.
 * It uses Axios for HTTP requests and handles JWT token authentication.
 * 
 * All API calls are prefixed with the server URL (defined in axios instance).
 * Authentication tokens are automatically included in request headers.
 */

import axios from 'axios';
import { AuthResponse, CalendarEvent, EventFormData, LoginRequest, RegisterRequest } from '../types';

// Create axios instance with base URL
const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Request interceptor to add JWT token to all requests
 * Automatically includes the token from localStorage if it exists
 */
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

/**
 * Authentication API
 */

/**
 * Register a new user
 * @param credentials - email and password
 * @returns Promise with auth response (token and user info)
 */
export const register = async (credentials: RegisterRequest): Promise<AuthResponse> => {
  const response = await api.post<AuthResponse>('/auth/register', credentials);
  return response.data;
};

/**
 * Login an existing user
 * @param credentials - email and password
 * @returns Promise with auth response (token and user info)
 */
export const login = async (credentials: LoginRequest): Promise<AuthResponse> => {
  const response = await api.post<AuthResponse>('/auth/login', credentials);
  return response.data;
};

/**
 * Events API
 */

/**
 * Fetch all events for the authenticated user
 * @returns Promise with array of calendar events
 */
export const getEvents = async (): Promise<CalendarEvent[]> => {
  const response = await api.get<CalendarEvent[]>('/events');
  return response.data;
};

/**
 * Create a new event
 * @param eventData - event data to create
 * @returns Promise with created event
 */
export const createEvent = async (eventData: EventFormData): Promise<CalendarEvent> => {
  const response = await api.post<CalendarEvent>('/events', eventData);
  return response.data;
};

/**
 * Update an existing event
 * @param eventId - ID of event to update
 * @param eventData - updated event data
 * @returns Promise with updated event
 */
export const updateEvent = async (eventId: string, eventData: EventFormData): Promise<CalendarEvent> => {
  const response = await api.put<CalendarEvent>(`/events/${eventId}`, eventData);
  return response.data;
};

/**
 * Move an event to a new date/time (drag & drop)
 * @param eventId - ID of event to move
 * @param start - new start date/time
 * @param end - new end date/time
 * @returns Promise with updated event
 */
export const moveEvent = async (eventId: string, start: string, end: string): Promise<CalendarEvent> => {
  const response = await api.put<CalendarEvent>(`/events/${eventId}/move`, { start, end });
  return response.data;
};

/**
 * Delete an event
 * @param eventId - ID of event to delete
 * @returns Promise with delete confirmation
 */
export const deleteEvent = async (eventId: string): Promise<{ message: string }> => {
  const response = await api.delete<{ message: string }>(`/events/${eventId}`);
  return response.data;
};
