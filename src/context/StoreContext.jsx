import { createContext, useContext, useMemo, useState } from 'react'
import { events as seed, categoryLabel, categoryShort } from '../data/events.js'

// In-memory mock backend. Nothing persists across reloads.
//   - Add event      → addEvent() creates a 'pending' event
//   - Moderation     → setStatus(id, 'approved' | 'rejected'); needs user.isModerator
//   - Access         → requestModeratorAccess() marks a request; grantModerator() is a demo switch
//   - Checkout       → buyTicket() returns a ticket; getTicket(id) reads it back
//   - RSVP / save    → toggleGoing(id), toggleSaved(id)
const StoreContext = createContext(null)

export function StoreProvider({ children }) {
  const [events, setEvents] = useState(seed)
  const [tickets, setTickets] = useState([])
  const [saved, setSaved] = useState(() => new Set())
  const [user, setUser] = useState({
    name: 'Alina Belova',
    initials: 'АВ',
    email: 'alina@example.com',
    isModerator: false,
    accessRequested: false,
  })

  const api = useMemo(() => ({
    events,
    tickets,
    saved,
    user,
    getEvent: (id) => events.find((e) => e.id === id),
    getTicket: (id) => tickets.find((t) => t.id === id),
    addEvent: (data) => {
      const ev = {
        cover: 'afterglow', price: 0, district: '', location: '', host: user.name,
        ...data,
        id: `ev-${Date.now()}`,
        status: 'pending',
        submittedBy: user.name,
        submittedAt: new Date().toISOString(),
        categoryLabel: categoryLabel(data.category),
        categoryShort: categoryShort(data.category),
      }
      setEvents((list) => [...list, ev])
      return ev
    },
    setStatus: (id, status, note) =>
      setEvents((list) => list.map((e) => (e.id === id ? { ...e, status, moderationNote: note } : e))),
    toggleGoing: (id) => setEvents((list) => list.map((e) => (e.id === id ? { ...e, going: !e.going } : e))),
    toggleSaved: (id) =>
      setSaved((s) => {
        const next = new Set(s)
        if (next.has(id)) next.delete(id)
        else next.add(id)
        return next
      }),
    buyTicket: ({ eventId, quantity = 1, tier = 'standard', buyer, total }) => {
      const t = {
        id: `IP-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
        eventId, quantity, tier, buyer, total,
        createdAt: new Date().toISOString(),
      }
      setTickets((list) => [...list, t])
      setEvents((list) => list.map((e) => (e.id === eventId ? { ...e, going: true } : e)))
      return t
    },
    requestModeratorAccess: () => setUser((u) => ({ ...u, accessRequested: true })),
    grantModerator: (on = true) => setUser((u) => ({ ...u, isModerator: on })),
    updateUser: (patch) => setUser((u) => ({ ...u, ...patch })),
  }), [events, tickets, saved, user])

  return <StoreContext.Provider value={api}>{children}</StoreContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export const useStore = () => useContext(StoreContext)
