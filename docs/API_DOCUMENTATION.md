# API Documentation — University Campus Management System

Base URL: `http://localhost:5001/api`

## Conventions

- **Authentication:** Send `Authorization: Bearer <accessToken>` on protected routes.
- **Success Response:**
  ```json
  { "success": true, "message": "Success", "data": {}, "meta": { "page": 1, "limit": 10, "total": 20, "pages": 2 } }
  ```
- **Error Response:**
  ```json
  { "success": false, "message": "Validation failed", "details": [{ "field": "email", "message": "Invalid email address" }] }
  ```
- **Status Codes:** `200` OK, `201` Created, `400` Validation / Invalid ID, `401` Unauthorized / Expired Token, `403` Forbidden (RBAC / Ownership), `404` Not Found, `409` Conflict (Duplicate / Full / Referenced), `500` Server Error.

---

## 1. Health

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/health` | Public | Server uptime and MongoDB connection status |

---

## 2. Authentication (`/api/auth`)

| Method | Endpoint | Access | Body / Notes |
|---|---|---|---|
| `POST` | `/auth/register` | Public | Student self-registration: `{ name, email, password, rollNumber, department, semester }` |
| `POST` | `/auth/login` | Public | `{ email, password }` → `{ user, profile, accessToken, refreshToken }` |
| `POST` | `/auth/refresh` | Public | `{ refreshToken }` → rotates and returns new `{ accessToken, refreshToken }` |
| `POST` | `/auth/logout` | Any authenticated | Invalidates stored refresh token hash |
| `GET` | `/auth/me` | Any authenticated | Returns `{ user, profile }` |

---

## 3. Students (`/api/students`)

| Method | Endpoint | Access | Query / Body |
|---|---|---|---|
| `GET` | `/students` | Admin | `?q=&department=&semester=&status=&page=1&limit=10` |
| `POST` | `/students` | Admin | `{ name, email, password, rollNumber, department, semester, phone?, dateOfBirth?, address? }` |
| `GET` | `/students/:id` | Admin | Get student profile + user |
| `PUT` | `/students/:id` | Admin | Update user/student fields (`password` optional) |
| `DELETE` | `/students/:id` | Admin | Deletes student, login account, enrollments, and attendance |

---

## 4. Faculty (`/api/faculty`)

| Method | Endpoint | Access | Query / Body |
|---|---|---|---|
| `GET` | `/faculty` | Admin | `?q=&department=&designation=&status=&page=1&limit=10` |
| `POST` | `/faculty` | Admin | `{ name, email, password, employeeId, department, designation?, phone? }` |
| `GET` | `/faculty/:id` | Admin | Get faculty profile + user |
| `PUT` | `/faculty/:id` | Admin | Update user/faculty fields |
| `DELETE` | `/faculty/:id` | Admin | Blocked (`409`) if still assigned to sections |
| `GET` | `/faculty/:id/assignments` | Admin | Sections taught by this faculty member |

---

## 5. Courses (`/api/courses`)

| Method | Endpoint | Access | Query / Body |
|---|---|---|---|
| `GET` | `/courses` | Any authenticated | `?q=&department=&semester=&isActive=&page=1&limit=10` |
| `GET` | `/courses/:id` | Any authenticated | Get course details |
| `POST` | `/courses` | Admin | `{ code, title, department, credits, semester, description? }` |
| `PUT` | `/courses/:id` | Admin | Update course fields |
| `DELETE` | `/courses/:id` | Admin | Blocked (`409`) if sections exist for the course |

---

## 6. Sections (`/api/sections`)

| Method | Endpoint | Access | Query / Body |
|---|---|---|---|
| `GET` | `/sections` | Admin | `?course=&faculty=&academicYear=&page=1&limit=10` |
| `POST` | `/sections` | Admin | `{ course, faculty, name, academicYear, capacity?, room?, schedule? }` |
| `GET` | `/sections/:id` | Admin | Section details + `enrolledCount` |
| `PUT` | `/sections/:id` | Admin | Update section (capacity cannot drop below `enrolledCount`) |
| `DELETE` | `/sections/:id` | Admin | Blocked (`409`) if enrollments exist |

---

## 7. Enrollments (`/api/enrollments`)

| Method | Endpoint | Access | Query / Body |
|---|---|---|---|
| `GET` | `/enrollments` | Admin | `?student=&section=&course=&status=&page=1&limit=10` |
| `POST` | `/enrollments` | Admin | `{ student, section }` — checks active student, capacity, and duplicate (`409`) |
| `GET` | `/enrollments/:id` | Admin | Get enrollment details |
| `PUT` | `/enrollments/:id` | Admin | `{ status: "enrolled" | "dropped" | "completed" }` — checks capacity when re-enrolling |
| `DELETE` | `/enrollments/:id` | Admin | Remove enrollment |

---

## 8. Attendance & Reports (`/api/attendance`)

> Faculty are strictly scoped to sections assigned to them (`403` otherwise). Duplicate attendance for the same student, section, and calendar day returns `409`.

| Method | Endpoint | Access | Query / Body |
|---|---|---|---|
| `GET` | `/attendance/my-sections` | Faculty | Assigned sections with `enrolledCount` |
| `GET` | `/attendance/sections/:sectionId/roster` | Admin, Faculty | `?date=YYYY-MM-DD` — enrolled students + saved status for that date |
| `POST` | `/attendance` | Admin, Faculty | `{ section, date, records: [{ student, status: "present"|"absent"|"late", remarks? }] }` |
| `GET` | `/attendance` | Admin, Faculty | `?section=&course=&student=&status=&date=&from=&to=&page=1&limit=10` |
| `PUT` | `/attendance/:id` | Admin, Faculty | `{ status?, remarks? }` |
| `DELETE` | `/attendance/:id` | Admin, Faculty | Delete attendance record |
| `GET` | `/attendance/reports/low` | Admin, Faculty | `?threshold=75&course=&section=` — aggregation pipeline of students below threshold |
| `GET` | `/attendance/students/:studentId/summary` | Admin, Faculty | Subject-wise attendance percentages for one student |

---

## 9. Announcements (`/api/announcements`)

| Method | Endpoint | Access | Query / Body |
|---|---|---|---|
| `GET` | `/announcements` | Any authenticated | `?scope=university|course|section&page=1&limit=10` — visibility scoped by role & enrollments |
| `GET` | `/announcements/:id` | Any authenticated | Single announcement (`404` if outside user's visibility) |
| `POST` | `/announcements` | Admin, Faculty | `{ title, message, scope?, course?, section? }` — faculty limited to assigned courses/sections |
| `PUT` | `/announcements/:id` | Admin, Author | `{ title?, message? }` |
| `DELETE` | `/announcements/:id` | Admin, Author | Delete announcement |

---

## 10. Student Portal (`/api/student`)

> Role `student` only. Student ID is always resolved from the JWT so students can never access another student's records.

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/student/dashboard` | Student | Enrolled count, overall attendance %, low-attendance subjects, recent announcements |
| `GET` | `/student/profile` | Student | Own user + student profile |
| `PUT` | `/student/profile` | Student | Update contact fields only: `{ phone?, address?, dateOfBirth? }` |
| `GET` | `/student/courses` | Student | Enrolled courses with section, room, faculty, and schedule |
| `GET` | `/student/attendance` | Student | Own attendance records (`?course=&status=&from=&to=&page=1&limit=10`) |
| `GET` | `/student/attendance/summary` | Student | Subject-wise attendance percentages and low-attendance flags |

---

## 11. Analytics (`/api/analytics`)

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/analytics/dashboard` | Admin | Active counts (students, faculty, courses, sections, enrollments, announcements) + today's attendance |
| `GET` | `/analytics/enrollments-by-course` | Admin | Aggregation: enrolled count, capacity, and fill rate per course |
| `GET` | `/analytics/enrollments-by-department` | Admin | Aggregation: enrollments and unique students per department |
| `GET` | `/analytics/attendance-by-course` | Admin | Aggregation: average attendance percentage per course |
| `GET` | `/analytics/attendance-trend` | Admin | `?days=30` (1–365) — Aggregation: daily attendance percentage |
| `GET` | `/analytics/faculty-dashboard` | Faculty | Assigned sections, unique students, sections marked vs pending today |

---

## 12. Real-Time Notifications (Socket.IO)

- **Connect:** `io('http://localhost:5001', { auth: { token: accessToken } })`
- **Rooms joined automatically:** `user:<userId>`, `role:<role>`, plus `section:<id>` and `course:<id>` for enrolled/taught sections.
- **Event received:** `notification`
  ```json
  { "type": "announcement | attendance | enrollment", "title": "...", "message": "...", "data": {}, "createdAt": "ISO-8601" }
  ```
