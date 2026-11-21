import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import { ToastProvider } from './context/ToastContext'
import { NotificationProvider } from './context/NotificationContext'
import ProtectedRoute, { homeFor } from './components/ProtectedRoute'
import Layout from './components/Layout'
import Login from './pages/Login'
import Register from './pages/Register'
import Announcements from './pages/Announcements'
import AdminDashboard from './pages/admin/Dashboard'
import Students from './pages/admin/Students'
import Faculty from './pages/admin/Faculty'
import Courses from './pages/admin/Courses'
import Sections from './pages/admin/Sections'
import Enrollments from './pages/admin/Enrollments'
import FacultyDashboard from './pages/faculty/Dashboard'
import FacultyAttendance from './pages/faculty/Attendance'
import LowAttendance from './pages/faculty/Reports'
import StudentDashboard from './pages/student/Dashboard'
import StudentCourses from './pages/student/Courses'
import StudentAttendance from './pages/student/Attendance'
import StudentProfile from './pages/student/Profile'

function RootRedirect() {
  const { user } = useAuth()
  return <Navigate to={user ? homeFor(user.role) : '/login'} replace />
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <NotificationProvider>
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/" element={<RootRedirect />} />

              <Route element={<ProtectedRoute role="admin" />}>
                <Route path="/admin" element={<Layout />}>
                  <Route index element={<AdminDashboard />} />
                  <Route path="students" element={<Students />} />
                  <Route path="faculty" element={<Faculty />} />
                  <Route path="courses" element={<Courses />} />
                  <Route path="sections" element={<Sections />} />
                  <Route path="enrollments" element={<Enrollments />} />
                  <Route path="announcements" element={<Announcements />} />
                </Route>
              </Route>

              <Route element={<ProtectedRoute role="faculty" />}>
                <Route path="/faculty" element={<Layout />}>
                  <Route index element={<FacultyDashboard />} />
                  <Route path="attendance" element={<FacultyAttendance />} />
                  <Route path="reports" element={<LowAttendance />} />
                  <Route path="announcements" element={<Announcements />} />
                </Route>
              </Route>

              <Route element={<ProtectedRoute role="student" />}>
                <Route path="/student" element={<Layout />}>
                  <Route index element={<StudentDashboard />} />
                  <Route path="courses" element={<StudentCourses />} />
                  <Route path="attendance" element={<StudentAttendance />} />
                  <Route path="announcements" element={<Announcements />} />
                  <Route path="profile" element={<StudentProfile />} />
                </Route>
              </Route>

              <Route path="*" element={<RootRedirect />} />
            </Routes>
          </NotificationProvider>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  )
}
