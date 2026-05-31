// src/components/Sidebar.jsx
// Persistent collapsible sidebar. Supports left/right docking and icon-only mode.
// State is persisted in localStorage so user preferences survive page reloads.

import { useNavigate, useLocation } from 'react-router-dom'

const NAV_ITEMS = [
  { path: '/dashboard',      icon: '🏠', label: 'Dashboard'      },
  { path: '/inbox',          icon: '📋', label: 'Inbox'          },
  { path: '/reports',        icon: '📊', label: 'Reports',        roles: ['Project Coordinator', 'Executive'] },
  { path: '/settings',       icon: '⚙️', label: 'Settings',       roles: ['Project Coordinator', 'Executive'] },
  { path: '/sop-governance', icon: '📐', label: 'SOP Governance', roles: ['Project Coordinator', 'Admin', 'Executive'] },
  { path: '/ideas',          icon: '💡', label: 'Ideas'           },
]

export default function Sidebar({ user, onLogout, collapsed, setCollapsed, docked, setDocked }) {
  const navigate = useNavigate()
  const location = useLocation()
  const W = collapsed ? 56 : 220

  const toggle = () => {
    const next = !collapsed
    setCollapsed(next)
    localStorage.setItem('sb-collapsed', String(next))
  }

  const toggleDock = () => {
    const next = docked === 'left' ? 'right' : 'left'
    setDocked(next)
    localStorage.setItem('sb-docked', next)
  }

  const visibleItems = NAV_ITEMS.filter(item =>
    !item.roles || item.roles.includes(user?.role)
  )

  const isActive = (path) =>
    location.pathname === path ||
    (path !== '/dashboard' && location.pathname.startsWith(path))

  const activeBorder = (active) => ({
    borderLeft:  active && docked === 'left'  ? '3px solid #60a5fa' : '3px solid transparent',
    borderRight: active && docked === 'right' ? '3px solid #60a5fa' : '3px solid transparent',
  })

  return (
    <div style={{
      position: 'fixed', top: 0, bottom: 0, [docked]: 0,
      width: W, backgroundColor: '#1a2b4a',
      display: 'flex', flexDirection: 'column',
      transition: 'width 0.2s ease',
      zIndex: 200, overflow: 'hidden',
      boxShadow: docked === 'left' ? '2px 0 10px rgba(0,0,0,0.25)' : '-2px 0 10px rgba(0,0,0,0.25)',
    }}>

      {/* ── Logo + collapse button ── */}
      <div style={{
        padding: collapsed ? '14px 0' : '14px 16px',
        display: 'flex', alignItems: 'center',
        justifyContent: collapsed ? 'center' : 'space-between',
        borderBottom: '1px solid rgba(255,255,255,0.1)',
        minHeight: 58, flexShrink: 0,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, overflow: 'hidden' }}>
          <div style={{ backgroundColor: 'white', borderRadius: 6, width: 30, height: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <span style={{ fontWeight: 900, fontSize: 13, color: '#1a2b4a' }}>L</span>
          </div>
          {!collapsed && (
            <div style={{ overflow: 'hidden' }}>
              <div style={{ color: 'white', fontWeight: 'bold', fontSize: 12, lineHeight: 1, whiteSpace: 'nowrap' }}>LIBERTY</div>
              <div style={{ color: '#93c5fd', fontSize: 10, lineHeight: 1.4, whiteSpace: 'nowrap' }}>INTEGRATED SOLUTIONS</div>
            </div>
          )}
        </div>
        {!collapsed && (
          <button
            onClick={toggle}
            title="Collapse sidebar"
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b', fontSize: 15, padding: '2px 4px', flexShrink: 0, lineHeight: 1 }}
          >
            {docked === 'left' ? '◀' : '▶'}
          </button>
        )}
      </div>

      {/* ── Navigation ── */}
      <nav style={{ flex: 1, paddingTop: 6, overflowY: 'auto' }}>
        {visibleItems.map(item => {
          const active = isActive(item.path)
          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              title={collapsed ? item.label : ''}
              style={{
                width: '100%', display: 'flex', alignItems: 'center',
                gap: collapsed ? 0 : 10,
                justifyContent: collapsed ? 'center' : 'flex-start',
                padding: collapsed ? '13px 0' : '10px 16px',
                background: active ? 'rgba(255,255,255,0.1)' : 'none',
                border: 'none', cursor: 'pointer',
                ...activeBorder(active),
                color: active ? 'white' : '#93c5fd',
                fontSize: 13, fontWeight: active ? 600 : 400,
                transition: 'background 0.15s',
                textAlign: 'left',
              }}
            >
              <span style={{ fontSize: 17, flexShrink: 0, lineHeight: 1 }}>{item.icon}</span>
              {!collapsed && (
                <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {item.label}
                </span>
              )}
            </button>
          )
        })}
      </nav>

      {/* ── Footer: user info + dock toggle + sign out ── */}
      <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', padding: collapsed ? '10px 0' : '12px 16px', flexShrink: 0 }}>

        {/* User info (expanded only) */}
        {!collapsed && (
          <div style={{ marginBottom: 10 }}>
            <div style={{ color: 'white', fontWeight: 600, fontSize: 12, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {user?.name}
            </div>
            <div style={{ color: '#64748b', fontSize: 11 }}>{user?.role}</div>
          </div>
        )}

        {/* Expand (collapsed mode only) */}
        {collapsed && (
          <button
            onClick={toggle}
            title="Expand sidebar"
            style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '8px 0', background: 'none', border: 'none', cursor: 'pointer', color: '#64748b', fontSize: 15, marginBottom: 2 }}
          >
            {docked === 'left' ? '▶' : '◀'}
          </button>
        )}

        {/* Dock toggle */}
        <button
          onClick={toggleDock}
          title={`Move sidebar to ${docked === 'left' ? 'right' : 'left'} side`}
          style={{
            width: '100%', display: 'flex', alignItems: 'center',
            justifyContent: collapsed ? 'center' : 'flex-start',
            gap: 8, padding: collapsed ? '7px 0' : '5px 0',
            background: 'none', border: 'none', cursor: 'pointer',
            color: '#64748b', fontSize: 11, marginBottom: 2,
          }}
        >
          <span style={{ fontSize: 14 }}>{docked === 'left' ? '⇥' : '⇤'}</span>
          {!collapsed && <span>Move to {docked === 'left' ? 'right' : 'left'}</span>}
        </button>

        {/* Sign out */}
        <button
          onClick={onLogout}
          title={collapsed ? 'Sign Out' : ''}
          style={{
            width: '100%', display: 'flex', alignItems: 'center',
            justifyContent: collapsed ? 'center' : 'flex-start',
            gap: 8, padding: collapsed ? '7px 0' : '5px 0',
            background: 'none', border: 'none', cursor: 'pointer',
            color: '#93c5fd', fontSize: 11,
          }}
        >
          <span style={{ fontSize: 14 }}>🚪</span>
          {!collapsed && <span>Sign Out</span>}
        </button>
      </div>
    </div>
  )
}
