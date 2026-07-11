import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { getMe, logout } from './api'
import { primaryDisplayRole } from './utils/directoryRole'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import ProjectDetail from './pages/ProjectDetail'
import Inbox from './pages/Inbox'
import Settings from './pages/Settings'
import Reports        from './pages/Reports'
import SopGovernance  from './pages/SopGovernance'
import Ideas          from './pages/Ideas'

function App() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getMe()
      .then(me => setUser(me ? { ...me, role: primaryDisplayRole(me.roles) } : null))
      .finally(() => setLoading(false))
  }, [])

  const handleLogout = async () => {
    await logout()
    setUser(null)
  }

  if (loading) return null

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login"     element={user ? <Navigate to="/dashboard" /> : <Login />} />
        <Route path="/dashboard" element={user ? <Dashboard   user={user} onLogout={handleLogout} /> : <Navigate to="/login" />} />
        <Route path="/project/:id" element={user ? <ProjectDetail user={user} onLogout={handleLogout} /> : <Navigate to="/login" />} />
        <Route path="/inbox"     element={user ? <Inbox       user={user} onLogout={handleLogout} /> : <Navigate to="/login" />} />
        <Route path="/settings"  element={user ? <Settings    user={user} onLogout={handleLogout} /> : <Navigate to="/login" />} />
        <Route path="/reports"   element={user ? <Reports        user={user} onLogout={handleLogout} /> : <Navigate to="/login" />} />
        <Route path="/sop-governance" element={user ? <SopGovernance user={user} onLogout={handleLogout} /> : <Navigate to="/login" />} />
        <Route path="/ideas"     element={user ? <Ideas       user={user} onLogout={handleLogout} /> : <Navigate to="/login" />} />
        <Route path="*"          element={<Navigate to={user ? '/dashboard' : '/login'} />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
