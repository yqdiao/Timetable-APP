/**
 * Dashboard Page Component
 * 
 * This is the main calendar view after login.
 * Features:
 * - FullCalendar with Month, Week, Day, and List views
 * - Create, read, update, delete events
 * - Drag and drop to move events
 * - User info and logout
 */

import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import listPlugin from '@fullcalendar/list';
import interactionPlugin from '@fullcalendar/interaction';
import { getEvents, createEvent, updateEvent, deleteEvent, moveEvent } from '../services/api';
import {
  getGuestEvents,
  createGuestEvent,
  updateGuestEvent,
  deleteGuestEvent,
  moveGuestEvent
} from '../services/guestStorage';
import { CalendarEvent, EventFormData, User, StaticEvent } from '../types';
import EventModal from '../components/EventModal';
import QuickAdd from '../components/QuickAdd';
import NewYearDecoration from '../components/NewYearDecoration';
import { allStaticEvents } from '../static/staticEvents';
import { LogOut, User as UserIcon } from 'lucide-react';

const Dashboard = () => {
  const navigate = useNavigate();
  const calendarRef = useRef<FullCalendar>(null);

  // State
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [isGuestMode, setIsGuestMode] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);
  const [initialDate, setInitialDate] = useState<Date | undefined>();
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Check authentication and load user
  useEffect(() => {
    const token = localStorage.getItem('token');
    const guestMode = localStorage.getItem('guestMode');
    const userStr = localStorage.getItem('user');

    if (!token && !guestMode) {
      navigate('/login');
      return;
    }

    // Determine if user is in guest mode
    setIsGuestMode(!!guestMode);

    if (userStr) {
      setUser(JSON.parse(userStr));
    }

    loadEvents();
  }, [navigate]);

  /**
   * Load events from the server (authenticated) or localStorage (guest mode)
   */
  const loadEvents = async () => {
    try {
      setIsLoading(true);
      
      if (isGuestMode) {
        // Guest mode: load from localStorage
        const eventsData = getGuestEvents();
        setEvents(eventsData);
      } else {
        // Authenticated mode: load from server
        const eventsData = await getEvents();
        setEvents(eventsData);
      }
    } catch (error) {
      console.error('Error loading events:', error);
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Handle clicking on a date (create new event)
   */
  const handleDateClick = (info: any) => {
    setSelectedEvent(null);
    setInitialDate(info.date);
    setIsModalOpen(true);
  };

  /**
   * Handle clicking on an event (edit existing event)
   */
  const handleEventClick = (info: any) => {
    const event = events.find(e => e.id === info.event.id);
    if (event) {
      setSelectedEvent(event);
      setIsModalOpen(true);
    }
  };

  /**
   * Handle saving an event (create or update)
   * Uses API for authenticated users, localStorage for guests
   */
  const handleSaveEvent = async (data: EventFormData) => {
    if (selectedEvent) {
      // Update existing event
      let updatedEvent: CalendarEvent;
      
      if (isGuestMode) {
        updatedEvent = updateGuestEvent(selectedEvent.id, data);
      } else {
        updatedEvent = await updateEvent(selectedEvent.id, data);
      }
      
      const updatedEvents = events.map(e =>
        e.id === selectedEvent.id ? updatedEvent : e
      );
      setEvents(updatedEvents);
    } else {
      // Create new event
      let newEvent: CalendarEvent;
      
      if (isGuestMode) {
        newEvent = createGuestEvent(data);
      } else {
        newEvent = await createEvent(data);
      }
      
      setEvents([...events, newEvent]);
    }
    setIsModalOpen(false);
  };

  /**
   * Handle deleting an event
   * Uses API for authenticated users, localStorage for guests
   */
  const handleDeleteEvent = async () => {
    if (!selectedEvent) return;
    
    if (isGuestMode) {
      deleteGuestEvent(selectedEvent.id);
    } else {
      await deleteEvent(selectedEvent.id);
    }
    
    setEvents(events.filter(e => e.id !== selectedEvent.id));
    setIsModalOpen(false);
  };

  /**
   * Handle dragging an event to a new date/time
   * Uses API for authenticated users, localStorage for guests
   */
  const handleEventDrop = async (info: any) => {
    const eventId = info.event.id;
    const start = info.event.start.toISOString();
    const end = info.event.end ? info.event.end.toISOString() : start;

    try {
      if (isGuestMode) {
        moveGuestEvent(eventId, start, end);
      } else {
        await moveEvent(eventId, start, end);
      }
      
      // Update local state
      const updatedEvents = events.map(e =>
        e.id === eventId ? { ...e, start, end } : e
      );
      setEvents(updatedEvents);
    } catch (error) {
      // Revert the drop if operation fails
      info.revert();
      console.error('Error moving event:', error);
    }
  };

  /**
   * Handle logout
   */
  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('guestMode');
    navigate('/login');
  };

  /**
   * Handle adding multiple events from Quick Add
   */
  const handleAddMultipleEvents = async (eventDataList: EventFormData[]) => {
    const newEvents: CalendarEvent[] = [];
    
    for (const eventData of eventDataList) {
      let newEvent: CalendarEvent;
      
      if (isGuestMode) {
        newEvent = createGuestEvent(eventData);
      } else {
        newEvent = await createEvent(eventData);
      }
      
      newEvents.push(newEvent);
    }
    
    setEvents([...events, ...newEvents]);
    
    // Refresh calendar
    if (calendarRef.current) {
      calendarRef.current.getApi().refetchEvents();
    }
  };

  /**
   * Handle navigating to a specific date
   */
  const handleNavigateToDate = (date: Date) => {
    if (calendarRef.current) {
      calendarRef.current.getApi().gotoDate(date);
    }
  };

  /**
   * Convert CalendarEvent to FullCalendar event format
   */
  const userEvents = events.map(event => ({
    id: event.id,
    title: event.title,
    start: event.start,
    end: event.end,
    allDay: event.allDay,
    backgroundColor: event.color || '#3b82f6',
    borderColor: event.color || '#3b82f6',
    editable: true,  // User events are editable
    extendedProps: {
      location: event.location,
      category: event.category
    }
  }));

  /**
   * Combine user events with static events
   * Static events are read-only and have background colors
   */
  const staticEventsFormatted = allStaticEvents.map(event => ({
    id: event.id,
    title: event.title,
    start: event.start,
    end: event.end,
    allDay: event.allDay,
    display: event.display,
    backgroundColor: event.backgroundColor,
    editable: false,  // Static events cannot be edited
    className: event.type === 'holiday' ? 'static-holiday' : 'static-academic'
  }));

  const calendarEvents = [...userEvents, ...staticEventsFormatted];

  return (
    <div className="min-h-screen">
      {/* New Year Decorations */}
      <NewYearDecoration />

      {/* Header */}
      <header className="bg-white shadow-sm border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">🐴 Calendar App</h1>
            {user && (
              <p className="text-sm text-slate-600 mt-1">
                {user.email}
                {isGuestMode && (
                  <span className="ml-2 px-2 py-0.5 bg-slate-200 text-slate-600 text-xs rounded-full">
                    Guest
                  </span>
                )}
              </p>
            )}
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-4 py-2 text-slate-700 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <LogOut className="w-5 h-5" />
            Logout
          </button>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {isLoading ? (
          <div className="flex items-center justify-center h-96">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Calendar */}
            <div className="lg:col-span-2 card">
              <FullCalendar
                ref={calendarRef}
                plugins={[dayGridPlugin, timeGridPlugin, listPlugin, interactionPlugin]}
                initialView="dayGridMonth"
                headerToolbar={{
                  left: 'prev,next today',
                  center: 'title',
                  right: 'dayGridMonth,timeGridWeek,timeGridDay,listWeek'
                }}
                events={calendarEvents}
                editable={true}
                selectable={true}
                selectMirror={true}
                dayMaxEvents={true}
                dateClick={handleDateClick}
                eventClick={handleEventClick}
                eventDrop={handleEventDrop}
                height="auto"
                themeSystem="standard"
              />
            </div>

            {/* Sidebar with Quick Add */}
            <div className="space-y-6">
              <QuickAdd
                onAddEvents={handleAddMultipleEvents}
                onNavigateToDate={handleNavigateToDate}
              />
            </div>
          </div>
        )}
      </main>

      {/* Event Modal */}
      {isModalOpen && (
        <EventModal
          calendarRef={calendarRef}
          event={selectedEvent}
          initialDate={initialDate}
          onClose={() => setIsModalOpen(false)}
          onSave={handleSaveEvent}
          onDelete={selectedEvent ? handleDeleteEvent : undefined}
        />
      )}
    </div>
  );
};

export default Dashboard;
