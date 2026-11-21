# University Campus Management System

Full-stack MERN capstone: React + Vite + Tailwind (client), Express + MongoDB + Mongoose (server), JWT auth, Socket.IO.

## Status
- [x] Phase 1: project setup, Express server, MongoDB connection, folder structure
- [x] Phase 2: Mongoose models (User, Student, Faculty, Course, Section, Enrollment, Attendance, Announcement) with validation, relations and indexes
- [x] Phase 3: JWT access/refresh auth, bcrypt, RBAC middleware

## Setup
Requires Node 20+ and a running MongoDB.

```bash
# server
cd server && cp .env.example .env && npm install && npm run dev
# client (new terminal)
cd client && npm install && npm run dev
```

- API: http://localhost:5001/api/health
- Client: http://localhost:5173 (proxies `/api` to the server)

## Structure
`server/` config, controllers, models, routes, middleware, services, sockets, utils, seed · `client/` React app

## Data model
`User` (login, bcrypt password, role) → `Student` / `Faculty` profile (1:1). `Course` → `Section` (taught by a `Faculty`) → `Enrollment` (student in section) → `Attendance` (per student, section, day).
`Announcement` targets the whole university, a course or a section.

Key indexes: unique `user.email`, `student.rollNumber`, `faculty.employeeId`, `course.code`; unique compound `enrollment(student, section)`, `attendance(student, section, date)` (blocks duplicate attendance), `section(course, name, academicYear)`; plus filter indexes and a text index on course code/title.

## Auth API (`/api/auth`)
| Method | Path | Access | Notes |
|---|---|---|---|
| POST | /register | public | Student self-registration (name, email, password, rollNumber, department, semester) |
| POST | /login | public | Returns `accessToken` (15m) + `refreshToken` (7d) |
| POST | /refresh | public | Body `{refreshToken}`; rotates tokens, old refresh token is invalidated |
| POST | /logout | any user | Invalidates the refresh token |
| GET | /me | any user | Current user + profile |

Send `Authorization: Bearer <accessToken>`. Use `protect` and `authorize('admin', ...)` from `middleware/auth.js` on routes. Faculty/admin accounts are created by an admin (Phase 4/seed). Set `JWT_*` secrets in `server/.env`.
