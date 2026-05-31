// src/components/PageShell.jsx
// Thin layout wrapper that renders the Sidebar and shifts page content
// left or right by the sidebar's current width.

import { useState } from 'react'
import Sidebar from './Sidebar'

export default function PageShell({ user, onLogout, children }) {
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem('sb-collapsed') === 'true')
  const [docked,    setDocked]    = useState(() => localStorage.getItem('sb-docked') || 'left')

  const W = collapsed ? 56 : 220

  return (
    <div style={{ minHeight: '100vh' }}>
      <Sidebar
        user={user}
        onLogout={onLogout}
        collapsed={collapsed}
        setCollapsed={setCollapsed}
        docked={docked}
        setDocked={setDocked}
      />
      <div style={{
        marginLeft:  docked === 'left'  ? W : 0,
        marginRight: docked === 'right' ? W : 0,
        transition:  'margin 0.2s ease',
        minHeight:   '100vh',
      }}>
        {children}
      </div>
    </div>
  )
}
