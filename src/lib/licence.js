/**
 * Driving licence classes, shared by driver profiles and vehicle requirements.
 * Ranked so a vehicle requiring a higher class than the driver holds can be
 * detected before an assignment is attempted.
 */
export const LICENCE_CLASSES = [
  { id: 'a', label: 'Class A', description: 'Motorcycles and tricycles' },
  { id: 'b', label: 'Class B', description: 'Private cars up to 3,000kg' },
  { id: 'c', label: 'Class C', description: 'Minibuses and light commercial' },
  { id: 'd', label: 'Class D', description: 'Buses and heavy passenger vehicles' },
  { id: 'e', label: 'Class E', description: 'Articulated and long coaches' }
]

const RANK = { a: 1, b: 2, c: 3, d: 4, e: 5 }

export function licenceRank(c) {
  return RANK[c] || 0
}

/** True when the held class meets or exceeds the class the vehicle requires. */
export function licenceCovers(held, required) {
  return licenceRank(held) >= licenceRank(required)
}

export function licenceLabel(c) {
  return LICENCE_CLASSES.find((l) => l.id === c)?.label || String(c || '').toUpperCase()
}

/** Licence class a vehicle of this capacity needs to be driven commercially. */
export function requiredClassForCapacity(capacity) {
  if (capacity <= 18) return 'c'
  if (capacity <= 33) return 'd'
  return 'e'
}
