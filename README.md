# University Campus Management System

Full-stack MERN capstone: React + Vite + Tailwind (client), Express + MongoDB + Mongoose (server), JWT auth, Socket.IO.

## Status
- [x] Phase 1: project setup, Express server, MongoDB connection, folder structure
- [x] Phase 2: Mongoose models (User, Student, Faculty, Course, Section, Enrollment, Attendance, Announcement) with validation, relations and indexes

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
