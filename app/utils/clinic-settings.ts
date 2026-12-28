import type {
  ClinicSettings,
  ClinicSettingsUpdate,
  FiscalResponsibilityCode,
  OrganizationType
} from '~/types/api'
import { fiscalResponsibilityOptions, organizationTypeOptions } from '~/utils/catalog'

export interface ClinicSettingsForm {
  business_name: string
  trade_name: string
  nit: string
  dv: string
  economic_activity: string
  organization_type: OrganizationType
  is_vat_responsible: boolean
  registration_code: string
  fiscal_responsibilities: FiscalResponsibilityCode[]
  address: string
  phone: string
  email: string
  municipality_id: string
  logo_url: string
  is_electronic_invoicing_enabled: boolean
}

const MAX_TEXT_LENGTH = 255
const MAX_NIT_LENGTH = 30
const MAX_PHONE_LENGTH = 30
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function emptyClinicSettingsForm(): ClinicSettingsForm {
  return {
    business_name: '',
    trade_name: '',
    nit: '',
    dv: '',
    economic_activity: '',
    organization_type: 'PERSONA JURIDICA',
    is_vat_responsible: false,
    registration_code: '',
    fiscal_responsibilities: ['R-99-PN'],
    address: '',
    phone: '',
    email: '',
    municipality_id: '',
    logo_url: '',
    is_electronic_invoicing_enabled: false
  }
}

export function clinicSettingsToForm(settings: ClinicSettings): ClinicSettingsForm {
  return {
    business_name: settings.business_name ?? '',
    trade_name: settings.trade_name ?? '',
    nit: settings.nit ?? '',
    dv: settings.dv !== null && settings.dv !== undefined ? String(settings.dv) : '',
    economic_activity: settings.economic_activity ?? '',
    organization_type: settings.organization_type,
    is_vat_responsible: settings.is_vat_responsible,
    registration_code: settings.registration_code ?? '',
    fiscal_responsibilities: [...(settings.fiscal_responsibilities ?? [])],
    address: settings.address ?? '',
    phone: settings.phone ?? '',
    email: settings.email ?? '',
    municipality_id: settings.municipality_id ?? '',
    logo_url: settings.logo_url ?? '',
    is_electronic_invoicing_enabled: settings.is_electronic_invoicing_enabled
  }
}

function normalizeText(value: unknown): string {
  if (value === null || value === undefined) return ''
  return String(value).trim()
}

function nullableText(value: unknown): string | null {
  const trimmed = normalizeText(value)
  return trimmed === '' ? null : trimmed
}

function nullableInteger(value: unknown): number | null {
  const trimmed = normalizeText(value)
  if (!trimmed) return null
  const parsed = Number(trimmed)
  return Number.isInteger(parsed) ? parsed : null
}

function sortedCodes(codes: FiscalResponsibilityCode[]): FiscalResponsibilityCode[] {
  return [...codes].sort()
}

// Construye un PATCH parcial: solo incluye los campos que cambiaron.
export function buildClinicSettingsChanges(
  form: ClinicSettingsForm,
  original: ClinicSettings
): ClinicSettingsUpdate {
  const payload: ClinicSettingsUpdate = {}

  const businessName = form.business_name.trim()
  if (businessName !== (original.business_name ?? '')) payload.business_name = businessName

  const tradeName = nullableText(form.trade_name)
  if (tradeName !== (original.trade_name ?? null)) payload.trade_name = tradeName

  const nit = form.nit.trim()
  if (nit !== (original.nit ?? '')) payload.nit = nit

  const dv = nullableInteger(form.dv)
  if (dv !== (original.dv ?? null)) payload.dv = dv

  const economicActivity = nullableText(form.economic_activity)
  if (economicActivity !== (original.economic_activity ?? null)) {
    payload.economic_activity = economicActivity
  }

  if (form.organization_type !== original.organization_type) {
    payload.organization_type = form.organization_type
  }

  const registrationCode = nullableText(form.registration_code)
  if (registrationCode !== (original.registration_code ?? null)) {
    payload.registration_code = registrationCode
  }

  if (form.is_vat_responsible !== original.is_vat_responsible) {
    payload.is_vat_responsible = form.is_vat_responsible
  }

  const currentCodes = sortedCodes(form.fiscal_responsibilities)
  const originalCodes = sortedCodes(original.fiscal_responsibilities ?? [])
  if (JSON.stringify(currentCodes) !== JSON.stringify(originalCodes)) {
    payload.fiscal_responsibilities = [...form.fiscal_responsibilities]
  }

  const address = form.address.trim()
  if (address !== (original.address ?? '')) payload.address = address

  const phone = form.phone.trim()
  if (phone !== (original.phone ?? '')) payload.phone = phone

  const email = form.email.trim().toLowerCase()
  if (email !== (original.email ?? '').toLowerCase()) payload.email = email

  const municipalityId = form.municipality_id.trim()
  if (municipalityId !== (original.municipality_id ?? '')) {
    payload.municipality_id = municipalityId
  }

  const logoUrl = nullableText(form.logo_url)
  if (logoUrl !== (original.logo_url ?? null)) payload.logo_url = logoUrl

  if (form.is_electronic_invoicing_enabled !== original.is_electronic_invoicing_enabled) {
    payload.is_electronic_invoicing_enabled = form.is_electronic_invoicing_enabled
  }

  return payload
}

export function validateClinicSettingsForm(form: ClinicSettingsForm): string | null {
  const businessName = form.business_name.trim()
  if (!businessName) return 'La razón social es obligatoria.'
  if (businessName.length > MAX_TEXT_LENGTH) {
    return `La razón social no puede superar los ${MAX_TEXT_LENGTH} caracteres.`
  }
  if (form.trade_name.trim().length > MAX_TEXT_LENGTH) {
    return `El nombre comercial no puede superar los ${MAX_TEXT_LENGTH} caracteres.`
  }

  const nit = form.nit.trim()
  if (!nit) return 'El NIT es obligatorio.'
  if (nit.length > MAX_NIT_LENGTH) {
    return `El NIT no puede superar los ${MAX_NIT_LENGTH} caracteres.`
  }

  const dv = normalizeText(form.dv)
  if (dv !== '') {
    if (!/^\d+$/.test(dv) || Number(dv) < 0 || Number(dv) > 9) {
      return 'El dígito de verificación debe ser un número entero entre 0 y 9.'
    }
  }

  if (form.economic_activity.trim().length > MAX_TEXT_LENGTH) {
    return `La actividad económica no puede superar los ${MAX_TEXT_LENGTH} caracteres.`
  }
  if (!organizationTypeOptions.some(option => option.value === form.organization_type)) {
    return 'Selecciona un tipo de organización válido.'
  }
  if (form.registration_code.trim().length > MAX_TEXT_LENGTH) {
    return `La matrícula mercantil no puede superar los ${MAX_TEXT_LENGTH} caracteres.`
  }

  const allowedCodes = new Set(fiscalResponsibilityOptions.map(option => option.value))
  if (!form.fiscal_responsibilities.length) return 'Selecciona al menos una responsabilidad fiscal.'
  if (form.fiscal_responsibilities.some(code => !allowedCodes.has(code))) {
    return 'Hay responsabilidades fiscales no válidas.'
  }

  const address = form.address.trim()
  if (!address) return 'La dirección es obligatoria.'
  if (address.length > MAX_TEXT_LENGTH) {
    return `La dirección no puede superar los ${MAX_TEXT_LENGTH} caracteres.`
  }

  const phone = form.phone.trim()
  if (!phone) return 'El teléfono es obligatorio.'
  if (phone.length > MAX_PHONE_LENGTH) {
    return `El teléfono no puede superar los ${MAX_PHONE_LENGTH} caracteres.`
  }

  const email = form.email.trim()
  if (!email) return 'El correo es obligatorio.'
  if (!EMAIL_PATTERN.test(email)) return 'El correo no es válido.'
  if (email.length > MAX_TEXT_LENGTH) {
    return `El correo no puede superar los ${MAX_TEXT_LENGTH} caracteres.`
  }

  if (!form.municipality_id.trim()) return 'Selecciona un municipio.'
  return null
}
