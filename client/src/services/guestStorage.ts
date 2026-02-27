/**
 * Guest Storage Service
 * 
 * This module provides localStorage-based storage for guest users.
 * Guest users don't have accounts, so their events are stored locally in the browser.
 * 
 * This mirrors the API service functions but uses localStorage instead of server calls.
 */

import { CalendarEvent, EventFormData } from '../types';

const GUEST_EVENTS_KEY = 'guest_events';

/**
 * Fetch all events from localStorage
 * @returns Array of calendar events stored locally
 */
export const getGuestEvents = (): CalendarEvent[] => {
  try {
    const stored = localStorage.getItem(GUEST_EVENTS_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.error('Error reading guest events:', error);
    return [];
  }
};

/**
 * Save events to localStorage
 * @param events - Array of events to save
 */
export const saveGuestEvents = (events: CalendarEvent[]): void => {
  try {
    localStorage.setItem(GUEST_EVENTS_KEY, JSON.stringify(events));
  } catch (error) {
    console.error('Error saving guest events:', error);
  }
};

/**
 * Create a new event (guest mode)
 * @param eventData - event data to create
 * @returns Created event
 */
export const createGuestEvent = (eventData: EventFormData): CalendarEvent => {
  const events = getGuestEvents();
  const newEvent: CalendarEvent = {
    ...eventData,
    id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
    userId: 'guest', // Special ID for guest users
  };
  events.push(newEvent);
  saveGuestEvents(events);
  return newEvent;
};

/**
 * Update an existing event (guest mode)
 * @param eventId - ID of event to update
 * @param eventData - updated event data
 * @returns Updated event
 */
export const updateGuestEvent = (eventId: string, eventData: EventFormData): CalendarEvent => {
  const events = getGuestEvents();
  const index = events.findIndex(e => e.id === eventId);
  
  if (index === -1) {
    throw new Error('Event not found');
  }
  
  const updatedEvent = { ...events[index], ...eventData };
  events[index] = updatedEvent;
  saveGuestEvents(events);
  return updatedEvent;
};

/**
 * Move an event (guest mode)
 * @param eventId - ID of event to move
 * @param start - new start date/time
 * @param end - new end date/time
 * @returns Updated event
 */
export const moveGuestEvent = (eventId: string, start: string, end: string): CalendarEvent => {
  const events = getGuestEvents();
  const index = events.findIndex(e => e.id === eventId);
  
  if (index === -1) {
    throw new Error('Event not found');
  }
  
  const updatedEvent = { ...events[index], start, end };
  events[index] = updatedEvent;
  saveGuestEvents(events);
  return updatedEvent;
};

/**
 * Delete an event (guest mode)
 * @param eventId - ID of event to delete
 */
export const deleteGuestEvent = (eventId: string): void => {
  const events = getGuestEvents();
  const filteredEvents = events.filter(e => e.id !== eventId);
  saveGuestEvents(filteredEvents);
};
