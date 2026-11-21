# University Campus Management System

Full-stack MERN capstone: React + Vite + Tailwind (client), Express + MongoDB + Mongoose (server), JWT auth, Socket.IO.

## Status
- [x] Phase 1: project setup, Express server, MongoDB connection, folder structure
- [x] Phase 2: Mongoose models (User, Student, Faculty, Course, Section, Enrollment, Attendance, Announcement) with validation, relations and indexes
- [x] Phase 3: JWT access/refresh auth, bcrypt, RBAC middleware
- [x] Phase 4: admin CRUD for students, faculty, courses, sections, enrollments
- [x] Phase 5: faculty attendance and announcements
- [x] Phase 6: student dashboard APIs and attendance reports
- [x] Phase 7: analytics aggregations, EventEmitter, Socket.IO notifications
- [x] Phase 8: React frontend (admin/faculty/student dashboards) + seed script
- [x] Phase 9: Postman collection, edge-case validation and bug fixes

## Setup
Requires Node 20+ and a running MongoDB.

```bash
# server
cd server && cp .env.example .env && npm install && npm run dev
# load demo data (wipes the database!)
cd server && npm run seed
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

## Admin API (all need `Authorization: Bearer <token>`)
Every resource supports `GET /` (list), `POST /`, `GET /:id`, `PUT /:id`, `DELETE /:id`. Lists accept `page`, `limit` (max 100) and return `meta: {page, limit, total, pages}`.

| Base path | Access | List filters |
|---|---|---|
| `/api/students` | admin | `q` (name/email/roll), `department`, `semester`, `status` |
| `/api/faculty` | admin | `q`, `department`, `designation`, `status`; extra `GET /:id/assignments` |
| `/api/courses` | read: any user, write: admin | `q` (code/title), `department`, `semester`, `isActive` |
| `/api/sections` | admin | `course`, `faculty`, `academicYear` |
| `/api/enrollments` | admin | `student`, `section`, `course`, `status` (PUT only changes `status`) |

Rules: creating a student/faculty creates the login account too; duplicate roll/email/code → 409; enrolling checks capacity and duplicates; deleting a course/section/faculty that is still referenced → 409; deleting a student cascades to their enrollments and attendance.

## Attendance & Announcements API
**Attendance** (`/api/attendance`, admin + faculty; faculty limited to their assigned sections, otherwise 403)
- `GET /my-sections` – faculty's sections with enrolled counts
- `GET /sections/:sectionId/roster?date=YYYY-MM-DD` – enrolled students and their status for the day
- `POST /` – `{section, date, records:[{student, status: present|absent|late, remarks}]}`; only enrolled students, no future dates, **duplicates return 409** (unique index on student+section+date)
- `GET /` – filters `section, course, student, status, date, from, to`, paginated
- `PUT /:id`, `DELETE /:id` – edit/remove a record

**Announcements** (`/api/announcements`)
- `GET /`, `GET /:id` – any user; each sees only university announcements plus those for their own courses/sections
- `POST /` – `{title, message, scope: university|course|section, course?, section?}`; admin anywhere, faculty only for courses/sections they teach
- `PUT /:id`, `DELETE /:id` – admin or the author

## Student & Reports API
**Student portal** (`/api/student`, role `student` only; identity always comes from the token, so students cannot read other students' data)
- `GET /dashboard` – enrolled count, overall attendance %, low-attendance subjects, recent announcements
- `GET|PUT /profile` – view profile; edit `phone`, `address`, `dateOfBirth` only
- `GET /courses` – enrolled courses with section, schedule, faculty
- `GET /attendance` – own records; filters `course, status, from, to, page, limit`
- `GET /attendance/summary` – subject-wise percentages (aggregation pipeline)

**Reports** (admin + faculty; faculty limited to own sections)
- `GET /api/attendance/reports/low?threshold=75&course=&section=` – students below the threshold per course (aggregation pipeline)
- `GET /api/attendance/students/:studentId/summary` – one student's subject-wise percentages

Attendance % = (present + late) / total classes × 100. Default low-attendance threshold: 75%.

## Analytics API (`/api/analytics`)
Admin: `GET /dashboard`, `/enrollments-by-course`, `/enrollments-by-department`, `/attendance-by-course`, `/attendance-trend?days=30`. Faculty: `GET /faculty-dashboard`. All are MongoDB aggregation pipelines (`services/analyticsService.js`, `services/reportService.js`).

## Events & real-time notifications
- Controllers emit events on a shared Node `EventEmitter` (`utils/events.js`): `announcement:created`, `attendance:marked`, `attendance:updated`, `enrollment:created`.
- `events/listeners.js` logs them and pushes Socket.IO `notification` messages (`{type, title, message, data, createdAt}`).
- Connect with `io(SERVER_URL, { auth: { token: accessToken } })`; invalid tokens are rejected. Rooms: `user:<id>`, `role:<role>`, `section:<id>`, `course:<id>` so users only receive what concerns them (university announcements go to everyone, section/course ones to members, attendance changes to the student concerned).

## Seed data & demo logins
`cd server && npm run seed` wipes the database and loads demo data (4 faculty, 20 students, 6 courses, 7 sections, 80 enrollments, 1600 attendance records, announcements). Password for all demo accounts is `SEED_PASSWORD` from `server/.env` (default `Password@123`).

| Role | Email |
|---|---|
| Admin | admin@campus.edu |
| Faculty | anita.sharma@campus.edu |
| Student | aarav@student.campus.edu (every 5th student, e.g. Aarav, has low attendance on purpose) |

## Frontend (`client/`)
React + Vite + Tailwind + Lucide. Routes are protected by role (`/admin/*`, `/faculty/*`, `/student/*`); the API enforces the same rules. Access tokens refresh automatically on 401. A Socket.IO connection delivers live notifications (bell icon + toast) and refreshes the dashboards.

## Postman Testing
Import `postman/Campus_Management_System.postman_collection.json` into Postman (10 folders, 47 requests with built-in test assertions and automatic token/ID capture). Set `baseUrl` if you change the port (default `http://localhost:5001/api`).
