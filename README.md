# Calendar App - Full-Stack Implementation

A complete full-stack Calendar App built with React (TypeScript) frontend and Node.js (Express) backend. This project is designed for classroom demonstration with clean, heavily commented code.

## 🚀 Features

### 1. Authentication System
- **User Registration**: Sign up with email and password (hashed with bcrypt)
- **User Login**: JWT-based authentication with secure token storage
- **Guest Mode**: Use the app without registration (localStorage-based storage)
- **Protected Routes**: Dashboard and API endpoints require authentication

### 2. Calendar & Event Management
- **FullCalendar Integration**: Month, Week, Day, and List views
- **Create Events**: Click on any date to add a new event
- **Edit Events**: Click on existing events to modify them
- **Delete Events**: Remove events with confirmation
- **Drag & Drop**: Move events by dragging them to new dates/times
- **Event Details**: Title, date/time, all-day toggle, location, category, and color

### 3. Quick Add (Natural Language Input)
- **Natural Language Parsing**: Type events in plain text
- **Batch Creation**: Add multiple events at once (separated by newlines)
- **Smart Date Parsing**: Supports formats like "Meeting March 6 14:00-16:00"
- **Auto-navigation**: Calendar navigates to the first added event's date

### 4. Static Read-Only Events
- **Chinese National Holidays (2025-2026)**: Spring Festival, Qingming, Labour Day, Dragon Boat, Mid-Autumn, National Day
- **CUHK-Shenzhen Academic Calendar (2025-2026)**: Term dates, add/drop period, examinations, graduation
- **Visual Distinction**: Orange background for holidays, teal for academic events

## 🛠️ Tech Stack

### Frontend
- **React 18**: UI library with hooks for state management
- **TypeScript**: Type-safe development
- **Vite**: Fast build tool and dev server
- **TailwindCSS**: Utility-first CSS framework
- **FullCalendar React**: Calendar component library
- **Axios**: HTTP client for API requests
- **React Router**: Client-side routing

### Backend
- **Node.js**: JavaScript runtime
- **Express**: Web application framework
- **TypeScript**: Type-safe development
- **bcryptjs**: Password hashing
- **jsonwebtoken**: JWT token generation and verification
- **CORS**: Cross-Origin Resource Sharing

### Storage
- **JSON Files**: File-based storage (users.json, events.json)
- **localStorage**: Guest mode event storage in browser

## 📁 Project Structure

```
/Users/yuiqin/Desktop/Demo/2/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # React components
│   │   │   ├── EventModal.tsx      # Event creation/editing modal
│   │   │   └── QuickAdd.tsx        # Natural language quick add
│   │   ├── pages/          # Page components
│   │   │   ├── Login.tsx           # Login page
│   │   │   ├── Register.tsx       # Registration page
│   │   │   └── Dashboard.tsx       # Main calendar dashboard
│   │   ├── services/       # API and storage services
│   │   │   ├── api.ts              # Backend API calls
│   │   │   └── guestStorage.ts     # localStorage operations
│   │   ├── types/          # TypeScript type definitions
│   │   │   └── index.ts            # Shared interfaces
│   │   ├── utils/          # Utility functions
│   │   │   └── eventParser.ts      # Natural language parser
│   │   ├── static/         # Static event data
│   │   │   └── staticEvents.ts     # Holidays and academic calendar
│   │   ├── App.tsx         # Root component with routing
│   │   ├── main.tsx        # Application entry point
│   │   └── index.css       # Global styles
│   ├── package.json        # Frontend dependencies
│   ├── vite.config.ts      # Vite configuration
│   └── tailwind.config.js  # TailwindCSS configuration
├── server/                 # Express backend
│   ├── src/
│   │   ├── routes/        # API route handlers
│   │   │   ├── auth.ts             # Authentication endpoints
│   │   │   └── events.ts           # Event CRUD endpoints
│   │   ├── middleware/    # Custom middleware
│   │   │   └── auth.ts             # JWT authentication middleware
│   │   ├── data/          # JSON storage files
│   │   │   ├── users.json          # User accounts
│   │   │   └── events.json         # User events
│   │   ├── types.ts        # TypeScript types
│   │   └── index.ts        # Server entry point
│   ├── .env               # Environment variables
│   └── package.json        # Backend dependencies
├── package.json            # Root workspace file
└── README.md              # This file
```

## 🚀 Getting Started

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn

### Installation

1. **Clone the repository** (or navigate to the project folder):
   ```bash
   cd /Users/yuiqin/Desktop/Demo/2
   ```

2. **Install root dependencies**:
   ```bash
   npm install
   ```

3. **Install server dependencies**:
   ```bash
   cd server
   npm install
   cd ..
   ```

4. **Install client dependencies**:
   ```bash
   cd client
   npm install
   cd ..
   ```

### Running the Application

Start both frontend and backend in one terminal:
```bash
npm run dev
```

Or run them separately:

**Backend (Terminal 1):**
```bash
cd server
npm run dev
```
Server runs on http://localhost:3001

**Frontend (Terminal 2):**
```bash
cd client
npm run dev
```
Frontend runs on http://localhost:3000

### Building for Production

**Build frontend**:
```bash
cd client
npm run build
```

The built files will be in `client/dist/`

## 📚 API Documentation

### Authentication Endpoints

#### POST /api/auth/register
Register a new user account.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "token": "jwt_token_here",
  "user": {
    "id": "user_id",
    "email": "user@example.com"
  }
}
```

#### POST /api/auth/login
Authenticate a user and receive a JWT token.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "token": "jwt_token_here",
  "user": {
    "id": "user_id",
    "email": "user@example.com"
  }
}
```

### Event Endpoints (Protected)

All event endpoints require a valid JWT token in the Authorization header:
```
Authorization: Bearer <token>
```

#### GET /api/events
Fetch all events for the authenticated user.

**Response:**
```json
[
  {
    "id": "event_id",
    "userId": "user_id",
    "title": "Meeting",
    "start": "2025-03-06T14:00:00Z",
    "end": "2025-03-06T16:00:00Z",
    "allDay": false,
    "location": "Room 101",
    "category": "Work",
    "color": "#3b82f6"
  }
]
```

#### POST /api/events
Create a new event.

**Request Body:**
```json
{
  "title": "Meeting",
  "start": "2025-03-06T14:00:00Z",
  "end": "2025-03-06T16:00:00Z",
  "allDay": false,
  "location": "Room 101",
  "category": "Work",
  "color": "#3b82f6"
}
```

#### PUT /api/events/:id
Update an existing event.

**Request Body:** Same as POST /api/events

#### PUT /api/events/:id/move
Move an event to a new date/time (drag & drop).

**Request Body:**
```json
{
  "start": "2025-03-07T14:00:00Z",
  "end": "2025-03-07T16:00:00Z"
}
```

#### DELETE /api/events/:id
Delete an event.

**Response:**
```json
{
  "message": "Event deleted successfully"
}
```

## 🎓 Educational Comments

The codebase includes extensive comments explaining:
- **Component Structure**: How React components are organized
- **State Management**: Using React hooks for local state
- **API Integration**: How frontend communicates with backend
- **Authentication Flow**: JWT-based authentication process
- **Event Handling**: Calendar interactions and form submissions
- **Type Safety**: TypeScript interfaces and type definitions
- **Storage Patterns**: File-based JSON storage vs localStorage
- **Middleware**: JWT verification in Express routes
- **Parsing Logic**: Natural language event parsing

## 🔐 Security Considerations

### Current Implementation (Educational)
- Password hashing with bcrypt (10 salt rounds)
- JWT token authentication with 7-day expiration
- Environment variables for sensitive data (JWT_SECRET)
- CORS enabled for development
- File-based JSON storage

### Production Recommendations
- Use environment-specific configuration
- Implement rate limiting on API endpoints
- Add input validation and sanitization
- Use HTTPS in production
- Store data in a proper database (PostgreSQL, MongoDB)
- Implement refresh token rotation
- Add password reset functionality
- Enable helmet.js security headers
- Implement CSRF protection
- Add logging and monitoring

## 📝 Natural Language Examples

The Quick Add feature supports various natural language formats:

```
Meeting March 6 14:00-16:00
Review May 20
Lunch 25 March 12:00
Workshop 10 April 9:00-17:00
Conference 15 June 10am-4pm
Birthday Party December 25
Team Standup at 9am tomorrow
```

## 🎨 Color System

- **Primary Blue**: `#3b82f6` - Main UI elements
- **Holiday Orange**: `#f97316` - Chinese national holidays
- **Academic Teal**: `#14b8a6` - Academic calendar events
- **Error Red**: `#ef4444` - Error messages and destructive actions
- **Success Green**: `#22c55e` - Success messages

## 🤝 Contributing

This project is designed for educational purposes. Key learning points:
- Full-stack development patterns
- RESTful API design
- State management in React
- Authentication and authorization
- Natural language parsing
- Calendar integration

## 📄 License

MIT License - Feel free to use this project for learning and demonstration purposes.

## 🙏 Acknowledgments

- FullCalendar team for the excellent calendar library
- React and TypeScript communities for great documentation
- TailwindCSS for the utility-first CSS framework
