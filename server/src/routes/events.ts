/**
 * Events Routes
 * 
 * This module handles all calendar event operations:
 * - GET /api/events - Fetch all events for authenticated user
 * - POST /api/events - Create a new event
 * - PUT /api/events/:id - Update an existing event
 * - PUT /api/events/:id/move - Move event (drag & drop)
 * - DELETE /api/events/:id - Delete an event
 */

import { Router, Request, Response } from 'express';
import fs from 'fs/promises';
import path from 'path';
import { CalendarEvent } from '../types';

const router = Router();

// Path to events.json file (persistent storage)
const EVENTS_FILE = path.join(__dirname, '../data/events.json');

/**
 * Helper: Read events from JSON file
 */
const readEvents = async (): Promise<CalendarEvent[]> => {
  try {
    const data = await fs.readFile(EVENTS_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    return [];
  }
};

/**
 * Helper: Write events to JSON file
 */
const writeEvents = async (events: CalendarEvent[]): Promise<void> => {
  await fs.writeFile(EVENTS_FILE, JSON.stringify(events, null, 2));
};

/**
 * GET /api/events
 * 
 * Fetch all events for the authenticated user.
 * Uses the userId from JWT middleware to filter events.
 * 
 * Protected route: requires valid JWT token
 */
router.get('/', async (req: Request, res: Response): Promise<void> => {
  try {
    // userId is attached by authenticateToken middleware
    const userId = req.userId;
    
    if (!userId) {
      res.status(401).json({ error: 'User not authenticated' });
      return;
    }

    // Read all events and filter by userId
    const allEvents = await readEvents();
    const userEvents = allEvents.filter(event => event.userId === userId);

    res.json(userEvents);
  } catch (error) {
    console.error('Fetch events error:', error);
    res.status(500).json({ error: 'Server error fetching events' });
  }
});

/**
 * POST /api/events
 * 
 * Create a new calendar event.
 * Validates required fields and generates a unique ID.
 * 
 * Protected route: requires valid JWT token
 */
router.post('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.userId;
    
    if (!userId) {
      res.status(401).json({ error: 'User not authenticated' });
      return;
    }

    const { title, start, end, allDay, location, category, color } = req.body;

    // Input validation
    if (!title || !start || end === undefined) {
      res.status(400).json({ error: 'Title, start date, and end date are required' });
      return;
    }

    if (allDay === undefined) {
      res.status(400).json({ error: 'allDay field is required' });
      return;
    }

    // Read existing events
    const events = await readEvents();

    // Create new event object
    const newEvent: CalendarEvent = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9), // Unique ID
      userId,
      title,
      start,
      end,
      allDay,
      location,
      category,
      color
    };

    // Save to file
    events.push(newEvent);
    await writeEvents(events);

    res.status(201).json(newEvent);
  } catch (error) {
    console.error('Create event error:', error);
    res.status(500).json({ error: 'Server error creating event' });
  }
});

/**
 * PUT /api/events/:id
 * 
 * Update an existing event.
 * Only the owner of the event can update it.
 * 
 * Protected route: requires valid JWT token
 */
router.put('/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.userId;
    const eventId = req.params.id;
    
    if (!userId) {
      res.status(401).json({ error: 'User not authenticated' });
      return;
    }

    const { title, start, end, allDay, location, category, color } = req.body;

    // Read all events
    const events = await readEvents();
    
    // Find the event to update
    const eventIndex = events.findIndex(e => e.id === eventId);
    
    if (eventIndex === -1) {
      res.status(404).json({ error: 'Event not found' });
      return;
    }

    const event = events[eventIndex];

    // Verify ownership: only the event owner can update
    if (event.userId !== userId) {
      res.status(403).json({ error: 'You can only update your own events' });
      return;
    }

    // Update event fields (keeping id and userId unchanged)
    events[eventIndex] = {
      ...event,
      title: title ?? event.title,
      start: start ?? event.start,
      end: end ?? event.end,
      allDay: allDay ?? event.allDay,
      location: location ?? event.location,
      category: category ?? event.category,
      color: color ?? event.color
    };

    // Save to file
    await writeEvents(events);

    res.json(events[eventIndex]);
  } catch (error) {
    console.error('Update event error:', error);
    res.status(500).json({ error: 'Server error updating event' });
  }
});

/**
 * PUT /api/events/:id/move
 * 
 * Move an event to a new date/time (used for drag & drop).
 * This is a specialized update endpoint optimized for calendar drag operations.
 * 
 * Protected route: requires valid JWT token
 */
router.put('/:id/move', async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.userId;
    const eventId = req.params.id;
    
    if (!userId) {
      res.status(401).json({ error: 'User not authenticated' });
      return;
    }

    const { start, end } = req.body;

    // Input validation
    if (!start || end === undefined) {
      res.status(400).json({ error: 'Start and end dates are required' });
      return;
    }

    // Read all events
    const events = await readEvents();
    
    // Find the event to update
    const eventIndex = events.findIndex(e => e.id === eventId);
    
    if (eventIndex === -1) {
      res.status(404).json({ error: 'Event not found' });
      return;
    }

    const event = events[eventIndex];

    // Verify ownership
    if (event.userId !== userId) {
      res.status(403).json({ error: 'You can only move your own events' });
      return;
    }

    // Update only start and end times
    events[eventIndex] = {
      ...event,
      start,
      end
    };

    // Save to file
    await writeEvents(events);

    res.json(events[eventIndex]);
  } catch (error) {
    console.error('Move event error:', error);
    res.status(500).json({ error: 'Server error moving event' });
  }
});

/**
 * DELETE /api/events/:id
 * 
 * Delete an event.
 * Only the owner of the event can delete it.
 * 
 * Protected route: requires valid JWT token
 */
router.delete('/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.userId;
    const eventId = req.params.id;
    
    if (!userId) {
      res.status(401).json({ error: 'User not authenticated' });
      return;
    }

    // Read all events
    const events = await readEvents();
    
    // Find the event to delete
    const event = events.find(e => e.id === eventId);
    
    if (!event) {
      res.status(404).json({ error: 'Event not found' });
      return;
    }

    // Verify ownership: only the event owner can delete
    if (event.userId !== userId) {
      res.status(403).json({ error: 'You can only delete your own events' });
      return;
    }

    // Filter out the event to delete
    const filteredEvents = events.filter(e => e.id !== eventId);

    // Save to file
    await writeEvents(filteredEvents);

    res.json({ message: 'Event deleted successfully' });
  } catch (error) {
    console.error('Delete event error:', error);
    res.status(500).json({ error: 'Server error deleting event' });
  }
});

export default router;
