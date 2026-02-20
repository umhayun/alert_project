
import { RawAlertItem } from "./CommonData"

export function formatItemCode(code: string) {
  return code === 'PM25' ? 'PM2.5' : 'PM10'
}

export function isActive(item: RawAlertItem) {
  return !item.clearVal || item.clearVal.trim() === ''
}


export function toDate(dateStr: string, timeStr?: string): Date | null {
  if (!dateStr || dateStr.trim() === '') return null
  const dt = new Date(`${dateStr.trim()}T${timeStr?.trim() || '00:00'}:00`)
  return isNaN(dt.getTime()) ? null : dt
}


