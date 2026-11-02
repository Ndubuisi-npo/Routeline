import { licenceCovers, requiredClassForCapacity } from './licence'
import { daysUntil } from './fleet'

export const DRIVER_STATUSES = [
  { id: 'active', label: 'Active' },
  { id: 'on_trip', label: 'On trip' },
  { id: 'off_duty', label: 'Off duty' },
  { id: 'suspended', label: 'Suspended' }
]

export const ASSIGNMENT_STATUSES = [
  { id: 'scheduled', label: 'Scheduled' },
  { id: 'in_progress', label: 'In progress' },
  { id: 'completed', label: 'Completed' },
  { id: 'cancelled', label: 'Cancelled' }
]

export const ATTENDANCE_STATUSES = [
  { id: 'pending', label: 'Pending' },
  { id: 'present', label: 'Present' },
  { id: 'late', label: 'Late' },
  { id: 'absent', label: 'Absent' }
]

// ---------------------------------------------------------------------------
// Fields the API already computes server-side (licence_alert,
// days_until_licence_expiry on a driver; summary on an assignment history
// response). These are client-side fallbacks for when a value is missing —
// prefer the server's own value wherever the API returns one.
// ---------------------------------------------------------------------------

export function licenceAlertFor(driver, windowDays = 30) {
  if (driver.licence_alert) return driver.licence_alert
  const days = daysUntil(driver.licence_expiry_date)
  if (days < 0) return 'expired'
  if (days <= windowDays) return 'expiring_soon'
  return 'valid'
}

export function daysUntilLicenceExpiry(driver) {
  return typeof driver.days_until_licence_expiry === 'number' ? driver.days_until_licence_expiry : daysUntil(driver.licence_expiry_date)
}

/**
 * Normalises an assignment record, whether it came embedded on a driver
 * (GET /api/drivers) or from the driver's own assignment history
 * (GET /api/drivers/{driver}/assignments). Both embed the full vehicle and
 * route, not just their ids.
 */
export function transformAssignment(a) {
  return {
    id: a.id || a._id,
    driver_id: typeof a.driver === 'string' ? a.driver : a.driver?.id || a.driver_id || '',
    vehicle: a.vehicle || null,
    vehicle_id: a.vehicle_id || a.vehicle?.id || a.vehicle?._id || '',
    route: a.route || null,
    route_id: a.route_id || a.route?.id || a.route?._id || '',
    scheduled_departure_at: a.scheduled_departure_at || '',
    scheduled_arrival_at: a.scheduled_arrival_at || '',
    status: a.status || 'scheduled',
    attendance_status: a.attendance_status || 'pending',
    checked_in_at: a.checked_in_at || null,
    notes: a.notes || ''
  }
}

/**
 * Mirrors the `summary` block on the assignment history response. Covers every
 * assignment passed in, not just the visible page.
 */
export function summariseAssignments(assignments) {
  const by_status = { scheduled: 0, in_progress: 0, completed: 0, cancelled: 0 }
  const attendance = { pending: 0, present: 0, late: 0, absent: 0 }

  assignments.forEach((a) => {
    if (by_status[a.status] !== undefined) by_status[a.status] += 1
    if (attendance[a.attendance_status] !== undefined) attendance[a.attendance_status] += 1
  })

  // Attendance rate counts present + late against every settled attendance.
  const settled = attendance.present + attendance.late + attendance.absent
  const attendance_rate = settled === 0 ? 0 : Math.round(((attendance.present + attendance.late) / settled) * 100)

  return { total: assignments.length, by_status, attendance, attendance_rate }
}

// ---------------------------------------------------------------------------
// Pre-flight validation — mirrors the 422 "reason" codes
// ---------------------------------------------------------------------------

function fmt(iso) {
  return new Date(iso).toLocaleString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })
}

function fmtDate(iso) {
  return new Date(iso).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
}

/**
 * Runs the same three gates the API applies on create and reschedule, so the
 * operator sees why an assignment cannot be made before submitting it.
 * ignoreAssignmentId is ignored when looking for overlaps, so rescheduling
 * doesn't clash with itself.
 */
export function validateAssignment({ driver, vehicle, departure, arrival, existing, ignoreAssignmentId }) {
  const checks = []

  // 1 · Licence must still be valid on the departure date.
  if (!departure) {
    checks.push({
      reason: 'licence_expired',
      label: 'Licence valid at departure',
      ok: null,
      message: 'Set a departure time to check the licence.'
    })
  } else {
    const expiry = new Date(driver.licence_expiry_date)
    const dep = new Date(departure)
    const expired = expiry < dep
    checks.push({
      reason: 'licence_expired',
      label: 'Licence valid at departure',
      ok: !expired,
      message: expired
        ? `Driver licence expired on ${fmtDate(driver.licence_expiry_date)}.`
        : `Licence ${driver.licence_number} valid until ${fmtDate(driver.licence_expiry_date)}.`
    })
  }

  // 2 · Vehicle must be road ready and within the driver's licence class.
  if (!vehicle) {
    checks.push({
      reason: 'vehicle_incompatible',
      label: 'Vehicle compatible',
      ok: null,
      message: 'Select a vehicle to check compatibility.'
    })
  } else {
    const requiredClass = vehicle.required_licence_class || requiredClassForCapacity(vehicle.capacity)
    const notRoadReady = vehicle.status !== 'active'
    const insuranceExpired = daysUntil(vehicle.insurance_expiry_date) < 0
    const rwExpired = daysUntil(vehicle.roadworthiness_expiry_date) < 0
    const classShort = !licenceCovers(driver.licence_class, requiredClass)

    let message = `${vehicle.registration_number} is road ready and within Class ${String(driver.licence_class).toUpperCase()}.`
    if (notRoadReady) {
      message = `${vehicle.registration_number} is not road ready (status: ${vehicle.status}).`
    } else if (insuranceExpired) {
      message = `${vehicle.registration_number} has expired insurance.`
    } else if (rwExpired) {
      message = `${vehicle.registration_number} has an expired roadworthiness certificate.`
    } else if (classShort) {
      message = `${vehicle.registration_number} requires Class ${String(requiredClass).toUpperCase()}; driver holds Class ${String(driver.licence_class).toUpperCase()}.`
    }

    checks.push({
      reason: 'vehicle_incompatible',
      label: 'Vehicle compatible',
      ok: !notRoadReady && !insuranceExpired && !rwExpired && !classShort,
      message
    })
  }

  // 3 · Trip must not overlap another assignment on the driver's calendar.
  if (!departure || !arrival) {
    checks.push({
      reason: 'schedule_overlap',
      label: 'No schedule conflict',
      ok: null,
      message: 'Set both times to check for conflicts.'
    })
  } else {
    const start = new Date(departure).getTime()
    const end = new Date(arrival).getTime()

    const clash = (existing || []).find((a) => {
      if (a.id === ignoreAssignmentId) return false
      if (a.status === 'cancelled') return false
      const aStart = new Date(a.scheduled_departure_at).getTime()
      const aEnd = new Date(a.scheduled_arrival_at).getTime()
      return start < aEnd && end > aStart
    })

    checks.push({
      reason: 'schedule_overlap',
      label: 'No schedule conflict',
      ok: !clash,
      message: clash
        ? `Overlaps an assignment from ${fmt(clash.scheduled_departure_at)} to ${fmt(clash.scheduled_arrival_at)}.`
        : 'Driver calendar is clear for this window.'
    })
  }

  const failing = checks.find((c) => c.ok === false)
  const incomplete = checks.some((c) => c.ok === null)

  return {
    checks,
    blocked: Boolean(failing) || incomplete,
    reason: failing?.reason ?? null,
    message: failing?.message ?? null
  }
}

/** Arrival implied by a route's estimated duration. */
export function arrivalFromRoute(departure, route) {
  if (!departure || !route) return ''
  const d = new Date(departure)
  d.setMinutes(d.getMinutes() + (route.estimated_duration_minutes || 0))
  // datetime-local wants local time without a timezone suffix.
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

export function formatDateTime(iso) {
  if (!iso) return '—'
  return new Date(iso).toLocaleString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })
}

// ---------------------------------------------------------------------------
// Presentation helpers (Badge tones)
// ---------------------------------------------------------------------------

export const driverStatusTone = (s) => ({ active: 'green', on_trip: 'blue', suspended: 'red' }[s] || 'neutral')
export const assignmentStatusTone = (s) => ({ in_progress: 'blue', completed: 'green', cancelled: 'red' }[s] || 'neutral')
export const attendanceTone = (s) => ({ present: 'green', late: 'amber', absent: 'red' }[s] || 'neutral')
export const licenceAlertTone = (a) => (a === 'expired' ? 'red' : a === 'expiring_soon' ? 'amber' : 'green')
export const labelOf = (list, id) => list.find((x) => x.id === id)?.label || String(id || '').replace(/_/g, ' ')

export function licenceAlertLabel(alert, days) {
  if (alert === 'expired') return `Expired ${Math.abs(days)}d ago`
  if (alert === 'expiring_soon') return `${days}d left`
  return 'Valid'
}

/** Date-only validation for the licence form. Returns { issued, expiry } error strings. */
export function validateLicenceDates(issued, expiry) {
  const errors = { issued: '', expiry: '' }
  const today = new Date()
  today.setHours(23, 59, 59, 999)
  if (!issued) errors.issued = 'Issue date is required.'
  else if (new Date(issued) > today) errors.issued = 'Issue date cannot be in the future.'
  if (!expiry) errors.expiry = 'Expiry date is required.'
  else if (issued && new Date(expiry) <= new Date(issued)) errors.expiry = 'Expiry must be after the issue date.'
  return errors
}

/** Does a driver's licence need action (expired or expiring)? */
export const licenceNeedsAction = (d) => d.licence_alert === 'expired' || d.licence_alert === 'expiring_soon'

/** True when a driver user carries the `driver` permission slug. */
export const hasDriverPermission = (user) => Array.isArray(user?.permissions) && user.permissions.includes('driver')
