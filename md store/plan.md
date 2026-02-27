## Product Overview

A full-stack Calendar App for classroom demonstration, featuring a React (TypeScript) frontend and Node.js (Express) backend with file-based JSON storage. Includes authentication, FullCalendar integration, natural language quick-add, and static read-only events.

## Core Features

### 1. Authentication & Basic Setup

- **Register**: POST /api/auth/register - accepts email and password; hash password with bcrypt
- **Login**: POST /api/auth/login - verifies credentials and returns a JWT
- **Protected Routes**: Dashboard only accessible with valid JWT
- **Guest Mode**: "Continue as Guest" button - events stored in localStorage (no server calls)
- **Frontend Pages**: Login, Register, Dashboard
- **Backend Config**: Load PORT and JWT_SECRET from server/.env file

### 2. Calendar & Event Management

- FullCalendar integration with Month, Week, Day, and List views
- **Create Event**: Click on date → modal form (title, start, end, allDay, location, category, color)
- **Read Events**: GET /api/events (JWT protected) or localStorage for guests
- **Update Event**: Click event → modal with pre-filled data → PUT /api/events/:id
- **Delete Event**: Button inside modal → DELETE /api/events/:id
- **Drag & Drop**: Move events on calendar → PUT /api/events/:id/move

### 3. Quick Add (Natural Language Input)

- Textarea for bulk event creation (separated by newlines or semicolons)
- Parser extracts: title, date (e.g., "March 6", "6 March"), time (e.g., "14:00-16:00", "at 9:00")
- Supported formats:
  - `Meeting March 6 14:00-16:00`
  - `Review May 20`
  - `Lunch 25 March 12:00`
  - `Workshop 10 April 9:00-17:00`
- Success/error toasts for each parsed event
- Auto-navigate to first added event's date

### 4. Static Read-Only Events

- **Chinese National Holidays (2025-2026)**:
  - Spring Festival (late Jan/early Feb)
  - Qingming (Apr 4-6)
  - Labour Day (May 1-3)
  - Dragon Boat (June)
  - Mid-Autumn & National Day (Oct 1-7)
- **CUHK-Shenzhen Academic Calendar (2025-2026)**:
  - Term 1 start, add-drop period, last teaching day
  - Examinations, graduation ceremony, summer term
- Distinct background colors: orange (holidays), teal (academic)
- Always visible, cannot be edited or deleted

## Technical Requirements

- Clean, heavily commented code suitable for classroom teaching
- File-based JSON storage (users.json, events.json)
- RESTful API communication between frontend and backend

## Tech Stack

- **Frontend**: React 18 + TypeScript + Vite + TailwindCSS
- **Backend**: Node.js + Express + TypeScript
- **Storage**: File-based JSON (users.json, events.json)
- **HTTP Client**: Axios
- **Authentication**: bcrypt, jsonwebtoken
- **Calendar**: @fullcalendar/react
- **Icons**: react-icons, lucide-react

## Architecture

### System Architecture

- Client-Server architecture with REST API
- Frontend: Single Page Application (SPA)
- Backend: Express REST API serving JSON data

### Directory Structure

```
/Users/yuiqin/Desktop/Demo/2/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # React components (Calendar, EventModal, etc.)
│   │   ├── pages/          # Login, Register, Dashboard
│   │   ├── types/          # TypeScript interfaces
│   │   ├── services/       # API service layer
│   │   ├── utils/         # Parser utilities
│   │   ├── static/         # Static read-only events
│   │   ├── App.tsx
│   │   └── main.tsx
│   └── package.json
├── server/                 # Express backend
│   ├── src/
│   │   ├── routes/        # API routes (auth, events)
│   │   ├── middleware/    # JWT auth middleware
│   │   ├── data/          # JSON storage (users.json, events.json)
│   │   └── index.ts
│   └── .env               # Environment variables
└── package.json            # Root workspace
```

### Data Models

```typescript
// User model
interface User {
  id: string;
  email: string;
  password: string; // hashed
}

// Event model
interface CalendarEvent {
  id: string;
  userId: string;  // for authenticated users
  title: string;
  start: string;   // ISO date string
  end: string;     // ISO date string
  allDay: boolean;
  location?: string;
  category?: string;
  color?: string;
}

// Static event model
interface StaticEvent {
  id: string;
  title: string;
  start: string;
  end: string;
  allDay: boolean;
  type: 'holiday' | 'academic';
  display: 'background';
}
```

## Design Approach

Modern, premium UI suitable for classroom demonstration with rich aesthetics and smooth animations.

## Layout

- **Login/Register Pages**: Clean forms with error handling
- **Dashboard**: FullCalendar with toolbar, quick-add panel, event modal
- **Header**: App title, user info, logout button

## Visual Style design

- Modern with gradients and micro-animations
- Card-based layout for entries
- Distinct colors for event types
- Responsive grid for calendar display
- All text in English
