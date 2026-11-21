import { createContext, useContext, useEffect, useState } from 'react'
import { io } from 'socket.io-client'
import { tokenStore } from '../services/api'
import { useAuth } from './AuthContext'
import { useToast } from './ToastContext'

const NotificationContext = createContext({ items: [], unread: 0, markRead: () => {}, clear: () => {} })
export const useNotifications = () => useContext(NotificationContext)

// Opens one Socket.IO connection per logged-in user and keeps the notification list.
export function NotificationProvider({ children }) {
  const { user } = useAuth()
  const toast = useToast()
  const [items, setItems] = useState([])
  const [unread, setUnread] = useState(0)

  useEffect(() => {
    if (!user) return
    const socket = io({ auth: { token: tokenStore.access } })
    socket.on('notification', (n) => {
      setItems((prev) => [{ ...n, id: Date.now() + Math.random() }, ...prev].slice(0, 20))
      setUnread((u) => u + 1)
      toast.info(`${n.title}: ${n.message}`)
      window.dispatchEvent(new CustomEvent('campus:notification', { detail: n }))
    })
    return () => socket.disconnect()
  }, [user, toast])

  return (
    <NotificationContext.Provider value={{ items, unread, markRead: () => setUnread(0), clear: () => { setItems([]); setUnread(0) } }}>
      {children}
    </NotificationContext.Provider>
  )
}
