// src/components/PageShell.jsx
// Flexbox layout wrapper — sidebar and content are siblings so there is never a gap.
// The sidebar wrapper is position:sticky so it stays in view while content scrolls.

import { useState } from 'react'
import Sidebar from './Sidebar'

export default function PageShell({ user, onLogout, children }) {
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem('sb-collapsed') === 'true')
  const [docked,    setDocked]    = useState(() => localStorage.getItem('sb-docked') || 'left')

  const W = collapsed ? 56 : 220

  const sidebarEl = (
    <div style={{
      width: W, flexShrink: 0,
      height: '100vh', position: 'sticky', top: 0,
      overflowY: 'auto', overflowX: 'hidden',
      transition: 'width 0.2s ease',
    }}>
      <Sidebar
        user={user} onLogout={onLogout}
        collapsed={collapsed} setCollapsed={setCollapsed}
        docked={docked} setDocked={setDocked}
      />
    </div>
  )

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      {docked === 'left'  && sidebarEl}
      <div style={{ flex: 1, minWidth: 0 }}>
        {children}
      </div>
      {docked === 'right' && sidebarEl}
    </div>
  )
}
