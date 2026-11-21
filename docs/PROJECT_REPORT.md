# Project Report — University Campus Management System

## 1. Executive Summary
The **University Campus Management System** is a full-stack MERN capstone application built to centralize academic administration, attendance tracking, campus announcements, analytics, and real-time notifications for three roles: **Admin**, **Faculty**, and **Student**.

## 2. Technology Stack
- **Frontend:** React 19, Vite 6, Tailwind CSS 4, React Router 7, Axios, Lucide React, Socket.IO Client
- **Backend:** Node.js, Express 5, Mongoose 9, JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, `dotenv`, Socket.IO
- **Database:** MongoDB
- **Testing:** Postman v2.1 Collection + automated live API verification scripts

## 3. System Architecture
The codebase is split into two independent packages:
- `server/` — Layered MVC architecture (`config/`, `models/`, `services/`, `controllers/`, `routes/`, `middleware/`, `events/`, `sockets/`, `utils/`, `seed/`). Business logic lives in `services/`, HTTP handling in `controllers/`, and shared validation/auth/error handling in `middleware/`.
- `client/` — Modular React SPA (`context/`, `hooks/`, `services/`, `components/`, `pages/{admin,faculty,student}/`) communicating with the API via Vite's `/api` and `/socket.io` dev proxy.

## 4. Database Design & Indexing
Eight related Mongoose schemas model the domain:
1. **User** — Login credentials (`email`, bcrypt-hashed `password`), `role`, `isActive`, and SHA-256 `refreshTokenHash`.
2. **Student** — 1:1 with `User`, unique `rollNumber`, `department`, `semester`, contact info, `status`.
3. **Faculty** — 1:1 with `User`, unique `employeeId`, `department`, `designation`, `status`.
4. **Course** — Unique `code`, `title`, `department`, `credits`, `semester`, `isActive`.
5. **Section** — Course offering taught by one `Faculty`, unique `(course, name, academicYear)`, `capacity`, `room`, `schedule`.
6. **Enrollment** — Links `Student` to `Section` & `Course`, unique `(student, section)`, `status`.
7. **Attendance** — Per `(student, section, date)` (UTC day-normalized), `markedBy`, `status` (`present`/`absent`/`late`), `remarks`.
8. **Announcement** — `university`, `course`, or `section` scope with conditional target validation.

**Key Indexes:**
- Unique: `User.email`, `Student.rollNumber`, `Faculty.employeeId`, `Course.code`, `Section(course, name, academicYear)`, `Enrollment(student, section)`, `Attendance(student, section, date)` (enforces duplicate-attendance prevention at the database level).
- Query & Search: `Student(department, semester, status)`, `Section(faculty)`, `Attendance(student, course)`, `Announcement(scope/section/course, createdAt)`, and a text index on `Course(code, title)`.

## 5. Security & Role-Based Access Control (RBAC)
- **Password Hashing:** `bcryptjs` with 10 salt rounds in a Mongoose `pre('save')` hook; `password` and `refreshTokenHash` are excluded from queries and JSON serialization.
- **JWT Access & Refresh Tokens:** Short-lived access tokens (`15m`) and rotating refresh tokens (`7d`) stored only as SHA-256 hashes. Reusing an old refresh token or refreshing after logout returns `401`.
- **RBAC & Ownership Enforcement:** `protect` verifies JWTs and active account status; `authorize(...roles)` restricts routes by role. Additional ownership checks ensure faculty can only mark/edit attendance and publish announcements for their assigned sections, and students always resolve their own identity from the JWT.

## 6. MongoDB Aggregation Pipelines
Six aggregation pipelines power analytics and reporting:
1. `studentSummary` — Subject-wise attendance percentages and `<75%` flags for a student.
2. `lowAttendance` — Cross-collection `$lookup` report of students below a configurable threshold.
3. `enrollmentsByCourse` — Enrolled counts, section capacity totals, and fill rates per course.
4. `enrollmentsByDepartment` — Enrollments and unique student counts grouped by department.
5. `attendanceTrend` — Daily attendance percentages over the last *N* days.
6. `attendanceByCourse` — Average attendance percentage per course.

## 7. Event-Driven Architecture & Real-Time Notifications
- Controllers emit domain events (`announcement:created`, `attendance:marked`, `attendance:updated`, `enrollment:created`) on a shared Node.js `EventEmitter` (`server/utils/events.js`).
- `server/events/listeners.js` logs each event and dispatches targeted Socket.IO `notification` payloads to authenticated rooms (`user:<id>`, `role:<role>`, `section:<id>`, `course:<id>`).
- Newly enrolled connected students are dynamically joined to their new section/course rooms so notifications arrive immediately without reconnecting.

## 8. Frontend & User Experience
- Clean SaaS-style navy/blue/white interface built with Tailwind CSS and Lucide icons.
- Responsive sidebar (collapses to a mobile drawer), top navigation bar with live notification bell, toast alerts, and reusable `Async` loading/error/empty states.
- Separate protected dashboards and workflows for Admin (analytics charts + 5 CRUD modules), Faculty (section overview, bulk attendance roster, low-attendance report), and Student (attendance progress bars, course schedule, profile editor).

## 9. Testing & Quality Assurance
- End-to-end API tests verified all CRUD operations, JWT rotation, duplicate prevention, capacity checks, RBAC isolation, aggregation outputs, and Socket.IO room targeting.
- A 47-request Postman collection (`postman/Campus_Management_System.postman_collection.json`) provides repeatable manual and automated verification.
- Phase 9 hardening fixed invalid ObjectId aggregation handling, threshold validation, course-existence checks on announcements, enrollment capacity re-checks, and Socket.IO reconnect stability in React.

## 10. Future Enhancements
- Email/SMS alerts for students dropping below the 75% attendance threshold.
- CSV/PDF export for attendance registers and analytics reports.
- Exam grading and GPA tracking modules.
