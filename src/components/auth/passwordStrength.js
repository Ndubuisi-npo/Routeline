/** Password strength as shown by the design: length based, four levels. */
export function getPasswordStrength(pwd) {
  const p = String(pwd || '')
  if (p.length === 0) return { label: '', color: '', text: '', width: '0%' }
  if (p.length < 6) return { label: 'Weak', color: 'bg-[#DC2626]', text: 'text-[#DC2626]', width: '25%' }
  if (p.length < 10) return { label: 'Fair', color: 'bg-[#F59E0B]', text: 'text-[#B45309]', width: '50%' }
  if (p.length < 14) return { label: 'Strong', color: 'bg-[#15803D]', text: 'text-[#15803D]', width: '75%' }
  return { label: 'Very strong', color: 'bg-[#15803D]', text: 'text-[#15803D]', width: '100%' }
}
