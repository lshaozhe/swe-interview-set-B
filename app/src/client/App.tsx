// INTERVIEWER-ANNOTATION-START
// [FE-15 · T3 · performance] Everything ships in one bundle; no route-level code splitting, no error boundary, no performance measurement.
//     Look near: <Routes>
// INTERVIEWER-ANNOTATION-END
import { Link, Navigate, Route, Routes } from 'react-router-dom'
import { AdminPage } from './pages/AdminPage'
import { ClassDetailPage } from './pages/ClassDetailPage'
import { ClassListPage } from './pages/ClassListPage'
import { LoginPage } from './pages/LoginPage'
import { MyBookingsPage } from './pages/MyBookingsPage'

function RequireAuth({ children }: { children: React.ReactNode }) {
  if (!localStorage.getItem('token')) return <Navigate to="/login" />
  return <>{children}</>
}

export default function App() {
  return (
    <>
      <nav>
        <Link to="/">Classes</Link>
        <Link to="/bookings">My bookings</Link>
        <Link to="/admin">Admin</Link>
        <Link to="/login">Log in</Link>
      </nav>
      <main>
        <Routes>
          <Route path="/" element={<ClassListPage />} />
          <Route path="/classes/:id" element={<RequireAuth><ClassDetailPage /></RequireAuth>} />
          <Route path="/bookings" element={<RequireAuth><MyBookingsPage /></RequireAuth>} />
          <Route path="/admin" element={<RequireAuth><AdminPage /></RequireAuth>} />
          <Route path="/login" element={<LoginPage />} />
        </Routes>
      </main>
    </>
  )
}
