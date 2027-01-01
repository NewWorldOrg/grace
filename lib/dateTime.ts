import { formatDate, formatTime } from '@/lib/format'

export function formatDateTime(iso: string) {
  const time = formatTime(
    Number(iso.slice(11, 13)),
    Number(iso.slice(14, 16)),
    'ja',
  )
  return `${formatDate(iso, 'ja')} ${time}`
}

export function formatMonthDay(isoDate: string) {
  return formatDate(isoDate, 'ja').slice(5)
}
