import { FULL_ACCESS_ROLES } from '../config'

/**
 * Page ids, tickets tabs and action ids used for role-based navigation.
 * Pages: dashboard tickets fleet drivers routes terminals staff reports settings
 * Tabs:  departures bookings boarding
 */
export const ALL_PAGES = ['dashboard', 'tickets', 'fleet', 'drivers', 'routes', 'terminals', 'staff', 'reports', 'settings']
export const ALL_TABS = ['departures', 'bookings', 'boarding']
export const ALL_ACTIONS = [
  'trips.manage',
  'bookings.sell',
  'bookings.confirm',
  'bookings.cancel',
  'boarding.checkin',
  'staff.manage',
  'fleet.manage',
  'drivers.manage',
  'routes.manage',
  'terminals.manage'
]

/**
 * Proposed role-to-page mapping from the status report (section 6.10), keyed by the
 * permission slug the API stores on a staff member. The API's 403 is the source of
 * truth; this only hides navigation and buttons. Confirm the rules with the backend.
 */
export const ROLE_ACCESS = {
  super_admin: {
    label: 'Super admin',
    pages: ALL_PAGES,
    tabs: ALL_TABS,
    actions: ALL_ACTIONS
  },
  terminal_manager: {
    label: 'Terminal Manager',
    pages: ['dashboard', 'tickets', 'terminals', 'staff', 'reports', 'settings'],
    tabs: ['departures', 'boarding'],
    actions: ['trips.manage', 'boarding.checkin', 'staff.manage', 'terminals.manage']
  },
  route_manager: {
    label: 'Route Manager',
    pages: ['tickets', 'routes', 'reports', 'settings'],
    tabs: ['departures'],
    actions: ['trips.manage', 'routes.manage']
  },
  cashier: {
    label: 'Cashier',
    pages: ['tickets', 'settings'],
    tabs: ['bookings'],
    actions: ['bookings.sell', 'bookings.confirm', 'bookings.cancel']
  },
  agent: {
    label: 'Agent',
    pages: ['tickets', 'settings'],
    tabs: ['bookings'],
    actions: ['bookings.sell'],
    ownSalesOnly: true
  },
  dispatcher: {
    label: 'Dispatcher',
    pages: ['tickets', 'settings'],
    tabs: ['departures', 'boarding'],
    actions: ['trips.manage', 'boarding.checkin']
  },
  fleet_manager: {
    label: 'Fleet Manager',
    pages: ['fleet', 'drivers', 'settings'],
    tabs: [],
    actions: ['fleet.manage', 'drivers.manage']
  },
  auditor: {
    label: 'Auditor',
    pages: ['tickets', 'reports', 'settings'],
    tabs: ['bookings'],
    actions: []
  },
  support: {
    label: 'Support',
    pages: ['tickets', 'settings'],
    tabs: ['bookings'],
    actions: ['bookings.cancel']
  },
  driver: {
    label: 'Driver',
    pages: ['settings'],
    tabs: [],
    actions: []
  }
}

const SETTINGS_ONLY = { label: 'Staff', pages: ['settings'], tabs: [], actions: [], ownSalesOnly: false }

/** Order in which "land on the first page you can open" is evaluated. */
export const PAGE_ORDER = ['dashboard', 'tickets', 'fleet', 'drivers', 'routes', 'terminals', 'staff', 'reports', 'settings']

/**
 * Works out what a signed-in staff user may see. Company administrators
 * (role in FULL_ACCESS_ROLES) get everything; everyone else gets the union of
 * the access granted by each permission slug on their account.
 */
export function resolveAccess(user) {
  if (!user) return SETTINGS_ONLY
  if (FULL_ACCESS_ROLES.includes(user.role)) return ROLE_ACCESS.super_admin

  const slugs = (Array.isArray(user.permissions) ? user.permissions : [user.permissions])
    .map((p) => String(p || '').toLowerCase())
    .filter((p) => ROLE_ACCESS[p])

  if (slugs.length === 0) return SETTINGS_ONLY

  const pick = (key) => [...new Set(slugs.flatMap((s) => ROLE_ACCESS[s][key]))]
  return {
    label: slugs.map((s) => ROLE_ACCESS[s].label).join(' · '),
    pages: pick('pages'),
    tabs: pick('tabs'),
    actions: pick('actions'),
    // Agents only see their own sales, unless another slug (e.g. cashier) widens it.
    ownSalesOnly: slugs.every((s) => ROLE_ACCESS[s].ownSalesOnly)
  }
}
