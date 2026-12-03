/**
 * Format Indian Rupee values cleanly without decimal clutter for whole amounts.
 */
export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount)
}

export function formatIndianNumber(value: number): string {
  return new Intl.NumberFormat('en-IN').format(value)
}
