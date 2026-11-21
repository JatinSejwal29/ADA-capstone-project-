import { useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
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
      <button
        className="relative cursor-pointer rounded-xl p-2 text-slate-600 transition-colors hover:bg-slate-100 hover:text-navy-900"
        aria-label="Notifications"
        onClick={() => { setOpen(!open); markRead() }}
      >
        <Bell className={`h-5 w-5 ${unread > 0 ? 'text-brand-600' : ''}`} />
        {unread > 0 && (
          <span className="absolute right-1 top-1 flex h-4 min-w-4 animate-bounce items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white shadow-sm">
            {unread}
          </span>
        )}
      </button>
      {open && (
        <div className="animate-scale-in absolute right-0 z-40 mt-2 w-80 max-w-[90vw] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/70 px-4 py-2.5 text-sm font-semibold text-navy-900">
            Notifications {items.length > 0 && <button className="cursor-pointer text-xs font-medium text-brand-600 hover:underline" onClick={clear}>Clear</button>}
          </div>
          <ul className="max-h-80 divide-y divide-slate-100 overflow-y-auto">
            {items.length === 0 && <li className="p-5 text-center text-sm text-slate-400">No notifications yet</li>}
            {items.map((n) => (
              <li key={n.id} className="p-3.5 text-sm transition-colors hover:bg-slate-50">
                <p className="font-semibold text-slate-800">{n.title}</p>
                <p className="mt-0.5 text-slate-600">{n.message}</p>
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
  const location = useLocation()
  const [open, setOpen] = useState(false)

  const handleLogout = async () => { await logout(); navigate('/login') }
  const initials = (user.name || 'U').split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase()

  const sidebar = (
    <div className="flex h-full flex-col bg-gradient-to-b from-[#08172e] via-navy-900 to-[#0e274a] text-slate-200 shadow-xl">
      <div className="flex items-center gap-3 border-b border-white/10 px-5 py-5 text-white">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-brand-600 shadow-lg shadow-blue-600/30">
          <GraduationCap className="h-6 w-6 text-white" />
        </div>
        <span className="font-bold leading-tight tracking-tight">Campus<br /><span className="text-xs font-medium text-blue-300">Management</span></span>
      </div>
      <nav className="flex-1 space-y-1.5 px-3 py-4">
        {NAV[user.role].map(([to, label, Icon, end]) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={() => setOpen(false)}
            className={({ isActive }) =>
              `group flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-200 ${
                isActive
                  ? 'bg-gradient-to-r from-brand-600 to-blue-500 text-white shadow-md shadow-blue-900/40'
                  : 'text-slate-300 hover:translate-x-1 hover:bg-white/10 hover:text-white'
              }`
            }
          >
            <Icon className="h-4 w-4 transition-transform duration-200 group-hover:scale-110" /> {label}
          </NavLink>
        ))}
      </nav>
      <div className="border-t border-white/10 p-3">
        <button
          onClick={handleLogout}
          className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-300 transition-all duration-200 hover:bg-red-500/15 hover:text-red-300"
        >
          <LogOut className="h-4 w-4" /> Logout
        </button>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 lg:block">{sidebar}</aside>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-navy-900/60 backdrop-blur-xs" onClick={() => setOpen(false)} />
          <aside className="animate-fade-up absolute inset-y-0 left-0 w-64">{sidebar}</aside>
          <button className="absolute right-4 top-4 rounded-lg bg-white/10 p-2 text-white backdrop-blur-sm" onClick={() => setOpen(false)} aria-label="Close menu"><X /></button>
        </div>
      )}
      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200/80 bg-white/80 px-4 py-3 backdrop-blur-md lg:px-8">
          <button className="rounded-xl p-2 text-slate-600 hover:bg-slate-100 lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu"><Menu className="h-5 w-5" /></button>
          <div className="hidden text-xs font-medium uppercase tracking-wider text-slate-400 lg:block">
            University Portal · {user.role} Workspace
          </div>
          <div className="flex items-center gap-3">
            <NotificationBell />
            <div className="flex items-center gap-2.5 border-l border-slate-200 pl-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-brand-600 to-indigo-600 text-xs font-bold text-white shadow-sm">
                {initials}
              </div>
              <div className="text-left text-sm leading-tight">
                <p className="font-semibold text-navy-900">{user.name}</p>
                <Badge>{user.role}</Badge>
              </div>
            </div>
          </div>
        </header>
        <main key={location.pathname} className="animate-fade-up p-4 lg:p-8"><Outlet /></main>
      </div>
    </div>
  )
}
