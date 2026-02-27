/**
 * Event Modal Component
 * 
 * This modal allows users to create or edit calendar events.
 * Features:
 * - Create new events when clicking on a date
 * - Edit existing events when clicking on an event
 * - Form fields: title, date/time, all-day toggle, location, category, color
 * - Save and delete actions
 */

import { useState, useEffect } from 'react';
import FullCalendar from '@fullcalendar/react';
import { CalendarEvent, EventFormData } from '../types';

interface EventModalProps {
  // FullCalendar API instance (for refreshing the calendar)
  calendarRef: React.RefObject<FullCalendar>;
  
  // Event to edit (null if creating new)
  event: CalendarEvent | null;
  
  // Initial start date for new events
  initialDate?: Date;
  
  // Close modal callback
  onClose: () => void;
  
  // Save event callback
  onSave: (data: EventFormData) => Promise<void>;
  
  // Delete event callback (only for edit mode)
  onDelete?: () => Promise<void>;
}

const EventModal = ({
  calendarRef,
  event,
  initialDate,
  onClose,
  onSave,
  onDelete
}: EventModalProps) => {
  const isEditMode = event !== null;
  
  // Form state
  const [title, setTitle] = useState('');
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [allDay, setAllDay] = useState(true);
  const [location, setLocation] = useState('');
  const [category, setCategory] = useState('');
  const [color, setColor] = useState('#3b82f6');
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  // Initialize form based on props
  useEffect(() => {
    if (event) {
      // Edit mode: populate with existing event data
      setTitle(event.title);
      setStart(event.start);
      setEnd(event.end);
      setAllDay(event.allDay);
      setLocation(event.location || '');
      setCategory(event.category || '');
      setColor(event.color || '#3b82f6');
    } else if (initialDate) {
      // Create mode: set initial date
      const dateStr = initialDate.toISOString().slice(0, 16); // Format: YYYY-MM-DDTHH:mm
      setStart(dateStr);
      
      // Set end time to 1 hour later for timed events, or same day for all-day
      const endDate = new Date(initialDate);
      if (!allDay) {
        endDate.setHours(endDate.getHours() + 1);
      }
      const endDateStr = endDate.toISOString().slice(0, 16);
      setEnd(endDateStr);
    }
  }, [event, initialDate, allDay]);

  /**
   * Handle all-day toggle
   * Adjusts date format when switching between all-day and timed events
   */
  const handleAllDayChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newAllDay = e.target.checked;
    setAllDay(newAllDay);
    
    // Adjust date format based on all-day setting
    if (newAllDay) {
      // Switch to all-day: use date-only format
      const startDate = start ? new Date(start) : new Date();
      const endDate = end ? new Date(end) : new Date();
      setStart(startDate.toISOString().split('T')[0]);
      setEnd(endDate.toISOString().split('T')[0]);
    } else {
      // Switch to timed: add time portion
      const startDate = start ? new Date(start + 'T09:00') : new Date();
      const endDate = end ? new Date(end + 'T10:00') : new Date();
      startDate.setHours(startDate.getHours() + 1);
      endDate.setHours(endDate.getHours() + 2);
      setStart(startDate.toISOString().slice(0, 16));
      setEnd(endDate.toISOString().slice(0, 16));
    }
  };

  /**
   * Handle form submission
   * Validates input and calls the onSave callback
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    // Validation
    if (!title.trim()) {
      setError('Please enter a title');
      return;
    }
    
    if (!start || !end) {
      setError('Please enter start and end dates');
      return;
    }
    
    // Format dates for FullCalendar
    // All-day events use date-only format (YYYY-MM-DD)
    // Timed events use ISO format (YYYY-MM-DDTHH:mm:ssZ)
    const formattedStart = allDay 
      ? start.split('T')[0]
      : new Date(start).toISOString();
    const formattedEnd = allDay 
      ? end.split('T')[0]
      : new Date(end).toISOString();

    // Prepare event data
    const eventData: EventFormData = {
      title: title.trim(),
      start: formattedStart,
      end: formattedEnd,
      allDay,
      location: location.trim() || undefined,
      category: category.trim() || undefined,
      color
    };

    setIsSaving(true);
    
    try {
      await onSave(eventData);
      
      // Refresh calendar to show changes
      if (calendarRef.current) {
        calendarRef.current.getApi().refetchEvents();
      }
      
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to save event');
    } finally {
      setIsSaving(false);
    }
  };

  /**
   * Handle delete button click
   */
  const handleDelete = async () => {
    if (!onDelete || !event) return;
    
    if (!window.confirm('Are you sure you want to delete this event?')) {
      return;
    }

    try {
      await onDelete();
      
      // Refresh calendar
      if (calendarRef.current) {
        calendarRef.current.getApi().refetchEvents();
      }
      
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to delete event');
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 animate-fade-in">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-md">
        {/* Header */}
        <div className="p-6 border-b border-slate-200">
          <h2 className="text-xl font-semibold text-slate-900">
            {isEditMode ? 'Edit Event' : 'New Event'}
          </h2>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Error message */}
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
              {error}
            </div>
          )}

          {/* Title */}
          <div>
            <label htmlFor="title" className="block text-sm font-medium text-slate-700 mb-2">
              Title *
            </label>
            <input
              id="title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="input"
              placeholder="Event title"
              autoFocus
            />
          </div>

          {/* All-day toggle */}
          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="allDay"
              checked={allDay}
              onChange={handleAllDayChange}
              className="w-4 h-4 text-primary-600 rounded focus:ring-primary-500"
            />
            <label htmlFor="allDay" className="text-sm font-medium text-slate-700">
              All day
            </label>
          </div>

          {/* Start date/time */}
          <div>
            <label htmlFor="start" className="block text-sm font-medium text-slate-700 mb-2">
              Start *
            </label>
            <input
              id="start"
              type={allDay ? 'date' : 'datetime-local'}
              value={start}
              onChange={(e) => setStart(e.target.value)}
              className="input"
            />
          </div>

          {/* End date/time */}
          <div>
            <label htmlFor="end" className="block text-sm font-medium text-slate-700 mb-2">
              End *
            </label>
            <input
              id="end"
              type={allDay ? 'date' : 'datetime-local'}
              value={end}
              onChange={(e) => setEnd(e.target.value)}
              className="input"
            />
          </div>

          {/* Location */}
          <div>
            <label htmlFor="location" className="block text-sm font-medium text-slate-700 mb-2">
              Location
            </label>
            <input
              id="location"
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="input"
              placeholder="Add location"
            />
          </div>

          {/* Category */}
          <div>
            <label htmlFor="category" className="block text-sm font-medium text-slate-700 mb-2">
              Category
            </label>
            <input
              id="category"
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="input"
              placeholder="Add category"
            />
          </div>

          {/* Color */}
          <div>
            <label htmlFor="color" className="block text-sm font-medium text-slate-700 mb-2">
              Color
            </label>
            <div className="flex items-center gap-3">
              <input
                id="color"
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="w-12 h-12 rounded cursor-pointer border border-slate-300"
              />
              <span className="text-sm text-slate-600">{color}</span>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="btn btn-secondary flex-1"
              disabled={isSaving}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary flex-1"
              disabled={isSaving}
            >
              {isSaving ? 'Saving...' : isEditMode ? 'Update' : 'Create'}
            </button>
          </div>

          {/* Delete button (edit mode only) */}
          {isEditMode && onDelete && (
            <button
              type="button"
              onClick={handleDelete}
              className="btn btn-danger w-full mt-3"
            >
              Delete Event
            </button>
          )}
        </form>
      </div>
    </div>
  );
};

export default EventModal;
