export function getBadgeStyle(type: string) {
  return type === '경보'
    ? { bg: '#fee2e2', text: '#b91c1c', border: '#fca5a5' }
    : { bg: '#fef9c3', text: '#92400e', border: '#fde68a' }
}
export function getItemColor(code: string) {
  return code === 'PM25' ? '#2563eb' : '#7c3aed'
}

export const REGION_COLORS = [
  '#0ea5e9', '#38bdf8', '#7dd3fc', '#2563eb', '#3b82f6',
  '#6366f1', '#8b5cf6', '#a78bfa', '#06b6d4', '#22d3ee',
  '#0891b2', '#0369a1', '#1d4ed8', '#4f46e5', '#7c3aed',
  '#0284c7', '#0e7490',
]

