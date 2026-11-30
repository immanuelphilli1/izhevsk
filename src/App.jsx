import { useEffect } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import Landing from './pages/Landing/Landing.jsx'
import EventDetails from './pages/EventDetails/EventDetails.jsx'
import Checkout from './pages/Checkout/Checkout.jsx'
import TicketConfirmation from './pages/TicketConfirmation/TicketConfirmation.jsx'
import Calendar from './pages/Calendar/Calendar.jsx'
import Archive from './pages/Archive/Archive.jsx'
import AddEvent from './pages/AddEvent/AddEvent.jsx'
import Moderation from './pages/Moderation/Moderation.jsx'
import Profile from './pages/Profile/Profile.jsx'

function ScrollToTop() {
  const { pathname } = useLocation()
  // Block body: newer Chrome returns a Promise from scrollTo, which React would treat as a cleanup.
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/events/:id" element={<EventDetails />} />
        <Route path="/events/:id/checkout" element={<Checkout />} />
        <Route path="/tickets/:ticketId" element={<TicketConfirmation />} />
        <Route path="/calendar" element={<Calendar />} />
        <Route path="/archive" element={<Archive />} />
        <Route path="/add-event" element={<AddEvent />} />
        {/* Shows the "access denied" screen unless the mock user is a moderator. */}
        <Route path="/moderation" element={<Moderation />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="*" element={<Landing />} />
      </Routes>
    </>
  )
}
