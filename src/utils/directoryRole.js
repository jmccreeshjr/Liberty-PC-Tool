// src/utils/directoryRole.js
// Maps the Liberty directory's role vocabulary (liberty-core.users.roles,
// e.g. 'pc', 'admin') onto the display strings this app's UI already expects
// (e.g. 'Project Coordinator', 'Executive'). ONE place for this mapping —
// don't scatter directory-role checks across pages.
const ROLE_DISPLAY = {
  admin:          'Executive',
  president:      'Executive',
  pc:             'Project Coordinator',
  pm:             'PM',
  apm:            'APM',
  lead_estimator: 'Lead Estimator',
  estimator:      'Estimator',
  sales_rep:      'Sales Rep',
  superintendent: 'Superintendent',
  foreman:        'Foreman',
  accounting:     'Accounting',
  purchasing:     'Purchasing',
  warehouse:      'Warehouse',
  safety:         'Safety',
  ops_manager:    'Ops Manager',
  prefab:         'Prefab',
  engineering:    'Engineering',
}

// Highest-privilege / most specific role wins when a user has several.
const PRIORITY = [
  'admin', 'president', 'pc', 'lead_estimator', 'pm', 'apm', 'superintendent',
  'estimator', 'sales_rep', 'foreman', 'accounting', 'purchasing', 'safety',
  'ops_manager', 'warehouse', 'prefab', 'engineering',
]

export function primaryDisplayRole(roles = []) {
  for (const key of PRIORITY) {
    if (roles.includes(key)) return ROLE_DISPLAY[key]
  }
  return roles[0] ? (ROLE_DISPLAY[roles[0]] || roles[0]) : 'User'
}
