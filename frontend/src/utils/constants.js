export const USER_ROLES = {
  BUILDER: 'builder',
  ADMIN: 'admin',
  ENGINEER: 'engineer',
  CONTRACTOR: 'contractor',
  WORKER: 'worker',
  CLIENT: 'client'
};

export const MANAGEMENT_ROLES = [
  USER_ROLES.BUILDER,
  USER_ROLES.ADMIN,
  USER_ROLES.ENGINEER,
  USER_ROLES.CONTRACTOR,
  USER_ROLES.CLIENT
];

export const ADMIN_ROLES = [USER_ROLES.BUILDER, USER_ROLES.ADMIN];

export const TASK_MANAGE_ROLES = [USER_ROLES.BUILDER, USER_ROLES.ADMIN, USER_ROLES.ENGINEER];

export const DEMO_LOGINS = [
  { label: 'Admin / Builder', email: 'admin@hylire.com' },
  { label: 'Engineer', email: 'engineer@hylire.com' },
  { label: 'Client', email: 'client@hylire.com' },
  { label: 'Contractor', email: 'contractor@hylire.com' },
  { label: 'Worker', email: 'worker@hylire.com' }
];

export const ROLE_OPTIONS = [
  { value: 'engineer', label: 'Engineer (Site Management & Tasks)' },
  { value: 'contractor', label: 'Contractor (Checklists & Materials)' },
  { value: 'worker', label: 'Worker (Task Execution & Progress)' },
  { value: 'client', label: 'Client (Projects & Financial Visibility)' },
  { value: 'builder', label: 'Builder (Full Executive Administration)' }
];

export const ROLE_CAPABILITIES = {
  builder: [
    'Full control over Projects, Budgets, and Construction Sites.',
    'Upload, download, and manage system legal contracts/drawings.',
    'Approve brick estimators and cost projections.',
    'Define project roles and assign engineers/contractors.'
  ],
  admin: [
    'Full control over Projects, Budgets, and Construction Sites.',
    'Upload, download, and manage system legal contracts/drawings.',
    'Approve brick estimators and cost projections.',
    'Define project roles and assign engineers/contractors.'
  ],
  engineer: [
    'Manage tasks and worker allocations at assigned construction sites.',
    'Perform smart brick calculations and upload material requirement sheets.',
    'Share daily progress reports and photos in document vault.',
    'Collaborate with Builder and Client in real-time chat.'
  ],
  contractor: [
    'Assign construction tasks and workers to checklist panels.',
    'Monitor material inventory levels and order cement/sand/steel aggregates.',
    'Update task board stages from To Do to Complete.',
    'Share contractor agreements and bills in Document vault.'
  ],
  worker: [
    'View assigned daily construction task checklist.',
    'Mark tasks as In-Progress or In-Review upon physical completion.',
    'View active supervisor details and coordinates.'
  ],
  client: [
    'View real-time construction project timeline and completed tasks.',
    'Examine cost estimations, materials summary, and budget status reports.',
    'Download blueprints and finalized contracts.',
    'Message project supervisors directly.'
  ]
};

export const DOCUMENT_CATEGORIES = [
  { id: 'all', label: 'All Files' },
  { id: 'Blueprints', label: 'Blueprints & CAD' },
  { id: 'Structural', label: 'Structural Drawings' },
  { id: 'Contracts', label: 'Vendor Contracts' },
  { id: 'Invoices', label: 'Invoices & BOQ' },
  { id: 'Safety', label: 'Safety & Compliance' },
  { id: 'Photos', label: 'Site Photographs' }
];

export const TASK_COLUMNS = [
  { key: 'todo', label: 'To Do', badgeClass: 'badge-warning' },
  { key: 'in-progress', label: 'In Progress', badgeClass: 'badge-info' },
  { key: 'in-review', label: 'Review Stage', badgeClass: 'badge-warning' },
  { key: 'done', label: 'Completed', badgeClass: 'badge-success' }
];

export const TASK_STATUS_FLOW = {
  todo: 'in-progress',
  'in-progress': 'in-review',
  in_progress: 'in-review',
  'in-review': 'done'
};

export const EXPENSE_CATEGORIES = [
  { value: 'Materials', label: 'Materials & Concrete' },
  { value: 'Labor', label: 'Labor & Wages' },
  { value: 'Equipment', label: 'Heavy Equipment & Machinery' },
  { value: 'Permits', label: 'Permits & Municipal NOC' },
  { value: 'Subcontractors', label: 'Subcontractors' },
  { value: 'Fuel/Transport', label: 'Fuel & Transportation' },
  { value: 'Misc', label: 'Miscellaneous' }
];

export const UPDATE_CATEGORY_COLORS = {
  'Site Milestone': 'var(--accent-color)',
  'Safety Check': 'var(--color-success)',
  Estimation: 'var(--primary-color)',
  'Quality Inspection': '#f59e0b',
  'Material Delivery': '#06b6d4',
  'Workforce Notice': '#ec4899'
};
