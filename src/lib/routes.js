function terminalName(t) {
  if (!t) return 'Unknown terminal'
  return t.title || t.name || t.code || 'Unknown terminal'
}

export function routeLabel(route) {
  if (!route) return 'Unknown route'
  const origin = route.origin_terminal?.city || terminalName(route.origin_terminal)
  const destination = route.destination_terminal?.city || terminalName(route.destination_terminal)
  return `${origin} → ${destination}`
}

export function formatDuration(minutes) {
  const total = Number(minutes) || 0
  const h = Math.floor(total / 60)
  const m = total % 60
  return m === 0 ? `${h}h` : `${h}h ${m}m`
}
