# University Campus Management System

Full-stack MERN capstone application with role-based dashboards (Admin, Faculty, Student), JWT access/refresh authentication, MongoDB aggregation analytics, Node.js `EventEmitter` internal events, and real-time Socket.IO notifications.

## Completion Status
- [x] Phase 1: Project setup, Express server, MongoDB connection, Vite/Tailwind client
- [x] Phase 2: Mongoose models (`User`, `Student`, `Faculty`, `Course`, `Section`, `Enrollment`, `Attendance`, `Announcement`), validation & indexes
- [x] Phase 3: JWT access/refresh authentication, `bcryptjs` hashing, RBAC & validation middleware
- [x] Phase 4: Admin CRUD APIs for students, faculty, courses, sections, and enrollments
- [x] Phase 5: Faculty attendance marking & role-scoped announcements
- [x] Phase 6: Student portal APIs & subject-wise / low-attendance reports
- [x] Phase 7: MongoDB analytics aggregations, `EventEmitter` listeners & Socket.IO real-time notifications
- [x] Phase 8: Responsive React dashboards (Admin, Faculty, Student) + demo seed script
- [x] Phase 9: Postman collection (47 requests), edge-case validation & bug fixes
- [x] Phase 10: Complete API documentation, project report & final submission checks

## Tech Stack
- **Frontend:** React 19, Vite, Tailwind CSS, React Router, Axios, Lucide React, Socket.IO Client
- **Backend:** Node.js, Express, MongoDB, Mongoose, JWT, `bcryptjs`, Socket.IO, `dotenv`

## Quick Start
Requires **Node.js 20+** and a running local **MongoDB** instance.

```bash
# 1. Backend setup
cd server
cp .env.example .env
npm install
npm run seed          # wipes DB and loads demo data
npm run dev           # starts API + Socket.IO on http://localhost:5001

# 2. Frontend setup (new terminal)
cd client
npm install
npm run dev           # starts React app on http://localhost:5173
```

> **Note:** Default API port is `5001` (avoids macOS AirPlay on port `5000`). Vite proxies `/api` and `/socket.io` to `http://localhost:5001`.

## Demo Logins (after `npm run seed`)
Password for all demo accounts comes from `SEED_PASSWORD` in `server/.env` (default: `Password@123`).

| Role | Email | Notes |
|---|---|---|
| Admin | `admin@campus.edu` | Full access to CRUD, analytics & university announcements |
| Faculty | `anita.sharma@campus.edu` | Assigned to CS201-A & CS203-A |
| Student | `aarav@student.campus.edu` | Intentionally seeded with low attendance (<75%) to demonstrate warnings |

## Project Structure
```text
University Campus Management System/
├── client/                  # React + Vite + Tailwind frontend
│   └── src/
│       ├── components/      # Layout, ProtectedRoute, ResourcePage, UI kit & charts
│       ├── context/         # AuthContext, ToastContext, NotificationContext
│       ├── hooks/           # useFetch, useLiveReload
│       ├── pages/           # Login, Register, Announcements, admin/*, faculty/*, student/*
│       └── services/        # Axios instance with automatic JWT refresh
├── server/                  # Express + Mongoose backend
│   ├── config/              # Environment validation & MongoDB connection
│   ├── controllers/         # Route handlers
│   ├── events/              # EventEmitter listeners -> Socket.IO notifications
│   ├── middleware/          # auth (protect/authorize), validate, errorHandler, requestLogger
│   ├── models/              # 8 Mongoose models with validation & indexes
│   ├── routes/              # Modular Express routers
│   ├── seed/                # Demo data generator (npm run seed)
│   ├── services/            # Auth, profiles, attendance, announcements, reports, analytics
│   ├── sockets/             # Authenticated Socket.IO server & room management
│   └── utils/               # ApiError, apiResponse, asyncHandler, events, logger, tokens
├── postman/                 # Postman v2.1 test collection (10 folders, 47 requests)
└── docs/                    # API_DOCUMENTATION.md & PROJECT_REPORT.md
```

## Documentation & Deliverables
- **API Reference:** [docs/API_DOCUMENTATION.md](docs/API_DOCUMENTATION.md)
- **Project Report:** [docs/PROJECT_REPORT.md](docs/PROJECT_REPORT.md)
- **Postman Collection:** [postman/Campus_Management_System.postman_collection.json](postman/Campus_Management_System.postman_collection.json)
