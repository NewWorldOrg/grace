import { formatDate, formatTime } from '@/lib/format'

const ISO_DATE_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/

export function formatDateTime(iso: string) {
  if (!ISO_DATE_TIME.test(iso)) return ''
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
