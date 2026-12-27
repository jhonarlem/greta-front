import { parseDate } from '@internationalized/date'

const MONTHS_SHORT = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']
const MONTHS_LONG = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre'
]
const WEEKDAYS_LONG = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado']

const BOGOTA_OFFSET_MS = 5 * 60 * 60 * 1000

interface DateParts {
  year: number
  month: number
  day: number
  hour: number
  minute: number
  weekday: number
}

function pad(value: number): string {
  return String(value).padStart(2, '0')
}

function formatDecimal(value: number, maxDecimals = 2): string {
  const fixed = Math.abs(value).toFixed(maxDecimals)
  const [integerPart = '0', decimalPart = ''] = fixed.split('.')
  const grouped = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, '.')
  const decimals = decimalPart.replace(/0+$/, '')
  const sign = value < 0 ? '-' : ''
  return `${sign}${grouped}${decimals ? `,${decimals}` : ''}`
}

// Colombia no usa horario de verano. Restamos cinco horas fijas para mostrar
// las fechas en hora de Bogotá sin depender del ICU del servidor o del navegador.
function bogotaParts(value: string | null | undefined): DateParts | null {
  if (!value) return null

  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const [year, month, day] = value.split('-').map(Number)
    const weekday = new Date(Date.UTC(year!, month! - 1, day!)).getUTCDay()
    return { year: year!, month: month! - 1, day: day!, hour: 0, minute: 0, weekday }
  }

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return null

  const shifted = new Date(date.getTime() - BOGOTA_OFFSET_MS)
  return {
    year: shifted.getUTCFullYear(),
    month: shifted.getUTCMonth(),
    day: shifted.getUTCDate(),
    hour: shifted.getUTCHours(),
    minute: shifted.getUTCMinutes(),
    weekday: shifted.getUTCDay()
  }
}

export function formatCurrency(value: number | null | undefined): string {
  if (value === null || value === undefined) return '—'
  return `$ ${formatDecimal(value, 2)}`
}

export function formatCurrencyInput(value: number | null | undefined): string {
  if (value === null || value === undefined) return ''
  if (!Number.isFinite(value)) return ''
  const fixed = Math.abs(value).toFixed(2)
  const [integerPart = '0', decimalPart = ''] = fixed.split('.')
  const grouped = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, '.')
  const decimals = decimalPart.replace(/0+$/, '')
  const sign = value < 0 ? '-' : ''
  return decimals ? `${sign}${grouped},${decimals}` : `${sign}${grouped}`
}

export function parseCurrencyInput(value: string | null | undefined): number | null {
  const trimmed = (value ?? '').trim()
  if (!trimmed) return null
  if (!/^-?\d{1,3}(\.\d{3})*(,\d{0,2})?$/.test(trimmed)) return null
  const normalized = trimmed.replace(/\./g, '').replace(',', '.')
  const parsed = Number(normalized)
  return Number.isFinite(parsed) ? parsed : null
}

export function formatStockInput(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return ''
  const text = String(value).trim()
  if (!text) return ''
  if (!text.includes('.')) return text
  const [integerPart = '0', decimalPart = ''] = text.split('.')
  const decimals = decimalPart.replace(/0+$/, '')
  return decimals ? `${integerPart}.${decimals}` : integerPart
}

export function formatDate(value: string | null | undefined): string {
  const parts = bogotaParts(value)
  if (!parts) return '—'
  return `${pad(parts.day)} ${MONTHS_SHORT[parts.month]} ${parts.year}`
}

export function formatDateLong(value: string | null | undefined): string {
  const parts = bogotaParts(value)
  if (!parts) return '—'
  const label = `${WEEKDAYS_LONG[parts.weekday]}, ${parts.day} de ${MONTHS_LONG[parts.month]} de ${parts.year}`
  return capitalize(label)
}

export function formatMonthYear(value: string | null | undefined): string {
  const parts = bogotaParts(value)
  if (!parts) return '—'
  return `${capitalize(MONTHS_LONG[parts.month] ?? '')} ${parts.year}`
}

export function formatTime(value: string | null | undefined): string {
  const parts = bogotaParts(value)
  if (!parts) return '—'
  return `${pad(parts.hour)}:${pad(parts.minute)}`
}

function timeAmPmLabel(hours: number, minutes: number): string {
  const hour12 = hours % 12 || 12
  const suffix = hours >= 12 ? 'p. m.' : 'a. m.'
  return `${hour12}:${pad(minutes)} ${suffix}`
}

export function formatTimeAmPm(value: string | null | undefined): string {
  const parts = bogotaParts(value)
  if (!parts) return '—'
  return timeAmPmLabel(parts.hour, parts.minute)
}

export function minutesToTimeAmPm(totalMinutes: number): string {
  const normalized = ((totalMinutes % 1440) + 1440) % 1440
  return timeAmPmLabel(Math.floor(normalized / 60), normalized % 60)
}

export function formatDateTime(value: string | null | undefined): string {
  const parts = bogotaParts(value)
  if (!parts) return '—'
  return `${pad(parts.day)} ${MONTHS_SHORT[parts.month]} ${parts.year} · ${pad(parts.hour)}:${pad(parts.minute)}`
}

export function formatQuantity(value: string | number | null | undefined): string {
  if (value === null || value === undefined || value === '') return '0'
  const number = typeof value === 'string' ? Number(value) : value
  if (Number.isNaN(number)) return String(value)
  return formatDecimal(number, 2)
}

function dateInputFromParts(parts: DateParts): string {
  return `${parts.year}-${pad(parts.month + 1)}-${pad(parts.day)}`
}

export function todayInput(): string {
  const parts = bogotaParts(new Date().toISOString())
  return parts ? dateInputFromParts(parts) : ''
}

export function toDateInput(value: string | null | undefined): string {
  const parts = bogotaParts(value)
  return parts ? dateInputFromParts(parts) : ''
}

export function toDateTimeInput(value: string | null | undefined): string {
  const parts = bogotaParts(value)
  if (!parts) return ''
  return `${parts.year}-${pad(parts.month + 1)}-${pad(parts.day)}T${pad(parts.hour)}:${pad(parts.minute)}`
}

// Compone una fecha yyyy-mm-dd con una hora HH:mm como ISO en hora de Bogota.
export function dateTimeInputToIso(dateInput: string, timeInput: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateInput) || !/^\d{2}:\d{2}$/.test(timeInput)) return ''
  return `${dateInput}T${timeInput}:00-05:00`
}

// Convierte una fecha ISO yyyy-mm-dd al valor CalendarDate que usa UInputDate.
export function toCalendarDate(value: string | null | undefined) {
  if (!value) return undefined
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value)
  if (!match) return undefined
  return parseDate(`${match[1]}-${match[2]}-${match[3]}`)
}

// Convierte el valor de UInputDate de vuelta al formato yyyy-mm-dd de la API.
export function calendarDateToInput(
  value: { year: number, month: number, day: number } | null | undefined
): string {
  if (!value) return ''
  return `${String(value.year).padStart(4, '0')}-${pad(value.month)}-${pad(value.day)}`
}

export function ageLabel(birthDate: string | null | undefined): string {
  const birth = bogotaParts(birthDate)
  if (!birth) return 'Edad desconocida'

  const now = bogotaParts(new Date().toISOString())
  if (!now) return 'Edad desconocida'

  let months = (now.year - birth.year) * 12 + (now.month - birth.month)
  if (now.day < birth.day) months--
  if (months < 0) return 'Recién nacido'
  if (months < 12) return `${months} ${months === 1 ? 'mes' : 'meses'}`

  const years = Math.floor(months / 12)
  const rest = months % 12
  if (!rest) return `${years} ${years === 1 ? 'año' : 'años'}`
  return `${years} ${years === 1 ? 'año' : 'años'} ${rest} ${rest === 1 ? 'mes' : 'meses'}`
}

export function initials(name: string | null | undefined): string {
  if (!name) return '?'
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(part => part.charAt(0).toUpperCase())
    .join('')
}

export function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1)
}
