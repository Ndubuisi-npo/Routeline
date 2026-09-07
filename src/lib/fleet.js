export const VEHICLE_STATUSES = [
  { id: 'active', label: 'Active' },
  { id: 'maintenance', label: 'In maintenance' },
  { id: 'inactive', label: 'Inactive' },
  { id: 'retired', label: 'Retired' }
]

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

export function statusClasses(status) {
  if (status === 'active') return 'bg-[#d8f7e5] text-[#07843d]'
  if (status === 'maintenance') return 'bg-[#ffefc2] text-[#b45a00]'
  if (status === 'retired') return 'bg-[#fde2e1] text-[#c81e1e]'
  return 'bg-[#ececec] text-[#555]'
}

/** Traffic-light classes for a compliance document based on days remaining. */
export function expiryClasses(days) {
  if (days < 0) return 'bg-[#fde2e1] text-[#c81e1e]'
  if (days <= 30) return 'bg-[#ffefc2] text-[#b45a00]'
  return 'bg-[#d8f7e5] text-[#07843d]'
}

export function expiryLabel(days) {
  if (days < 0) return 'Expired'
  if (days <= 30) return `${days}d left`
  return 'Valid'
}
