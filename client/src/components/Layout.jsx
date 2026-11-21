import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  GraduationCap, LayoutDashboard, Users, UserSquare2, BookOpen, Layers, ClipboardList, Megaphone,
  CalendarCheck, AlertTriangle, User, LogOut, Menu, X, Bell,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useNotifications } from '../context/NotificationContext'
import { Badge } from './ui'

const NAV = {
  admin: [
    ['/admin', 'Dashboard', LayoutDashboard, true],
    ['/admin/students', 'Students', Users],
    ['/admin/faculty', 'Faculty', UserSquare2],
    ['/admin/courses', 'Courses', BookOpen],
    ['/admin/sections', 'Sections', Layers],
    ['/admin/enrollments', 'Enrollments', ClipboardList],
    ['/admin/announcements', 'Announcements', Megaphone],
  ],
  faculty: [
    ['/faculty', 'Dashboard', LayoutDashboard, true],
    ['/faculty/attendance', 'Attendance', CalendarCheck],
    ['/faculty/reports', 'Low Attendance', AlertTriangle],
    ['/faculty/announcements', 'Announcements', Megaphone],
  ],
  student: [
    ['/student', 'Dashboard', LayoutDashboard, true],
    ['/student/courses', 'My Courses', BookOpen],
    ['/student/attendance', 'Attendance', CalendarCheck],
    ['/student/announcements', 'Announcements', Megaphone],
    ['/student/profile', 'Profile', User],
  ],
}

function NotificationBell() {
  const { items, unread, markRead, clear } = useNotifications()
  const [open, setOpen] = useState(false)
  return (
    <div className="relative">
      <button className="relative rounded-lg p-2 text-slate-600 hover:bg-slate-100" aria-label="Notifications" onClick={() => { setOpen(!open); markRead() }}>
        <Bell className="h-5 w-5" />
        {unread > 0 && <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] text-white">{unread}</span>}
      </button>
      {open && (
        <div className="absolute right-0 z-40 mt-2 w-80 max-w-[90vw] rounded-xl border border-slate-200 bg-white shadow-lg">
          <div className="flex items-center justify-between border-b px-4 py-2 text-sm font-semibold text-navy-900">
            Notifications {items.length > 0 && <button className="text-xs font-normal text-brand-600" onClick={clear}>Clear</button>}
          </div>
          <ul className="max-h-80 divide-y overflow-y-auto">
            {items.length === 0 && <li className="p-4 text-center text-sm text-slate-500">No notifications yet</li>}
            {items.map((n) => (
              <li key={n.id} className="p-3 text-sm">
                <p className="font-medium text-slate-800">{n.title}</p>
                <p className="text-slate-600">{n.message}</p>
                <p className="mt-1 text-xs text-slate-400">{new Date(n.createdAt).toLocaleTimeString()}</p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

export default function Layout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)

  const handleLogout = async () => { await logout(); navigate('/login') }

  const sidebar = (
    <div className="flex h-full flex-col bg-navy-900 text-slate-200">
      <div className="flex items-center gap-2 px-5 py-5 text-white">
        <GraduationCap className="h-7 w-7 text-blue-400" />
        <span className="font-semibold leading-tight">Campus<br />Management</span>
      </div>
      <nav className="flex-1 space-y-1 px-3">
        {NAV[user.role].map(([to, label, Icon, end]) => (
          <NavLink key={to} to={to} end={end} onClick={() => setOpen(false)}
            className={({ isActive }) => `flex items-center gap-3 rounded-lg px-3 py-2 text-sm ${isActive ? 'bg-brand-600 text-white' : 'hover:bg-navy-800'}`}>
            <Icon className="h-4 w-4" /> {label}
          </NavLink>
        ))}
      </nav>
      <button onClick={handleLogout} className="m-3 flex items-center gap-3 rounded-lg px-3 py-2 text-sm hover:bg-navy-800">
        <LogOut className="h-4 w-4" /> Logout
      </button>
    </div>
  )

  return (
    <div className="min-h-screen">
      <aside className="fixed inset-y-0 left-0 hidden w-60 lg:block">{sidebar}</aside>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-navy-900/50" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-60">{sidebar}</aside>
          <button className="absolute right-4 top-4 text-white" onClick={() => setOpen(false)} aria-label="Close menu"><X /></button>
        </div>
      )}
      <div className="lg:pl-60">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 lg:px-8">
          <button className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu"><Menu className="h-5 w-5" /></button>
          <div className="hidden lg:block" />
          <div className="flex items-center gap-3">
            <NotificationBell />
            <div className="text-right text-sm leading-tight">
              <p className="font-medium text-navy-900">{user.name}</p>
              <Badge>{user.role}</Badge>
            </div>
          </div>
        </header>
        <main className="p-4 lg:p-8"><Outlet /></main>
      </div>
    </div>
  )
}
