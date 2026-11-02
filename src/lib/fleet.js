/** Matches the API vocabulary exactly. */
export const VEHICLE_STATUSES = [
  { id: 'active', label: 'Active' },
  { id: 'in_transit', label: 'In transit' },
  { id: 'under_maintenance', label: 'Under maintenance' },
  { id: 'unavailable', label: 'Unavailable' },
  { id: 'retired', label: 'Retired' }
]

export const vehicleStatusLabel = (s) => VEHICLE_STATUSES.find((x) => x.id === s)?.label || String(s || '').replace(/_/g, ' ')

/** Badge tone for a vehicle status. */
export function vehicleStatusTone(s) {
  return { active: 'green', in_transit: 'blue', under_maintenance: 'amber', unavailable: 'neutral', retired: 'red' }[s] || 'neutral'
}

/**
 * Known makes and models with their factory seating plan.
 * Selecting a model applies its layout; it can still be overridden per vehicle.
 * `layout.rows` INCLUDES the rear bench row when `backRowSeats` is set.
 * `layout.aisleAfter` is where the walkway sits (1-based column).
 */
export const VEHICLE_CATALOGUE = [
  {
    name: 'Toyota',
    models: [
      { name: 'Hiace', arrangement: '2 + 1', layout: { rows: 6, columns: 3, aisleAfter: 1, backRowSeats: 3 } },
      { name: 'Quantum', arrangement: '2 + 1', layout: { rows: 5, columns: 3, aisleAfter: 1, backRowSeats: 4 } },
      { name: 'Coaster', arrangement: '2 + 2', layout: { rows: 7, columns: 4, aisleAfter: 2, backRowSeats: 5 } }
    ]
  },
  {
    name: 'Mercedes-Benz',
    models: [
      { name: 'Sprinter 415', arrangement: '2 + 2', layout: { rows: 4, columns: 4, aisleAfter: 2, backRowSeats: 4 } },
      { name: 'Sprinter 519', arrangement: '2 + 2', layout: { rows: 5, columns: 4, aisleAfter: 2, backRowSeats: 5 } },
      { name: 'Marcopolo Torino', arrangement: '2 + 2', layout: { rows: 12, columns: 4, aisleAfter: 2, backRowSeats: 5 } }
    ]
  },
  {
    name: 'Yutong',
    models: [
      { name: 'ZK6107', arrangement: '2 + 2', layout: { rows: 11, columns: 4, aisleAfter: 2, backRowSeats: 5 } },
      { name: 'ZK6122', arrangement: '2 + 2', layout: { rows: 13, columns: 4, aisleAfter: 2, backRowSeats: 5 } },
      { name: 'ZK6129 Luxury', arrangement: '2 + 1', layout: { rows: 12, columns: 3, aisleAfter: 1, backRowSeats: 4 } }
    ]
  },
  {
    name: 'Higer',
    models: [
      { name: 'KLQ6896', arrangement: '2 + 2', layout: { rows: 9, columns: 4, aisleAfter: 2, backRowSeats: 5 } },
      { name: 'KLQ6122', arrangement: '2 + 2', layout: { rows: 12, columns: 4, aisleAfter: 2, backRowSeats: 5 } }
    ]
  },
  {
    name: 'King Long',
    models: [
      { name: 'XMQ6900', arrangement: '2 + 2', layout: { rows: 10, columns: 4, aisleAfter: 2, backRowSeats: 5 } },
      { name: 'XMQ6127 Executive', arrangement: '2 + 1', layout: { rows: 13, columns: 3, aisleAfter: 1, backRowSeats: 4 } }
    ]
  },
  {
    name: 'Ashok Leyland',
    models: [
      { name: 'Falcon', arrangement: '2 + 2', layout: { rows: 11, columns: 4, aisleAfter: 2, backRowSeats: 5 } },
      { name: 'Oyster', arrangement: '2 + 2', layout: { rows: 8, columns: 4, aisleAfter: 2, backRowSeats: 5 } }
    ]
  }
]

export function getMake(name) {
  return VEHICLE_CATALOGUE.find((m) => m.name === name)
}

export function getModel(makeName, modelName) {
  return getMake(makeName)?.models.find((m) => m.name === modelName)
}

/** Seats produced by a layout spec, accounting for a wider rear bench. */
export function capacityOf(spec) {
  if (!spec) return 0
  if (spec.backRowSeats) {
    return (spec.rows - 1) * spec.columns + spec.backRowSeats
  }
  return spec.rows * spec.columns
}

/**
 * Builds a seat_layout array. Columns are lettered A..n. Seats beside the
 * walkway are typed `aisle`, outermost seats `window`, everything else `middle`.
 */
export function generateSeatLayout(spec) {
  if (!spec) return []
  const letters = 'ABCDEFGH'
  const { rows, columns, aisleAfter, backRowSeats } = spec
  const seats = []

  for (let r = 1; r <= rows; r++) {
    const isBackBench = Boolean(backRowSeats) && r === rows
    const width = isBackBench ? backRowSeats : columns

    for (let c = 1; c <= width; c++) {
      let type = 'middle'
      if (c === 1 || c === width) {
        type = 'window'
      } else if (!isBackBench && (c === aisleAfter || c === aisleAfter + 1)) {
        type = 'aisle'
      }
      seats.push({ seat_number: `${r}${letters[c - 1]}`, row: r, column: c, type })
    }
  }
  return seats
}

/** Days between today and an ISO date. Negative means already expired. */
export function daysUntil(iso) {
  if (!iso) return Infinity
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const target = new Date(iso)
  target.setHours(0, 0, 0, 0)
  return Math.round((target.getTime() - today.getTime()) / 86400000)
}

export function formatDate(iso) {
  if (!iso) return '—'
  return new Date(iso).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
}

export function formatNaira(amount) {
  return '₦' + Number(amount || 0).toLocaleString('en-NG')
}

/** Walkway position for rendering a stored seat layout. */
export function aisleAfterFor(vehicle) {
  const known = getModel(vehicle?.make, vehicle?.model)?.layout.aisleAfter
  if (known) return known
  // Infer from the seat list: widest non-bench row, aisle in the middle.
  const cols = Math.max(0, ...(vehicle?.seat_layout || []).map((s) => s.column))
  return cols >= 4 ? 2 : 1
}

/** Traffic-light tone for a compliance document based on days remaining. */
export function expiryTone(days) {
  if (days < 0) return 'red'
  if (days <= 30) return 'amber'
  return 'green'
}

export function expiryLabel(days) {
  if (!Number.isFinite(days)) return 'Not set'
  if (days < 0) return 'Expired'
  if (days <= 30) return `${days}d left`
  return 'Valid'
}

/** Road ready = active status with insurance and roadworthiness valid on the date. */
export function roadReadiness(vehicle, on = new Date()) {
  const day = new Date(on)
  day.setHours(0, 0, 0, 0)
  const reg = vehicle.registration_number
  if (vehicle.status !== 'active') {
    return { ok: false, message: `${reg} is ${vehicleStatusLabel(vehicle.status).toLowerCase()}.` }
  }
  if (vehicle.insurance_expiry_date && new Date(vehicle.insurance_expiry_date) < day) {
    return { ok: false, message: `${reg} has expired insurance.` }
  }
  if (vehicle.roadworthiness_expiry_date && new Date(vehicle.roadworthiness_expiry_date) < day) {
    return { ok: false, message: `${reg} has an expired roadworthiness certificate.` }
  }
  return { ok: true, message: `${reg} is road ready.` }
}

/** Vehicle photo rules. */
export const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']
export const IMAGE_MAX_BYTES = 2 * 1024 * 1024
export function validateImageFile(file) {
  if (!file) return ''
  if (!IMAGE_TYPES.includes(file.type)) return 'Use a JPEG, PNG, GIF or WEBP image.'
  if (file.size > IMAGE_MAX_BYTES) return 'The image must be 2 MB or smaller.'
  return ''
}

export const VIN_LENGTH = 17
